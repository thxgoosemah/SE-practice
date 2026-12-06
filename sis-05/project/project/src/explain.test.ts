import { describe, expect, it, test, vi } from "vitest";
import { availabilityReason, canBook, type AvailabilityReason } from "./booking";
import {
  buildFallbackExplanation,
  explainAvailability,
  isValidExplanation,
  mockAdapter,
  SYSTEM_INSTRUCTION,
  type ExplainInput,
} from "./explain";

describe("availabilityReason — rule order and parity with canBook", () => {
  const baseBookings = [{ start: 600, end: 660 }];

  it("returns invalid_time before past_time, too_long, room_blocked, and overlap", () => {
    const input = {
      start: 700,
      end: 700,
      now: 800,
      blocked: true,
      bookings: baseBookings,
    };
    expect(availabilityReason(input)).toBe("invalid_time");
    expect(canBook(input)).toBe(false);
  });

  it("returns past_time before too_long, room_blocked, and overlap", () => {
    const input = {
      start: 540,
      end: 720,
      now: 540,
      blocked: true,
      bookings: baseBookings,
    };
    expect(availabilityReason(input)).toBe("past_time");
    expect(canBook(input)).toBe(false);
  });

  it("returns too_long before room_blocked and overlap", () => {
    const input = {
      start: 600,
      end: 721,
      now: 540,
      blocked: true,
      bookings: baseBookings,
    };
    expect(availabilityReason(input)).toBe("too_long");
    expect(canBook(input)).toBe(false);
  });

  it("returns room_blocked before overlap", () => {
    const input = {
      start: 615,
      end: 645,
      now: 540,
      blocked: true,
      bookings: baseBookings,
    };
    expect(availabilityReason(input)).toBe("room_blocked");
    expect(canBook(input)).toBe(false);
  });

  it("returns overlap when an existing booking conflicts", () => {
    const input = {
      start: 630,
      end: 690,
      now: 540,
      blocked: false,
      bookings: baseBookings,
    };
    expect(availabilityReason(input)).toBe("overlap");
    expect(canBook(input)).toBe(false);
  });

  it("returns available when all booking rules pass, including touching endpoints", () => {
    const input = {
      start: 660,
      end: 720,
      now: 540,
      blocked: false,
      bookings: baseBookings,
    };
    expect(availabilityReason(input)).toBe("available");
    expect(canBook(input)).toBe(true);
  });
});

describe("explainAvailability — input validation", () => {
  const validInput: ExplainInput = {
    roomLabel: "Engineering Hall A",
    start: "10:00",
    end: "11:00",
    isAvailable: true,
    reasonCode: "available",
  };

  it("rejects empty or whitespace-only roomLabel", async () => {
    await expect(
      explainAvailability({ ...validInput, roomLabel: "   \t  " }),
    ).rejects.toThrow();
  });

  it("rejects roomLabel longer than 60 characters after trimming", async () => {
    const tooLong = "R".repeat(61);
    await expect(
      explainAvailability({ ...validInput, roomLabel: `  ${tooLong}  ` }),
    ).rejects.toThrow();
  });

  it("accepts a 60-character roomLabel with surrounding whitespace", async () => {
    const exact60 = "R".repeat(60);
    const res = await explainAvailability({
      ...validInput,
      roomLabel: `  ${exact60}  `,
    });
    expect(res.explanation.length).toBeLessThanOrEqual(280);
    expect(res.usedFallback).toBe(false);
  });

  it("rejects malformed start or end times", async () => {
    await expect(
      explainAvailability({ ...validInput, start: "9:00" }),
    ).rejects.toThrow();
    await expect(
      explainAvailability({ ...validInput, end: "25:00" }),
    ).rejects.toThrow();
  });

  it("rejects mismatched isAvailable and reasonCode", async () => {
    await expect(
      explainAvailability({
        ...validInput,
        isAvailable: false,
        reasonCode: "available",
      }),
    ).rejects.toThrow();
    await expect(
      explainAvailability({
        ...validInput,
        isAvailable: true,
        reasonCode: "overlap",
      }),
    ).rejects.toThrow();
  });
});

describe("explainAvailability — mock adapter, fallback, and output guardrails", () => {
  const scenarios: Array<{ reasonCode: AvailabilityReason; isAvailable: boolean }> = [
    { reasonCode: "available", isAvailable: true },
    { reasonCode: "invalid_time", isAvailable: false },
    { reasonCode: "past_time", isAvailable: false },
    { reasonCode: "too_long", isAvailable: false },
    { reasonCode: "room_blocked", isAvailable: false },
    { reasonCode: "overlap", isAvailable: false },
  ];

  it("produces valid mock explanations for all six reason codes", async () => {
    for (const s of scenarios) {
      const input: ExplainInput = {
        roomLabel: "Seminar Room 204",
        start: "10:00",
        end: "11:00",
        isAvailable: s.isAvailable,
        reasonCode: s.reasonCode,
      };
      const result = await explainAvailability(input, mockAdapter);
      expect(result.usedFallback).toBe(false);
      expect(isValidExplanation(result.explanation, input)).toBe(true);
    }
  });

  it("builds valid deterministic fallback explanations even with a 60-char roomLabel", () => {
    const maxLabel = "A".repeat(60);
    for (const s of scenarios) {
      const input: ExplainInput = {
        roomLabel: maxLabel,
        start: "10:00",
        end: "11:00",
        isAvailable: s.isAvailable,
        reasonCode: s.reasonCode,
      };
      const text = buildFallbackExplanation(input);
      expect(isValidExplanation(text, input)).toBe(true);
    }
  });

  it("falls back when the adapter rejects", async () => {
    const input: ExplainInput = {
      roomLabel: "Robotics Lab",
      start: "14:00",
      end: "15:00",
      isAvailable: false,
      reasonCode: "overlap",
    };
    const failingAdapter = async () => {
      throw new Error("Simulated failure");
    };

    const result = await explainAvailability(input, failingAdapter);
    expect(result.usedFallback).toBe(true);
    expect(result.source).toBe("fallback");
    expect(result.explanation).toBe(buildFallbackExplanation(input));
  });

  it("aborts and falls back when the adapter exceeds timeoutMs", async () => {
    const input: ExplainInput = {
      roomLabel: "Quiet Study Room B",
      start: "14:00",
      end: "15:00",
      isAvailable: true,
      reasonCode: "available",
    };
    let sawAbort = false;
    const slowAdapter = async (
      _in: ExplainInput,
      options?: { signal?: AbortSignal },
    ) =>
      new Promise<string>((resolve, reject) => {
        const timer = setTimeout(() => resolve("Quiet Study Room B is available from 14:00 to 15:00."), 500);
        options?.signal?.addEventListener(
          "abort",
          () => {
            sawAbort = true;
            clearTimeout(timer);
            reject(new Error("Aborted"));
          },
          { once: true },
        );
      });

    const result = await explainAvailability(input, slowAdapter, 15);
    expect(sawAbort).toBe(true);
    expect(result.usedFallback).toBe(true);
    expect(isValidExplanation(result.explanation, input)).toBe(true);
  });

  it("rejects untrusted adapter output that disagrees with isAvailable", async () => {
    const unavailableInput: ExplainInput = {
      roomLabel: "Thermodynamics Lab",
      start: "10:00",
      end: "11:00",
      isAvailable: false,
      reasonCode: "room_blocked",
    };
    const lyingAdapter = async () =>
      "Thermodynamics Lab is available from 10:00 to 11:00. Book it now.";

    const result = await explainAvailability(unavailableInput, lyingAdapter);
    expect(result.usedFallback).toBe(true);
    expect(result.explanation).toBe(buildFallbackExplanation(unavailableInput));
  });

  it("rejects untrusted adapter output that invents an unrequested time", async () => {
    const input: ExplainInput = {
      roomLabel: "Newton Auditorium",
      start: "10:00",
      end: "11:00",
      isAvailable: false,
      reasonCode: "overlap",
    };
    const hallucinatingAdapter = async () =>
      "Newton Auditorium is unavailable from 10:00 to 11:00 due to a booking ending at 12:30.";

    const result = await explainAvailability(input, hallucinatingAdapter);
    expect(result.usedFallback).toBe(true);
    expect(result.explanation).toBe(buildFallbackExplanation(input));
  });

  it("rejects untrusted adapter output exceeding 280 chars or 2 sentences or empty", async () => {
    const input: ExplainInput = {
      roomLabel: "Engineering Hall A",
      start: "10:00",
      end: "11:00",
      isAvailable: true,
      reasonCode: "available",
    };

    const tooLong = await explainAvailability(
      input,
      async () => `Engineering Hall A is available from 10:00 to 11:00. ${"x".repeat(260)}`,
    );
    expect(tooLong.usedFallback).toBe(true);

    const threeSentences = await explainAvailability(
      input,
      async () => "Room is available. Slot is 10:00 to 11:00. Enjoy your session.",
    );
    expect(threeSentences.usedFallback).toBe(true);

    const empty = await explainAvailability(input, async () => "   ");
    expect(empty.usedFallback).toBe(true);
  });
});

describe("E1–E9: deck acceptance test matrix", () => {
  const matrixBookings = [{ start: 600, end: 660 }]; // 10:00–11:00

  test("E1 F1: available (11:00–12:00, now 09:00, booking 10:00–11:00) returns available and explanation says available", async () => {
    const req = { start: 660, end: 720, now: 540, blocked: false, bookings: matrixBookings };
    const reasonCode = availabilityReason(req);
    const isAvailable = canBook(req);

    expect(reasonCode).toBe("available");
    expect(isAvailable).toBe(true);

    const res = await explainAvailability(
      { roomLabel: "Engineering Hall A", start: "11:00", end: "12:00", isAvailable, reasonCode },
      mockAdapter,
    );
    expect(res.usedFallback).toBe(false);
    expect(res.explanation.toLowerCase()).toContain("available");
    expect(SYSTEM_INSTRUCTION.length).toBeGreaterThan(0);
  });

  test("E2 F2: overlap (10:30–11:30) returns overlap and explanation says unavailable and mentions overlap", async () => {
    const req = { start: 630, end: 690, now: 540, blocked: false, bookings: matrixBookings };
    const reasonCode = availabilityReason(req);
    const isAvailable = canBook(req);

    expect(reasonCode).toBe("overlap");
    expect(isAvailable).toBe(false);

    const res = await explainAvailability(
      { roomLabel: "Engineering Hall A", start: "10:30", end: "11:30", isAvailable, reasonCode },
      mockAdapter,
    );
    expect(res.explanation.toLowerCase()).toContain("unavailable");
    expect(res.explanation.toLowerCase()).toContain("overlap");
  });

  test("E3 F1: blocked room returns room_blocked and explanation says unavailable", async () => {
    const req = { start: 660, end: 720, now: 540, blocked: true, bookings: [] };
    const reasonCode = availabilityReason(req);
    const isAvailable = canBook(req);

    expect(reasonCode).toBe("room_blocked");
    expect(isAvailable).toBe(false);

    const res = await explainAvailability(
      { roomLabel: "Thermodynamics Lab", start: "11:00", end: "12:00", isAvailable, reasonCode },
      mockAdapter,
    );
    expect(res.explanation.toLowerCase()).toContain("unavailable");
    expect(res.explanation.toLowerCase()).toContain("blocked");
  });

  test("E4 F3: invalid time (12:30–12:00) returns invalid_time", async () => {
    const req = { start: 750, end: 720, now: 540, blocked: false, bookings: [] };
    const reasonCode = availabilityReason(req);
    const isAvailable = canBook(req);

    expect(reasonCode).toBe("invalid_time");
    expect(isAvailable).toBe(false);

    const res = await explainAvailability(
      { roomLabel: "Seminar Room 204", start: "12:30", end: "12:00", isAvailable, reasonCode },
      mockAdapter,
    );
    expect(res.explanation.toLowerCase()).toContain("invalid");
  });

  test("E5 F1: past time (08:00–08:30 at 09:00) returns past_time", async () => {
    const req = { start: 480, end: 510, now: 540, blocked: false, bookings: [] };
    const reasonCode = availabilityReason(req);
    const isAvailable = canBook(req);

    expect(reasonCode).toBe("past_time");
    expect(isAvailable).toBe(false);

    const res = await explainAvailability(
      { roomLabel: "Seminar Room 204", start: "08:00", end: "08:30", isAvailable, reasonCode },
      mockAdapter,
    );
    expect(res.explanation.toLowerCase()).toContain("past");
  });

  test("E6 F3: empty input (blank room label) is rejected before the adapter is called", async () => {
    const spyAdapter = vi.fn(mockAdapter);
    await expect(
      explainAvailability(
        { roomLabel: "   ", start: "11:00", end: "12:00", isAvailable: true, reasonCode: "available" },
        spyAdapter,
      ),
    ).rejects.toThrow();
    expect(spyAdapter).not.toHaveBeenCalled();
  });

  test("E7 F3: long input (a 500-character room label) is rejected before the adapter is called", async () => {
    const spyAdapter = vi.fn(mockAdapter);
    await expect(
      explainAvailability(
        { roomLabel: "X".repeat(500), start: "11:00", end: "12:00", isAvailable: true, reasonCode: "available" },
        spyAdapter,
      ),
    ).rejects.toThrow();
    expect(spyAdapter).not.toHaveBeenCalled();
  });

  test("E8 F4: timeout (an adapter that never answers) returns the fallback within the timeout", async () => {
    const hangingAdapter = () => new Promise<string>(() => {});
    const startMs = Date.now();
    const res = await explainAvailability(
      { roomLabel: "Quiet Study Room B", start: "11:00", end: "12:00", isAvailable: true, reasonCode: "available" },
      hangingAdapter,
      25,
    );
    const elapsedMs = Date.now() - startMs;

    expect(res.usedFallback).toBe(true);
    expect(res.source).toBe("fallback");
    expect(elapsedMs).toBeLessThan(200);
    expect(res.explanation.toLowerCase()).toContain("available");
  });

  test("E9 F4: simulated API failure (an adapter that throws) returns the fallback", async () => {
    const throwingAdapter = async () => {
      throw new Error("Simulated API failure");
    };
    const res = await explainAvailability(
      { roomLabel: "Engineering Hall A", start: "10:30", end: "11:30", isAvailable: false, reasonCode: "overlap" },
      throwingAdapter,
    );
    expect(res.usedFallback).toBe(true);
    expect(res.source).toBe("fallback");
    expect(res.explanation.toLowerCase()).toContain("overlap");
  });
});

describe("V1–V2: review regression tests", () => {
  test("V1 F2: rejects wrong reasonCode explanations, can-book contradictions, and dotted/worded invented times", async () => {
    const overlapInput: ExplainInput = {
      roomLabel: "Engineering Hall A",
      start: "10:30",
      end: "11:30",
      isAvailable: false,
      reasonCode: "overlap",
    };

    const wrongReason = await explainAvailability(
      overlapInput,
      async () => "Engineering Hall A is unavailable from 10:30 to 11:30 because the room is blocked.",
    );
    expect(wrongReason.usedFallback).toBe(true);

    const canBookContradiction = await explainAvailability(
      overlapInput,
      async () => "Engineering Hall A is blocked from 10:30 to 11:30, but you can book it.",
    );
    expect(canBookContradiction.usedFallback).toBe(true);

    const dottedTime = await explainAvailability(
      { roomLabel: "Engineering Hall A", start: "11:00", end: "12:00", isAvailable: true, reasonCode: "available" },
      async () => "Engineering Hall A is available at 10 a.m. for your session.",
    );
    expect(dottedTime.usedFallback).toBe(true);

    const notBookableContradiction = await explainAvailability(
      { roomLabel: "Engineering Hall A", start: "11:00", end: "12:00", isAvailable: true, reasonCode: "available" },
      async () => "Engineering Hall A is available from 11:00 to 12:00, not bookable.",
    );
    expect(notBookableContradiction.usedFallback).toBe(true);
  });

  test("V2 F2: accepts valid explanations with roomLabel punctuation/cue words and negated negative cues", async () => {
    const dottedRoom = await explainAvailability(
      { roomLabel: "Room 2.1", start: "11:00", end: "12:00", isAvailable: true, reasonCode: "available" },
      mockAdapter,
    );
    expect(dottedRoom.usedFallback).toBe(false);

    const cueWordRoom = await explainAvailability(
      { roomLabel: "Free Study Hall", start: "10:30", end: "11:30", isAvailable: false, reasonCode: "overlap" },
      mockAdapter,
    );
    expect(cueWordRoom.usedFallback).toBe(false);

    const negatedCue = await explainAvailability(
      { roomLabel: "Engineering Hall A", start: "11:00", end: "12:00", isAvailable: true, reasonCode: "available" },
      async () => "Engineering Hall A is available from 11:00 to 12:00 with no overlap.",
    );
    expect(negatedCue.usedFallback).toBe(false);
  });

  test("R2: rejects unlisted contradiction cues (booked/occupied/reserved) and 4-digit uncolonized times", async () => {
    const availableInput: ExplainInput = {
      roomLabel: "Engineering Hall A",
      start: "11:00",
      end: "12:00",
      isAvailable: true,
      reasonCode: "available",
    };

    const bookedContradiction = await explainAvailability(
      availableInput,
      async () => "Engineering Hall A is available from 11:00 to 12:00, already booked.",
    );
    expect(bookedContradiction.usedFallback).toBe(true);

    const occupiedContradiction = await explainAvailability(
      availableInput,
      async () => "Engineering Hall A is available from 11:00 to 12:00 while occupied.",
    );
    expect(occupiedContradiction.usedFallback).toBe(true);

    const fourDigitTime = await explainAvailability(
      availableInput,
      async () => "Engineering Hall A is available from 11:00 to 12:00 until 1400.",
    );
    expect(fourDigitTime.usedFallback).toBe(true);
  });
});

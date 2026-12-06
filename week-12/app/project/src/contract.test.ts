import { describe, expect, it } from "vitest";
import { SAMPLE_ROOMS } from "./data/rooms";
import { evaluateContractRequest } from "./lib/checkAvailability";

const ROOM_A101 = SAMPLE_ROOMS[0];

describe("Week 12 contract — Room A-101 (T1–T8)", () => {
  it("T1: valid free interval (11:30, 60 min) -> available", () => {
    const res = evaluateContractRequest(ROOM_A101, {
      start: "11:30",
      durationMinutes: "60",
      now: "09:00",
      roomBlocked: false,
    });
    expect(res.isAvailable).toBe(true);
    expect(res.reasonCode).toBe("available");
    expect(res.message).toContain("11:30-12:30");
  });

  it("T2: overlap with B1 (10:30, 60 min) -> overlap", () => {
    const res = evaluateContractRequest(ROOM_A101, {
      start: "10:30",
      durationMinutes: "60",
      now: "09:00",
      roomBlocked: false,
    });
    expect(res.isAvailable).toBe(false);
    expect(res.reasonCode).toBe("overlap");
    expect(res.message).toContain("10:00-11:00");
  });

  it("T3: blocked room (11:30, 60 min, blocked = yes) -> room_blocked", () => {
    const res = evaluateContractRequest(ROOM_A101, {
      start: "11:30",
      durationMinutes: "60",
      now: "09:00",
      roomBlocked: true,
    });
    expect(res.isAvailable).toBe(false);
    expect(res.reasonCode).toBe("room_blocked");
  });

  it("T4: duration = 0 (11:30, 0 min) -> invalid_time", () => {
    const res = evaluateContractRequest(ROOM_A101, {
      start: "11:30",
      durationMinutes: "0",
      now: "09:00",
      roomBlocked: false,
    });
    expect(res.isAvailable).toBe(false);
    expect(res.reasonCode).toBe("invalid_time");
  });

  it("T5: duration = 121 minutes (11:30, 121 min) -> too_long", () => {
    const res = evaluateContractRequest(ROOM_A101, {
      start: "11:30",
      durationMinutes: "121",
      now: "09:00",
      roomBlocked: false,
    });
    expect(res.isAvailable).toBe(false);
    expect(res.reasonCode).toBe("too_long");
  });

  it("T6: past start time (08:00, 30 min) -> past_time", () => {
    const res = evaluateContractRequest(ROOM_A101, {
      start: "08:00",
      durationMinutes: "30",
      now: "09:00",
      roomBlocked: false,
    });
    expect(res.isAvailable).toBe(false);
    expect(res.reasonCode).toBe("past_time");
  });

  it("T7: adjacent, non-overlapping interval (13:00, 60 min touching B2 at 14:00) -> available", () => {
    const res = evaluateContractRequest(ROOM_A101, {
      start: "13:00",
      durationMinutes: "60",
      now: "09:00",
      roomBlocked: false,
    });
    expect(res.isAvailable).toBe(true);
    expect(res.reasonCode).toBe("available");
  });

  it("T8: booking data remains unchanged (still B1 and B2) after T1–T7", () => {
    const before = structuredClone(ROOM_A101.bookings);
    const inputs = [
      { start: "11:30", durationMinutes: "60", now: "09:00", roomBlocked: false },
      { start: "10:30", durationMinutes: "60", now: "09:00", roomBlocked: false },
      { start: "11:30", durationMinutes: "60", now: "09:00", roomBlocked: true },
      { start: "11:30", durationMinutes: "0", now: "09:00", roomBlocked: false },
      { start: "11:30", durationMinutes: "121", now: "09:00", roomBlocked: false },
      { start: "08:00", durationMinutes: "30", now: "09:00", roomBlocked: false },
      { start: "13:00", durationMinutes: "60", now: "09:00", roomBlocked: false },
    ];
    for (const input of inputs) {
      evaluateContractRequest(ROOM_A101, input);
    }
    expect(ROOM_A101.name).toBe("Room A-101");
    expect(ROOM_A101.bookings).toEqual(before);
    expect(ROOM_A101.bookings).toEqual([
      { start: 600, end: 660, label: "B1" },
      { start: 840, end: 900, label: "B2" },
    ]);
  });
});

describe("Week 12 contract — validation and hostile inputs", () => {
  it("rejects non-numeric, decimal, negative, and HTML/XSS duration strings as invalid_time", () => {
    for (const bad of ["abc", "-5", "12.5", "60min", "<img src=x onerror=alert(1)>", ""]) {
      const res = evaluateContractRequest(ROOM_A101, {
        start: "11:30",
        durationMinutes: bad,
        now: "09:00",
        roomBlocked: false,
      });
      expect(res.isAvailable).toBe(false);
      expect(res.reasonCode).toBe("invalid_time");
    }
  });

  it("rejects interval extending past 24:00 as invalid_time", () => {
    const res = evaluateContractRequest(ROOM_A101, {
      start: "23:30",
      durationMinutes: "60",
      now: "09:00",
      roomBlocked: false,
    });
    expect(res.isAvailable).toBe(false);
    expect(res.reasonCode).toBe("invalid_time");
  });

  it("enforces rule order: past_time beats too_long and room_blocked; too_long beats room_blocked", () => {
    expect(
      evaluateContractRequest(ROOM_A101, {
        start: "08:00",
        durationMinutes: "150",
        now: "09:00",
        roomBlocked: true,
      }).reasonCode
    ).toBe("past_time");

    expect(
      evaluateContractRequest(ROOM_A101, {
        start: "11:30",
        durationMinutes: "121",
        now: "09:00",
        roomBlocked: true,
      }).reasonCode
    ).toBe("too_long");
  });
});

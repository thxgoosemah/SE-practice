import type { AvailabilityReason } from "./booking";

export interface ExplainInput {
  roomLabel: string;
  start: string;
  end: string;
  isAvailable: boolean;
  reasonCode: AvailabilityReason;
}

export interface ExplainResult {
  explanation: string;
  usedFallback: boolean;
  source: "mock" | "fallback";
}

export type ExplainAdapter = (
  input: ExplainInput,
  options?: { signal?: AbortSignal },
) => Promise<string>;

export const DEFAULT_TIMEOUT_MS = 2500;
export const MAX_EXPLANATION_LENGTH = 280;

export const SYSTEM_INSTRUCTION = `You explain Smart Campus room availability decisions to students. Follow every rule strictly:
1. Output at most two sentences and at most 280 characters.
2. Base your explanation strictly on roomLabel, start, end, isAvailable, and reasonCode.
3. Never invent booking details, existing schedules, people, or times not present in the input.
4. Never contradict isAvailable or override reasonCode.
5. Use clear, student-friendly language.`;

const VALID_REASON_CODES = new Set<AvailabilityReason>([
  "invalid_time",
  "past_time",
  "too_long",
  "room_blocked",
  "overlap",
  "available",
]);

const HH_MM_REGEX = /^(?:(?:[01]\d|2[0-3]):[0-5]\d|24:00)$/;
const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/g;

function sanitizeRoomLabel(value: unknown): string {
  if (typeof value !== "string") {
    throw new TypeError("roomLabel must be a string.");
  }
  const cleaned = value.replace(CONTROL_CHARS_REGEX, " ").replace(/\s+/g, " ").trim();
  if (cleaned.length < 1 || cleaned.length > 60) {
    throw new RangeError("roomLabel must be 1–60 characters after trimming.");
  }
  return cleaned;
}

function validateExplainInput(input: ExplainInput): ExplainInput {
  if (!input || typeof input !== "object") {
    throw new TypeError("ExplainInput must be an object.");
  }

  const roomLabel = sanitizeRoomLabel(input.roomLabel);

  if (typeof input.start !== "string" || !HH_MM_REGEX.test(input.start)) {
    throw new RangeError("start must be in HH:MM format.");
  }
  if (typeof input.end !== "string" || !HH_MM_REGEX.test(input.end)) {
    throw new RangeError("end must be in HH:MM format.");
  }
  if (typeof input.isAvailable !== "boolean") {
    throw new TypeError("isAvailable must be a boolean.");
  }
  if (!VALID_REASON_CODES.has(input.reasonCode)) {
    throw new RangeError("reasonCode must be a valid availability reason.");
  }
  if (input.isAvailable && input.reasonCode !== "available") {
    throw new RangeError("isAvailable=true requires reasonCode='available'.");
  }
  if (!input.isAvailable && input.reasonCode === "available") {
    throw new RangeError("isAvailable=false cannot use reasonCode='available'.");
  }

  return {
    roomLabel,
    start: input.start,
    end: input.end,
    isAvailable: input.isAvailable,
    reasonCode: input.reasonCode,
  };
}

/**
 * Deterministic fallback explanation builder used when the adapter fails,
 * times out, or produces untrusted output violating the contract.
 */
export function buildFallbackExplanation(input: ExplainInput): string {
  const safe = validateExplainInput(input);
  const { roomLabel, start, end, reasonCode } = safe;

  switch (reasonCode) {
    case "available":
      return `${roomLabel} is available from ${start} to ${end}. The requested slot passes all booking rules.`;
    case "invalid_time":
      return `${roomLabel} is unavailable for ${start} to ${end} because the time interval is invalid. Start time must be earlier than end time.`;
    case "past_time":
      return `${roomLabel} is unavailable for ${start} to ${end} because the start time is in the past. Choose a future start time.`;
    case "too_long":
      return `${roomLabel} is unavailable from ${start} to ${end} because the duration exceeds the 120-minute limit. Shorten the requested slot.`;
    case "room_blocked":
      return `${roomLabel} is currently blocked and unavailable from ${start} to ${end}. Please select a different room.`;
    case "overlap":
      return `${roomLabel} is unavailable from ${start} to ${end} because it overlaps an existing booking. Touching endpoints are allowed.`;
  }
}

function normalizeModelText(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const normalized = raw.replace(CONTROL_CHARS_REGEX, " ").replace(/\s+/g, " ").trim();
  return normalized.length > 0 ? normalized : null;
}

const REASON_CUE_RULES: Record<
  Exclude<AvailabilityReason, "available">,
  { required: RegExp; forbidden: RegExp }
> = {
  invalid_time: {
    required: /\b(invalid|interval|start time|before the end)\b/,
    forbidden: /\b(blocked|overlap|overlaps|overlapping|120[- ]?min(?:ute|utes)?|too long|exceed|exceeds|in the past)\b/,
  },
  past_time: {
    required: /\b(past|earlier)\b/,
    forbidden: /\b(invalid|blocked|overlap|overlaps|overlapping|120[- ]?min(?:ute|utes)?|too long|exceed|exceeds)\b/,
  },
  too_long: {
    required: /\b(120[- ]?min(?:ute|utes)?|duration|too long|exceed|exceeds|shorter)\b/,
    forbidden: /\b(invalid|blocked|overlap|overlaps|overlapping|in the past)\b/,
  },
  room_blocked: {
    required: /\bblocked\b/,
    forbidden: /\b(invalid|overlap|overlaps|overlapping|120[- ]?min(?:ute|utes)?|too long|exceed|exceeds|in the past)\b/,
  },
  overlap: {
    required: /\b(overlap|overlaps|overlapping|conflict|conflicts)\b/,
    forbidden: /\b(invalid|blocked|120[- ]?min(?:ute|utes)?|too long|exceed|exceeds|in the past)\b/,
  },
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function maskRoomLabel(text: string, roomLabel: string): string {
  const safeLabel = normalizeModelText(roomLabel);
  if (!safeLabel) return text;
  const pattern = new RegExp(escapeRegExp(safeLabel), "gi");
  return text.replace(pattern, "ROOM");
}

/**
 * Validates untrusted adapter output against length, sentence count,
 * decision agreement, reasonCode alignment, and unrequested time mentions.
 */
export function isValidExplanation(text: string, input: ExplainInput): boolean {
  const trimmed = text.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_EXPLANATION_LENGTH) {
    return false;
  }

  const sanitizedForChecks = maskRoomLabel(trimmed, input.roomLabel);

  const sentences = sanitizedForChecks
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (sentences.length === 0 || sentences.length > 2) {
    return false;
  }

  // Reject any time expression not present in the request (start / end).
  const timeMentions = sanitizedForChecks.match(/\b\d{1,2}:\d{2}\b/g) ?? [];
  for (const mention of timeMentions) {
    if (mention !== input.start && mention !== input.end) {
      return false;
    }
  }
  if (
    /\b\d{1,2}(?::\d{2})?\s?(?:a\.m\.|p\.m\.|am|pm)\b/i.test(sanitizedForChecks) ||
    /\b(?:[01]\d|2[0-3])[0-5]\d\b|\b2400\b/.test(sanitizedForChecks) ||
    /\b(?:noon|midnight|o'clock)\b/i.test(sanitizedForChecks)
  ) {
    return false;
  }

  const lower = sanitizedForChecks.toLowerCase();
  const negativeCue =
    /\b(unavailable|not available|isn't available|not free|isn't free|not bookable|isn't bookable|cannot|can't|closed|blocked|booked|reserved|occupied|taken|overlap|overlaps|overlapping|conflict|conflicts|invalid|past|too long|exceeds|rejected)\b/;

  if (input.isAvailable) {
    if (!/\b(available|free)\b/.test(lower)) return false;
    const withoutNegatedBlockers = lower.replace(
      /\b(?:no|not|without)\s+(?:invalid|past|too long|blocked|overlaps?|conflicts?)\b/g,
      "",
    );
    if (negativeCue.test(withoutNegatedBlockers)) return false;
  } else {
    const withoutNegated = lower.replace(/\b(?:not|never)\s+(available|free|bookable)\b/g, "");
    if (/\b(available|free|bookable|can be booked|can book|open for booking)\b/.test(withoutNegated)) {
      return false;
    }
    if (!negativeCue.test(lower)) return false;

    if (input.reasonCode !== "available") {
      const rule = REASON_CUE_RULES[input.reasonCode];
      if (!rule.required.test(lower) || rule.forbidden.test(lower)) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Local mock adapter simulating an asynchronous explanation generator.
 * Makes no network calls and requires no credentials.
 */
export async function mockAdapter(
  input: ExplainInput,
  options?: { signal?: AbortSignal },
): Promise<string> {
  const safe = validateExplainInput(input);

  if (options?.signal?.aborted) {
    throw new Error("Mock explanation request aborted.");
  }

  await new Promise<void>((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(new Error("Mock explanation request aborted."));
    };
    const timer = setTimeout(() => {
      options?.signal?.removeEventListener("abort", onAbort);
      resolve();
    }, 40);
    options?.signal?.addEventListener("abort", onAbort, { once: true });
  });

  const { roomLabel, start, end, reasonCode } = safe;
  switch (reasonCode) {
    case "available":
      return `${roomLabel} is available for booking from ${start} to ${end}. The requested time passes all room checks.`;
    case "invalid_time":
      return `${roomLabel} is unavailable for ${start} to ${end} because the interval is invalid. Make sure the start time is before the end time.`;
    case "past_time":
      return `${roomLabel} is unavailable for ${start} to ${end} because the start time is in the past. Pick a time later than the current time.`;
    case "too_long":
      return `${roomLabel} is unavailable from ${start} to ${end} because requests cannot exceed 120 minutes. Try a shorter booking window.`;
    case "room_blocked":
      return `${roomLabel} is unavailable from ${start} to ${end} because this room is currently blocked. Please choose a different room.`;
    case "overlap":
      return `${roomLabel} is unavailable from ${start} to ${end} due to an overlap with an existing booking. Adjacent slots that only touch at endpoints are allowed.`;
  }
}

/**
 * Generates an optional natural-language explanation for a deterministic
 * availability check, enforcing input/output validation, timeouts, and fallback.
 */
export async function explainAvailability(
  input: ExplainInput,
  adapter: ExplainAdapter = mockAdapter,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<ExplainResult> {
  const safeInput = validateExplainInput(input);
  const fallbackText = buildFallbackExplanation(safeInput);

  const effectiveTimeoutMs =
    typeof timeoutMs === "number" && Number.isFinite(timeoutMs) && timeoutMs > 0
      ? timeoutMs
      : DEFAULT_TIMEOUT_MS;

  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error("Explanation adapter timed out."));
    }, effectiveTimeoutMs);
  });

  try {
    const rawOutput = await Promise.race([
      Promise.resolve().then(() => adapter(safeInput, { signal: controller.signal })),
      timeoutPromise,
    ]);
    const normalized = normalizeModelText(rawOutput);
    if (normalized !== null && isValidExplanation(normalized, safeInput)) {
      return {
        explanation: normalized,
        usedFallback: false,
        source: "mock",
      };
    }
  } catch {
    // Fall back deterministically on adapter error, timeout, or invalid output.
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer);
    }
  }

  return {
    explanation: fallbackText,
    usedFallback: true,
    source: "fallback",
  };
}

import { parseTime } from "./time";

export interface RawContractRequest {
  start: string;
  durationMinutes: string | number;
  now: string;
  roomBlocked: boolean;
}

export type ValidationResult =
  | {
      ok: true;
      startMin: number;
      durationMin: number;
      endMin: number;
      nowMin: number;
      roomBlocked: boolean;
    }
  | {
      ok: false;
      reasonCode: "invalid_time";
      message: string;
    };

/**
 * Parse a whole-number duration string or number strictly.
 * Rejects decimals, trailing text (e.g. "60min"), empty strings, and HTML/script strings.
 */
export function parseWholeMinutes(value: string | number): number {
  if (typeof value === "number") {
    return Number.isInteger(value) ? value : NaN;
  }
  const trimmed = value.trim();
  if (!/^-?\d+$/.test(trimmed)) return NaN;
  return Number(trimmed);
}

/**
 * Deterministic input validation (Rule 1 of the Week 12 contract):
 * validates `start` (HH:MM), `now` (HH:MM), whole-number `durationMinutes` > 0,
 * and `end = start + durationMinutes <= 1440` (24:00).
 */
export function validateContractInput(
  raw: RawContractRequest
): ValidationResult {
  const startMin = parseTime(raw.start);
  const nowMin = parseTime(raw.now);
  const durationMin = parseWholeMinutes(raw.durationMinutes);

  if (
    Number.isNaN(startMin) ||
    Number.isNaN(nowMin) ||
    Number.isNaN(durationMin) ||
    durationMin <= 0
  ) {
    return {
      ok: false,
      reasonCode: "invalid_time",
      message: "Enter a duration from 1 to 120 minutes.",
    };
  }

  const endMin = startMin + durationMin;
  if (endMin > 1440) {
    return {
      ok: false,
      reasonCode: "invalid_time",
      message: "Enter a duration from 1 to 120 minutes.",
    };
  }

  return {
    ok: true,
    startMin,
    durationMin,
    endMin,
    nowMin,
    roomBlocked: Boolean(raw.roomBlocked),
  };
}

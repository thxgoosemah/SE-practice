import type { CheckInput, CheckResult, ContractResult, Room } from "../types";
import { availabilityReason, getBookingIssue, type AvailabilityReason } from "../booking";
import { fmtTime } from "./time";
import { validateContractInput, type RawContractRequest } from "./validation";

/**
 * Pure availability check implementing SC1–SC6 / AC1–AC5.
 * Never mutates the room's bookings.
 */
export function checkAvailability(input: CheckInput): CheckResult {
  const { room, currentTimeMin, startMin, endMin } = input;
  const issue = getBookingIssue({
    start: startMin,
    end: endMin,
    now: currentTimeMin,
    blocked: room.blocked,
    bookings: room.bookings,
  });

  if (issue?.kind === "interval") {
    return {
      decision: "invalid",
      isAvailable: false,
      reasonCode: "invalid_time",
      reason: "Enter a duration from 1 to 120 minutes.",
    };
  }
  if (issue?.kind === "past") {
    return {
      decision: "invalid",
      isAvailable: false,
      reasonCode: "past_time",
      reason: "Choose a start time later than now.",
    };
  }
  if (issue?.kind === "duration") {
    return {
      decision: "invalid",
      isAvailable: false,
      reasonCode: "too_long",
      reason: "A booking can last at most 120 minutes.",
    };
  }
  if (issue?.kind === "blocked") {
    return {
      decision: "unavailable",
      isAvailable: false,
      reasonCode: "room_blocked",
      reason: `${room.name} is blocked.`,
    };
  }
  if (issue?.kind === "overlap") {
    const { conflict } = issue;
    return {
      decision: "unavailable",
      isAvailable: false,
      reasonCode: "overlap",
      reason: `Overlaps the booking ${fmtTime(conflict.start)}-${fmtTime(conflict.end)}.`,
      conflict,
    };
  }

  return {
    decision: "available",
    isAvailable: true,
    reasonCode: "available",
    reason: `${room.name} is available ${fmtTime(startMin)}-${fmtTime(endMin)}.`,
  };
}

/**
 * Evaluate the Week 12 contract from raw UI inputs (start, durationMinutes, now, roomBlocked).
 */
export function evaluateContractRequest(
  room: Room,
  raw: RawContractRequest
): ContractResult {
  const validated = validateContractInput(raw);
  if (!validated.ok) {
    return {
      isAvailable: false,
      reasonCode: validated.reasonCode,
      message: validated.message,
      decision: "invalid",
    };
  }

  const effectiveRoom: Room = { ...room, blocked: validated.roomBlocked };
  const res = checkAvailability({
    room: effectiveRoom,
    currentTimeMin: validated.nowMin,
    startMin: validated.startMin,
    endMin: validated.endMin,
  });
  const reasonCode: AvailabilityReason =
    res.reasonCode ??
    availabilityReason({
      start: validated.startMin,
      end: validated.endMin,
      now: validated.nowMin,
      blocked: validated.roomBlocked,
      bookings: room.bookings,
    });

  return {
    isAvailable: res.decision === "available",
    reasonCode,
    message: res.reason,
    decision: res.decision,
    conflict: res.conflict,
  };
}

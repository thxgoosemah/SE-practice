export type Booking = { start: number; end: number };

type BookingInput = {
  start: number;
  end: number;
  now: number;
  blocked: boolean;
  bookings: readonly Booking[];
};

export type AvailabilityReason =
  | "invalid_time"
  | "past_time"
  | "too_long"
  | "room_blocked"
  | "overlap"
  | "available";

type BookingIssue =
  | { kind: "interval" | "past" | "duration" | "blocked" }
  | { kind: "overlap"; conflict: Booking };

// Shared pure availability validation implementing AC1–AC5.
export function getBookingIssue({
  start, end, now, blocked, bookings,
}: BookingInput): BookingIssue | null {
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    !Number.isFinite(now) ||
    !Number.isInteger(start) ||
    !Number.isInteger(end) ||
    !Number.isInteger(now) ||
    !(start >= 0 && end <= 1440 && start < end) ||
    !(now >= 0 && now <= 1440)
  ) {
    return { kind: "interval" };
  }
  if (start <= now) return { kind: "past" };
  if (end - start > 120) return { kind: "duration" };
  if (blocked) return { kind: "blocked" };

  const conflict = bookings.find((b) => start < b.end && end > b.start);
  if (conflict) return { kind: "overlap", conflict };
  return null;
}

export function availabilityReason(input: BookingInput): AvailabilityReason {
  const issue = getBookingIssue(input);
  if (issue === null) return "available";
  switch (issue.kind) {
    case "interval":
      return "invalid_time";
    case "past":
      return "past_time";
    case "duration":
      return "too_long";
    case "blocked":
      return "room_blocked";
    case "overlap":
      return "overlap";
  }
}

export function canBook({ start, end, now, blocked, bookings }: {
  start: number;
  end: number;
  now: number;
  blocked: boolean;
  bookings: readonly Booking[];
}): boolean {
  return availabilityReason({ start, end, now, blocked, bookings }) === "available";
}

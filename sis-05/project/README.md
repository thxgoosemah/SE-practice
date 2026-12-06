# Smart Campus Room Availability Checker

A read-only React + TypeScript web application (Vite) that lets a student check whether a fictional campus room is free for a requested 24-hour time slot and request a short plain-language explanation of the decision.

## Repository Layout

This folder (`sis-05/project/`) contains the Vitest test runner configuration at the top level and the Vite + React application inside `project/`:

- `package.json`, `package-lock.json` — Vitest test runner (`npm test`)
- `AGENTS.md` — coding-agent instructions and safety boundaries
- `project/package.json`, `project/package-lock.json` — React, TypeScript, and Vite dependencies and scripts
- `project/src/booking.ts` — pure booking rules (`getBookingIssue`, `availabilityReason`, `canBook`)
- `project/src/lib/checkAvailability.ts` — UI-facing decision wrapper (`checkAvailability`)
- `project/src/lib/time.ts` — 24-hour time formatting and parsing helpers (`fmtTime`, `parseTime`, `nowHHMM`)
- `project/src/explain.ts` — optional explanation wrapper (`explainAvailability`), deterministic fallback (`buildFallbackExplanation`), guardrail validator (`isValidExplanation`), and local `mockAdapter`
- `project/src/data/rooms.ts` — fictional sample rooms (`SAMPLE_ROOMS`)
- `project/src/App.tsx`, `project/src/components/` — React UI components
- `project/src/booking.test.ts`, `project/src/explain.test.ts` — Vitest test suites

## Setup

Install dependencies for both the test runner and the Vite app:

```bash
# 1. From sis-05/project/
npm install

# 2. From sis-05/project/project/
cd project
npm install
```

No `.env` file, database, login, or external API key is required. All data is fictional and explanations run locally via `mockAdapter` with a deterministic fallback.

## Commands

Run tests from `sis-05/project/`:

```bash
npm test
```

Run app development, type-check, or production build from `sis-05/project/project/`:

```bash
npm run dev
./node_modules/.bin/tsc --noEmit
npm run build
npm run preview
```

## Acceptance Rules

1. Reject `start >= end`, invalid bounds outside `00:00–24:00`, and requests at or before current time (`start <= now`).
2. Enforce a maximum duration of 120 minutes.
3. Reject blocked rooms.
4. Reject overlapping bookings while allowing touching endpoints.
5. Keep checks strictly read-only without mutating room booking data.

# AGENTS.md — Smart Campus Room Availability Checker

Instructions for any coding agent working in `sis-05/project/`. Read this file before changing anything.

## Purpose

This project is a read-only React + TypeScript web application (Vite + Vitest) that checks whether a fictional campus room is available for a requested time slot and provides a guarded plain-language explanation. Use fictional rooms and fake bookings only; no real student or campus data.

## Architecture

- `package.json`: top-level Vitest test runner (`npm test`).
- `project/package.json`: Vite + React + TypeScript application scripts and dependencies.
- `project/src/booking.ts`: pure availability rules (`getBookingIssue`, `availabilityReason`, `canBook`).
- `project/src/lib/checkAvailability.ts`: maps booking issues into UI `CheckResult` messages.
- `project/src/lib/time.ts`: 24-hour time conversion helpers (`fmtTime`, `parseTime`, `nowHHMM`).
- `project/src/explain.ts`: guarded explanation pipeline (`explainAvailability`, `buildFallbackExplanation`, `isValidExplanation`, `mockAdapter`).
- `project/src/data/rooms.ts`: fictional room fixtures (`SAMPLE_ROOMS`).
- `project/src/App.tsx` & `project/src/components/`: React UI components (`BookingForm`, `DecisionPanel`, `RoomSelector`, `RoomTimeline`).
- `project/src/booking.test.ts` & `project/src/explain.test.ts`: Vitest unit test suites.

## Setup

1. Run `npm install` in `sis-05/project/` to install Vitest.
2. Run `npm install` in `sis-05/project/project/` to install React, Vite, and TypeScript.
3. No `.env`, login, database, or external API credentials are needed or allowed.

## Safe commands

All commands below exist in the repository:

- Run all unit tests (from `sis-05/project/`): `npm test`
- Type-check TypeScript (from `sis-05/project/project/`): `./node_modules/.bin/tsc --noEmit`
- Build production bundle (from `sis-05/project/project/`): `npm run build`
- Start local dev server (from `sis-05/project/project/`): `npm run dev`
- Preview built bundle (from `sis-05/project/project/`): `npm run preview`

## Coding conventions

- Keep TypeScript `strict` mode clean (`noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`).
- Keep `project/src/booking.ts` and `project/src/lib/checkAvailability.ts` pure: never mutate `room.bookings`.
- Use 24-hour integer minutes from midnight (`0..1440`) as the canonical internal representation.
- Keep `explainAvailability` strictly read-only and never allow explanation output to override `canBook` or `reasonCode`.

## Test expectations

- Enforce AC1–AC5: reject `start >= end` and past requests (`start <= now`); enforce max 120-minute duration; reject blocked rooms; reject overlaps while allowing touching endpoints; never mutate booking data.
- All Vitest tests (`npm test`) and the TypeScript build (`npm run build`) must pass before proposing any change for acceptance.
- New bug fixes or risk mitigations should include a targeted unit test that reproduces the failure before the fix.

## Forbidden actions

- Never commit or store secrets, API keys, tokens, passwords, or `.env` files.
- Never deploy or publish to production.
- Never run destructive commands such as `rm -rf`, `git reset --hard`, `git push --force`, or deleting repository history/files without explicit human approval.
- Never add, upgrade, or change dependencies (`npm install <pkg>`, `package.json`, or lockfiles) without explicit human review and approval.
- Never merge changes or pull requests without a human review gate and explicit human approval.

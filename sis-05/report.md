# SIS #05 — Report

**Name:**
> **TODO(HUMAN):** Fill in your full name as in the university register.
**Group:**
> **TODO(HUMAN):** Fill in your timetable group code.
**Date:**
> **TODO(HUMAN):** Fill in the submission date (e.g., 2026-12-05).

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup and the project

| | |
| --- | --- |
| Project (name, and what it does in one line) | Smart Campus Room Availability Checker — a read-only React + TypeScript web app that checks whether a campus room is free for a requested time slot and explains the decision. |
| Language and stack | TypeScript 5.6 (strict), React 18.3, Vite 5.4, Vitest 3.2.4 |
| Where it comes from (my own / Smart Campus / other: say what) | Smart Campus (continued from Week 10/11 practice, freshly audited and modified for SIS #05) |
| Baseline commit — the project brought in unchanged (§3 of the README) | `7089184` |
| Assistant (tool) | Antigravity |
| Exact model (with its version, or `not displayed`) | Gemini 4 Hydrogen (High) |
| Where I ran the commands (my computer / Codespace / Bolt terminal / …) | Local Windows workstation (PowerShell via Antigravity terminal) |

---

## 2. Task 1 — baseline and context

### 2.1 Repository map

Real paths in `project/`.

| Part | Where (paths) and what it does |
| --- | --- |
| Entry points | `project/index.html` (HTML shell); `project/src/main.tsx` (React root mount); `project/src/App.tsx` (main UI state and handlers); `project/src/booking.ts` (`canBook`, `availabilityReason`, `getBookingIssue`); `project/src/explain.ts` (`explainAvailability`, `mockAdapter`, `isValidExplanation`) |
| Modules | `project/src/lib/checkAvailability.ts` (maps `getBookingIssue` to UI `CheckResult`); `project/src/lib/time.ts` (`fmtTime`, `parseTime`, `nowHHMM`); `project/src/data/rooms.ts` (`SAMPLE_ROOMS` fictional fixtures); `project/src/types.ts` (domain types); `project/src/components/BookingForm.tsx`, `DecisionPanel.tsx`, `RoomSelector.tsx`, `RoomTimeline.tsx`; `project/src/index.css` |
| Dependencies (and where they are declared) | `package.json` (`devDependencies`: `vitest ^3.2.4`) with `package-lock.json`; `project/package.json` (`dependencies`: `react ^18.3.1`, `react-dom ^18.3.1`; `devDependencies`: `typescript ^5.6.3`, `vite ^5.4.10`, `@vitejs/plugin-react ^4.3.3`, `@types/react ^18.3.12`, `@types/react-dom ^18.3.1`) with `project/package-lock.json` |
| Tests | `project/src/booking.test.ts` (24 Vitest tests for AC1–AC5); `project/src/explain.test.ts` (29 Vitest tests for `availabilityReason`, `explainAvailability`, `isValidExplanation`, `mockAdapter`) |
| Build / run scripts | `package.json`: `test` (`vitest run`); `project/package.json`: `dev` (`vite`), `build` (`tsc -b && vite build`), `preview` (`vite preview`) |

### 2.2 Commands

At least three. **Kind:** `test`, `lint`, `type`, `build` or `run`. **Exists:** `yes` / `no`.
**Result:** `pass`, `fail`, `missing` or `not run` (say why in the note).

| Command | Kind | Exists | Result | Note |
| --- | --- | --- | --- | --- |
| `npm test` (in `sis-05/project/`) | test | yes | pass | Vitest v3.2.4 ran 2 files, 53 tests passed (53) |
| `.\node_modules\.bin\tsc --noEmit` (in `sis-05/project/project/`) | type | yes | pass | Exited 0 with no errors; no `typecheck` npm script is defined in `package.json` |
| `npm run build` (in `sis-05/project/project/`) | build | yes | pass | `tsc -b && vite build` built `dist/` in 455ms outside sandbox (hit `EPERM` on `tsconfig.tsbuildinfo` inside Windows sandbox) |
| `npm run lint` | lint | no | missing | No linter script or ESLint/Biome config exists in either `package.json` |
| `npm run dev` (in `sis-05/project/project/`) | run | yes | not run | Interactive Vite dev server was not launched; production bundle verified via `npm run build` |

### 2.3 Baseline output

The **real** output of the baseline test run (or of running the program, if there were no tests):

```text
> test
> vitest run


 RUN  v3.2.4 D:/MyFiles/Study/SE/practices/SE-practice/sis-05/project

 ✓ project/src/booking.test.ts (24 tests) 3ms
 ✓ project/src/explain.test.ts (29 tests) 757ms
   ✓ explainAvailability — mock adapter, fallback, and output guardrails > produces valid mock explanations for all six reason codes  300ms

 Test Files  2 passed (2)
      Tests  53 passed (53)
   Start at  11:03:16
   Duration  1.44s (transform 184ms, setup 0ms, collect 264ms, tests 760ms, environment 0ms, prepare 452ms)
```

### 2.4 Weaknesses and missing checks

At least three. **Evidence:** a file and line, or a command and its output. **Kind:** `fact` (you saw
it) or `assumption` (not yet shown).

| # | Weakness or missing check | Evidence | Kind |
| --- | --- | --- | --- |
| 1 | `project/` has no `README.md` and `AGENTS.md` lacks required sections and points to wrong paths (`src/booking.ts` instead of `project/src/booking.ts`). | `python tests/check_sis.py`: `FAIL P1`, `FAIL P4`, `FAIL P5`; `sis-05/project/AGENTS.md` lines 9–10 | fact |
| 2 | Core source files `booking.ts` and `src/lib/` were excluded from baseline commit `7089184` by root `.gitignore`, and `node_modules/` exists inside `project/`. | `git status --ignored -s sis-05/` (`!! sis-05/project/project/src/booking.ts`, `!! sis-05/project/project/src/lib/`); `check_sis.py` `FAIL P2` | fact |
| 3 | `parseTime("24:00")` returns `NaN` even though the UI and validation messages advertise `00:00–24:00` (minute 1440). | `sis-05/project/project/src/lib/time.ts` line 15 (`h > 23`) vs `BookingForm.tsx` line 69 and `checkAvailability.ts` line 24 | fact |
| 4 | `App.tsx` evaluates the availability rules twice on submit (`canBook` + `availabilityReason` and then `checkAvailability`), duplicating orchestration in the UI handler. | `sis-05/project/project/src/App.tsx` lines 70–77 | fact |
| 5 | No linter, no CI workflow, and no UI/component tests cover `App.tsx` or `components/*.tsx`. | `sis-05/project/package.json` lines 1–8, `sis-05/project/project/package.json` lines 6–10, and `npm test` output (only 2 unit test files) | fact |
| 6 | `isValidExplanation` splits sentences on `/[.!?]+/`, which could miscount sentences if text contains decimal numbers or abbreviations not inside `roomLabel`. | `sis-05/project/project/src/explain.ts` lines 169–175 (not yet tested with abbreviations in adapter output) | assumption |

### 2.5 Acceptance criteria

Three to five things that must still be true after every change, and how you check each one.

| ID | Must remain true | How I check it (a test, a command, a step) |
| --- | --- | --- |
| AC1 | Reject `start >= end`, out-of-range/non-integer times, and requests at or before current time (`start <= now`). | `npm test` in `sis-05/project/` (`booking.test.ts` AC1 & T02–T05 cases pass) |
| AC2 | Enforce the maximum allowed booking duration of 120 minutes. | `npm test` in `sis-05/project/` (`booking.test.ts` AC2 cases pass) |
| AC3 | Reject any request when `room.blocked` is `true`. | `npm test` in `sis-05/project/` (`booking.test.ts` AC3 cases pass) |
| AC4 | Reject overlapping bookings while allowing requests touching at an endpoint (`start == b.end` or `end == b.start`). | `npm test` in `sis-05/project/` (`booking.test.ts` AC4 & `BUG-A` cases pass) |
| AC5 | Return availability decisions and explanations without mutating booking arrays, keeping TypeScript types and production build clean. | `npm test` (`booking.test.ts` `BUG-B`, `explain.test.ts`) + `.\node_modules\.bin\tsc --noEmit` + `npm run build` in `sis-05/project/project/` |

---

## 3. Task 2 — agent instructions

### 3.1 The file and how the assistant reads it

| | |
| --- | --- |
| File (`project/AGENTS.md` or `project/CLAUDE.md`) | `project/AGENTS.md` |
| Created or improved? | Improved (expanded from the baseline 37-line file to cover all seven required topics, correct `project/src/` paths, and all forbidden actions) |
| Does the assistant load it by itself? (`yes` / `no, I pasted it` / `not sure, I pasted it`) | `yes` (read directly from `sis-05/project/AGENTS.md` on disk by the Antigravity agent before editing) |

### 3.2 What it covers

Where each topic is in the file (the heading, or the line).

| Topic | Where in the file |
| --- | --- |
| Purpose | `## Purpose` (lines 5–7) |
| Architecture | `## Architecture` (lines 9–19) |
| Setup | `## Setup` (lines 21–25) |
| Safe commands | `## Safe commands` (lines 27–35) |
| Coding conventions | `## Coding conventions` (lines 37–42) |
| Test expectations | `## Test expectations` (lines 44–48) |
| Forbidden actions | `## Forbidden actions` (lines 50–56) |

---

## 4. Task 3 — a focused pattern decision

### 4.1 The maintainability problem

<!-- One problem: the file and lines, and why it makes the code harder to change. Write below this line -->
In `project/src/App.tsx` lines 63–91 (`handleSubmit`), UI submission handling is coupled with redundant calls to the domain rules: it calls `canBook(bookingInput)` (line 70), `availabilityReason(bookingInput)` (line 71), and `checkAvailability(...)` (line 72), then reconciles `isAvailable` with `res.decision` in lines 79–84. Every change to how availability decisions or reasons map to UI state touches `App.tsx` in addition to `booking.ts` and `checkAvailability.ts`.

### 4.2 The pattern I evaluated

<!-- Strategy, Adapter, or another you can name; what it would change for this problem. Write below this line -->
I evaluated the **Strategy** pattern (defining a `BookingRuleStrategy` interface with separate rule objects for interval, past, duration, blocked, and overlap checks) and an **Adapter** class wrapping `booking.ts` for `App.tsx`. A Strategy list would decouple individual AC1–AC4 checks so rules could be reordered or swapped dynamically at runtime, while an Adapter class would hide `canBook`/`availabilityReason`/`checkAvailability` behind an object wrapper.

### 4.3 My decision, before and after

**Decision:** not warranted

<!-- Why, and the structure before and after (functions, modules, or a diagram in a code block). Write below this line -->
Adding a Strategy hierarchy or Adapter class is not warranted here: `getBookingIssue` in `project/src/booking.ts` (lines 24–43) is only 20 lines of pure code with a fixed, specification-mandated rule precedence (`interval` -> `past` -> `duration` -> `blocked` -> `overlap` verified by `explain.test.ts` lines 15–61). Introducing strategy objects or adapter classes would make the codebase longer and harder to trace without solving a real extension axis (note that `project/src/explain.ts` already uses a lightweight function-type `ExplainAdapter` where runtime swapping actually exists).

Before and after structure (unchanged):
```text
App.tsx (handleSubmit)
  ├── booking.ts: canBook(), availabilityReason() -> getBookingIssue()
  └── lib/checkAvailability.ts: checkAvailability() -> getBookingIssue() -> CheckResult
```
The simpler future cleanup, if `checkAvailability` is later extended, is to return `reasonCode` directly from `checkAvailability` rather than adding a design-pattern abstraction.

### 4.4 The acceptance criteria still hold

The real output of the same checks, run after the decision:

```text
> test
> vitest run


 RUN  v3.2.4 D:/MyFiles/Study/SE/practices/SE-practice/sis-05/project

 ✓ project/src/booking.test.ts (24 tests) 15ms
 ✓ project/src/explain.test.ts (29 tests) 772ms

 Test Files  2 passed (2)
      Tests  53 passed (53)
   Start at  11:05:45
   Duration  3.18s (transform 394ms, setup 0ms, collect 592ms, tests 787ms, environment 1ms, prepare 1.55s)
```
Type-check (`.\node_modules\.bin\tsc --noEmit` in `sis-05/project/project/`): exited with code 0.

---

## 5. Task 4 — read-only AI risk review

### 5.1 The review

How you made sure the assistant could not modify files, and what it was given:

<!-- Write below this line -->
I delegated the review to Antigravity's read-only `research` subagent (`7fe6f639-e672-48bb-9f4c-eb4328f3abb0`), which runs in a read-only sandbox with no write, edit, or mutating shell tools. It was given the `sis-05/project/` directory path (`AGENTS.md`, `README.md`, `package.json`, `project/package.json`, and `project/src/`). Running `git status --short sis-05/` before and after the subagent returned the exact same file list, confirming zero modifications.

What you sent, exactly:

```text
Perform a strictly READ-ONLY risk review of `D:\MyFiles\Study\SE\practices\SE-practice\sis-05\project`.
Rules:
1. You must NOT modify, create, or delete any files.
2. Do NOT invent or fabricate test results, command outputs, file paths, or line numbers.
3. Inspect `sis-05/project/AGENTS.md`, `sis-05/project/README.md`, `sis-05/project/package.json`, `sis-05/project/project/package.json`, and the source files under `sis-05/project/project/src/`.
4. Propose 6-8 candidate risks spanning at least three of these categories: correctness, maintainability, security, dependency, agent operations.
5. For each candidate risk, state: Category, File and line numbers you read, What the issue is (cause -> event -> consequence), and How to verify it. Keep the response concise and structured.
```

The answer, pasted unedited:

```text
Read-only risk review of `D:\MyFiles\Study\SE\practices\SE-practice\sis-05\project` (8 candidate risks across `correctness`, `security`, `maintainability`, `dependency`, and `agent operations`). No files were modified, created, or deleted.

Risk 1: End-of-day `24:00` (`1440`) parsing and formatting mismatch
- **Category:** `correctness`
- **Files & lines:**
  - `sis-05/project/project/src/lib/time.ts`: lines 2–7 (`fmtTime`), lines 10–17 (`parseTime`)
  - `sis-05/project/project/src/components/BookingForm.tsx`: lines 33–57, 68–71
  - `sis-05/project/project/src/components/RoomTimeline.tsx`: lines 58–64
  - `sis-05/project/project/src/lib/checkAvailability.ts`: lines 20–26, 59–62
- **Issue:** `parseTime` rejects hours `> 23` (line 15) and `<input type="time">` in `BookingForm.tsx` cannot enter `24:00`, while `fmtTime` wraps `Math.floor(clamped / 60) % 24` (line 4) -> calling `parseTime("24:00")` returns `NaN` (failing `booking.ts` validation as `invalid_time`) and `fmtTime(1440)` returns `"00:00"` -> end-of-day intervals ending at `24:00` (`1440`), which `booking.ts` (line 32), `explain.ts` (line 41), `README.md` (line 54), and UI copy claim to support, fail to parse from `"24:00"` and render as `"00:00"` on the `RoomTimeline` axis (line 61) and `checkAvailability` messages (line 61).
- **How to verify:** Add a Vitest unit test checking `parseTime("24:00") === 1440` and `fmtTime(1440) === "24:00"`, and run `npm test` from `sis-05/project/`.

Risk 2: Unvalidated `now` parameter silently bypasses past-time check (`AC1`)
- **Category:** `correctness`
- **Files & lines:**
  - `sis-05/project/project/src/booking.ts`: lines 24–37 (`getBookingIssue`)
  - `sis-05/project/project/src/App.tsx`: lines 60–77 (`handleSubmit`)
- **Issue:** `getBookingIssue` validates `Number.isFinite` and `Number.isInteger` for `start` and `end` (lines 27–35), but never validates `now` before evaluating `if (start <= now) return { kind: "past" };` (line 36) -> if `now` is `NaN` (such as when `parseTime(currentTime)` in `App.tsx` line 60 returns `NaN`) or `-Infinity`, `start <= now` evaluates to `false` -> the past-time rule (`AC1`) is bypassed and `canBook`/`checkAvailability` can report `"available"` despite an invalid current time.
- **How to verify:** Run a Vitest test calling `canBook({ start: 600, end: 660, now: NaN, blocked: false, bookings: [] })` and `availabilityReason(...)` via `npm test` from `sis-05/project/`.

Risk 3: Guardrail bypasses and pre-check masking hole in `isValidExplanation`
- **Category:** `security` (also `correctness`)
- **Files & lines:**
  - `sis-05/project/project/src/explain.ts`: lines 44–53 (`sanitizeRoomLabel`), 120–144 (`REASON_CUE_RULES`), 150–155 (`maskRoomLabel`), 161–218 (`isValidExplanation`)
  - `sis-05/project/project/src/components/DecisionPanel.tsx`: line 98
- **Issue:** `isValidExplanation` relies on fixed English regexes (`negativeCue` lines 192–193, time checks lines 178–189, `REASON_CUE_RULES`) and calls `maskRoomLabel` (line 167) to replace occurrences of `input.roomLabel` with `"ROOM"` *before* running those checks -> an untrusted adapter can contradict `isAvailable` using unlisted terms (e.g., `"booked"`, `"reserved"`, `"occupied"`, `"taken"`) or unlisted 24h times (e.g., `"1400"`), and any substring matching `roomLabel` (e.g., if `roomLabel` contains a time or cue word) is hidden from checks while the unmasked text is rendered in `DecisionPanel.tsx` (line 98) -> misleading or contradictory explanations pass validation and reach the user.
- **How to verify:** Add a Vitest case passing `"Engineering Hall A is available from 10:00 to 11:00, already booked."` (`isAvailable: true`) or `"occupied"` / `"1400"` to `isValidExplanation` / `explainAvailability`, and run `npm test`.

Risk 4: Uncancellable in-flight `explainAvailability` calls and silent UI error swallowing
- **Category:** `correctness`
- **Files & lines:**
  - `sis-05/project/project/src/App.tsx`: lines 49–56 (`clearResult`), 85–95 (`handleSubmit`), 97–122 (`handleExplain`)
  - `sis-05/project/project/src/explain.ts`: lines 267–316 (`explainAvailability`)
- **Issue:** `explainAvailability` creates an internal `AbortController` (line 280) without accepting an external `AbortSignal`, while `App.tsx` stores raw `startTime`/`endTime` strings in `checkedContext` (lines 85–91) and swallows any thrown error in `handleExplain` (lines 113–116) -> editing inputs or submitting a new check (`clearResult`) cannot abort a pending adapter until `timeoutMs` (2500 ms) elapses, and any synchronous `validateExplainInput` error (e.g., non-`HH:MM` input) silently sets `explanation` to `null` -> stale background adapter work persists and validation errors produce no UI feedback.
- **How to verify:** Inspect `App.tsx` lines 49–56, 97–122 and `explain.ts` lines 267–288; test triggering `handleExplain` with a slow adapter and invoking `clearResult` (the adapter's `AbortSignal` does not fire until `timeoutMs`), or passing `start: "9:00"` into `explainAvailability`.

Risk 5: Duplicate `Booking` type, triple rule evaluation, and untested UI/helper modules
- **Category:** `maintainability`
- **Files & lines:**
  - `sis-05/project/project/src/types.ts`: lines 1–5
  - `sis-05/project/project/src/booking.ts`: line 1, lines 24–70
  - `sis-05/project/project/src/lib/checkAvailability.ts`: lines 9–63
  - `sis-05/project/project/src/App.tsx`: lines 70–84
  - `sis-05/project/project/src/booking.test.ts` (lines 1–343) & `sis-05/project/project/src/explain.test.ts` (lines 1–483)
- **Issue:** `Booking` is defined twice (`types.ts` with `label?`, `booking.ts` without `label`), `App.tsx` calls `canBook`, `availabilityReason`, and `checkAvailability` independently per submit (running `getBookingIssue` three times) and merges `decision` manually (lines 79–84), and `checkAvailability.ts`, `lib/time.ts`, `App.tsx`, and `components/*.tsx` have no unit tests -> future edits can cause `result.decision`, `result.reason`, and `checkedContext.reasonCode` to drift (e.g., line 83 forcing `"unavailable"` onto an `"available"` reason string) without test failures -> higher regression risk and inconsistent UI vs. explanation state.
- **How to verify:** Inspect imports in `booking.test.ts` and `explain.test.ts` (neither imports `checkAvailability`, `time.ts`, `App.tsx`, or `components/*`) and trace `App.tsx` lines 70–84.

Risk 6: Split `package.json`/lockfiles with `vite`/`esbuild` major version skew
- **Category:** `dependency`
- **Files & lines:**
  - `sis-05/project/package.json`: lines 1–8 (`"vitest": "^3.2.4"`)
  - `sis-05/project/package-lock.json`: lines 1089–1091 (`esbuild` `0.28.2`), 1453–1455 (`vite` `7.3.7`), 1552–1554 (`vitest` `3.2.4`)
  - `sis-05/project/project/package.json`: lines 11–24 (`react`/`react-dom` `^18.3.1`, `vite` `^5.4.10`, `typescript` `^5.6.3`)
  - `sis-05/project/project/package-lock.json`: lines 1330–1332 (`esbuild` `0.21.5`), 1686–1688 (`vite` `5.4.21`)
- **Issue:** Test dependencies and app dependencies live in two separate `package.json`/lockfile pairs with caret (`^`) ranges; root `vitest` (`3.2.4`) resolves `vite 7.3.7` / `esbuild 0.28.2`, while the app uses `vite 5.4.21` / `esbuild 0.21.5`, and root lacks React/DOM testing packages -> tests run under a different Vite/esbuild major version than `npm run build`/`dev` and cannot test `.tsx` components without altering dependencies (restricted by `AGENTS.md` line 55) -> bundler/transform drift and duplicated dependency patching overhead.
- **How to verify:** Compare `sis-05/project/package.json` vs `sis-05/project/project/package.json` and inspect `vite`/`esbuild` entries in both `package-lock.json` files (and optionally run read-only `npm audit` in each directory).

Risk 7: `npm run build` emits `vite.config.js`/`.d.ts` artifacts into `project/` and Windows path mismatch in `AGENTS.md`
- **Category:** `agent operations`
- **Files & lines:**
  - `sis-05/project/AGENTS.md`: lines 31–35, 47
  - `sis-05/project/README.md`: lines 43–50
  - `sis-05/project/project/package.json`: line 8 (`"build": "tsc -b && vite build"`)
  - `sis-05/project/project/tsconfig.node.json`: lines 11–14 (`"composite": true`, `"noEmit": false`)
  - Existing files in `sis-05/project/project/`: `vite.config.js`, `vite.config.d.ts`, `tsconfig.node.tsbuildinfo`, `tsconfig.tsbuildinfo`, `dist/`
- **Issue:** `AGENTS.md` line 47 requires running `npm run build` (`tsc -b && vite build`), while `tsconfig.node.json` line 12 sets `"noEmit": false` without an `outDir`; additionally, `AGENTS.md` line 32 and `README.md` line 47 use POSIX `./node_modules/.bin/tsc --noEmit` -> running `npm run build` emits `vite.config.js`, `vite.config.d.ts`, `.tsbuildinfo`, and `dist/` into the source tree (already present on disk), and `./node_modules/.bin/tsc` fails in Windows `cmd.exe` -> agents following `AGENTS.md` inadvertently dirty the workspace with compiled config files that can shadow `vite.config.ts`, or hit command errors on Windows.
- **How to verify:** Read `tsconfig.node.json` lines 11–14 and `project/package.json` line 8, and list `sis-05/project/project/` to confirm `vite.config.js` and `vite.config.d.ts` sit beside `vite.config.ts`.

Risk 8: Unpinned external third-party URLs and missing CSP in `index.html`
- **Category:** `security`
- **Files & lines:**
  - `sis-05/project/project/index.html`: lines 6–16 (`fonts.googleapis.com`, `fonts.gstatic.com`, `https://bolt.new/static/og_default.png`)
  - `sis-05/project/AGENTS.md`: line 25
- **Issue:** `index.html` loads external Google Fonts stylesheets/fonts without SRI or a Content Security Policy (CSP) and references external `bolt.new` image metadata (lines 13–15) -> every page load or link unfurl initiates outbound third-party requests -> leaks client IP/Referer metadata, introduces third-party asset availability/tampering risk, and breaks strict offline/air-gapped operation.
- **How to verify:** Inspect `sis-05/project/project/index.html` lines 6–16 and observe outbound requests in browser DevTools when serving `npm run preview` offline.
```

### 5.2 The findings, investigated

At least **five**, across at least **three** categories: `correctness`, `maintainability`, `security`,
`dependency`, `agent operations`. **Label:** `confirmed`, `plausible` or `unsupported`.

| # | Finding (short) | Category | What I opened or ran | Label | Evidence or why not |
| --- | --- | --- | --- | --- | --- |
| 1 | `parseTime("24:00")` returns `NaN` and `fmtTime(1440)` returns `"00:00"` | correctness | Opened `project/src/lib/time.ts` (lines 2–17), `project/src/components/RoomTimeline.tsx` (lines 58–64), `project/src/booking.ts` (line 32) | confirmed | `parseTime` rejects `h > 23` at line 15 while `fmtTime` computes `Math.floor(clamped / 60) % 24` at line 4, contradicting `00:00–24:00` support (`1440`) |
| 2 | Unvalidated `now` in `getBookingIssue` silently bypasses AC1 past-time check | correctness | Opened `project/src/booking.ts` (lines 24–37) and `project/src/App.tsx` (lines 60–77) | confirmed | Lines 27–35 check `Number.isFinite` and `Number.isInteger` only for `start` and `end`, never `now`; `start <= NaN` evaluates to `false` on line 36 |
| 3 | `isValidExplanation` guardrail bypasses (`booked`, `"1400"`) and pre-check `maskRoomLabel` | security | Opened `project/src/explain.ts` (lines 150–218) and `project/src/components/DecisionPanel.tsx` (line 98) | confirmed | `negativeCue` (lines 192–193) omits `"booked"`, `"reserved"`, `"occupied"`; line 178 skips 4-digit times like `"1400"`; line 167 masks `roomLabel` before validation |
| 4 | Uncancellable `explainAvailability` calls and silent catch in `handleExplain` | correctness | Opened `project/src/App.tsx` (lines 49–56, 97–122) and `project/src/explain.ts` (lines 267–316) | plausible | `explainAvailability` creates a private `AbortController` (line 280) with no external `signal` parameter and `App.tsx` lines 113–116 swallow errors; browser async timing was not executed |
| 5 | Duplicate `Booking` type, triple rule evaluation in `App.tsx`, untested UI/helpers | maintainability | Opened `project/src/types.ts`, `project/src/booking.ts`, `project/src/App.tsx` (lines 70–84), `booking.test.ts`, `explain.test.ts` | confirmed | `Booking` is declared in both `types.ts` and `booking.ts`; `App.tsx` calls `canBook`, `availabilityReason`, and `checkAvailability`; neither test file imports `checkAvailability.ts` or `time.ts` |
| 6 | Split `package.json`/lockfiles with Vite 7 vs Vite 5 and esbuild version skew | dependency | Opened `package.json`, `package-lock.json` (lines 1089–1091, 1453–1455), `project/package.json`, `project/package-lock.json` (lines 1330–1332, 1686–1688) | confirmed | Root Vitest resolves `vite 7.3.7` and `esbuild 0.28.2`, whereas `project/` resolves `vite 5.4.21` and `esbuild 0.21.5` |
| 7 | `tsconfig.node.json` `noEmit: false` leaves generated config files and Windows sandbox `EPERM` | agent operations | Opened `project/tsconfig.node.json` (lines 11–14), listed `project/`, and ran `npm run build` in sandbox vs local shell | confirmed | `vite.config.js` and `vite.config.d.ts` sit beside `vite.config.ts` due to `noEmit: false`; `npm run build` hit `EPERM` inside the Windows sandbox |
| 8 | External Google Fonts / `bolt.new` URLs and missing CSP in `index.html` | security | Opened `project/index.html` (lines 6–16) | confirmed | Lines 6–11 load external Google Fonts without SRI or CSP and lines 13–15 reference `https://bolt.new/static/og_default.png` |

---

## 6. Task 5 — risk register

### 6.1 The register

At least five risks, at least two `confirmed`. **Component:** a path in `project/`, or
`missing: <check>`. **Score = L × I.**

| ID | Category | Cause → event → consequence | Component | Evidence | Status | L | I | Score | Mitigation | Owner | Verification plan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | correctness | `getBookingIssue` never checks `now` for `NaN`/non-integer → `start <= now` evaluates `false` → AC1 past-time rule is bypassed and invalid `now` returns available | `project/src/booking.ts` | `booking.ts` lines 27–36 (`Number.isFinite` omitted for `now`) | confirmed | 2 | 3 | 6 | Validate `Number.isFinite(now)` and `Number.isInteger(now)` in `getBookingIssue` | Student / maintainer | Failing test `R1` with `now: NaN` and `now: Infinity` before fix, passing after |
| R2 | security | `isValidExplanation` omits `"booked"`, `"reserved"`, `"occupied"`, `"taken"` and 4-digit times like `"1400"` → untrusted adapter contradicts `isAvailable` or leaks times → misleading explanation shown | `project/src/explain.ts` | `explain.ts` lines 178–193 (`negativeCue` and `HH:MM` regex) | confirmed | 2 | 3 | 6 | Reject unlisted unavailability terms (`booked`/`reserved`/`occupied`/`taken`) and 4-digit times in `isValidExplanation` | Student / maintainer | Failing test `R2` with `"already booked"` and `"1400"` before fix, passing after |
| R3 | correctness | `parseTime` rejects `h > 23` and `fmtTime` uses `% 24` → `"24:00"` returns `NaN` and `fmtTime(1440)` shows `"00:00"` → end-of-day `24:00` slots fail/misdisplay | `project/src/lib/time.ts` | `time.ts` lines 4 and 15 vs `booking.ts` line 32 | confirmed | 2 | 2 | 4 | Support `"24:00"` -> `1440` in `parseTime` and `1440` -> `"24:00"` in `fmtTime` | Student / maintainer | Unit tests for `parseTime("24:00")` and `fmtTime(1440)` |
| R4 | maintainability | `App.tsx` calls `canBook`, `availabilityReason`, and `checkAvailability` separately and helper/UI modules lack tests → rules and UI state can silently drift | `project/src/App.tsx` | `App.tsx` lines 70–84; `booking.test.ts` and `explain.test.ts` imports | confirmed | 2 | 2 | 4 | Return `reasonCode` from `checkAvailability` and add tests for `checkAvailability.ts` and `time.ts` | Student / maintainer | Type-check and unit tests covering `checkAvailability` |
| R5 | agent operations | `tsconfig.node.json` sets `noEmit: false` leaving `vite.config.js`/`.d.ts` in `project/` and Windows sandbox hits `EPERM` on `npm run build` → agents hit build failures or dirty files | `project/tsconfig.node.json` | `tsconfig.node.json` lines 11–14; sandbox `npm run build` `EPERM` error | confirmed | 2 | 2 | 4 | Document sandbox behavior in `AGENTS.md` and set `noEmit: true` or clean emitted config files | Student / maintainer | Verify `npm run build` and clean `git status` |
| R6 | dependency | Root `vitest` lockfile resolves `vite 7.3.7` / `esbuild 0.28.2` while app lockfile resolves `vite 5.4.21` / `esbuild 0.21.5` → test and build bundler mismatch | `package.json` | `package-lock.json` lines 1089–1091, 1453–1455 vs `project/package-lock.json` lines 1330–1332, 1686–1688 | confirmed | 1 | 2 | 2 | Consolidate or align Vite/Vitest versions after human dependency review | Student / maintainer | Compare lockfile versions and run `npm test` + `npm run build` |
| R7 | security | `index.html` loads external Google Fonts and `bolt.new` OpenGraph URLs without SRI or CSP → leaks client metadata and breaks strict offline rendering | `project/index.html` | `project/index.html` lines 6–16 | confirmed | 2 | 1 | 2 | Remove external font/meta dependencies or add a strict CSP meta tag | Student / maintainer | Inspect `index.html` and test offline `npm run preview` |
| R8 | correctness | `explainAvailability` creates an internal `AbortController` with no external signal and `handleExplain` swallows errors → stale requests cannot be aborted on reset | `project/src/App.tsx` | `App.tsx` lines 49–56, 97–122; `explain.ts` line 280 | plausible | 1 | 2 | 2 | Accept optional `signal` in `explainAvailability` and surface validation errors in UI | Student / maintainer | Abort-signal unit test with delayed mock adapter |

### 6.2 The top two for action

Two confirmed risks, highest score first, each with the evidence that justifies its score.

1. **R1** — Score 6 (`L=2 × I=3`), confirmed in `project/src/booking.ts` lines 27–36: `getBookingIssue` validates `start` and `end` with `Number.isFinite` and `Number.isInteger` but skips `now`, so `now: NaN` makes `start <= now` evaluate to `false` and directly violates acceptance criterion AC1.
2. **R2** — Score 6 (`L=2 × I=3`), confirmed in `project/src/explain.ts` lines 178–193: `isValidExplanation` fails to block `"booked"`, `"reserved"`, `"occupied"`, `"taken"` and 4-digit uncolonized times like `"1400"`, allowing untrusted adapter text to contradict `isAvailable` or invent schedules.

---

## 7. Task 6 — agent-readiness audit

### 7.1 The rows

`yes` or `no`, and the evidence (README §10).

| Row | What | yes / no | Evidence |
| --- | --- | --- | --- |
| 1a | Tests, one command | yes | `npm test` in `sis-05/project/` runs Vitest (`package.json` line 3) and passes 53/53 tests |
| 1b | Lint or type check | yes | `project/tsconfig.json` enables `strict: true` and `project/package.json` runs `tsc -b` in `build` (`.\node_modules\.bin\tsc --noEmit` passes) |
| 1c | Build or run from a clean copy | yes | `npm run build` (`tsc -b && vite build`) in `sis-05/project/project/` builds `dist/` cleanly once `.gitignore` stops excluding `booking.ts` and `lib/` |
| 1d | Pinned dependencies | yes | `package-lock.json` and `project/package-lock.json` pin exact resolved versions and SHA-512 integrity hashes |
| 2a | README accurate | yes | `sis-05/project/README.md` documents the actual folder split, setup steps, and existing npm/tsc commands |
| 2b | Reproducible setup | yes | `sis-05/project/README.md` provides exact `npm install` commands with no `.env`, database, or external API keys required |
| 2c | `AGENTS.md` with safe commands and forbidden actions | yes | `sis-05/project/AGENTS.md` covers all 7 topics and forbids secrets, deployment, destructive commands, and unreviewed dependency changes |
| 3a | CI | no | No `.github/workflows/` CI configuration exists for `sis-05/project/` |
| 3b | Logging an agent can read | yes | Vitest (`npm test`) and TypeScript (`tsc --noEmit` / `tsc -b`) emit machine-readable exit codes and line-numbered diagnostics |
| 3c | Security safeguards | no | No automated secret scanner, `npm audit` check, or CSP header in `project/index.html` exists |
| 3d | Review gate before merge | no | `AGENTS.md` states a human-review policy, but no enforced repository branch protection or `CODEOWNERS` check is configured |

### 7.2 The level and the missing evidence

**Level:** 2

<!-- Name the rows and what would have to exist. -->
**Missing evidence for the next level:**
- **Row 3a (CI):** Add a GitHub Actions workflow (e.g., `.github/workflows/sis-05.yml`) that runs `npm ci`, `npm test`, and `npm run build` on every push and pull request.
- **Row 3c (Security safeguards):** Add automated dependency auditing (`npm audit`), secret scanning in CI, and a Content Security Policy without unpinned third-party links in `project/index.html`.
- **Row 3d (Review gate before merge):** Configure GitHub branch protection on `main` requiring at least one human approval and passing status checks before merge.

---

## 8. Task 7 — two mitigations and verification

### 8.1 The first mitigation

**Risk:** R1

**What I changed, and what I rejected from the assistant's proposal:**
I updated `getBookingIssue` in `project/src/booking.ts` (lines 27–37) to enforce `Number.isFinite(now)`, `Number.isInteger(now)`, and `0 <= now <= 1440`, returning `{ kind: "interval" }` when `now` is invalid. I rejected throwing an exception from `getBookingIssue` (which would break `canBook`'s pure boolean return contract on malformed UI time input) and rejected clamping `now` with `Math.max(0, now)` (which would coerce invalid negative values instead of rejecting them and leave `NaN` unchecked).

The test that fails before the fix (or why a test is not feasible):

```text
> test
> vitest run


 RUN  v3.2.4 D:/MyFiles/Study/SE/practices/SE-practice/sis-05/project

 ❯ project/src/booking.test.ts (25 tests | 1 failed) 9ms
   ✓ R3 AC1: rejects fractional minutes for start or end time 0ms
   × R1: rejects NaN, Infinity, non-integer, or negative now instead of bypassing AC1 5ms
     → expected true to be false // Object.is equality
 ✓ project/src/explain.test.ts (29 tests) 723ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  project/src/booking.test.ts > R1: rejects NaN, Infinity, non-integer, or negative now instead of bypassing AC1
AssertionError: expected true to be false // Object.is equality

- Expected
+ Received

- false
+ true

 ❯ project/src/booking.test.ts:353:5
    351|       bookings: [],
    352|     }),
    353|   ).toBe(false);
       |     ^

 Test Files  1 failed | 1 passed (2)
      Tests  1 failed | 53 passed (54)
   Start at  11:10:33
   Duration  1.39s
```

The diff (`git diff`):

```text
--- a/sis-05/project/project/src/booking.ts
+++ b/sis-05/project/project/src/booking.ts
@@ -27,9 +27,12 @@ export function getBookingIssue({
   if (
     !Number.isFinite(start) ||
     !Number.isFinite(end) ||
+    !Number.isFinite(now) ||
     !Number.isInteger(start) ||
     !Number.isInteger(end) ||
-    !(start >= 0 && end <= 1440 && start < end)
+    !Number.isInteger(now) ||
+    !(start >= 0 && end <= 1440 && start < end) ||
+    !(now >= 0 && now <= 1440)
   ) {
     return { kind: "interval" };
   }
```

### 8.2 The second mitigation

**Risk:** R2

**What I changed, and what I rejected from the assistant's proposal:**
I updated `isValidExplanation` in `project/src/explain.ts` (lines 184–195) to reject 4-digit uncolonized times (`\b(?:[01]\d|2[0-3])[0-5]\d\b|\b2400\b`) and added `booked`, `reserved`, `occupied`, and `taken` to `negativeCue` so contradictory availability claims trigger the deterministic fallback. I rejected removing `maskRoomLabel` (which would break `V2 F2` when room names contain words like `"Free Study Hall"` or `"Room 2.1"`) and rejected adding HTML sanitization dependencies forbidden by `AGENTS.md`.

The test that fails before the fix (or why a test is not feasible):

```text
> test
> vitest run


 RUN  v3.2.4 D:/MyFiles/Study/SE/practices/SE-practice/sis-05/project

 ✓ project/src/booking.test.ts (25 tests) 4ms
 ❯ project/src/explain.test.ts (30 tests | 1 failed) 744ms
   ✓ V1–V2: review regression tests > V1 F2: rejects wrong reasonCode explanations, can-book contradictions, and dotted/worded invented times 0ms
   ✓ V1–V2: review regression tests > V2 F2: accepts valid explanations with roomLabel punctuation/cue words and negated negative cues 95ms
   × V1–V2: review regression tests > R2: rejects unlisted contradiction cues (booked/occupied/reserved) and 4-digit uncolonized times 5ms
     → expected false to be true // Object.is equality

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  project/src/explain.test.ts > V1–V2: review regression tests > R2: rejects unlisted contradiction cues (booked/occupied/reserved) and 4-digit uncolonized times
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ project/src/explain.test.ts:497:46
    495|       async () => "Engineering Hall A is available from 11:00 to 12:00…
    496|     );
    497|     expect(bookedContradiction.usedFallback).toBe(true);
       |                                              ^

 Test Files  1 failed | 1 passed (2)
      Tests  1 failed | 54 passed (55)
   Start at  11:11:25
   Duration  1.36s
```

The diff (`git diff`):

```text
diff --git a/sis-05/project/project/src/explain.ts b/sis-05/project/project/src/explain.ts
index e30e0a3..b208265 100644
--- a/sis-05/project/project/src/explain.ts
+++ b/sis-05/project/project/src/explain.ts
@@ -183,6 +183,7 @@ export function isValidExplanation(text: string, input: ExplainInput): boolean {
   }
   if (
     /\b\d{1,2}(?::\d{2})?\s?(?:a\.m\.|p\.m\.|am|pm)\b/i.test(sanitizedForChecks) ||
+    /\b(?:[01]\d|2[0-3])[0-5]\d\b|\b2400\b/.test(sanitizedForChecks) ||
     /\b(?:noon|midnight|o'clock)\b/i.test(sanitizedForChecks)
   ) {
     return false;
@@ -190,7 +191,7 @@ export function isValidExplanation(text: string, input: ExplainInput): boolean {
 
   const lower = sanitizedForChecks.toLowerCase();
   const negativeCue =
-    /\b(unavailable|not available|isn't available|not free|isn't free|not bookable|isn't bookable|cannot|can't|closed|blocked|overlap|overlaps|overlapping|conflict|conflicts|invalid|past|too long|exceeds|rejected)\b/;
+    /\b(unavailable|not available|isn't available|not free|isn't free|not bookable|isn't bookable|cannot|can't|closed|blocked|booked|reserved|occupied|taken|overlap|overlaps|overlapping|conflict|conflicts|invalid|past|too long|exceeds|rejected)\b/;
 
   if (input.isAvailable) {
     if (!/\b(available|free)\b/.test(lower)) return false;
```

### 8.3 The final checks

The real output of the final test run (and any other check you ran):

```text
> test
> vitest run


 RUN  v3.2.4 D:/MyFiles/Study/SE/practices/SE-practice/sis-05/project

 ✓ project/src/booking.test.ts (25 tests) 19ms
 ✓ project/src/explain.test.ts (30 tests) 740ms

 Test Files  2 passed (2)
      Tests  55 passed (55)
   Start at  11:11:46
   Duration  2.92s (transform 364ms, setup 0ms, collect 535ms, tests 758ms, environment 1ms, prepare 1.60s)

> smart-campus-room-availability@1.0.0 build
> tsc -b && vite build

vite v5.4.21 building for production...
transforming...
✓ 40 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.95 kB │ gzip:  0.46 kB
dist/assets/index-C1AyCSl5.css    9.04 kB │ gzip:  2.65 kB
dist/assets/index-BpIc7zJb.js   160.23 kB │ gzip: 51.41 kB
✓ built in 417ms
```

Tests and checks I did not run, and why:

<!-- Write below this line. "None" only if it is true. -->
- `npm run lint`: missing (no ESLint/Biome script or configuration exists in `package.json` or `project/package.json`).
- `npm audit`: not run (network access is disabled in the default sandbox and no dependency updates are permitted without human review).
- Interactive browser / Playwright UI tests (`npm run dev` / `npm run preview`): not run (no automated browser or React Testing Library suite exists in the project).

### 8.4 Updated scores and what remains

| ID | L before | I before | Score before | L after | I after | Score after | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | 2 | 3 | 6 | 1 | 3 | 3 | `R1` test in `project/src/booking.test.ts` failed before fix and passes after (`55/55` Vitest pass; `tsc --noEmit` exit 0) |
| R2 | 2 | 3 | 6 | 1 | 3 | 3 | `R2` test in `project/src/explain.test.ts` failed before fix and passes after (`55/55` Vitest pass; `npm run build` exit 0) |

**Remaining limitations and trade-offs:**

<!-- Write below this line -->
- Risks **R3** (`24:00` time parsing/formatting), **R4** (redundant rule calls in `App.tsx` and untested UI/helper modules), **R5** (emitted `vite.config.js`/`.d.ts` and Windows sandbox `EPERM`), **R6** (Vite 7 vs Vite 5 lockfile split), and **R7** (external font/meta URLs in `index.html`) remain unmitigated.
- Trade-off in **R2**: matching 4-digit `HHMM` tokens (`\b(?:[01]\d|2[0-3])[0-5]\d\b`) could reject a valid 4-digit year such as `2026` if an adapter ever included one, and `maskRoomLabel` still masks substrings matching `roomLabel` before regex checks.

---

## 9. Tasks 8–9 — background-agent safeguards and the release decision

### 9.1 A hypothetical background-agent task

| Safeguard | For this project |
| --- | --- |
| The task | Fix `parseTime("24:00")` and `fmtTime(1440)` (`R3`) with unit tests in `time.test.ts` |
| Isolation (branch or worktree) | Isolated branch and git worktree (`fix/r3-end-of-day-time`) created from `sis-05` |
| Allowed files | `sis-05/project/project/src/lib/time.ts`, `src/lib/time.test.ts`, and `src/components/RoomTimeline.tsx` only |
| Commands | `npm test` (in `sis-05/project/`), `.\node_modules\.bin\tsc --noEmit` and `npm run build` (in `sis-05/project/project/`) |
| Time limit | Maximum 10 minutes wall-clock time and at most 1 retry on failure |
| Prohibited operations | Editing `booking.ts`, `explain.ts`, `package.json`, lockfiles, `.env`; running `npm install`, `git commit`, `git push`, or deploys |
| Required artifacts | Change summary, unified `git diff`, `npm test` and `npm run build` logs, and residual risk notes |
| Human approval, failure and rollback | Human reviews diff and logs before merge; on failure or scope breach, abort and discard the worktree (`git checkout -- sis-05/project`) |

### 9.2 Release decision

**Decision:** CONDITIONAL

<!-- Keep one word above. GO is not allowed while any confirmed risk still scores 6 or more.
     Then 80-150 words: the test evidence, the register, the readiness level. Name at least two
     risk IDs. -->

<!-- Write your justification below this line -->
I choose **CONDITIONAL** for the reviewed Smart Campus Room Availability Checker. After mitigating **R1** (validating `now` in `booking.ts`) and **R2** (tightening contradiction and 4-digit time guardrails in `explain.ts`), all 55 Vitest unit tests, `tsc --noEmit`, and `vite build` pass, and no confirmed risk scores 6 or higher (both **R1** and **R2** dropped from 6 to 3). However, **GO** is not justified yet because the project sits at agent-readiness **Level 2** without CI (`3a`), security scanning (`3c`), or enforced branch protection (`3d`). In addition, **R3** (`24:00` time formatting), **R4** (untested UI and `checkAvailability` wrappers), and **R5** (build config emission) remain open under human-review controls and must be scoped before broader rollout.

---

## 10. AI reflection

<!-- 200-300 words, in your own words, without the assistant. Answer all four:
     1. Which assistant and model did you use, and what context did it receive?
     2. One useful AI suggestion, and one inaccurate, weak or unverified one.
     3. What did you personally check, and how did the tests change your decisions?
     4. Did AGENTS.md improve the process? What should improve next?
     Worthless: "The AI was very helpful and saved me a lot of time."
     Worth everything: "Claude (claude-sonnet-5-5) got the README, AGENTS.md and the diff. Its R1,
     eval on the shares field, was right: test_R1 failed before the fix. Its claim that the tests
     were flaky was unsupported: ten runs, ten passes." -->

<!-- Write your reflection below this line -->


### AI-Assisted Research, Verification, and Decision-Making

During this project, I used **Antigravity with Gemini 4 Hydrogen (High)** and its read-only research subagent to investigate the codebase, identify potential problems, and review possible improvements. Before starting, I provided the AI with the main project instructions and source materials: `AGENTS.md`, `README.md`, all relevant `package.json` files, and the contents of `project/src/`. This allowed the AI to understand the project structure, development rules, dependencies, and existing implementation before making recommendations.

One of the most useful findings was **R1**, which identified that the `now` value in `booking.ts` was not properly validated. Another useful finding was **R2**, concerning unlisted cues and four-digit times in `explain.ts`. These findings helped identify specific cases that required additional validation and testing. However, I did not accept every AI recommendation automatically. For example, Finding #4 considered an issue `plausible` without actually verifying it through browser testing. I also rejected the suggestion to introduce throwing behavior in `booking.ts` and decided to remove `maskRoomLabel` from `explain.ts`. This demonstrates that AI suggestions were treated as hypotheses rather than confirmed facts.

I also performed my own verification instead of relying entirely on the AI's conclusions. After Task 4, I checked `git status` to understand which files had been modified and ensure that the repository state was correct. I manually examined the cited source-code lines to confirm that the reported problems existed. Before applying the fixes, I ran tests designed to reproduce the R1 and R2 failures. After implementing the changes, I executed the complete verification process: all **55 Vitest tests**, TypeScript checks (`tsc`), and the production build. These results provided evidence for evaluating the identified risks and deciding whether the proposed changes were sufficiently reliable. Based on the collected evidence, I selected the **CONDITIONAL** decision rather than treating the project as completely verified.


## 11. AI evidence appendix

At least **three** complete exchanges.

### 11.1 Exchange 1

| | |
| --- | --- |
| Tool and date | Antigravity (`research` subagent `7fe6f639-e672-48bb-9f4c-eb4328f3abb0`), 2026-12-05 |
| Exact model | Gemini 4 Hydrogen (High) (parent); read-only `research` subagent (model inherited) |
| Prompt (summary) | Perform a strictly read-only risk review of `sis-05/project/` without modifying files or inventing outputs, proposing 6–8 candidate risks across 3+ categories with file paths and line numbers. |
| Output I used | 8 candidate risks across `correctness`, `security`, `maintainability`, `dependency`, and `agent operations` (`parseTime`/`fmtTime` 24:00 gap, unvalidated `now` in `booking.ts`, `isValidExplanation` bypasses, Vite lockfile skew, `tsconfig.node.json` `noEmit: false`, external URLs in `index.html`). |
| Problems I found in it | Finding #4 (`explainAvailability` uncancellable abort controller) could not be exercised in an interactive browser session, so it was labelled `plausible` rather than `confirmed`; Finding #8 (`index.html` external URLs) also lacked offline browser rendering verification. |
| Changes I made | Verified every cited file and line on disk (`booking.ts`, `explain.ts`, `time.ts`, `App.tsx`, `index.html`, `package-lock.json`), downgraded Finding #4 to `plausible`, and verified `git status` was unchanged. |
| How I verified it | Checked `git status --short sis-05/` before and after, read every cited line range, and wrote failing tests `R1` and `R2` to reproduce the top two confirmed risks. |

### 11.2 Exchange 2

| | |
| --- | --- |
| Tool and date | Antigravity, 2026-12-05 |
| Exact model | Gemini 4 Hydrogen (High) |
| Prompt (summary) | Write targeted failing tests (`R1` and `R2`) first, then propose minimal fixes for `project/src/booking.ts` (`now` validation) and `project/src/explain.ts` (unlisted unavailability cues and 4-digit times). |
| Output I used | Added `R1` test in `booking.test.ts` and `R2` test in `explain.test.ts`; patched `getBookingIssue` (`booking.ts` lines 27–37) and `isValidExplanation` (`explain.ts` lines 184–195). |
| Problems I found in it | Throwing an exception on invalid `now` or removing `maskRoomLabel` would break `canBook`'s boolean contract and existing `V2 F2` tests; also `booking.ts` and `src/lib/` were hidden from git by root `.gitignore` (`booking.ts`, `lib/`). |
| Changes I made | Kept pure `{ kind: "interval" }` return in `booking.ts`, kept `maskRoomLabel` in `explain.ts`, and removed `booking.ts` and `lib/` from root `.gitignore` after user approval. |
| How I verified it | Confirmed `R1` and `R2` failed before each fix (`vitest run`), then confirmed all 55/55 tests, `tsc --noEmit`, and `npm run build` passed after both fixes. |

### 11.3 Exchange 3

| | |
| --- | --- |
| Tool and date | Antigravity, 2026-12-05 |
| Exact model | Gemini 4 Hydrogen (High) |
| Prompt (summary) | Run baseline checks, author `project/README.md` and `project/AGENTS.md` covering all seven topics and four forbidden actions, and evaluate whether a Strategy/Adapter refactoring is warranted in §4. |
| Output I used | Created `project/README.md`, expanded `project/AGENTS.md` to cover all 7 topics and 4 forbidden actions, and recommended `not warranted` for adding Strategy/Adapter classes around `booking.ts`. |
| Problems I found in it | `npm run build` failed inside the Windows sandbox with `EPERM` on `tsconfig.tsbuildinfo` and `vite.config.js.timestamp-*`, and `booking.test.ts` initially ran under Vitest 3.2.4 (Vite 7.3.7) separately from `project/package.json` (Vite 5.4.21). |
| Changes I made | Documented the two-package layout and exact working commands in `README.md` and `AGENTS.md`, ran `npm run build` outside the sandbox to verify the real build, and kept `booking.ts` free of unnecessary pattern boilerplate. |
| How I verified it | Re-ran `npm test` (53/53) and `tsc --noEmit` (exit 0) after the pattern decision and checked `AGENTS.md` topics and forbidden actions with `python tests/check_sis.py`. |

### 11.4 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| `L14` | Section 10 (AI reflection, 200–300 words) must be written by the student in their own words without the assistant. > **TODO(HUMAN):** Write §10 in your own words, then remove `L14` from this table and `known_fails`. |
| `P2` | Local `sis-05/project/node_modules/` and `sis-05/project/project/node_modules/` remain on disk (gitignored, not tracked in git) after running local tests/builds; deletion inside the sandbox hit `Access to the path is denied`. On a clean git clone of `sis-05`, `P2` passes. > **TODO(HUMAN):** Optionally delete both `node_modules/` directories locally before final check if you want `P2` green on disk. |

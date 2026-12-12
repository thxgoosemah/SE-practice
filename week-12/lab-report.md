# Week 12 — Lab report

**Name:** Zhomartuly Zhanibek
**Group:** CSCI-2208
**Date:** 06.12.2026

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup

| | |
| --- | --- |
| Starting point (`week-11`, `week-10`, `week-08` or `new`) | week-11 |
| Baseline commit — Part 1, step 5 | `1b57418` |
| Code-based stack (language, framework, test runner) | TypeScript 5.6.3, React 18.3.1, Vite 5.4.10 (5.4.21 installed), Vitest 3.2.4 |
| Low-code builder | Appsmith (free Community / Cloud plan) |
| Assistant (tool) | Antigravity |
| Its exact model (with its version, or `not displayed`) | Gemini 4 Hydrogen (High) |
| Where the code build ran (Bolt.new / my computer / Codespace) | my computer (Windows 11, local Vite + Vitest) |

---

## 2. Task 1 — the baseline

### 2.1 The frozen version

| | |
| --- | --- |
| Current version (commit hash) | `6a7d9aa` (`week-12` branch HEAD; `app/` copied from `week-11` commit `6045a1e`) |
| The availability function (file and name) | `project/src/booking.ts` (`availabilityReason`, `canBook`, `getBookingIssue`) and `project/src/lib/checkAvailability.ts` (`checkAvailability`) |
| The booking data the page holds now | `SAMPLE_ROOMS` in `project/src/data/rooms.ts`: 8 fictional rooms (`r-001`..`r-008`); default `r-001` Engineering Hall A (`blocked: false`) holds `09:00–10:00` Calculus I and `12:00–14:00` Physics 201 |
| The behaviour I expect, in one sentence | The user picks one of 8 rooms and sets `Current time`, `Start`, and `End` (`HH:MM`), and the app returns `available`, `unavailable`, or `invalid` (plus optional mock explanation) without modifying any room's bookings. |

### 2.2 The existing checks

The command you ran and its **real** output, before any change. A project with no checks yet: write
`none:` and why, in the block.

```text
$ npx vitest run

 RUN  v3.2.4 D:/MyFiles/Study/SE/practices/SE-practice/week-12/app

 ✓ project/src/booking.test.ts (24 tests) 3ms
 ✓ project/src/explain.test.ts (29 tests) 746ms

 Test Files  2 passed (2)
      Tests  53 passed (53)
   Start at  12:21:08
   Duration  1.38s (transform 114ms, setup 0ms, collect 209ms, tests 750ms, environment 0ms, prepare 417ms)
```

### 2.3 The baseline screenshot

<!-- What evidence/baseline.png shows. Write below this line -->

`evidence/baseline.png` shows the frozen Week 11 Smart Campus Room Availability Checker running locally on Vite (`http://127.0.0.1:4173/`) at 1280x900 desktop width. The left panel shows the room selector defaulting to `Engineering Hall A` (unblocked); the right panel shows `Current time` (`12:23`), `Start` (`10:00`), `End` (`11:00`), `Check availability` and `Reset` buttons, the `Today's schedule` timeline, the unsubmitted decision placeholder, and the two existing bookings (`09:00–10:00 Calculus I` and `12:00–14:00 Physics 201`).

---

## 3. Task 2 — the common contract, before any build

### 3.1 The user story

<!-- One story both builds share: As a ..., I want ..., so that ... -->

As a student, I want to check whether Room A-101 is available for a chosen start time and duration against the current time, room status, and existing bookings, so that I receive a clear decision and reason without modifying any existing bookings.

### 3.2 SC1–SC6, for both builds

How each build will **show** the criterion: the field, the message, the rule.

| ID | Criterion (the deck's) | Code-based build | Low-code build |
| --- | --- | --- | --- |
| SC1 | Start time must be in the future. | `start` and `now` (`HH:MM`) inputs; rule `start <= now` sets `isAvailable: false`, `reasonCode: "past_time"`, message `"Choose a start time later than now."` | `startInput` and `nowInput` (`HH:MM`); JS rule `startMin <= nowMin` sets `isAvailable = false`, `reasonCode = "past_time"`, message `"Choose a start time later than now."` |
| SC2 | Duration must be greater than zero and at most 120 minutes. | `durationMinutes` input; non-integer, `<= 0`, or `end > 1440` sets `invalid_time` (`"Enter a duration from 1 to 120 minutes."`); `> 120` sets `too_long` (`"A booking can last at most 120 minutes."`) | `durationInput` input; JS checks non-integer, `<= 0`, or `endMin > 1440` -> `invalid_time`, and `> 120` -> `too_long` with the same messages |
| SC3 | Overlapping bookings are unavailable. | Checks `bookings` (`B1 10:00-11:00`, `B2 14:00-15:00`); `start < b.end && end > b.start` sets `isAvailable: false`, `reasonCode: "overlap"`, message `"Overlaps the booking HH:MM-HH:MM."` | Iterates `bookings` (`B1`, `B2`); `startMin < b.end && endMin > b.start` sets `isAvailable = false`, `reasonCode = "overlap"`, message `"Overlaps the booking HH:MM-HH:MM."` |
| SC4 | Blocked room is unavailable. | `roomBlocked` toggle (`yes` / `no`); if `yes` (evaluated after SC1/SC2), sets `isAvailable: false`, `reasonCode: "room_blocked"`, message `"Room A-101 is blocked."` | `roomBlockedSwitch` Switch widget; if `true` (evaluated after time/duration rules), sets `isAvailable = false`, `reasonCode = "room_blocked"`, message `"Room A-101 is blocked."` |
| SC5 | Display a clear decision without changing existing bookings. | `DecisionPanel` renders `isAvailable`, `reasonCode`, and `message`; `bookings` is a read-only constant never mutated on check | Text widgets display `isAvailable`, `reasonCode`, and `message`; `bookings` lives in a read-only JS constant / Table widget with no write action |
| SC6 | Invalid input receives understandable feedback. | Malformed `start`/`now` or invalid `durationMinutes` is caught safely in validation and returns `isAvailable: false`, `reasonCode: "invalid_time"`, and a plain-text sentence | Regex `HH:MM` and `Number.isInteger` checks guard against malformed or non-numeric input, returning `isAvailable = false`, `reasonCode = "invalid_time"`, and a clear sentence |

### 3.3 Inputs and outputs

| Field | Type and allowed values | Code-based control or value | Low-code control or value |
| --- | --- | --- | --- |
| `start` | time `HH:MM`, same day (`00:00`–`23:59`) | HTML `<input type="time">` (or `HH:MM` text) in `BookingForm` | Appsmith Input widget `startInput` (`HH:MM` text, default `"11:30"`) |
| `durationMinutes` | whole number of minutes | Number/text input `durationMinutes` in `BookingForm` | Appsmith Input widget `durationInput` (default `"60"`) |
| `roomBlocked` | `yes` / `no` | Checkbox / select control `roomBlocked` (default `no` / unchecked) | Appsmith Switch widget `roomBlockedSwitch` (default `false` / `no`) |
| `now` | time `HH:MM` (`09:00` in tests) | HTML `<input type="time">` `Current time` (default `"09:00"`) | Appsmith Input widget `nowInput` (`HH:MM` text, default `"09:00"`) |
| `bookings` | fixed list (`B1 10:00-11:00`, `B2 14:00-15:00`), never changed | Read-only `Room A-101` bookings array in `data/rooms.ts` | Read-only `bookings` array in Appsmith JSObject + Table widget |
| `isAvailable` | `true` / `false` | Boolean rendered in `DecisionPanel` (`true` / `false`) | Appsmith Text widget bound to `AvailabilityJS.result().isAvailable` |
| `reasonCode` | one of `invalid_time`, `past_time`, `too_long`, `room_blocked`, `overlap`, `available` | Code badge rendered in `DecisionPanel` | Appsmith Text widget bound to `AvailabilityJS.result().reasonCode` |
| `message` | clear sentence shown to student | Plain-text paragraph rendered in `DecisionPanel` | Appsmith Text widget bound to `AvailabilityJS.result().message` |

---

## 4. Task 3 — the code-based build

### 4.1 Three parts

| Part | File in `app/` (and function) | What it does |
| --- | --- | --- |
| Validation | `project/src/lib/validation.ts` (`validateContractInput`, `parseWholeMinutes`) | Parses `start` and `now` (`HH:MM`), requires whole-number `durationMinutes` > 0, and rejects intervals ending past 24:00 (`invalid_time`). |
| Availability calculation | `project/src/booking.ts` (`getBookingIssue`, `availabilityReason`, `canBook`) and `project/src/lib/checkAvailability.ts` (`checkAvailability`, `evaluateContractRequest`) | Evaluates rules 1–6 in fixed order (`invalid_time`, `past_time`, `too_long`, `room_blocked`, `overlap`, `available`) without mutating `bookings`. |
| UI display | `project/src/components/DecisionPanel.tsx` (`DecisionPanel`), `project/src/components/BookingForm.tsx`, and `project/src/App.tsx` | Collects `now`, `start`, `durationMinutes`, and `roomBlocked` and displays `isAvailable`, `reasonCode`, and plain-text `message`. |

### 4.2 How to run it

```text
cd week-12/app
npm ci
npx vitest run

cd project
npm ci
npm run build
npm run dev
```

### 4.3 The implementation prompt and the answer

What you sent, exactly (the deck's prompt with `[environment]` replaced, and the contract if you sent
it):

```text
Act as a software engineering assistant. Implement the Smart Campus availability contract in my local React + TypeScript + Vite project (week-12/app/project). Keep all six acceptance criteria unchanged. Use fictional data only. Separate deterministic booking rules from presentation. Explain limitations and provide tests. Do not invent successful test results.
```

The assistant's answer, pasted unedited (its description of each changed file is enough if the code
is long):

```text
Implemented the Week 12 Smart Campus availability contract in week-12/app/project while keeping the existing Week 10/11 booking and explain tests passing:
- Added project/src/lib/validation.ts (parseWholeMinutes, validateContractInput) to validate HH:MM times, whole-number durationMinutes > 0, and end <= 1440 (Rule 1: invalid_time).
- Updated project/src/data/rooms.ts so Room A-101 (r-001) holds fixed bookings B1 (10:00-11:00) and B2 (14:00-15:00) with blocked=false.
- Updated project/src/types.ts and project/src/lib/checkAvailability.ts (evaluateContractRequest, checkAvailability) to return isAvailable, exact reasonCode (invalid_time, past_time, too_long, room_blocked, overlap, available), and clear messages in exact rule order without mutating bookings.
- Updated BookingForm.tsx, DecisionPanel.tsx, App.tsx, and index.css to accept now (default 09:00), start (default 11:30), durationMinutes (text input with numeric keyboard), and roomBlocked, and render isAvailable, reasonCode, and plain-text message responsively.
- Added project/src/contract.test.ts covering T1-T8, hostile inputs (abc, -5, <img src=x onerror=alert(1)>), and rule precedence.
Verified locally: npx vitest run passed 64/64 tests (3 test files), npm run build succeeded, and headless Chrome browser tests confirmed T1-T8 and DAST inputs on 127.0.0.1:4173. Limitations: client-side only with static in-memory data; npm audit shows dev-dependency advisories in vitest/esbuild/vite.
```

### 4.4 Every changed file, decided

**Decision:** `accept`, `modify` or `reject`.

| File | What the assistant changed | Decision | Why |
| --- | --- | --- | --- |
| `project/src/lib/validation.ts` | Created raw input validator (`parseWholeMinutes`, `validateContractInput`) | accept | Isolates Rule 1 (`invalid_time`) parsing from booking rules and UI. |
| `project/src/data/rooms.ts` | Set `r-001` to `Room A-101` with fixed bookings `B1` (`10:00–11:00`) and `B2` (`14:00–15:00`) | accept | Matches §3.1 fixed contract data without altering other rooms. |
| `project/src/types.ts` | Added `isAvailable`, `reasonCode` on `CheckResult` and `ContractResult` | accept | Exposes exact contract output field names to UI and tests. |
| `project/src/lib/checkAvailability.ts` | Added `evaluateContractRequest` and aligned codes/messages in `checkAvailability` | accept | Implements all 6 reason codes in exact §3.3 order without mutating data. |
| `project/src/components/BookingForm.tsx` | Replaced `End` input with `Duration (minutes)` text input and `roomBlocked` checkbox | modify | Removed literal backticks from checkbox label after reviewing `code-desktop.png`. |
| `project/src/components/DecisionPanel.tsx` | Added `isAvailable` and `reasonCode` pills with plain-text message | accept | Displays all three contract outputs using safe React JSX escaping. |
| `project/src/App.tsx` | Wired `now="09:00"`, `start="11:30"`, `durationMinutes="60"`, and `roomBlocked` to `evaluateContractRequest` | accept | Keeps validation, rules, timeline, and explain feature working cleanly. |
| `project/src/index.css` | Styled text duration input, `roomBlocked` toggle, and output badges | accept | Ensures responsive desktop and narrow-phone layout without overflow. |
| `project/src/contract.test.ts` | Added 11 Vitest tests for T1–T8, hostile inputs, and rule precedence | accept | Verifies the Week 12 contract while all 53 existing tests still pass (64/64). |

### 4.5 Desktop and narrow screens

<!-- What evidence/code-desktop.png and evidence/code-narrow.png show, and anything you changed so the
     page works at phone width. Write below this line -->

`evidence/code-desktop.png` (1280×900) and `evidence/code-narrow.png` (375×812) show the updated `Room A-101` page with `Current time (now)` (`09:00`), `Start` (`11:30`), `Duration (minutes)` (`60`), `Room blocked` toggle (`no`), the timeline showing `B1`, `B2`, and the candidate slot, and the `Available` decision panel displaying `isAvailable: true`, `reasonCode: available`, and `Room A-101 is available 11:30-12:30.`. At 375px width, inputs and buttons stack into a single column with `scrollWidth <= innerWidth` (no horizontal overflow).

---

## 5. Task 4 — the low-code build

### 5.1 The builder

| | |
| --- | --- |
| Builder | Appsmith |
| Plan (must be a free one: say so) | free (Appsmith Community / Cloud Free plan) |
| Built-in AI used (`no`, or `yes` and for what) | no |
| Export (what is in `lowcode/`) | `lowcode/Room Booking Availability.json` (49,838 bytes, full Appsmith application JSON export) |

### 5.2 The configuration

| | |
| --- | --- |
| Start-time control | Input widget `startInput` (`INPUT_WIDGET_V2`, `inputType: "TEXT"`, label `"Booking start"`, placeholder `"HH:MM"`, default `"11:30"`) |
| Duration control | Input widget `durationInput` (`INPUT_WIDGET_V2`, `inputType: "TEXT"`, label `"Duration (minutes)"`, default `"60"`) |
| Room-status control | Switch widget `roomBlockedSwitch` (`SWITCH_WIDGET`, label `"Room is blocked"`, default off/`false`) |
| Current-time control | Input widget `nowInput` (`INPUT_WIDGET_V2`, `inputType: "TEXT"`, label `"Current time"`, default `"09:00"`) |
| Bookings data (where B1 and B2 live) | Read-only `AvailabilityJS.bookings` array (`B1: 10:00–11:00`, `B2: 14:00–15:00`) displayed in Table widget `BookingsTable` (`{{ AvailabilityJS.bookings }}`) |
| Availability workflow (the rules, in order) | Reactive JS evaluation in `AvailabilityJS.check()` bound to `Text1` (`message`), `Text2` (`AVAILABLE` / `UNAVAILABLE`), and `Text3` (`reasonCode`), evaluating: 1. `invalid_time` -> 2. `past_time` -> 3. `too_long` -> 4. `room_blocked` -> 5. `overlap` -> 6. `available` |
| Expressions or scripts (paste each one) | `AvailabilityJS.parseTime(str)` and `AvailabilityJS.check()` (from `lowcode/Room Booking Availability.json`): `parseTime(str)` parses `/^(\d{1,2}):(\d{2})$/` into minutes `0..1439`; `check()` validates `/^-?\d+$/` duration (`<= 0` or `startMin + dur > 1440` -> `invalid_time`), `startMin <= nowMin` -> `past_time`, `dur > 120` -> `too_long`, `roomBlockedSwitch.isSwitchedOn` -> `room_blocked`, `AvailabilityJS.bookings.find(b => startMin < b.endMin && endMin > b.startMin)` -> `overlap`, else `available`. Text bindings: `{{ AvailabilityJS.check().message }}`, `{{ AvailabilityJS.check().isAvailable ? "AVAILABLE" : "UNAVAILABLE" }}`, `{{ AvailabilityJS.check().reasonCode }}`. |

### 5.3 What the builder cannot implement

One row per requirement it could not meet, and what you did instead. If it met them all, one row:
`none`, and how you know.

| Requirement | What I did instead |
| --- | --- |
| Built-in `HH:MM` time picker and native rule engine without code | Appsmith's `INPUT_WIDGET_V2` (`TEXT`) had no native `HH:MM` time validation or declarative multi-rule precedence without JS, so I wrote `AvailabilityJS.parseTime` and `AvailabilityJS.check()` in a JSObject. |
| Automated unit test suite inside the builder | Appsmith Free Cloud has no built-in Vitest/unit-test runner for JSObjects, so I ran `T1`–`T8` manually in the Appsmith editor/preview and verified `Text1`–`Text3` and the JSObject Response pane (`evidence/lowcode-form-1.png.png`, `evidence/lowcode-form-2.png.png`). |

### 5.4 Incomplete, mocked or simulated

<!-- Name every part of the low-code build that is not real. "None" only if true. Write below this line -->

None — all availability rules, input validation, and fixed fictional booking data (`B1`, `B2`) execute live in `AvailabilityJS.check()` inside Appsmith; an empty unused `Api1` object remains in the export with no external datasource (`datasourceList: []`).

---

## 6. Task 5 — the identical tests

**Input** and **Expected** come from README §3.5, copied **before** either build. **Verdict:**
`PASS`, `FAIL`, `SIMULATED` or `NOT RUN`.

| ID | Input | Expected | Code-based observed | Code verdict | Low-code observed | Low-code verdict |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | 11:30, 60 min | Available · `available` | `Available` · `isAvailable=true` · `reasonCode=available` · `"Room A-101 is available 11:30-12:30."` | PASS | `AVAILABLE` · `reasonCode=available` · `"Room A-101 is available 11:30-12:30."` | PASS |
| T2 | 10:30, 60 min | Unavailable · `overlap` | `Unavailable` · `isAvailable=false` · `reasonCode=overlap` · `"Overlaps the booking 10:00-11:00."` | PASS | `UNAVAILABLE` · `reasonCode=overlap` · `"Overlaps booking 10:00-11:00."` (`evidence/lowcode-form-1.png.png`, `lowcode-form-2.png.png`) | PASS |
| T3 | 11:30, 60 min, blocked = yes | Unavailable · `room_blocked` | `Unavailable` · `isAvailable=false` · `reasonCode=room_blocked` · `"Room A-101 is blocked."` | PASS | `UNAVAILABLE` · `reasonCode=room_blocked` · `"Room A-101 is blocked."` | PASS |
| T4 | 11:30, 0 min | validation error · `invalid_time` | `Check your input` · `isAvailable=false` · `reasonCode=invalid_time` · `"Enter a duration from 1 to 120 minutes."` | PASS | `UNAVAILABLE` · `reasonCode=invalid_time` · `"Enter a valid time and duration."` | PASS |
| T5 | 11:30, 121 min | validation error · `too_long` | `Check your input` · `isAvailable=false` · `reasonCode=too_long` · `"A booking can last at most 120 minutes."` | PASS | `UNAVAILABLE` · `reasonCode=too_long` · `"A booking can last at most 120 minutes."` | PASS |
| T6 | 08:00, 30 min | validation error · `past_time` | `Check your input` · `isAvailable=false` · `reasonCode=past_time` · `"Choose a start time later than now."` | PASS | `UNAVAILABLE` · `reasonCode=past_time` · `"Choose a start time later than now."` | PASS |
| T7 | 13:00, 60 min (ends when B2 starts) | Available · `available` | `Available` · `isAvailable=true` · `reasonCode=available` · `"Room A-101 is available 13:00-14:00."` | PASS | `AVAILABLE` · `reasonCode=available` · `"Room A-101 is available 13:00-14:00."` | PASS |
| T8 | run T1–T7, then look at the bookings | still exactly B1 and B2 · `unchanged` | Bookings list still shows `10:00–11:00 B1` and `14:00–15:00 B2` (`unchanged`) | PASS | `BookingsTable` still shows exactly `B1` (`10:00–11:00`) and `B2` (`14:00–15:00`) (`unchanged`) | PASS |

---

## 7. Task 6 — the engineering effort

### 7.1 Minutes per phase

Whole minutes, timed as you went.

| Phase | Code-based | Low-code |
| --- | --- | --- |
| Setup | 5 | 3 |
| Implementation | 4 | 10 |
| Debugging | 2 | 5 |
| Testing | 3 | 3 |

### 7.2 Results

| | Code-based | Low-code |
| --- | --- | --- |
| Acceptance tests passed (`N/8`, as in §6) | 8/8 | 8/8 |
| Unresolved defects (a number) | 0 | 0 |

### 7.3 Review, export and version control

| | Code-based | Low-code |
| --- | --- | --- |
| How a change is reviewed | Git diff and PR review line-by-line on TypeScript/CSS files plus Vitest test diffs | Visual inspection in the Appsmith editor plus diffing the exported 49.8 KB JSON (`Room Booking Availability.json`) |
| How it is exported | Plain source files in `week-12/app/project/` (plus `npm run build` static bundle in `dist/`) | Application JSON export (`week-12/lowcode/Room Booking Availability.json`) |
| How it is version-controlled | Native Git commits on branch `week-12` (`1b57418`, `ac51764`, ...) | Appsmith Cloud history (optional Git sync exists, here exported manually as JSON committed to Git) |

### 7.4 Measured or impression

**Kind:** `measured` or `impression`. At least one of each.

| Statement | Kind |
| --- | --- |
| Low-code setup was faster (3 min vs 5 min), but low-code implementation and debugging took 15 min (10 + 5) compared to 6 min (4 + 2) for code-based with AI assistance. | measured |
| Setting up the Appsmith widgets felt easy, while implementing and debugging the JavaScript rule logic inside the builder was more complicated than the other phases. | impression |

---

## 8. Task 7 — the security review

**Result:** `ok`, `issue` or `n/a` (with the reason in the evidence).

| Area | What I inspected or tried | Code-based | Low-code | Evidence |
| --- | --- | --- | --- | --- |
| Input validation and output handling | Inspected `validation.ts`/`DecisionPanel.tsx` and Appsmith `AvailabilityJS`/`Text1`–`Text3`; entered `abc`, `-5`, `<img src=x onerror=alert(1)>` | ok | ok | Code: React JSX escapes text (no `innerHTML`); all 3 returned `invalid_time` (`xssImgCount=0`). Low-code: `AvailabilityJS.check()` enforces `/^-?\d+$/` and Appsmith `Text` renders `{{ ... }}` safely as plain text. |
| Permissions and public sharing | Checked code architecture and `Room Booking Availability.json` `exportedApplication.isPublic` | n/a | ok | Code: local static SPA with no accounts or public link. Low-code: `exportedApplication.isPublic` is `false` (private to owner's Appsmith account, not shared with anyone with the link). |
| Secrets | Inspected `week-12/app/` and `Room Booking Availability.json` | ok | ok | Code: no `.env`, API keys, or tokens (`mockAdapter` only). Low-code: `datasourceList` is `[]`, unused `Api1` body is empty, and `AvailabilityJS` holds no keys or tokens. |
| Connector access | Checked `data/rooms.ts` and `datasourceList` in Appsmith export | n/a | n/a | Code: fixed in-memory `SAMPLE_ROOMS` array; no external DB. Low-code: `datasourceList` is `[]`; `B1` and `B2` live in hardcoded `AvailabilityJS.bookings` with no external connector. |
| Dependency and platform updates (SCA) | Ran `npm audit` in `week-12/app` and `week-12/app/project`; checked Appsmith Cloud free plan visibility | issue | n/a | Code: `npm audit` found 3 dev-only advisories in `vitest` (`@vitest/mocker`, `tinypool`) and 2 dev-only advisories in `vite`/`esbuild` (`react` runtime has 0). Low-code: managed SaaS runtime; no user-run `npm audit` or platform CVE/patch control available. |
| Safe manual runtime checks (DAST) | Typed `abc`, `-5`, `<img src=x onerror=alert(1)>` into own running Vite (`127.0.0.1:4173`) and own Appsmith app | ok | ok | Code: headless Chrome run gave `dialogFired=false`, `xssImgCount=0`, `invalid_time` for all 3. Low-code: manual inputs in own Appsmith account returned `invalid_time` with no alert/HTML execution. |

**Only my own builds and my own account were tested:** yes

---

## 9. Comparison and recommendation

### 9.1 The comparison matrix

Evidence, not opinions. *Functional tests* is `N/8`, as in §6. *Build and repair time* is
implementation + debugging from §7.1, in minutes.

| Criterion | Code-based | Low-code | Evidence |
| --- | --- | --- | --- |
| Functional tests | 8/8 | 8/8 | §6: both builds passed all 8 cases (`T1`–`T8`); code also has 64 passing Vitest unit tests, while Appsmith tests were manual. |
| Build and repair time | 6 min | 15 min | §7.1: code took 4 + 2 = 6 min (`implementation + debugging`), whereas Appsmith took 10 + 5 = 15 min. |
| Customization | Full control (custom TS validation, responsive CSS, timeline) | Constrained to Appsmith widgets; rules required `AvailabilityJS` | Code enforces strict `HH:MM` input, custom mobile stacking (`375px`), and separated modules; Appsmith lacked native `HH:MM` validation and needed JS code. |
| Security controls | 5 ok/n/a, 1 dev-only SCA `issue` | 4 ok, 2 platform `n/a` | §8: both resist XSS (`<img ...>` -> `invalid_time`); code has transparent `npm audit` visibility (5 dev-only advisories); Appsmith has `isPublic: false` and no connectors, but runtime patching is opaque. |
| Versioning / portability | Plain TypeScript/CSS files in Git; any static/Vite host | 49.8 KB Appsmith-specific JSON export | Git diffs show exact lines in `booking.ts`/`validation.ts`; `Room Booking Availability.json` is tied to Appsmith's widget/layout schema. |
| Ongoing cost | Free (open-source React/Vite/Vitest; static hosting) | Free on Appsmith Community Cloud plan (with plan limits) | Code build has zero SaaS lock-in; Appsmith free plan works for a single demo app, while team/enterprise features require paid tiers. |

### 9.2 The comparison prompt and the answer

What you sent, exactly (the deck's prompt, then what you attached or pasted):

```text
Compare these code-based and low-code implementations against the same requirements and test evidence. Assess correctness, maintainability, portability, cost, and security. Identify unsupported assumptions. For each risk, provide the observable evidence needed to verify it. Do not treat a platform as secure merely because it is low-code.

Attached/summarized evidence:
- §3 Contract: Room A-101, B1 (10:00-11:00), B2 (14:00-15:00), now=09:00, SC1-SC6, reason codes invalid_time, past_time, too_long, room_blocked, overlap, available.
- §6 Results: Code-based 8/8 PASS (T1-T8, plus 64 Vitest tests); Low-code (Appsmith Free) 8/8 PASS (T1-T8 manual runs; T2 in evidence/lowcode-form-1.png.png and lowcode-form-2.png.png).
- §7 Effort: Code-based Setup 5m, Implementation 4m, Debugging 2m, Testing 3m (total 14m; build+repair 6m). Low-code Setup 3m, Implementation 10m, Debugging 5m, Testing 3m (total 21m; build+repair 15m).
- §8 Security: Code-based ok on XSS/secrets/DAST, n/a on sharing/connectors, issue on SCA (npm audit: 3 dev advisories in vitest/tinypool, 2 dev advisories in vite/esbuild). Low-code ok on XSS/DAST, isPublic=false, datasourceList=[], no secrets, n/a on platform SCA.
```

The answer, unedited:

```text
1. Correctness: Both builds pass all 8 functional cases (8/8) under the identical §3 contract. However, the code-based build backs correctness with 64 automated Vitest tests (including contract.test.ts for T1-T8 and edge cases), whereas Appsmith lacks a built-in unit test runner on the free plan and relies on manual re-testing after edits.
2. Maintainability: The code-based build separates validation (validation.ts), booking rules (booking.ts, checkAvailability.ts), and UI (DecisionPanel.tsx) into small diffable files. In Appsmith, UI layout and JSObject logic are bundled into a 49.8 KB JSON export (Room Booking Availability.json), and an unused Api1 action plus default widget hints ("Value must be atleast 6 chars") remained in the export.
3. Portability: The code-based build uses standard TypeScript/React/Vite and runs anywhere Node or static hosting is available. The Appsmith build is tied to Appsmith's proprietary widget DSL and runtime schema, requiring manual re-implementation to move platforms.
4. Cost: Both cost $0 today (open-source stack vs Appsmith Free Community plan), though code-based hosting remains free on static hosts whereas scaling Appsmith beyond free-tier limits incurs per-user or workspace fees.
5. Security & Unsupported Assumptions: Neither build shows XSS on hostile duration inputs (abc, -5, <img src=x onerror=alert(1)>), and Appsmith's export confirms isPublic=false and datasourceList=[]. Do not assume Appsmith is risk-free just because it is managed: the free plan exposes no SBOM or runtime patch log, so server/platform patch status is unverified. Likewise, do not assume npm audit fix safely clears all 5 Vite/Vitest dev advisories without breaking changes (vite@8.4.1 requires --force).
6. Observable Verification Evidence per Risk:
- Regression risk (Appsmith manual testing): check git diff/test logs vs manual T1-T8 screenshot/checklist after every edit.
- Platform dependency/patch risk (Appsmith): verify vendor security advisories/SOC2/runtime version notes rather than assuming automatic patching.
- Dev-dependency upgrade risk (Code): inspect package.json/package-lock.json and re-run npx vitest run and npm run build after any dependency bump.
- Widget misconfiguration risk (Appsmith): inspect exported JSON (exportedApplication.isPublic, datasourceList, widget validation fields) before deploying.
```

### 9.3 Its claims, checked

**Label:** `confirmed`, `plausible` or `unsupported`.

| Claim (from the answer) | What I checked | Label |
| --- | --- | --- |
| Code-based build backs correctness with 64 automated Vitest tests, whereas Appsmith relies on manual re-testing. | Ran `npx vitest run` in `week-12/app/` (3 files, 64 passed) and inspected `lowcode/Room Booking Availability.json` (no test suite present). | confirmed |
| Appsmith export confirms `isPublic=false`, `datasourceList=[]`, and contains an unused `Api1` and default `Value must be atleast 6 chars` tooltip. | Inspected `lowcode/Room Booking Availability.json` with Python and checked `evidence/lowcode-form-1.png.png` right property panel. | confirmed |
| Appsmith Free Cloud runtime is securely patched because it is a managed low-code platform (platform patch status). | Checked Appsmith editor UI and `Room Booking Availability.json`: no SBOM, runtime dependency version list, or patch log is exposed on the free plan. | unsupported |
| Running `npm audit fix` cannot clear the Vite dev advisory without a breaking `--force` upgrade (`vite@8.4.1`). | Checked real `npm audit` output in `week-12/app/project`: `vite <=6.4.3` requires `npm audit fix --force` (`Will install vite@8.4.1, which is a breaking change`). | confirmed |

### 9.4 My recommendation

**Recommended:** code-based

<!-- At least 40 words, citing your own numbers from §6, §7 and §8. Write below this line -->

I recommend the **code-based** build for this availability feature. Both builds passed `8/8` tests (`T1`–`T8`) in §6, yet in §7.1 the code-based build had less than half the build-and-repair time (`6` minutes vs `15` minutes in Appsmith, `14` minutes total vs `21` minutes) and provides `64` automated Vitest regression tests instead of manual re-testing. In §8, the code build gives full visibility into dependencies via `npm audit` (5 dev-only advisories, 0 in runtime `react`) and full control over strict `HH:MM` validation, clean Git diffs, and zero platform lock-in.

### 9.5 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

none

| Check | Why it stays |
| --- | --- |
| | |

---

## 10. Reflection

<!-- 80-150 words, in your own words, without the assistant: what the AI produced, what it got
     wrong, and what you verified yourself. Name at least one test case (T1...).
     Worthless: "Low-code was easier but code is more flexible. AI helped a lot."
     Worth everything: "The builder's AI wrote the overlap rule with <=, so T7 (13:00, 60 min) came
     back Unavailable; I fixed the expression to <. The comparison answer said the builder 'encrypts
     all data', which I marked unsupported: nothing on the free plan's settings page says so. Setup
     took 34 minutes against 6." -->

<!-- Write your reflection below this line -->

For the code-based build, I created/updated validation.ts, checkAvailability.ts, BookingForm.tsx, DecisionPanel.tsx, and contract.test.ts
While checking the outputs, I saw BookingForm.tsx initially showed literal backticks in the checkbox label / Appsmith's startInput kept a default "Value must be      
at least 6 chars" hint and had no native HH:MM picker or unit test runner / the comparison's assumption about Appsmith runtime patching was marked unsupported because no     
patch log or SBOM is shown on the free plan.
I verified T1–T8 myself in Appsmith preview and checked T2 (10:30, 60 min -> overlap) / T7 (13:00, 60 min -> available) / T8 (bookings unchanged) plus hostile 
inputs (abc, -5, <img src=x onerror=alert(1)>), and checked isPublic: True in the export JSON. Build and repair took 15 minutes in Appsmith (10 + 5) vs 14 minutes  
(4 + 2) for code.
# Week 12 — One Contract, Two Builds: Code-Based vs Low-Code

**Course:** AI-Driven Software Engineering (Fall 2026, KBTU SITE)
**Practice work #12** · 1 point · AI-use level: **D (AI-integrated, disclosure required)**
**Deadline:** Sunday 6 December 2026, 23:59 (Almaty)

> **This week your Smart Campus checker is built twice.** Your code-based version from Weeks 10–11
> is one build. The second is the **same feature in a visual low-code builder**, from the same
> contract, run against the same eight test cases. Then you measure the effort, review the security
> of both, and recommend one, with evidence.
>
> **Your choices, frozen once made:** the low-code builder (any you can use on a **free plan**: Appsmith,
> Budibase, TeleportHQ, Power Apps, Google Sheets with a form, Glide, AppSheet …), the assistant, and
> its exact model. **Do not buy a subscription.** The code-based side stays in the language your
> project already uses (TypeScript/JavaScript from Bolt.new), or Python or plain HTML/JavaScript if
> you start fresh. Your choice of language costs no marks.
>
> **Identical for everyone:** the contract (§3): its fixed data, SC1–SC6, the six reason codes and
> the eight cases T1–T8 with their expected results. Also the deck's two prompts, the verdict words
> and the file layout (§2).

---

## 1. The idea of this lab

A low-code builder gets you to a working screen faster. The open question is what that costs
afterwards. Can you test it the same way, see what changed in it, move it elsewhere, and keep it
secure? Opinions on this are cheap. This lab replaces them with numbers: the same eight cases on
both builds, the minutes per phase, and the same security checklist on both.

Two rules carry the whole lab, from the deck:

> **Do not modify the booking rules to favour one approach.** Both builds implement §3 exactly.
> **Low-code does not remove security responsibilities.** A builder app shared as "anyone with the
> link" is a finding, just like `innerHTML` in your code.

And one from our Week 11: **a claim is a hypothesis until evidence supports it.** That holds for an
AI's claims about your two builds, and for your own claim that "low-code was faster".

**Time budget:** ~50 min in class (Parts 0–2 and the start of Part 3, with the instructor's demo),
+ ~3 h at home.

---

## 2. Deliverables

By the deadline, your branch `week-12` must contain:

```
week-12/
├── README.md                  # this file (read-only)
├── lab-report.md              # THE worksheet: fill in all 10 sections
├── AI_USAGE.md                # AI disclosure (every week)
├── submission.yml             # machine-readable declaration: facts only
├── app/                       # the code-based build: your Smart Campus project (Part 0)
│   └── …                      #   validation, availability rules and UI display apart (Part 3)
├── lowcode/                   # the low-code build: the builder's export, or README.md saying why none
├── evidence/
│   ├── baseline.png           # the code-based checker before any change (Part 1)
│   ├── code-desktop.png       # the code-based build after Part 3, desktop width
│   ├── code-narrow.png        # the same page at phone width
│   └── lowcode-<any>.png      # the low-code build working (one or more: lowcode-form.png …)
└── tests/
    ├── check_comparison.py    # provided checker: do not edit
    └── validate_submission.py # provided validator for submission.yml: do not edit
```

Screenshots are `.png` or `.jpg`. **Never commit `node_modules/`, a virtual environment, a `.env`
file, or any real key, password, token or personal data.** `app/` stays under 10 MB.

---

## 3. The common contract

The deck's scenario (slide 12): **one fictional campus room with a fixed set of existing bookings.
A student selects a future start time and a duration. The system returns Available or Unavailable
with a clear reason.** No real personal data, no login, no payment, no production database. The
*Explain availability* feature of Week 11 is **not required**. It may stay in your project.

### 3.1 The fixed data

```text
Room:            Room A-101 (fictional)
Bookings:        B1 10:00-11:00    B2 14:00-15:00     (the same day as the request)
Current time:    09:00 for every test case (an input on the page, so the tests do not depend
                 on the clock)
Room status:     blocked = no, unless a case says yes
```

Your Week 10–11 page already has B1 and a current-time field. **Add B2.** It makes T7 possible.

### 3.2 Inputs and outputs (deck slide 24)

| Field | Direction | Type and allowed values |
| --- | --- | --- |
| `start` | input | a time `HH:MM`, the same day |
| `durationMinutes` | input | a whole number of minutes |
| `roomBlocked` | input | yes / no |
| `now` | input | a time `HH:MM` (09:00 in the tests) |
| `bookings` | input | the fixed list of §3.1, never changed by a check |
| `isAvailable` | output | true / false |
| `reasonCode` | output | one of the six codes below |
| `message` | output | the sentence the student sees |

Keep the field names and the codes **spelled exactly as here** in both builds, even where a builder
or a language would rename them. A renamed code is a different contract.

### 3.3 The rules, in this order, and the six reason codes

These are Week 11's codes, with the request given as a start and a duration (end = start + duration):

| Order | Rule | `reasonCode` | Example `message` |
| --- | --- | --- | --- |
| 1 | the duration is not a whole number, or is 0 or less, or the end is after 24:00 | `invalid_time` | Enter a duration from 1 to 120 minutes. |
| 2 | the start is not after the current time | `past_time` | Choose a start time later than now. |
| 3 | the duration is more than 120 minutes | `too_long` | A booking can last at most 120 minutes. |
| 4 | the room is blocked | `room_blocked` | Room A-101 is blocked. |
| 5 | it overlaps a booking: `start < booking.end` and `end > booking.start` | `overlap` | Overlaps the booking 10:00-11:00. |
| 6 | none of the above | `available` | Room A-101 is available 11:30-12:30. |

The messages are examples: word yours as you like, but they must be clear (SC6). The codes and the
order are fixed. A booking that only **touches** another one (ends at 14:00 when B2 starts at
14:00) does not overlap.

### 3.4 The shared acceptance criteria (deck slide 13)

The deck numbers these AC1–AC6. Your project's suite already uses AC1–AC6 for Week 10's contract,
in a different order, so this lab calls the shared criteria **SC1–SC6**. The text is the deck's:

```text
SC1 Start time must be in the future.
SC2 Duration must be greater than zero and at most 120 minutes.
SC3 Overlapping bookings are unavailable.
SC4 Blocked room is unavailable.
SC5 Display a clear decision without changing existing bookings.
SC6 Invalid input receives understandable feedback.
```

### 3.5 The eight cases (deck slide 27)

Every case uses the fixed data of §3.1 (now 09:00, B1 and B2, not blocked unless stated):

| ID | Case | Input | Expected |
| --- | --- | --- | --- |
| T1 | valid free interval | 11:30, 60 min | Available · `available` |
| T2 | overlap with an existing booking | 10:30, 60 min | Unavailable · `overlap` |
| T3 | blocked room | 11:30, 60 min, blocked = yes | Unavailable · `room_blocked` |
| T4 | duration = 0 | 11:30, 0 min | validation error · `invalid_time` |
| T5 | duration = 121 minutes | 11:30, 121 min | validation error · `too_long` |
| T6 | past start time | 08:00, 30 min | validation error · `past_time` |
| T7 | adjacent, non-overlapping interval | 13:00, 60 min (ends when B2 starts) | Available · `available` |
| T8 | booking data unchanged after checks | run T1–T7, then look at the bookings | still exactly B1 and B2 · `unchanged` |

Copy the **Input** and **Expected** columns into §6 of the worksheet **before you build anything**
(deck slide 24: "prepare a common set of test inputs before implementation"). The checker compares
your expected column with this table.

---

## 4. Before class

- Your **Week 11** branch with `week-11/app/` (or Week 10's, or Week 08's: see Part 0).
- An account on a **free** low-code builder. Check what the free plan allows before class (deck slide
  15). If one builder's free plan refuses a feature you need, choose another one now, not at 23:00.
- An assistant that can edit your project (Bolt.new, Claude Code, Cursor, Copilot), and a chat for
  the comparison prompt.
- Python 3.8+ for the checker.

---

## 5. The lab

### Part 0 — Setup (~5 min)

1. `git checkout main && git pull && git checkout -b week-12`.
2. Bring your project over **before** you unzip anything:
   ```text
   mkdir week-12
   git checkout week-11 -- week-11/app
   git mv week-11/app week-12/app
   ```
   From Week 10 or Week 08, replace `week-11` with that week in both lines. **Starting fresh** (no
   working project): put a plain HTML/JavaScript or Python checker in `week-12/app/` and write
   `new` as the starting point in §1. Your first commit is then the empty starting point.
3. Unzip `Week_12.zip` into the root of your repository, so that `week-12/README.md` sits next to
   `week-12/app/`.

### Part 1 — Task 1: freeze the baseline (~10 min)

1. Run the project as it is. Do not change anything yet.
2. In §2 of the worksheet record **the current version** (the commit, `git rev-parse --short HEAD`),
   **the booking data** the page holds now, and **the behaviour you expect** from it.
3. **Run the existing checks** (`npx vitest run` in `week-12/app/`, or whatever your project has) and
   paste the real output into §2.2. A project with no checks yet: write `none`, and why.
4. Save a screenshot of the running page as `evidence/baseline.png`.
5. Commit: `week-12: baseline frozen`. **This commit is your baseline.** Record its hash in §1.

### Part 2 — Task 2: the common contract, before any build (~10 min)

1. In §3 of the worksheet write **one user story** that both builds share (`As a …, I want …, so
   that …`).
2. For each of SC1–SC6, say **how each build will show it**: the field, the message, the rule.
3. Fill in the inputs and outputs: for each field of §3.2, its control in the code-based page and
   its control in the builder.
4. Copy T1–T8's **Input** and **Expected** into §6 (README §3.5). Leave the observed columns empty.
5. Commit: `week-12: contract and test inputs before implementation`. The grader reads the commit
   order. **The contract comes before both builds.**

### Part 3 — Task 3: the code-based build (~25 min)

1. Give your assistant the contract (§3 of this README) and send the deck's implementation prompt,
   **with `[environment]` replaced** by where you build (for example `my Bolt.new project (React +
   TypeScript, Vite)`), and nothing else changed:

```text
Act as a software engineering assistant. Implement the Smart Campus availability contract in [environment]. Keep all six acceptance criteria unchanged. Use fictional data only. Separate deterministic booking rules from presentation. Explain limitations and provide tests. Do not invent successful test results.
```

2. Paste what you sent and the answer into §4.3. **Decide every changed file** in §4.4: `accept`,
   `modify` or `reject`, and why. A change to a booking rule that is not in §3.3 is a `reject`.
3. The page must take a **start and a duration** (not a start and an end), hold **B1 and B2**, and
   show `isAvailable`, the **`reasonCode`** and the message. Keep **validation**, the **availability
   calculation** and the **UI display** in parts you can point at (deck slide 25), normally three
   files: name them in §4.1. All six reason codes appear in your source (the checker looks for them
   in `app/`).
4. **Usable on desktop and narrow screens.** Check it at phone width (browser dev tools → device
   toolbar, or your phone). Save `evidence/code-desktop.png` and `evidence/code-narrow.png`.
5. Your existing suite must still pass. Commit: `week-12: code-based build`.

### Part 4 — Task 4: the low-code build (~40 min, at home)

1. Create a new project in your builder (deck slide 26). Add the **start-time, duration and
   room-status controls**, a current-time control, and the fixed bookings B1 and B2 as the builder's
   data.
2. Configure the same availability workflow, in the order of §3.3. Use the builder's expressions or
   small scripts **only where necessary**, and paste each one in §5.2.
3. **Record every requirement the builder cannot implement** (§5.3), with what you did instead. A
   requirement it cannot meet is a result, not a failure of the lab.
4. **Label anything incomplete, mocked or simulated** (§5.4, deck slide 33). "None" is an answer
   only if it is true.
5. **Export what the builder lets you export** into `lowcode/`: its JSON or app export, a CSV of the
   data, the formulas. If it exports nothing on the free plan, write `lowcode/README.md` saying so,
   in at least fifteen words: the builder, what you tried, and which screenshots show the
   configuration instead.
6. At least one screenshot `evidence/lowcode-….png` of it working. One per rule screen is better.

The builder's own AI may help. Disclose it in §5.1 and `AI_USAGE.md`, and still check every rule
against §3.3.

### Part 5 — Task 5: run the identical tests (~25 min, at home)

Run T1–T8 on **both** builds and fill in §6: the observed result on each side and a verdict:

| Verdict | When |
| --- | --- |
| `PASS` | the observed result is the expected one, reason code included |
| `FAIL` | it differs: write what you saw, not what you hoped |
| `SIMULATED` | the result was mocked, faked or typed in by hand, not produced by the build |
| `NOT RUN` | the case could not be run on that side: say why in the observed cell |

**Never count a simulated result as a pass.** An observed cell that says simulated, mocked, fake,
hard-coded or by hand, with a `PASS` verdict, fails check L6. T1–T7 may be run by hand on the page.
For T8, look at the bookings after the other seven: in a builder that stores each request as a row,
this is where it shows.

### Part 6 — Task 6: compare the engineering effort (~15 min, at home)

1. **Time each phase as you go** (deck slide 28): setup, implementation, debugging, testing, in
   whole minutes, separately for each build (§7.1). Minutes you reconstruct afterwards are guesses.
2. Count the acceptance tests each build passed and the **unresolved defects** (§7.2).
3. Say how a change to each build is **reviewed, exported and version-controlled** (§7.3).
4. Write at least two statements about the comparison and label each one `measured` or
   `impression` (§7.4). At least one of each. "The builder felt faster" is an impression; "setup took
   12 minutes against 4" is measured.

### Part 7 — Task 7: the security review (~25 min, at home)

The checklist from the deck (slide 29), on **both** builds. For each row of §8, what you inspected
or tried, the result on each side (`ok`, `issue` or `n/a`) and the evidence:

| Row | What to look at |
| --- | --- |
| Input validation and output handling | injection and XSS: is the message built with `innerHTML` or plain text? What does each build do with a duration of `abc`, `-5` or `<img src=x onerror=alert(1)>`? |
| Permissions and public sharing | who can open or edit the builder app; "anyone with the link" is an issue |
| Secrets | any key or token in the page, the builder's client-side workflow, or a screenshot |
| Connector access | which data sources the builder app connects to, and with whose rights |
| Dependency and platform updates (SCA) | `npm audit` (or `pip-audit`) on the code build; who patches the builder |
| Safe manual runtime checks (DAST) | the hostile inputs above, typed into **your own** running builds |

`n/a` is a result only with the reason. **Do not scan third-party services without authorization**
(slide 29): not the builder's servers, not the university's, not a classmate's app. Your own builds,
in your own browser, with your own account.

### Part 8 — The comparison and the recommendation (~25 min, at home)

1. Fill in the **comparison matrix** (§9.1, deck slide 30) with evidence, not opinions. *Functional
   tests* is `N/8` and must equal §6. *Build and repair time* is implementation + debugging from
   §7.1, for each build.
2. Give an AI chat your §3 contract, the §6 table, the §7 numbers and the §8 checklist (paste them, or
   attach the files), and send the deck's comparison prompt, **exactly as written**:

```text
Compare these code-based and low-code implementations against the same requirements and test evidence. Assess correctness, maintainability, portability, cost, and security. Identify unsupported assumptions. For each risk, provide the observable evidence needed to verify it. Do not treat a platform as secure merely because it is low-code.
```

3. Paste it and the answer, unedited, into §9.2.
4. **Check at least three of its claims** yourself (§9.3) and label each one, as in Week 11:
   `confirmed` (you showed it), `plausible` (could be true, not shown) or `unsupported` (your
   evidence contradicts it, or it is not there). Say what you checked.
5. Your recommendation for this feature (§9.4): `code-based` or `low-code`, in at least forty words
   that cite your own numbers. Either answer is valid. One without evidence is not.

### Part 9 — Reflection, declaration, submit (~15 min, at home)

1. In §10, 80–150 words in your own words, without the assistant: **what the AI produced, what it got
   wrong, and what you verified yourself**. Name at least one test case (T1–T8).
2. From inside `week-12/`, run `python tests/check_comparison.py`. Every FAIL or ERROR you keep goes in
   §9.5 with the reason.
3. Fill in `AI_USAGE.md`.
4. Commit, note the hash with `git rev-parse --short HEAD`, fill in `submission.yml`, run the
   validator, commit, push, and open the PR (§9 below).

---

## 6. Verdicts

```
PASS   the check found what it was looking for
FAIL   the content is there but wrong, or not enough of it
ERROR  it could not check: a file, a folder or a section is missing
```

The test verdicts of §6 (PASS / FAIL / SIMULATED / NOT RUN) and the claim labels of §9.3 are yours.
The checker's verdicts are about your files, never about which build is better.

---

## 7. Checking your work

From inside `week-12/`:

```text
python tests/check_comparison.py
```

It runs 18 checks:

| Checks | What they look at |
| --- | --- |
| **A1–A3** | `app/`: source files, with all six reason codes in them (A1); `app/` and `lowcode/` clean: no `.env`, `node_modules/`, virtual environment, nested `.git` or key-like string, `app/` under 10 MB (A2); `lowcode/`: an export, or a `README.md` saying why there is none (A3). |
| **E1–E3** | Real screenshots: `evidence/baseline.png` (E1), `evidence/code-desktop` and `code-narrow` (E2), `evidence/lowcode-…` (E3). |
| **L1–L12** | The worksheet: setup (L1), the baseline: version, booking data, expected behaviour, the existing checks (L2), the contract: user story, SC1–SC6 for both builds, inputs and outputs (L3), the code-based build: three parts in `app/` files, run commands, the implementation prompt as sent and its answer, every changed file decided (L4), the low-code build: a free plan, the configuration, what it cannot implement, what is simulated (L5), T1–T8 on both sides with the expected results of §3.5 and honest verdicts (L6), the effort: minutes, counts as in §6, review and versioning, measured and impression (L7), the security review: six rows on both sides, own systems only (L8), the matrix: six rows, `N/8` as in §6, build and repair time as in §7.1 (L9), the comparison prompt as sent, its answer, three claims labelled (L10), the recommendation (L11), the reflection (L12). |

**The checker never runs your code, never opens your builder and never talks to an assistant.** It
reads files. The first run on the untouched folder gives `0 PASS · 15 FAIL · 3 ERROR`. That is the
intended start.

---

## 8. The declaration — `submission.yml`

Facts only. From inside `week-12/`:

```text
python tests/validate_submission.py
```

- **`checker.commit` is the commit you ran the checker at**, on your `week-12` branch.
- **Your numbers are re-run at the last commit of your pull request.** Numbers that do not match cost
  the whole *Evidence and honesty* criterion, so run the checker again after any change.
- **`project.baseline_commit`** is the commit of Part 1, step 5.
- **A FAIL you report costs you nothing extra.** List it in `known_fails` and say why in §9.5.

---

## 9. Submit

1. Push the branch with `git push -u origin week-12`.
2. Open a Pull Request `week-12 → main` in your own repository. Title: `Week 12 — Code-Based vs
   Low-Code`. Write the description in the fixed shape from `SETUP.md` §4.
3. **Leave the PR open. Do not merge it.**
4. In the Teams assignment *Practice 12*: **+ Add work → Link → paste the pull request URL.**

The deck asks you to email screenshots to the main lecturer. **That does not apply to our groups.**
The PR holds the screenshots, the shared contract, the eight-case table, the matrix, the security
checklist and the reflection.

**Deadline:** Sunday 6 December 2026, 23:59 (Almaty). Late submissions follow the course policy.

---

## 10. Grading — 1 point, 4 × 0.25

| Criterion | Complete (0.25) when … | Checks it needs |
| --- | --- | --- |
| **Baseline and contract** | The baseline frozen before any change: commit, booking data, expected behaviour, the existing checks run, a screenshot; one user story and SC1–SC6 for both builds, inputs and outputs, and T1–T8's inputs and expected results committed **before** either build | E1 L2 L3 |
| **Two implementations** | The code-based build takes a start and a duration, holds B1 and B2, returns the six reason codes, keeps validation, rules and display apart, works at desktop and phone width; the deck's implementation prompt sent and every changed file decided; the low-code build on a free plan from the same contract, its configuration and expressions recorded, what it cannot do and what is simulated labelled, exported or why not | A1 A3 E2 E3 L4 L5 |
| **Tests, comparison and security** | T1–T8 on both builds with the expected results of §3.5 and honest verdicts; minutes per phase, counts, review and versioning, measured kept apart from impressions; the six security rows on both builds with evidence, own systems only; the matrix with evidence; the deck's comparison prompt sent as written and three of its claims checked; a recommendation from your numbers | L6 L7 L8 L9 L10 L11 |
| **Evidence and honesty** | §1 complete; no secrets or `node_modules`; §9.5 and §10 your own; `AI_USAGE.md` complete; `submission.yml` passes the validator and its numbers match the re-run; the PR is open with 3 or more meaningful commits | A2 L1 L12 |

**A FAIL you report and explain costs you nothing extra; one you hide costs the whole criterion.**
A criterion is Complete when the checks it names pass. A failing check you report and explain in
§9.5 can lower its own criterion to Partial, and never anything else. Your builder, your language and
your assistant never affect the mark.

**Not accepted:** a booking rule changed so that one build passes · a simulated result counted as a
PASS · a paid plan · a scan of a system that is not yours · "low-code was faster" with no minutes
behind it · the AI's claims copied as `confirmed` without a check · "the tests pass" without the
observed results · real names, keys or personal data anywhere · a merged PR, a repo link, or an
emailed submission.

---

## 11. FAQ

**Which builder?** Any you can use for free that can hold the bookings, take the four inputs and show
the three outputs. The deck suggests Appsmith, Budibase, TeleportHQ or Power Apps. A Google Sheet
with formulas and a form in front of it is a valid low-code build. Check the free plan first.

**The builder uses the real clock for "now".** Then T6 and T1 depend on when you run them. Give the
builder a current-time input set to 09:00, as the code build has. If it cannot have one, record that
in §5.3 and mark the cases it affects `NOT RUN` with the reason.

**My builder appends every check as a new row.** Then T8 is a `FAIL` on the low-code side, and an
honest one. Keep the bookings and the requests in separate tables if the builder allows it, and
say which you did in §5.2.

**I did not finish Week 11.** Start from Week 10 or Week 08 (Part 0), or from nothing (`new`). The
code build must still meet §3. Week 11's *Explain availability* is not required.

**Can the assistant build the low-code version?** If the builder has its own AI, yes, disclosed. The
configuration, the test verdicts, the security results and the recommendation are your judgement.

**Is SIS 06 the same task?** It is the same idea on a feature of **your own** choosing, due later
(11 December). This practice is the Smart Campus version with a fixed contract. Nothing from this
worksheet may be copied into SIS 06, or the reverse.

**Where does the grader run my code?** It does not. The checker reads your files, and the grader reads
your table, your screenshots and your commits.

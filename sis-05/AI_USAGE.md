# AI Usage Disclosure — SIS #05

Required by the course academic policy (Generative AI use level **D — AI-integrated**).
You are responsible for the accuracy, testing and integrity of everything you submit,
including anything an AI tool produced.

| Tool | Exact model / plan | Used for | Which files it touched |
| --- | --- | --- | --- |
| Antigravity (`research` subagent) | Gemini 4 Hydrogen (High) | read-only risk review (Task 4) | none — "do not modify files" |
| Antigravity | Gemini 4 Hydrogen (High) | baseline checks, `README.md`, `AGENTS.md`, pattern evaluation, report drafting (§1–§9, §11) | `sis-05/project/README.md`, `sis-05/project/AGENTS.md`, `sis-05/report.md`, `sis-05/submission.yml` |
| Antigravity | Gemini 4 Hydrogen (High) | `R1` and `R2` regression tests and minimal fixes (Task 7) | `sis-05/project/project/src/booking.ts`, `sis-05/project/project/src/booking.test.ts`, `sis-05/project/project/src/explain.ts`, `sis-05/project/project/src/explain.test.ts` |

**The risk review ran in a mode where the assistant could not modify files, and `git status` showed
no change afterwards:** yes

**Every finding in report.md §5.2 was labelled after I opened the file or ran the command myself:** yes
> **TODO(HUMAN):** Independently verify each finding, label, and score in `report.md` §5.2 and §6 before signing.

**Every change to `project/` was reviewed by me as a diff before I accepted it:** yes / no
> **TODO(HUMAN):** Review all diffs in `sis-05/project/` and replace `yes / no` above with `yes` once reviewed.

**`AGENTS.md`: the assistant loaded it by itself / I pasted it / I did not use it with an assistant:**
the assistant loaded it by itself (read directly from `sis-05/project/AGENTS.md` on disk before editing).

**The weaknesses, the labels, the scores, the decisions and the reflection are my own judgement,
written by me:** yes / no
> **TODO(HUMAN):** Write `report.md` §10 in your own words without AI assistance, verify §2.4/§5.2/§6/§9.2, and answer `yes` above.

**Every output in report.md was pasted from a real run, unedited:** yes

**No real credentials, confidential data or personal data are anywhere in `sis-05/`:** yes

**Anything I accepted from the AI without fully understanding it:**
None — awaiting final student diff and report review.

Signed: Zhomartuly Zhanibek
Date: 06.12.2026
> **TODO(HUMAN):** Replace `<your name>` and `Date:` with your name and the submission date after reviewing all files.

# AI Usage Disclosure — Week 12

Required by the course academic policy (Generative AI use level **D — AI-integrated**).
You are responsible for the accuracy, testing and integrity of everything you submit,
including anything an AI tool produced.

| Tool | Exact model / plan | Used for | Which files it touched |
| --- | --- | --- | --- |
| Antigravity | Gemini 4 Hydrogen (High) | the code-based build, with the deck's implementation prompt (Task 3) | `week-12/app/project/src/lib/validation.ts`, `data/rooms.ts`, `types.ts`, `lib/checkAvailability.ts`, `components/BookingForm.tsx`, `components/DecisionPanel.tsx`, `App.tsx`, `index.css`, `contract.test.ts` |
| none (Appsmith built-in AI not used; adapted `AvailabilityJS` snippet from Antigravity) | n/a (Appsmith Community Free) | the low-code build: the builder's own AI, if you used it (Task 4) | `week-12/lowcode/Room Booking Availability.json` |
| Antigravity | Gemini 4 Hydrogen (High) | the comparison, with the deck's comparison prompt (Part 8) | none — a chat |

**Every file the assistant changed in Task 3 was reviewed by me before I accepted it (§4.4):** yes
<!-- Name anything you accepted without reading. -->

**The contract and T1–T8's expected results were committed before either build:** yes

**No booking rule was changed to make one build pass:** yes

**No simulated, mocked or hand-typed result is counted as a PASS in §6:** yes

**I tested only my own builds and my own account in §8:** yes

**I labelled every claim in §9.3 after checking it myself:** yes

**I used another assistant as well (to explain an error, to draft text in lab-report.md, …):** yes
<!-- If "yes": which one, the exact model, and for which section. -->
Antigravity (`Gemini 4 Hydrogen (High)`) drafted `lab-report.md` §1–§9 from observed command outputs, screenshots, exported Appsmith JSON, and my phase timings, and provided the `AvailabilityJS` JSObject snippet adapted in Task 4. Section 10 Reflection is written in my own words without an assistant.

**Every terminal output in lab-report.md was pasted from a real run, unedited:** yes

**Anything I accepted from the AI without fully understanding it:**
none
<!-- Name the file and the part. An honest entry here costs far less than a blank one that turns out to be untrue. -->

Signed: Zhomartuly Zhanibek
Date: 06.12.2026

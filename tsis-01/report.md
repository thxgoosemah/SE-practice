# TSIS #01 — Report: Vibe-Coded Personal Website

**Name:** Жағыпар Дидар Қанатұлы
**Group:** CSCI-2208
**Date:** 2026-12-09

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup

| | |
| --- | --- |
| Vibe-coding platform and plan (`free` and its name) | Google Gemini (free, per the author), Codex (free), and InfinityFree hosting (free). |
| Assistant (tool) | Codex for the adaptation. The original draft tool is unconfirmed. |
| Exact model (with its version, or `not displayed`) | not displayed |
| Stack (HTML/CSS/JS, PHP, React…, and any CSS framework) | HTML, CSS and vanilla JavaScript |
| Languages of the site (Kazakh, Russian, English; a mother tongue in place of one: say which) | Kazakh (kk), Russian (ru), English (en) |
| Hosting (InfinityFree, the subdomain) | InfinityFree, seddd.infinityfreeapp.com |

---

## 2. Task 1 — requirements baseline and Agile plan

### 2.1 Baseline

The baseline is reconstructed from the supplied Gemini transcript, design materials and released site. The date of the original written baseline is unverified.

| | |
| --- | --- |
| Target audience | Classmates, course staff and visitors interested in Didar's coursework and software projects. |
| User goals | Learn what Didar studies and builds, distinguish working features from planned work, and find his public GitHub profile. |
| Scope | A single public page covering education, subjects, projects, interests, goals and contact in Kazakh, Russian and English. |
| Constraints | Static HTML, CSS and JavaScript, free InfinityFree hosting, no private student data in the web bundle. |
| Risks | Stale translation assets, inconsistent language keys, missing mobile navigation, and template claims about someone else's work. |
| Exclusions | Server-side form processing, sign-in, analytics, and access to the projects' private data or code. |

### 2.2 Requirements

| ID | Functional requirement |
| --- | --- |
| FR-01 | Provide fragment links to each portfolio section from the page navigation. |
| FR-02 | Open the navigation on narrow screens and close it when the visitor presses Escape. |
| FR-03 | Offer complete Kazakh, Russian and English versions from a single URL path. |
| FR-04 | Update the page title, language attribute and rendered content when the language changes while preserving the current fragment. |
| FR-05 | Save the selected language locally. Use a supported URL language before the saved choice, then fall back to Russian. |
| FR-06 | Present four project cards. Describe working GitHub OAuth in Library and identify analytics and the interface as future work for the digest. |
| FR-07 | Offer contact through the author's public GitHub profile and show a privacy notice. |
| FR-08 | Use section anchors and an active-location indicator to help visitors identify their current section. |

| ID | Quality | Non-functional requirement (measurable) |
| --- | --- | --- |
| NFR-01 | Responsiveness | At 320, 375, 768, 960 and 1440 CSS px, the document scroll width must stay within the viewport. |
| NFR-02 | Usability, accessibility | The first Tab must focus a visible skip link. Escape must close the open mobile menu and return focus to its toggle. |
| NFR-03 | Privacy | The public bundle must contain no student ID, private phone number, contact form, or analytics. The only site-defined persisted visitor preference is the locale. |
| NFR-04 | Security | The public release must open over HTTPS. The external GitHub link must carry noopener and noreferrer. |
| NFR-05 | Performance | Keep deployable assets below 2 MB and use no remotely loaded fonts, libraries or images. |
| NFR-06 | Maintainability | Store translations in one dictionary with the same keys across all three locales. Every HTML binding must resolve. |

### 2.3 User stories and acceptance criteria

| ID | As a … I want … so that … |
| --- | --- |
| US-01 | As a visitor, I want to jump to Projects so that I can read the selected work quickly. |
| US-02 | As a multilingual visitor, I want to change language on the current section so that I keep my place. |
| US-03 | As a returning visitor, I want my language choice remembered so that I can read immediately. |
| US-04 | As a keyboard visitor on a narrow screen, I want Escape to dismiss the menu so that I can continue browsing. |
| US-05 | As someone looking to contact the author, I want a public GitHub link so that I can reach the profile without entering personal details. |
| US-06 | As a visitor comparing work, I want project cards in my language so that I can understand what the author built. |

| ID | Story | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-01 | US-01 | The desktop navigation is visible | I activate Projects | The URL fragment is projects and the matching link is identified as the current location. |
| AC-02 | US-02 | The page is open at Subjects in Russian | I select English | The Subjects fragment remains and the HTML language, title and URL language reflect the new choice. |
| AC-03 | US-03 | English was previously selected and saved | I reopen the origin without a language parameter | The English interface loads from the saved preference. |
| AC-04 | US-04 | The mobile menu is open | I press Escape | The menu closes and keyboard focus returns to the menu toggle. |
| AC-05 | US-05 | The Contact section is displayed | I inspect how to contact the author | The page provides the correct GitHub URL with new-tab protections and asks for no form input. |
| AC-06 | US-06 | The released site is served over HTTPS | I open each of the three language versions | Four project headings are rendered in each locale, including Library and Morning Digest. |

### 2.4 Backlog

This backlog groups the recorded work into two iterations. Historical sprint planning records were unavailable.

| Item | Stories / requirements | Priority | Iteration | Status |
| --- | --- | --- | --- | --- |
| Portfolio information and anchor navigation | US-01, FR-01, FR-06, FR-08 | must | 1 | Implemented |
| Language overlay and persistence | US-02, US-03, FR-03–FR-05 | must | 1 | Implemented |
| Keyboard navigation and GitHub contact | US-04, US-05, FR-02, FR-07 | must | 2 | Verified |
| Peer fixes and public release checks | US-06, NFR-01, NFR-04, NFR-06 | should | 2 | Published and verified |

### 2.5 Checkpoints

The commit you pushed for each checkpoint, and what changed since the previous one. *Questions asked*
is optional: a question you asked me, and the answer, if any.

| Checkpoint | Date | Commit | Questions asked | What changed |
| --- | --- | --- | --- | --- |
| CP1 Requirements | Unverified | Unverified | | No standalone requirements checkpoint appears in the supplied history. The baseline below was reconstructed from the transcript and shipped behaviour. |
| CP2 Design | 2026-12-09 | 2991daa | | Saved desktop and mobile wireframes, component diagram and language sequence diagram. |
| CP3 Prototype | 2026-12-09 | 702eea2 | | Adapted the draft to Didar's portfolio and verified it locally. |
| CP4 Quality | 2026-12-09 | 0ab7ff7 | | Recorded local Chrome and Edge results and the draft submission status. |
| CP5 Launch | 2026-12-09 | c22beff | | Published the corrected candidate after the peer review and verified it over HTTPS. |

**Draft repository history**

The author supplied this Git log for the personal draft in `sandbox/sample_proj`. The exported folder has no Git metadata, so the dates and file contents at those commits could not be verified from the export.

| Draft commit | Recorded change |
| --- | --- |
| `2768d45` | Added repository guidance and the decision log. |
| `b7a174f` | Added design notes, wireframes and UML diagrams. |
| `2f431c9` | Added initial semantic HTML and local SVG assets. |
| `09635a4` | Added responsive CSS. |
| `65e7447` | Added the three translations and language switcher. |
| `d609949` | Added the mobile menu and active-section tracking. |
| `8551ec3` | Added QA tests, screenshots, drafts and AI evidence. |
| `6cf3c65` | Added draft submission artifacts and an audit. |
| `0bdefbd` | Filled commit and AI metadata in the draft report and PDF. |

---

## 3. Task 2 — content, privacy and ethics

### 3.1 Content inventory

| Item | kk | ru | en | Source and owner | Licence or permission |
| --- | --- | --- | --- | --- | --- |
| Introduction and education | yes | yes | yes | Didar's own profile and KBTU coursework notes | Author-provided content |
| Subjects | yes | yes | yes | Didar's Software Engineering coursework | Author-provided material |
| Booking and portfolio cards | yes | yes | yes | Didar's coursework and this site | Author's own work |
| Library and morning digest cards | yes | yes | yes | Didar's project descriptions | Author-provided content |
| Interests and goals | yes | yes | yes | Didar's supplied biography | Author-provided content |
| Contact and privacy | yes | yes | yes | Didar's public GitHub handle and site behaviour | Author-provided URL and project copy |
| Favicon and CSS monogram | n/a | n/a | n/a | Author's supplied draft favicon and CSS initials | Author supplied the draft for adaptation. No external licence was recorded. |

### 3.2 Personal details

| Detail | Decision | Why |
| --- | --- | --- |
| Display name | public | Identifies the portfolio author. |
| University and coursework | public | Explains the context of the work. |
| Selected project descriptions | public | Shows skills and project status without exposing private data. |
| GitHub handle | public | Provides a public way to reach the author. |
| Interests and goals supplied for the portfolio | public | Adds context to the profile. |
| Student ID | omitted | Excluded from the site and public PR. Retained in the local declaration. |
| Email, private phone, address and grades | omitted | The visitor does not need these details to read the portfolio or reach the GitHub profile. |
| Telegram messages and login tokens | omitted | Their contents and credentials are outside the scope of the portfolio. |

### 3.3 Privacy and ethical risks

| Risk | What could go wrong on the site | Mitigation |
| --- | --- | --- |
| Oversharing | Contact details or IDs could be harvested from public files. | Use the public GitHub profile and exclude identifiers and private contact data from the bundle. |
| Copyright | Copied images or text might be published without permission. | Use author-supplied material, system fonts and local CSS artwork. Record the favicon's provenance. |
| False claims | A template card could assign someone else's work to Didar or overstate progress. | Use confirmed coursework and distinguish completed work from planned features. |
| Bias in generated text | Generated copy could assume a specialism, interests, or accomplishments. | Use the author's notes and keep descriptions equivalent across locales. |
| Account security | Hosting or project credentials could appear in a source file or screenshot. | Keep them outside the deployable bundle and exclude the hosting settings screenshot from Git. |

### 3.4 Contact method

The contact section links to the public GitHub profile and exposes no phone number or email address.

---

## 4. Task 3 — software design and UML

### 4.1 Sitemap and wireframes

```text
/
├── #home
├── #education
├── #subjects
├── #projects
├── #interests
├── #goals
└── #contact
```

| Wireframe | File in `design/` |
| --- | --- |
| Desktop | design/wireframe-desktop.puml |
| Mobile | design/wireframe-mobile.puml |

### 4.2 Diagrams

| Diagram | Kind | File in `design/` |
| --- | --- | --- |
| Behaviour | sequence | design/language-sequence.mmd |
| Structure | component | design/components.puml |

### 4.3 Architecture

| | |
| --- | --- |
| Page or component structure | A shared semantic HTML page with seven anchored sections and cards. |
| Navigation | Native fragment links, active-section tracking and a mobile menu. |
| Language switching | The controller reads translations from a JavaScript dictionary and updates text, labels and metadata in place. |
| Storage | localStorage stores only the language preference. A valid query parameter takes priority over storage. |

### 4.4 Design decisions

| # | Decision | Alternative considered | Trade-off |
| --- | --- | --- | --- |
| 1 | One HTML document and one locale dictionary | A separate HTML page per language | Shared layout reduces duplication. JavaScript handles localized text and missing keys. |
| 2 | Public GitHub link as the contact method | A contact form with a server handler | The site collects no messages or personal details. Contact depends on the options available from the GitHub profile. |
| 3 | Static project cards with default Russian text | Cards rendered entirely by JavaScript | The cards remain readable when keys are missing. The default Russian copy must stay synchronized with the dictionary. |

### 4.5 Reused components

| Component | Where it is used | Licence |
| --- | --- | --- |
| Author's supplied HTML, CSS, JavaScript and favicon draft | Adapted for the released portfolio | Supplied by the author for adaptation. No public licence was provided for the draft. |
| System fonts | Browser and operating system font stack | No font files are distributed with the site. |

## 5. Task 4 — vibe-coded implementation

### 5.1 The first version

**First usable output, committed unchanged:** Unverified. In the supplied draft log, `2f431c9` is the first HTML commit and `d609949` follows the responsive, language and mobile navigation work. The first working adaptation in the submission branch is `702eea2`.

Earliest available prompt for the adaptation (Gemini transcript, Exchange 1):

```text
Hi. I have a basic HTML portfolio template, but it contains placeholder examples of someone else's work. I need to adapt it to my real projects: the Library web application (where GitHub OAuth login is already working) and a morning digest bot (currently it only collects messages over 24 hours, while analysis and the interface are still planned). I also need to make the site trilingual (kk, ru, en) in a single file and remove the contact form—I will only leave a GitHub link so I don't expose my email or phone number. Can you help me rewrite the structure and copy?
```

### 5.2 Clean-up of the generated code

What you looked for, and what you found and removed. `none found` is a result when you say how you
looked.

| Looked for | What I found and removed |
| --- | --- |
| Unused code | Removed example-only sections, their translation entries, and the superseded hero asset. |
| Placeholder text | Replaced the supplied example's student profile and project cards with Didar's coursework and confirmed projects. |
| Fabricated claims | Removed example projects and biographical claims that could not be confirmed for Didar. |
| Exposed secrets | The assignment checker found no key-like strings in the deployable site. No Telegram credentials are included. |
| Unnecessary packages | The site has no runtime dependencies or package manifest. |

---

## 6. Task 5 — the three-language experience

### 6.1 Essential elements in every language

| Element | Kind | Kazakh | Russian | English |
| --- | --- | --- | --- | --- |
| Education | navigation | Білім | Образование | Education |
| Subjects | navigation | Пәндер | Предметы | Subjects |
| Projects | navigation | Жобалар | Проекты | Projects |
| Interests | navigation | Қызығушылықтар | Хобби и интересы | Interests |
| Goals | navigation | Мақсаттар | Цели | Goals |
| Contact | navigation | Байланыс | Контакты | Contact |
| Main project link | button | Жобаларды көру | Смотреть проекты | View projects |
| Document title | metadata | Жағыпар Дидар — Жеке портфолио | Жагипар Дидар — Персональное портфолио | Zhagypar Didar — Personal Portfolio |
| Technical project | content | Таңғы дайджест | Утренний дайджест | Morning digest |

The site has no form. Browser checks cover the supported-language whitelist and fallback for an invalid language value.

### 6.2 Review and encoding

| | |
| --- | --- |
| How I reviewed the translations (and which tools assisted) | Codex checked dictionary key parity and rendered output in Chrome and Edge. The three public versions were checked for titles and project headings. Personal language review remains unconfirmed. |
| How the switch keeps the visitor on the same page | The controller updates text and uses history.replaceState on the language parameter while retaining the fragment. |
| `lang` attribute per language | The page sets document.documentElement.lang to kk, ru or en when applying translations. |
| UTF-8 and Kazakh letters checked on the deployed site | Verified Kazakh project titles and Cyrillic rendering on HTTPS. The three language screenshots are in evidence/. |

---

## 7. Task 6 — testing, security and quality

### 7.1 Traceability

| Criterion | Requirement(s) | Test(s) | Result |
| --- | --- | --- | --- |
| AC-01 | FR-01, FR-08 | T-01, T-02 | PASS |
| AC-02 | FR-03, FR-04 | T-03, T-04 | PASS |
| AC-03 | FR-05 | T-05, T-11 | PASS |
| AC-04 | FR-02, NFR-02 | T-06, T-07 | PASS |
| AC-05 | FR-07, NFR-03, NFR-04 | T-08, T-09 | PASS |
| AC-06 | FR-06, NFR-04, NFR-06 | T-12, T-14 | PASS |

### 7.2 Executed tests

| ID | Category | Steps | Expected | Observed | Result | Environment |
| --- | --- | --- | --- | --- | --- | --- |
| T-01 | navigation | Resolve all fragment links | Every target exists | All fragments resolved | PASS | Chrome and Edge, local HTTP |
| T-02 | navigation | Open Projects from the desktop menu | Fragment and active link match | Both indicate Projects after scroll | PASS | Chrome and Edge, local HTTP |
| T-03 | language switching | Request kk, ru and en separately | Language and metadata match each locale | Three distinct titles and languages | PASS | Chrome and Edge, local HTTP |
| T-04 | language switching | Change language from the Subjects anchor | Same anchor, changed language in URL and storage | Anchor retained with en in query and storage | PASS | Chrome and Edge, local HTTP |
| T-05 | language switching | Load the same origin without the query parameter | Saved language selected | English loaded from localStorage | PASS | Chrome and Edge, local HTTP |
| T-06 | responsive layout | Measure widths 320, 375, 768, 960 and 1440 px | No horizontal overflow | Scroll width stayed within viewport at each width | PASS | Chrome and Edge, local HTTP |
| T-07 | accessibility | Open mobile menu and send Escape | Menu closes and returns focus | aria-expanded false with toggle focused | PASS | Chrome and Edge, local HTTP |
| T-08 | links | Inspect the GitHub contact anchor | Correct destination and new tab protections | Profile URL, target and both rel values matched | PASS | Chrome and Edge, local HTTP |
| T-09 | forms | Inspect contact controls | Site requests no personal data through a form | No form, input or textarea | PASS | Chrome and Edge, local HTTP |
| T-10 | accessibility | Press Tab on initial load | Skip link receives focus | Localised skip link focused | PASS | Chrome and Edge, local HTTP |
| T-11 | error handling | Load unsupported language after clearing saved preference | Fall back to Russian | ru became active | PASS | Chrome and Edge, local HTTP |
| T-12 | browser compatibility | Compare locale dictionaries and rendered bindings in both engines | All keys present across languages and browsers | Same key sets and complete DOM bindings in both browsers | PASS | Chrome and Edge, local HTTP |
| T-13 | deployed-site | Open the supplied InfinityFree URL over HTTPS and compare the page with the candidate | Updated portfolio is live | HTTPS loaded a previous version with example project cards | FAIL | InfinityFree, browser |
| T-14 | deployed-site | Reopen the updated release on HTTPS in kk, ru and en | Four populated project cards in every language and consistent ZD initials | All project titles appeared in each locale and the ZD monogram rendered | PASS | InfinityFree, browser |

### 7.3 Automated checks

| Tool | What it checked | Result |
| --- | --- | --- |
| Browser automation | Fragment navigation, language selection and fallback, responsive layout, keyboard interaction, contact and translation bindings | 12/12 for each browser on local HTTP |

```text
Chrome T-01 through T-12: all true; scroll widths 305, 360, 753, 945, 1425.
Edge T-01 through T-12: all true; scroll widths 305, 360, 753, 945, 1425.
```

### 7.4 Manual user test

With at least one other person. Their role, not their name.

| Tester (role) | What they tried | What they found | What I corrected |
| --- | --- | --- | --- |
| Peer reviewer (friend) | Reviewed the English desktop screenshot, navigation labels, Subjects, Projects and Contact | Praised the readability and privacy note. Flagged blank project cards, conflicting hero initials and a lone subject card in a two-column grid. | Added default project copy and versioned assets, matched the hero initials to ZD and let the subject card fill its row. Verified the release after uploading. |

### 7.5 Security and dependability

| Area | Status | Evidence |
| --- | --- | --- |
| HTTPS | Active | The corrected release loaded over HTTPS and showed all four translated project cards. |
| Input validation | Language allowlist | T-11 exercises the unsupported language fallback. The site has no form or server endpoint. |
| Secret handling | Client bundle checked | W2 and W3 passed. No credentials or student identifier in the static bundle. |
| Authentication (`none`, or the threat model) | none | The public portfolio serves static files. The separate Library project is described as coursework. |
| Graceful failure | Language fallback and noscript notice | T-11 passes. Storage reads and writes handle browser exceptions. |
| Backup of source files | Git worktree | The corrected candidate is saved in commit c22beff and tagged tsis-01-release. |

## 8. Task 7 — AI workflow and agentic review

### 8.1 Context engineering

| Context | How it was supplied |
| --- | --- |
| Requirements | The Gemini transcript describes the three languages, URL and anchor behaviour, privacy goals and confirmed project status. |
| Repository map | The draft supplied site/, documentation, design and deployment examples. The submission separates site/, design/, evidence/ and tests/. |
| Constraints | Keep the site static, preserve section context, use the public GitHub profile and omit private contact data. |
| Relevant files | The adaptation and follow-up verification used site/index.html, site/js/i18n.js, site/js/translations.js, site/js/nav.js and site/css/style.css. |

### 8.2 The agentic review

Follow-up Codex review brief used against the released source and recorded browser runs:

```text
Review the released portfolio against the acceptance requirements for locale state, projects and contact. Inspect security in the locale input and external link, accessibility in keyboard navigation and reduced motion, and maintainability in the shared dictionary and default card copy. Cite the relevant source files and observed tests.
```

The review confirmed that the locale is allowlisted, translated strings are inserted as text, and the external link has both rel protections. The CSS includes a reduced-motion rule and the browser runs verified the skip link and Escape behavior. Project defaults exist in both the HTML and the locale dictionary; they must be kept in sync. The table below records the technical decisions.

Original Gemini review prompt, reproduced from Exchange 6:

```text
Please review my final portfolio setup against these acceptance criteria before I submit:
- User scenario 1: Visitor switches between KZ, RU, and EN from #projects without losing scroll/anchor position, and tab title + html lang update.
- User scenario 2: Visitor inspects real project status (Library OAuth live vs. Morning Digest in progress) and navigates to GitHub via Contact without exposing personal email/phone.
- Privacy & Accessibility: No tracking scripts, only localStorage for language, mobile menu closes on Escape, and no horizontal scroll.
Check my translation consistency across kk, ru, and en and point out any remaining edge cases.
```

### 8.3 Suggestions and decisions

The decisions below record the technical disposition of the supplied suggestions against the released code. The student attestation is separate.

| # | Suggestion | Decision | Reason | Evidence |
| --- | --- | --- | --- | --- |
| 1 | Use a shared dictionary for all three languages. | accepted | One set of HTML sections can use all three locale dictionaries. | site/js/translations.js, T-12 |
| 2 | Preserve the fragment when writing the language to the URL. | accepted | Visitors can switch languages while they are reading a section. | site/js/i18n.js, T-04 |
| 3 | Localize privacy text and footer copy. | accepted | Both elements belong to the same language experience as the visible navigation. | site/js/translations.js, T-12 |
| 4 | Expand the Subjects card using an adaptive grid. | corrected | A separate adaptive rule is unnecessary for the current one-card section. The CSS removes that section from the two-column rule. | site/css/style.css, c22beff, T-06 |
| 5 | Recover the project cards by changing a renderProjects() lookup. | rejected | That function is absent from the shipped implementation. Existing static cards instead received default text and versioned assets. | site/index.html and site/js/i18n.js, c22beff, T-14 |

## 9. Task 8 — deployment and launch

### 9.1 Launch record

| | |
| --- | --- |
| Public URL (https://…) | https://seddd.infinityfreeapp.com/ |
| Final commit | c22beff |
| Release tag | tsis-01-release |
| Launch date | 2026-12-09 |
| Hosting limitations | Static assets on the free InfinityFree plan. Asset URLs were versioned when republishing so cached scripts would be refreshed. |
| Known limitations | Contact uses the GitHub profile. The independent review was based on screenshots and did not cover a physical phone. |

### 9.2 Checks on the deployed site

| Check | Result | Note |
| --- | --- | --- |
| Every language | PASS | All four project headings appeared in Kazakh, Russian and English. |
| Every navigation path | PASS | All fragment links resolved to existing sections. The Projects deep link loaded over HTTPS. |
| Every asset (images, fonts, styles) | PASS | Verified deployed assets over FTPS and checked rendered stylesheet, favicon and JavaScript output in the browser. |
| Every form | PASS | Confirmed the expected zero forms. The Contact section links to the public GitHub profile. |
| Mobile layout | PASS | Live narrow viewport used the collapsed navigation without horizontal overflow. Phone widths down to 320 px were verified locally. |

### 9.3 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| L4 | The first requirements checkpoint and its date are unverified. The retrospective baseline and backlog are recorded in section 2. |
| L7 | The earliest supplied adaptation prompt is quoted. The first untouched usable output is not verified by the draft log. |
| L8 | The site contains no form or localized validation message. Invalid locale codes fall back to Russian without a notice. |

---

## 10. Reflection

<!-- 400-600 words, in your own words, without the assistant: what changed from the first prompt to
     launch, what you verified, the remaining limitations, and the next improvement.
     Worthless: "Vibe coding was fun and the AI built my website quickly."
     Worth everything: "The first output had one HTML file per language, three copies of every
     section; T-04 failed when I changed my major in one of them. Moving the texts into
     lang/kk.json, ru.json and en.json made ..." -->

<!-- Write your reflection below this line -->

While adapting the initial draft, I decided to completely remove the template cards featuring someone else's work and replace them with my own projects: the Library web application and the morning digest service. This was necessary so that the portfolio reflected my actual development experience rather than placeholder content. After migrating the data with AI assistance, I personally double-checked every phrasing and technical detail by comparing the descriptions against my repository code. I was confident the cards truly represented my work once they included accurate names of implemented features, and the actual tech stack. The contact section links to my GitHub profile.
I paid special attention to honestly separating the current status of my projects from future plans. In the Library card, I clearly stated that GitHub OAuth login is already implemented and functional, whereas for the morning digest, I divided the description into two parts: the 24-hour message collection module is ready, while analytics and the web interface are still in development. This approach builds trust with visitors and recruiters because it immediately shows real progress without exaggeration. I verified these boundaries by proofreading the copy across all three languages and ensuring no planned module was described in the past tense as completed.
Working on trilingual support (kk, ru, en), I realized that website localization goes beyond translating visible strings—it is crucial to preserve the user's interaction context on the page. Instead of creating three separate HTML files, I chose to store all texts in a single dictionary and configured the script so that when switching languages, the visitor stays in their current section, such as #projects, while the browser simultaneously updates the tab title and the lang attribute on the html tag. This simplified markup maintenance and improved accessibility. I tested this mechanism in two browsers by switching languages from different page sections and checking the fallback language when entering an invalid ?lang= parameter.
I took personal responsibility for choosing the communication channel in the contact section: instead of a standard contact form or publishing my personal phone number and email, I decided to leave only a public link to my GitHub profile. The reason was to protect my personal data from spam and avoid connecting a server-side form handler for a static website. The trade-off is that visitors without a GitHub account may find it harder to message me quickly, though this channel is sufficient for showcasing code and professional communication. The local checks verified that the link points to my GitHub profile and is configured to open in a new tab.
Before deployment, I ran 12 local checks in Chrome and Edge, testing responsiveness without horizontal scrolling and closing the mobile menu with the Escape key, but noticed that the public InfinityFree address still showed the previous version of the site. Therefore, after uploading the updated HTML, CSS and JavaScript to the hosting server, I will repeat the language-switching and anchor-preservation checks on the live domain. As my next measurable step, I will open the published site on my smartphone, test every link, and ask a classmate without any hints to find the Library card and switch the interface language.

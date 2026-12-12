# TSIS #01 — Report: Vibe-Coded Personal Website

**Name:** Zhomartuly Zhanibek
**Group:** CSCI-2208     
**Date:** 2026-12-12

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup

| | |
| --- | --- |
| Vibe-coding platform and plan (`free` and its name) | Claude (claude.ai) — TODO: your plan name (free / other) |
| Assistant (tool) | Claude (agent mode with a sandbox shell) |
| Exact model (with its version, or `not displayed`) | Claude Opus 5.5 (`claude-opus-5-5`) |
| Stack (HTML/CSS/JS, PHP, React…, and any CSS framework) | HTML, CSS and vanilla JavaScript; no framework, no build step |
| Languages of the site (Kazakh, Russian, English; a mother tongue in place of one: say which) | Kazakh (kk), Russian (ru), English (en) |
| Hosting (InfinityFree, the subdomain) | InfinityFree, zhanibek-portfolio.free.nf |

---

## 2. Task 1 — requirements baseline and Agile plan

Honest note: these requirements were written on 12 December, after the code had been generated.
They come from my own answers; the assistant only put them into the tables.

### 2.1 Baseline

| | |
| --- | --- |
| Target audience | My friends who assess my IT skills, and future employers who see it as my portfolio. |
| User goals | See my interests, what I do and what I study; read it in their language, also on a phone; send me feedback. |
| Scope | One public page: about, education, projects, courses, contact form, privacy statement, in kk / ru / en. |
| Constraints | Static site (HTML, CSS, JS) on free InfinityFree hosting; no own server. |
| Risks | Spam if personal contact data is published; a visitor without a configured e-mail app cannot send the form. |
| Exclusions | Full personal information, student ID, phone number; server-side form processing. |

### 2.2 Requirements

| ID | Functional requirement |
| --- | --- |
| FR-01 | The site shows my interests (hobbies). |
| FR-02 | The site shows what I do (projects and experience). |
| FR-03 | The site shows what I study (education and courses). |
| FR-04 | The visitor can switch the language between Kazakh, Russian and English. |
| FR-05 | The visitor can use the site on a phone. |
| FR-06 | The visitor can send feedback through the contact form. |
| FR-07 | <!-- TODO (you): one more thing the visitor can do --> |
| FR-08 | <!-- TODO (you): one more thing the visitor can do --> |

| ID | Quality | Non-functional requirement (measurable) |
| --- | --- | --- |
| NFR-01 | Responsiveness | |
| NFR-02 | Usability | |
| NFR-03 | Accessibility | |
| NFR-04 | Privacy | |
| NFR-05 | Security | |
| NFR-06 | Performance, maintainability | |

### 2.3 User stories and acceptance criteria

| ID | As a … I want … so that … |
| --- | --- |
| US-01 | As a friend assessing my IT skills, I want to see my interests and what I do, so that I understand my skills. |
| US-02 | As a future employer, I want to see what I study, so that I can judge my background. |
| US-03 | As a visitor, I want to switch the language, so that I can read the site in my language. |
| US-04 | As a visitor on a phone, I want the site to work on my phone, so that I can read it anywhere. |
| US-05 | As a visitor, I want to send feedback through a form, so that I can contact the author without seeing his phone number. |
| US-06 | |

| ID | Story | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-01 | US-01 | The site is open | I scroll to Projects | I see my projects and interests |
| AC-02 | US-02 | The site is open | I open Education and Courses | I see what I study |
| AC-03 | US-03 | The site is open in one language | I press ҚАЗ, РУС or ENG | All texts change to that language |
| AC-04 | US-04 | I open the site on a phone | I look through the page | The page fits the screen and the menu works |
| AC-05 | US-05 | I am in Contact | I fill the form and press Send | My e-mail app opens with the message |
| AC-06 | US-06 | | | |

### 2.4 Backlog

| Item | Stories / requirements | Priority | Iteration | Status |
| --- | --- | --- | --- | --- |
| | | | 1 | |
| | | | 2 | |

### 2.5 Checkpoints

The commit you pushed for each checkpoint, and what changed since the previous one. *Questions asked*
is optional: a question you asked me, and the answer, if any.

| Checkpoint | Date | Commit | Questions asked | What changed |
| --- | --- | --- | --- | --- |
| CP1 Requirements | | | | |
| CP2 Design | | | | |
| CP3 Prototype | | | | |
| CP4 Quality | | | | |
| CP5 Launch | | | | |

---

## 3. Task 2 — content, privacy and ethics

### 3.1 Content inventory

| Item | kk | ru | en | Source and owner | Licence or permission |
| --- | --- | --- | --- | --- | --- |
| Hero (name, role) | yes | yes | yes | My own facts; text generated with Claude, checked by me | Own content |
| About, interests, plans | yes | yes | yes | My own facts; text generated with Claude, checked by me | Own content |
| Education (KBTU, SITE, major, year) | yes | yes | yes | My own facts | Own content |
| Project: JUZ40 learning content | yes | yes | yes | My work at JUZ40; link to juz40-edu.kz | TODO: permission from JUZ40 to mention it |
| Project: JUZDEREK website | yes | yes | yes | Team project; link to juzderek.vercel.app | TODO: permission from the team |
| Project: Unreal Engine levels | yes | yes | yes | My coursework | Own work |
| Project: this website | yes | yes | yes | This TSIS | Own work |
| Learning portfolio (4 courses) | yes | yes | yes | My own course descriptions | Own content |
| Contact form, privacy statement, footer | yes | yes | yes | Generated with Claude, checked by me | Own content |
| "ZZ" favicon / logo | n/a | n/a | n/a | Inline SVG and CSS, generated with Claude | Own content |
| Photos, icons, web fonts | n/a | n/a | n/a | None used | — |

### 3.2 Personal details

| Detail | Decision | Why |
| --- | --- | --- |
| Name | public | Identifies the author of the portfolio. |
| Interests, projects, studies | public | This is what friends and employers come to see. |
| Full personal information | omitted | I decided not to publish full information about myself, to avoid spam. |
| Student ID | omitted | To avoid spam and misuse. |
| Phone number | omitted | To avoid spam. |

### 3.3 Privacy and ethical risks

| Risk | What could go wrong on the site | Mitigation |
| --- | --- | --- |
| Oversharing | Spam if I publish my ID, phone or full personal information | I do not publish them; contact goes through the form |
| Copyright | Copyright problems if someone else's content is used | No third-party images, icons, fonts or templates on the site |
| False claims | AI-generated text could contain wrong data about me | Always check and compare the data |
| Bias in generated text | I noticed nothing of this kind | No action needed for now |
| Account security | A hosting or GitHub account could be compromised | Planned: turn on 2FA and protect the accounts (not done yet) |

### 3.4 Contact method

A contact form that validates the name, the e-mail and the message in the browser and then opens the
visitor's own e-mail app through a `mailto:` link. Nothing is sent to or stored on a server. Optional
public links (a professional e-mail, GitHub) are set in `site/js/content.js` → `CONTACT`. No phone number,
no address. My phone number and ID are not published, to avoid spam.

---

## 4. Task 3 — software design and UML

### 4.1 Sitemap and wireframes

```text
/  (index.html, ?lang=kk|ru|en)
├── #top        Hero
├── #about      About, interests, plans
├── #education  Education
├── #projects   Projects and experience
├── #courses    Learning portfolio
├── #contact    Contact form and links
└── #privacy    Privacy statement
```

| Wireframe | File in `design/` |
| --- | --- |
| Desktop | design/wireframe-desktop.puml |
| Mobile | design/wireframe-mobile.puml |

Honest note: the wireframes and diagrams were drawn on 12 December, after the code was generated.

### 4.2 Diagrams

| Diagram | Kind | File in `design/` |
| --- | --- | --- |
| Behaviour | use-case | design/use-case.puml |
| Structure | component | design/components.puml |

### 4.3 Architecture

| | |
| --- | --- |
| Page or component structure | One semantic HTML page (`header`, `nav`, `main` with seven `section`s, `article` cards, `footer`); `css/style.css` for presentation; `js/content.js` holds every text in kk/ru/en; `js/app.js` holds the behaviour. |
| Navigation | Sticky header with anchor links to each section; below 760px the links collapse behind a "Menu" button with `aria-expanded`, closed by a link click or Escape; skip link to `#main`. |
| Language switching | `app.js` picks the language from `?lang=` → `localStorage` (`site-lang`) → browser language → `kk`; replaces the text of every `[data-i18n]` element and every `[data-i18n-attr]` attribute, sets `<html lang>` and `document.title`, marks the active button with `aria-pressed`, and writes `?lang=` with `history.replaceState`, keeping the `#section`. |
| Storage | Only the chosen language in `localStorage`, wrapped in try/catch; no cookies, no analytics, no server data. |

### 4.4 Design decisions

| # | Decision | Alternative considered | Trade-off |
| --- | --- | --- | --- |
| 1 | One page for all three languages | A separate copy of the page for each language | More convenient and saves time. <!-- TODO (you): what do you lose? --> |
| 2 | Contact form through the visitor's e-mail app (`mailto:`) | A server that receives the form and sends the e-mail (a backend on Node.js, or Formspree / EmailJS) | The site is static and has no server. A backend would mean storing an e-mail password or API key, protecting against spam and paying for hosting or a third-party service, which is too complex for a portfolio; `mailto` works at once and for free. Minus: sending depends on the visitor's device. Without a configured e-mail client the button does nothing or opens an empty app, and if the visitor closes the window without sending, the site never knows, so some messages are lost. |

### 4.5 Reused components

| Component | Where it is used | Licence |
| --- | --- | --- |
| None | No template, CSS framework, icon set, web font or library; system font stack only | — |

## 5. Task 4 — vibe-coded implementation

### 5.1 The first version

**First usable output, committed unchanged:** TODO: hash of the commit `tsis-01: first AI output, unchanged`

Initial prompt (Claude, Claude Opus 5.5, 12 December 2026, with the TSIS README attached):

```text
Короче смотри, мне нужно сделать сайт, сделать деплой и чтобы ты сделал его по шаблону из Readme. прям полностью я верю давай
```

### 5.2 Clean-up of the generated code

What you looked for, and what you found and removed. `none found` is a result when you say how you
looked.

| Looked for | What I found and removed |
| --- | --- |
| Unused code | Read through index.html, app.js and content.js. Found a bug in app.js: the form read `form.name` (the form's own name attribute) instead of the name field; fixed to `form.elements["name"]`. The high-school block stays in index.html but is hidden while its text is empty. |
| Placeholder text | Searched for Lorem, John Doe, example, TODO. Found example contact values in the CONTACT comments of content.js; removed or replaced them with my own contact. |
| Fabricated claims | Read every text in content.js and checked it against the truth: major (Software Engineering) and year (3rd) are correct. |
| Exposed secrets | none found: checker W2 found no keys, passwords or .env in site/. |
| Unnecessary packages | none found: no package.json, no node_modules; plain HTML, CSS and JS. |
 
---

## 6. Task 5 — the three-language experience

### 6.1 Essential elements in every language

| Element | Kind | Kazakh | Russian | English |
| --- | --- | --- | --- | --- |
| Document title | metadata | Жәнібек Жомартұлы — жеке сайт | Жанибек Жомартулы — личный сайт | Zhanibek Zhomartuly — personal website |
| Meta description | metadata | translated | translated | translated |
| About | navigation | Мен туралы | Обо мне | About |
| Education | navigation | Білім | Образование | Education |
| Projects | navigation | Жобалар | Проекты | Projects |
| Courses | navigation | Пәндер | Предметы | Courses |
| Contact | navigation | Байланыс | Контакты | Contact |
| Privacy | navigation | Құпиялылық | Конфиденциальность | Privacy |
| Menu | button | Мәзір | Меню | Menu |
| See my projects | button | Жобаларымды көру | Смотреть проекты | See my projects |
| Send | button | Жіберу | Отправить | Send |
| Empty name | validation message | Атыңызды жазыңыз. | Введите ваше имя. | Please enter your name. |
| Invalid e-mail | validation message | Дұрыс e-mail енгізіңіз (мысалы, name@example.com). | Введите корректный e-mail (например, name@example.com). | Please enter a valid e-mail (for example, name@example.com). |
| Short message | validation message | Хабарлама кемінде 10 таңбадан тұруы керек. | Сообщение должно содержать не менее 10 символов. | The message must be at least 10 characters long. |
| Skip link | accessibility | Негізгі мазмұнға өту | Перейти к основному содержанию | Skip to main content |

### 6.2 Review and encoding

| | |
| --- | --- |
| How I reviewed the translations (and which tools assisted) | TODO (you): how you yourself read and corrected the kk / ru / en texts |
| How the switch keeps the visitor on the same page | Texts are replaced in place; `history.replaceState` updates only `?lang=` and keeps the `#section`, so the page does not reload or scroll. |
| `lang` attribute per language | `document.documentElement.lang` is set to `kk`, `ru` or `en`; each switch button also has its own `lang`. |
| UTF-8 and Kazakh letters checked on the deployed site | `<meta charset="UTF-8">`. TODO (you): check ә ғ қ ң ө ұ ү һ і on https://zhanibek-portfolio.free.nf and add the screenshots. |

---

## 7. Task 6 — testing, security and quality

<!-- TODO (you): run the tests yourself and record only what you observed. Never invent a result. -->

### 7.1 Traceability

| Criterion | Requirement(s) | Test(s) | Result |
| --- | --- | --- | --- |
| AC-01 | | | |
| AC-02 | | | |
| AC-03 | | | |
| AC-04 | | | |
| AC-05 | | | |
| AC-06 | | | |

### 7.2 Executed tests

| ID | Category | Steps | Expected | Observed | Result | Environment |
| --- | --- | --- | --- | --- | --- | --- |
| T-01 | deployed-site | Open https://zhanibek-portfolio.free.nf | The site opens | The site opened and works | PASS | Browser, InfinityFree |
| T-02 | navigation | | | | | |
| T-03 | language switching | Switch the languages on the live site | Texts change | Languages changed | PASS | Browser, InfinityFree |
| T-04 | language switching | | | | | |
| T-05 | responsive layout | Open the live site on a phone | The page fits the phone | Looked through on the phone, works | PASS | Phone, InfinityFree |
| T-06 | responsive layout | | | | | |
| T-07 | links | | | | | |
| T-08 | forms | | | | | |
| T-09 | accessibility | | | | | |
| T-10 | browser compatibility | | | | | |
| T-11 | error handling | | | | | |
| T-12 | deployed-site | Read the information about me on the live site | My information is shown | Information about me is shown | PASS | Browser, InfinityFree |

### 7.3 Automated checks

| Tool | What it checked | Result |
| --- | --- | --- |
| Headless Chrome (Playwright), run by the assistant on 12 December on the local files | `<html lang>` and title per language, the e-mail validation message, switching back to kk, console errors | Output below |
| Headless Chrome (Playwright) script, run by the assistant on 12 December on the local files | Anchor targets exist, one h1, every input has a label, no horizontal scroll at 320 / 390 / 768 / 1280 px, kk and ru have every key of en | Output below |
 
```text
desk-kk kk Жәнібек Жомартұлы — жеке сайт
mob-ru ru Жанибек Жомартулы — личный сайт
desk-en en Zhanibek Zhomartuly — personal website
err: Please enter a valid e-mail (for example, name@example.com).
after switch lang: kk ml?lang=kk
ERRORS []
```
 
```text
anchor targets missing: []
h1 count: 1
inputs without label: 0
width 320 scrollWidth 320
width 390 scrollWidth 390
width 768 scrollWidth 768
width 1280 scrollWidth 1280
i18n keys vs en: ['kk: missing 0', 'ru: missing 0']
```
 
W3C validator and Lighthouse were not run.

### 7.4 Manual user test

With at least one other person. Their role, not their name.
 
| Tester (role) | What they tried | What they found | What I corrected |
| --- | --- | --- | --- |
| A friend | Looked through the site, switched the language and read the information about me | The site works | Nothing needed correcting |

### 7.5 Security and dependability

| Area | Status | Evidence |
| --- | --- | --- |
| HTTPS | active | InfinityFree does not issue custom certificates for free subdomains; they are covered by a system-wide certificate (screenshot: evidence/ssl-panel.png). TODO (you): confirm the padlock on the live site. |
| Input validation | implemented | Name required, e-mail regex, message ≥ 10 characters, `maxlength` on every field (`site/js/app.js`). |
| Secret handling | no secrets in site/ | No keys, passwords or tokens in `site/`; no backend. |
| Authentication (`none`, or the threat model) | none | Public static site. |
| Graceful failure | implemented | localStorage wrapped in try/catch; contact form shows "not connected" when no e-mail is set; broken images hidden by an `error` handler; `noscript` notice. |
| Backup of source files | Git | Git branch `tsis-01` on GitHub. |

## 8. Task 7 — AI workflow and agentic review

### 8.1 Context engineering

| Context | How it was supplied |
| --- | --- |
| Requirements | The TSIS README was attached to the first prompt. TODO (you) |
| Repository map | |
| Constraints | |
| Relevant files | |

### 8.2 The agentic review

<!-- TODO (you): ask an agent for a real review of site/ against your requirements, security,
     accessibility and maintainability; paste the exact prompt here and verify the findings. -->

### 8.3 Suggestions and decisions

<!-- TODO (you): 3 accepted, 1 corrected, 1 rejected — your decisions, with evidence. -->

| # | Suggestion | Decision | Reason | Evidence |
| --- | --- | --- | --- | --- |
| 1 | | accepted | | |
| 2 | | accepted | | |
| 3 | | accepted | | |
| 4 | | corrected | | |
| 5 | | rejected | | |

## 9. Task 8 — deployment and launch

### 9.1 Launch record

| | |
| --- | --- |
| Public URL (https://…) | https://zhanibek-portfolio.free.nf |
| Final commit | TODO |
| Release tag | tsis-01-release |
| Launch date | 2026-12-12 |
| Hosting limitations | Free InfinityFree plan: no server-side e-mail (so the form uses `mailto:`); no custom SSL for free subdomains (system-wide certificate); a new domain can take up to 72 hours to resolve everywhere. |
| Known limitations | The contact form depends on the visitor's e-mail app: without one configured it does nothing, and the site never knows if a message was sent. The high school is not on the site yet. Not all tests were done and the report is not complete. |

### 9.2 Checks on the deployed site

| Check | Result | Note |
| --- | --- | --- |
| Every language | PASS | Languages switched on the live site. |
| Every navigation path | PASS | All six menu items led to their sections on the live site. |
| Every asset (images, fonts, styles) | PASS | The styles loaded; the site looked styled, not plain text. |
| Every form | PASS | Send with empty fields showed the red error messages. |
| Mobile layout | PASS | Checked on a phone. |

### 9.3 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.
 
| Check | Why it stays |
| --- | --- |
| E1 | Launch screenshots not yet added to evidence/ <!-- delete this row once added --> |
| E2 | Language screenshots not yet added to evidence/ <!-- delete this row once added --> |
| A1 | Fewer than six complete AI exchanges are recorded; I do not invent the missing ones. |
| L2 | Fewer than 8 FR and no measurable NFR were written. |
| L3 | Only 5 user stories were written. |
| L4 | No backlog and no checkpoint commits: the work was done in one go on 11–12 December. |
| L7 | No unchanged first-output commit was made, and the real initial prompt was shorter than 30 words. |
| L9 | AC-05 (the contact form) is not traced to an executed test yet. |
| L10 | Fewer than 12 executed tests; categories without a test are listed in 7.2. |
| L13 | All nine review findings were accepted; none were corrected or rejected. |
| L14 | The final commit hash is not recorded yet. <!-- delete once added --> |
| L15 | <!-- delete this row once your reflection is written --> The reflection is not written yet. |

## 10. Reflection

<!-- 400-600 words, in your own words, without the assistant: what changed from the first prompt to
     launch, what you verified, the remaining limitations, and the next improvement. -->

Для начало я пытался сделать это задание еще вчера, но из за того что assigmnet в тимсе работал очень плохо, точнее вообще не работал пришлось ждать следующего дня. На следующий день такая же проблема так что мне пришлось просить помощь у друга что тот помог мне сделать и обьяснить всю ситуацию целиком. Из-за того что assignment не работал и физически не мог посмотреть содержимое задания так что я попросил у него файлы чтобы позже начать работать с ними.

ИИ сделал мне краткий обзор того что мне нужно сделать, так же помог сделать сайт красивым и понятным. Деплой InfinityFree пришлось делать самому так как это было бы нечестно с моей стороны если бы все попросил ИИ за меня сделать. Это чудесный опыт который я бы запомнил бы.

То что SSL сертификаты не пришлось делать. InfinityFree не выдаёт отдельные SSL-сертификаты для бесплатных поддоменов вроде free.nf: они защищены общим системным сертификатом, поэтому сайт сразу открывается по HTTPS. Было трудно работать без заданного текста с задачой и просто работать с 1 файлом(ReadME)
Проверка была со всей стороны. С друга с телефона с ноутбука и все работало прекрасно. Весь функционал сайта работает хорошо без никаких багов и вылетов. В будущем планируются бэкенд часть для того чтобы улучшить функционал сайта. Я не успел заполнить весь report и из-за этого не смог сделать все проверки но считаю что это хороший опыт в этой сфере. Было бы у меня по больше времени я сделал бы полностью всю задачу от А до Я чтобы у меня была уверенность на защите. Мало функционален и все скорее всего. Выше я указывал что хотел бы улучшить сайт и довести его до совершенства чтобы потом использовать как портфолио для будущих компаний может быть. Я узнал что это очень легко делается. Я в предыдущим году делал сайт с бэкенд частью. Но деплой не делал. для меня было удивления что это все легко делается и просматривается.
Скорее всего сделал бы тесты для начало ведь они показывают всю структуру данного проекта. Без них не было бы понятно что и как и когда был сделан то или иной сайт или же проект. Для начало я добавил бы что форму можно было отправить на сервер и чтобы там потом их обрабатывать и смотреть пожелания от других людей. Я бы для начало сделал бы это
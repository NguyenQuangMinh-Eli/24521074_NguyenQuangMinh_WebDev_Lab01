# Lab 01 — Work Breakdown Structure (WBS) & Atomic Task Decomposition

> **Scope:** Homework 1 (`hw1-portfolio/`), Homework 2 (`hw2-drum-kit/`), Homework 3 (`hw3-event-hub/`), and Mandatory Governance (`project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`).
> **Rule:** Strictly ONE atomic sub-task per turn. Verify against the Acceptance Gate before committing. Never mix HTML, CSS, and JS in a single commit.

---

## Governance Setup (Pre-Code)

| Task ID | Scope | Deliverable | Verification Gate | Conventional Commit |
| :--- | :--- | :--- | :--- | :--- |
| **GOV-01** | `Lab01/` | `hw1-portfolio/`, `hw2-drum-kit/`, `hw3-event-hub/`, `project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md` | All 3 folders exist; all rules, contracts, and WBS milestones documented; `git init` scoped to `Lab01/` | `docs(spec): define component contracts & WBS table` |

---

## HW1 — Production Portfolio (`hw1-portfolio/`)

**Target:** Minimum 4 atomic milestones (decomposed cleanly across HTML, CSS/A11y, JS/Nav, Security/CSP, and Performance — 5 atomic commits).
**Contracts:**
- `localStorage` key `'theme'` (`'light' | 'dark'`), toggle button `[aria-pressed]`, CSS tokens in `:root` (zero hardcoded hex in rules).
- Zero `<div>` elements, 1 `<h1>`, skip-link `#main-content`, explicit `<label for="...">`, explicit `width`/`height` on `<img>`.

| Task ID | Milestone | Atomic Scope & Technical Requirements | Verification Gate | Conventional Commit |
| :--- | :--- | :--- | :--- | :--- |
| **HW1-M1a** | M1 (HTML Landmarks) | Semantic HTML5 boilerplate (`<html lang="en">`, no `X-UA-Compatible`), skip-link, `<header>`, `<nav>`, `<main>`, `<section>`, `<article>` project cards, `<form>` with explicit `<label>` + `aria-describedby`, `<footer>`. **0 `<div>` tags.** | DevTools Accessibility tree shows clean Landmark Tree; W3C HTML structure valid; exactly 1 `<h1>` & sequential headings | `feat(hw1): build semantic landmark tree (zero divs)` |
| **HW1-M1b** | M1 (WCAG 2.2 AA Audit) | CSS box-sizing reset, `:root` design tokens with WCAG 2.2 AA contrast (`>= 4.5:1`), light & dark token sets, mobile-first `375px` Flexbox navbar + 2D CSS Grid (`repeat(auto-fit, minmax(280px, 1fr))`), `:focus-visible` styles. | Contrast ratio `>= 4.5:1` in light & dark themes; zero horizontal scroll at `375px` | `fix(a11y): contrast & landmarks` |
| **HW1-M2** | M2 (Focus Trap Prevention) | Accessible keyboard navigation & theme switcher JS (`const`/`let`, `localStorage` key `'theme'`, `aria-pressed`), mobile menu / `<dialog>` focus management (`Tab`, `Shift+Tab`, `Escape` restores focus to trigger), zero focus traps. | Full keyboard-only walkthrough (`Tab` / `Shift+Tab` / `Enter` / `Escape`) without mouse; focus never trapped or lost; 0 console errors | `fix(nav): keyboard trap prevention` |
| **HW1-M3** | M3 (Strict CSP & Zero Inline) | Add strict `<meta http-equiv="Content-Security-Policy">` (`default-src 'self'; script-src 'self'; style-src 'self'`), bind contact form validation & status feedback (`textContent` only, `aria-live="polite"`) via external ES6+ module. Zero `onclick=` or inline `<style>`/`<script>`. | DevTools Console reports 0 CSP violations; `grep` confirms 0 inline handlers & 0 unescaped `innerHTML` | `feat(security): enforce strict CSP and zero inline handlers` |
| **HW1-M4** | M4 (Core Web Vitals) | Optimize local SVG/WebP portrait & project assets, enforce explicit `width`/`height`, `decoding="async"`, `loading="lazy"`, preconnect/font-free system stack. Audit Performance, A11y, Best Practices, SEO. | Lighthouse Performance/A11y/Best Practices/SEO targets (100 / zero CLS `0.00`, LCP `< 2.0s` on Fast 3G) | `perf: optimize assets` |

---

## HW2 — Drum Kit Engine (`hw2-drum-kit/`)

**Target:** Contract-first architectural decoupling across HTML, CSS, Audio Engine, Input Handling, and FIFO Beat Recorder (5 atomic commits).
**Contract Definition (Locked in Step 1 before JS):**
- Pad selector: `.drum-pad[data-key="<key>"][data-sound="<sound-id-or-path>"]`
- Decoupled Audio Engine API: `AudioEngine.play(soundId)` (and `AudioEngine.stopAll()` for clean control).
- Recorder Event Schema: `{ key: string, sound: string, offsetMs: number }` stored in a FIFO array queue.

| Task ID | Step | Atomic Scope & Technical Requirements | Verification Gate | Conventional Commit |
| :--- | :--- | :--- | :--- | :--- |
| **HW2-S1** | Step 1 (HTML Contract) | Semantic HTML5 shell (`<header>`, `<main>`, `<section>`, `<footer>`), skip-link, 1 `<h1>`, drum pad `<button class="drum-pad" data-key="..." data-sound="...">` contract, and recorder control buttons (`Record`, `Stop`, `Play`, `Clear`) + status region. Zero JS yet. | Verify every pad carries valid `data-key` and `data-sound`; 0 `<div>` soup; keyboard accessible `<button>` elements | `feat(hw2): commit HTML data-sound contract` |
| **HW2-S2** | Step 2 (CSS Grid & States) | CSS box-sizing reset, `:root` tokens, `375px` mobile-first responsive CSS Grid pad matrix, visual `.active` hit feedback, `:focus-visible`, `@media (prefers-reduced-motion: reduce)` support. | Clean grid at `375px` and desktop with zero horizontal overflow; WCAG `>= 4.5:1` contrast | `feat(hw2): style responsive drum pad grid and active states` |
| **HW2-S3** | Step 3 (Audio Engine) | Standalone ES6+ polyphonic audio module (`audio-engine.js`) using Web Audio API / cloned audio buffers decoupled from DOM events; supports rapid overlapping hits without clipping/cutting off prior notes. | Invoke `play()` repeatedly in DevTools Console; verify polyphonic overlap and 0 uncaught promise/audio errors | `feat(hw2): implement polyphonic audio engine` |
| **HW2-S4** | Step 4 (Keyboard & Pointer) | ES6+ input controller listening to W3C `keydown` (`event.key` normalized, **`if (event.repeat) return;`** guard) + pointer click on `[data-sound]`, triggering `AudioEngine.play(pad.dataset.sound)` and bounded `.active` visual pulse. Zero `keypress` / `keyCode`. | Hold key down -> fires once (no machine-gun repeat glitch); click & keyboard both trigger sound + visual pulse | `feat(hw2): bind keydown listener with repeat throttling` |
| **HW2-S5** | Step 5 (FIFO Beat Recorder) | Timestamped FIFO event queue (`performance.now()` delta `offsetMs`) capturing hits while recording; deterministic playback scheduler (`setTimeout` handles tracked & cleared on `Stop`/`Clear` to prevent memory/timer leaks); live UI state updates via `textContent`. | Record multi-beat sequence -> Stop -> Play reproduces exact rhythm in FIFO order; Clear/Stop cancels pending timers cleanly | `feat(hw2): implement FIFO timestamped beat recorder` |

---

## HW3 — Resilient Event Hub (`hw3-event-hub/`)

**Target:** Minimum 5 atomic commits covering semantic structure, resilient styles, and the 3 core slices (Drift-Free Countdown, Form State Machine, Double-Submit Guard & Sanitization).
**Contracts:**
- Target timestamp attribute: `<time id="event-countdown" datetime="2026-12-31T23:59:59Z">` (strict UTC ISO 8601).
- Form State Machine: `IDLE` -> `SUBMITTING` -> `SUCCESS` | `ERROR` (explicit `data-state` attribute on form container + `aria-busy`).

| Task ID | Slice | Atomic Scope & Technical Requirements | Verification Gate | Conventional Commit |
| :--- | :--- | :--- | :--- | :--- |
| **HW3-S0a** | Foundation (HTML) | Semantic HTML5 Event Hub (`<header>`, `<nav>`, `<main>`, `<section>` countdown & schedule `<article>`s, `<form>` with `<fieldset>`, explicit `<label>`, `aria-describedby`, `<output>`/`aria-live="polite"` status). **0 `<div>` tags.** | DevTools Accessibility tree valid; 1 `<h1>`; `<time datetime="...Z">` uses valid UTC ISO 8601 | `feat(hw3): build semantic event hub landmark structure` |
| **HW3-S0b** | Foundation (CSS) | Box-sizing reset, `:root` design tokens (`>= 4.5:1`), `375px` mobile-first Flexbox/Grid layout, visual styling for `[data-state="idle|submitting|success|error"]` and shimmer/busy indicators. | Zero horizontal overflow at `375px`; all 4 form states visually distinct and accessible | `feat(hw3): style responsive event hub and resilient states` |
| **HW3-S1** | Slice 1 (Countdown) | Drift-free countdown engine (`countdown.js`): parse UTC ISO 8601 with `Date.parse()`, calculate remaining `targetMs - Date.now()` each tick, schedule next update aligned to `1000 - (elapsed % 1000)` via `setTimeout` (no cumulative `setInterval` drift), clean `clearTimeout` on expiry/teardown, safe `textContent` updates. | Verify accuracy over simulated/throttled tab sleep; zero drift upon wake; clean stop at `00d 00h 00m 00s` | `feat(hw3): implement drift-free UTC ISO 8601 countdown` |
| **HW3-S2** | Slice 2 (State Machine) | Form state machine (`form-state.js`): explicit transition table `IDLE -> SUBMITTING -> SUCCESS | ERROR`, deterministic UI updates (`data-state`, `aria-busy`, status message via `textContent`), simulated async submission with controllable error/retry path. | Exercise all transitions (`Idle -> Submitting -> Success` and `Idle -> Submitting -> Error -> Idle`); invalid transitions rejected | `feat(hw3): implement registration form state machine` |
| **HW3-S3** | Slice 3 (Anti-Double-Submit & XSS) | Guard against concurrent double-submit (reject if `state === 'SUBMITTING'`, disable/lock submit control), strict client-side validation + input sanitization (strip/neutralize `<`, `>`, `&`, `"`, `'`, never use `innerHTML` for confirmation summary). | Rapid multi-click / Enter spam fires only 1 submission; `<script>alert(1)</script>` payload rendered inertly as literal text | `feat(hw3): add double-submit guard and XSS sanitization` |

# Lab 01 — Work Breakdown Structure (WBS) & Atomic Task Decomposition

> **Scope:** Homework 1 (`hw1-portfolio/`), Homework 2 (`hw2-drum-kit/`), Homework 3 (`hw3-event-hub/`), and Mandatory Governance (`project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`).
> **Rule:** Strictly ONE atomic sub-task per turn. Verify against the Acceptance Gate before committing. Never mix HTML, CSS, and JS in a single commit.

---

## Governance Setup (Pre-Code)

- [x] **GOV-01** — `bb53a64` `docs(spec): define component contracts & WBS table`
  - Created `hw1-portfolio/`, `hw2-drum-kit/`, `hw3-event-hub/`, `project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`.
  - Initialized local Git repository strictly inside `Lab01/`.

---

## HW1 — Production Portfolio (`hw1-portfolio/`)

- [x] **HW1-M1a** — `8cbb3a4` `feat(hw1): build semantic landmark tree (zero divs)`
  - Semantic HTML5 boilerplate (`<html lang="en">`, no `X-UA-Compatible`), skip-link `#main-content`, `<header>`, `<nav>`, `<main>`, `<section>`, `<article>` cards, `<table>`, native `<dialog>`, `<form>` with explicit `<label for="...">` + `aria-describedby`, `<img>` with `width="320" height="320"`. **0 `<div>` tags.**
- [x] **HW1-M1b** — `d464d7f` `fix(a11y): contrast & landmarks`
  - Mandatory `box-sizing: border-box` reset, `:root` design tokens (light & dark themes verified `>= 5.93:1` contrast, zero hardcoded hex outside `:root`), mobile-first `375px` Flexbox & 2D CSS Grid (`minmax(min(100%, 280px), 1fr)`), `:focus-visible`.
- [x] **HW1-M2** — `9dae099` `fix(nav): keyboard trap prevention`
  - Accessible `theme.js` with `aria-pressed` & `localStorage` key `'theme'` + `prefers-color-scheme: dark`, mobile nav `Escape` focus return, native `<dialog>` open/close focus restoration, and zero inline handlers.
- [x] **HW1-M3 / M4** — `434aacc` `perf(hw1): add optimized avatar asset and strict CSP`
  - Created local `assets/avatar.svg` matching `width="320" height="320"` (CLS = 0, zero external requests) and added strict `<meta http-equiv="Content-Security-Policy">` (`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'`).

---

## HW2 — Drum Kit Engine (`hw2-drum-kit/`)

- [x] **HW2-S1 (Contract)** — `ea8af0a` `feat(hw2-contract): define data-sound pad contract`
  - Semantic HTML5 shell with 8 `<button type="button" class="drum-pad" data-key="..." data-sound="...">` pads, recorder controls (`Record`, `Stop`, `Play`, `Clear`, `Halt`), `role="status" aria-live="polite"`, and FIFO queue `<ol id="beat-log">`.
- [x] **HW2-S2 (Audio Engine)** — `c791d71` `feat(hw2-audio): implement decoupled polyphonic audio engine`
  - Standalone `audio-engine.js` with zero DOM dependencies using Web Audio API synthesis (offline-capable, polyphonic voice tracking, clean `stopAll()`).
- [x] **HW2-S3 (Events, CSS & Recorder)** — `e8c5ebf` `feat(hw2-events): add repeat-guarded keydown and FIFO beat recorder`
  - `drum-kit.js`: W3C `keydown` + `event.key` with `if (event.repeat) return;`, editable-target guard, `Space` audio halt, and click delegation.
  - `beat-recorder.js`: FIFO timestamped queue (`performance.now()`), tracked `setTimeout` handles cleared on `Stop`/`Clear`.
  - `style.css`: `375px` mobile-first responsive pad grid, `.active` hit feedback, `:focus-visible`, `prefers-reduced-motion`.

---

## HW3 — Resilient Event Hub (`hw3-event-hub/`)

- [x] **HW3-S1 (Slice 1 — Countdown)** — `1d873ac` `feat(hw3): implement drift-free UTC ISO 8601 countdown`
  - `countdown.js`: strict UTC ISO 8601 regex validation (`...Z`), `targetMs - Date.now()` delta on every tick, recursive `setTimeout` aligned to exact second boundary (zero cumulative `setInterval` drift), clean `stop()` on `pagehide`.
- [x] **HW3-S2 & S3 (Slices 2 & 3 — Event Hub, Form FSM & XSS Guard)** — `cbf3c60` `feat(hw3): add resilient event hub, form FSM, and XSS guard`
  - `index.html`: semantic landmarks, 0 `<div>`, `<time datetime="2027-06-15T12:00:00Z">`, strict CSP, explicit `<label>` + `aria-describedby`, `role="status" aria-live="polite"`.
  - `style.css`: `375px` mobile-first Flexbox/Grid, visual `[data-state="idle|submitting|success|error"]` feedback, light/dark tokens.
  - `event-form.js`: explicit state machine (`IDLE -> SUBMITTING -> SUCCESS | ERROR`), double-submit lock while in-flight, control-char sanitization + `textContent`-only rendering (zero `innerHTML`).

---

## Final Audit & Governance Closure

- [x] **GOV-02** — Update `TASK_DECOMPOSITION.md`, complete `AI_FAILURE_AUDIT.md` (3 documented defects), and run static verification suite across HW1–HW3.

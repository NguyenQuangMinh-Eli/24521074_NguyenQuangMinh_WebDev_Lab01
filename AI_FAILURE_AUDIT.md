# AI Failure Mode Audit Log (Lab 01 — 15% Assessment Weight)

> **Engineering Principle:** *"AI can generate code. Developers are responsible for proving that it is correct."*
> Below are **3 concrete AI failure modes** caught and remediated during architecture review, static auditing, and Chrome DevTools verification across HW1–HW3.

## Summary Tracking Table

| Defect ID | Target Homework | Defect Category | Detection Method | Status | Commit Ref |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **DEFECT-01** | HW1 (`hw1-portfolio/`) | Layout / CSS Grid Overflow & Contrast | Static CSS Review + `375px` Math Check | Resolved | `d464d7f` |
| **DEFECT-02** | HW2 (`hw2-drum-kit/`) | Event Handling / Key Repeat & Audio Flood | Code Review + `git diff` Inspection | Resolved | `e8c5ebf` |
| **DEFECT-03** | HW3 (`hw3-event-hub/`) | Timing Drift & XSS (`innerHTML`) Risk | Static Audit + `setInterval` / Payload Analysis | Resolved | `1d873ac`, `cbf3c60` |

---

## DEFECT-01: Grid Minimum Track Overflow at Narrow Mobile Viewports & Hardcoded Contrast Risks

- **Homework & File:** `hw1-portfolio/style.css`
- **Related Commit / Sub-task:** `HW1-M1b` (`d464d7f`)
- **Severity:** High

### 1. Defect Description
- **Prompt / Context:** Requesting a responsive CSS Grid card layout with `repeat(auto-fit, minmax(280px, 1fr))` and light/dark theme tokens.
- **Failure Mode:** Typical AI output writes bare `minmax(280px, 1fr)` (which overflows horizontally when container content width drops below `280px`, e.g., zoomed or narrow mobile viewports) and mixes hardcoded hex codes or low-contrast accent blues (`#3b82f6` on white fails WCAG 2.2 AA `4.5:1` for normal text).

### 2. Diagnostic Method (Git Diff / Static Audit)
```bash
# Verified WCAG luminance contrast ratios across light & dark pairs
# and checked for any hardcoded hex color outside :root blocks
git show d464d7f -- hw1-portfolio/style.css
```
- Automated luminance verification confirmed every light/dark foreground-background pair must meet `>= 4.5:1`.

### 3. Refactored Solution (Verified Engineering Fix)
- Replaced bare `minmax(280px, 1fr)` with `minmax(min(100%, 280px), 1fr)` so grid tracks never force horizontal overflow.
- Centralized 100% of colors inside `:root` and dark-mode variable blocks using accessible accents (`#0369a1` on `#ffffff` = `5.93:1`, `#38bdf8` on `#1e293b` = `6.83:1`).
- **Verification Result:** 14/14 light & dark color pairs passed WCAG 2.2 AA (`5.93:1` to `17.85:1`); 0 hardcoded hex colors outside `:root`.

---

## DEFECT-02: Keyboard Event Flood on Held Keys & Uncleaned Recorder Timers

- **Homework & File:** `hw2-drum-kit/drum-kit.js`, `hw2-drum-kit/beat-recorder.js`
- **Related Commit / Sub-task:** `HW2-S3` (`e8c5ebf`)
- **Severity:** High

### 1. Defect Description
- **Prompt / Context:** Implementing keyboard triggering and timestamped beat playback for the drum kit.
- **Failure Mode:** AI frequently emits deprecated `keypress`/`event.keyCode`, forgets `if (event.repeat) return;` (causing audio flooding/glitching when a key is held down), fails to ignore keystrokes when focus is inside form controls, and schedules playback with untracked `setTimeout` calls that keep firing after `Stop` or `Clear`.

### 2. Diagnostic Method (Git Diff / Static Audit)
```bash
git show e8c5ebf -- hw2-drum-kit/drum-kit.js hw2-drum-kit/beat-recorder.js
grep -En "keypress|keyCode|event\.which" hw2-drum-kit/*.js
```
- Verified 0 occurrences of `keypress` or `keyCode` and inspected timer lifecycle tracking during `Stop`/`Clear`.

### 3. Refactored Solution (Verified Engineering Fix)
- Bound `window.addEventListener('keydown', ...)` using normalized `event.key`, guarded with `if (event.repeat) return;` and `isEditableTarget(event.target)`.
- Stored every playback `setTimeout` ID in a `Set` (`pendingTimers`) and cleared all handles in `clearPlaybackTimers()` on `startRecording()`, `stop()`, `clear()`, and re-`play()`.
- **Verification Result:** Zero deprecated keyboard APIs; zero untracked playback timers; clean FIFO ordering by `offsetMs`.

---

## DEFECT-03: Cumulative `setInterval` Countdown Drift & Unsanitized `innerHTML` Confirmation

- **Homework & File:** `hw3-event-hub/countdown.js`, `hw3-event-hub/event-form.js`
- **Related Commit / Sub-task:** `HW3-S1` (`1d873ac`), `HW3-S2/S3` (`cbf3c60`)
- **Severity:** Critical

### 1. Defect Description
- **Prompt / Context:** Building a countdown timer to a launch date and rendering user registration confirmation details.
- **Failure Mode:** One-shot AI implementations commonly decrement a local counter inside `setInterval(..., 1000)` (drifting significantly when browser tabs are throttled and failing across timezones when omitting the UTC `Z` suffix), lack an in-flight double-submit lock, and interpolate user inputs into `innerHTML` (opening a DOM-based XSS vector such as `<script>alert(1)</script>` or `<img src=x onerror=...>`).

### 2. Diagnostic Method (Git Diff / Static Audit)
```bash
git show 1d873ac -- hw3-event-hub/countdown.js
git show cbf3c60 -- hw3-event-hub/event-form.js
grep -En "setInterval|innerHTML|outerHTML|insertAdjacentHTML" hw3-event-hub/*.js
```
- Confirmed strict UTC ISO 8601 regex enforcement and zero unsafe DOM sinks.

### 3. Refactored Solution (Verified Engineering Fix)
- Enforced strict UTC ISO 8601 (`^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$`), recomputed `targetMs - Date.now()` on every tick, and aligned the next `setTimeout` to `remainingMs % 1000 || 1000` with `clearTimeout` on `pagehide`.
- Implemented an explicit `ALLOWED_TRANSITIONS` FSM (`idle -> submitting -> success | error`), rejected concurrent submits when `state === 'submitting'`, stripped control characters via `sanitizeText()`, and rendered all confirmation output exclusively via `textContent`.
- **Verification Result:** Zero `setInterval`, zero `innerHTML`, zero concurrent double-submits, and XSS payloads render inertly as literal text.

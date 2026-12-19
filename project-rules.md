# Project Architectural Constraints & Engineering Constitution (Lab 01)

> **Context Engineering Mandate:** Always parse this file (`project-rules.md`) and the target sub-task in `TASK_DECOMPOSITION.md` before proposing, generating, or modifying any code.

## 1. Tech Stack & Strict Bans

- **Allowed Stack (Exclusively):**
  - Vanilla **HTML5**
  - Modern **CSS** (CSS Custom Properties, Flexbox, 2D CSS Grid, `@media (prefers-color-scheme: dark)`, `@media (prefers-reduced-motion: reduce)`)
  - **ES6+ JavaScript** (`const` by default; `let` only when reassignment is strictly required)
- **Strictly Prohibited:**
  - **Zero external libraries/frameworks/CDNs:** No jQuery, Bootstrap, Tailwind CSS, icon CDNs, or external script CDNs.
  - **Zero `var`:** `var` is banned (hoisting bugs & global `window` pollution).
  - **Zero inline event handlers & inline styles:** `onclick="..."`, `onload="..."`, `style="..."`, and inline `<script>` / `<style>` blocks are strictly banned (enforced via strict CSP).
  - **Zero deprecated keyboard APIs:** `keypress` and `event.keyCode` / `event.which` are banned. Use `keydown` + `event.key` + `event.repeat` guard.
  - **Zero unsafe DOM sinks:** Never pass unsanitized user or external input to `innerHTML`, `outerHTML`, `insertAdjacentHTML`, or `document.write` (XSS prevention). Use `textContent` and `document.createElement`.
  - **Zero obsolete HTML boilerplate/tags:** Never include `<meta http-equiv="X-UA-Compatible" content="IE=edge">`, `<strike>`, `border="1"`, `cellpadding`, or `align` attributes.
  - **Zero `file:///` execution:** Always test via a local HTTP server (e.g., `http://localhost:5500`) so ES Modules, Web Audio, and CORS behave accurately.

## 2. HTML5 Semantic Architecture & Accessibility (WCAG 2.2 AA)

- **Boilerplate Contract:**
  - Include `<!DOCTYPE html>`, `<html lang="en">`, `<meta charset="UTF-8">`, and `<meta name="viewport" content="width=device-width, initial-scale=1.0">`.
- **Zero `<div>` Soup:**
  - Use semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`) and native elements (`<dialog>`, `<figure>`, `<figcaption>`, `<table>` with `<caption>`, `<thead>`, `<tbody>`, `<th scope="col|row">`, `<time datetime="...">`).
- **Heading Hierarchy:**
  - **Exactly ONE `<h1>`** per document.
  - Sequential heading order (`<h1>` -> `<h2>` -> `<h3>`); never skip levels. Use CSS for visual sizing.
- **Keyboard Navigation & Focus Management:**
  - First focusable element must be an accessible skip-link (`<a href="#main-content" class="skip-link">Skip to main content</a>`).
  - 100% keyboard operable (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`).
  - Visible `:focus-visible` outlines on all interactive controls.
  - **Zero keyboard focus traps** (especially in navigation menus, drawers, or `<dialog>` modals).
- **Forms & Contrast:**
  - Every input must have an explicit, visible `<label for="id">` paired with `<input id="id">`. Never use `placeholder` as a label replacement. Use `aria-describedby` for hints and error messages, and `aria-live="polite"` for async status updates.
  - Minimum WCAG 2.2 AA color contrast: **`>= 4.5:1`** for normal text, **`>= 3:1`** for large text and UI components.

## 3. Modern CSS & Mobile-First Layout Rules

- **Mandatory Box-Sizing Reset:**
  ```css
  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }
  ```
- **Design Tokens:**
  - Declare all colors, spacing, typography, and radii as CSS custom properties in `:root`. Zero hardcoded hex codes in component rules.
  - Theme persistence (where implemented) uses `localStorage` key `'theme'` and pairs seamlessly with `@media (prefers-color-scheme: dark)`.
- **Layout Engines:**
  - **Flexbox** for 1D layouts (navbars, toolbars, badges, alignment) — always use `gap` instead of margin hacks on children.
  - **CSS Grid** for 2D layouts (card grids, drum pad matrix, page shells) — prefer `repeat(auto-fit, minmax(280px, 1fr))` where appropriate.
- **Mobile-First Baseline:**
  - Design and verify at **`375px`** mobile viewport width **with zero horizontal scrolling** (`scrollWidth <= clientWidth`) before expanding to tablet/desktop breakpoints.

## 4. Performance, Core Web Vitals & Security

- **Zero CLS (Cumulative Layout Shift <= 0.1, target `0`):**
  - Always specify explicit `width` and `height` attributes on all `<img>` / `<picture>` media assets.
  - Provide descriptive `alt` attributes, `decoding="async"`, and `loading="lazy"` on below-the-fold images.
- **Performance Targets:**
  - `LCP <= 2.5s` (target `< 2.0s` on DevTools Fast 3G), `INP <= 200ms`.
- **Strict Content Security Policy (CSP):**
  - Enforce strict `<meta http-equiv="Content-Security-Policy" ...>` forbidding inline scripts and external origins (`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self'; object-src 'none'; base-uri 'self'`).

## 5. Anti-Monolithic Workflow & Git Discipline

- **4-Stage Decomposition:**
  1. Functional Slicing -> 2. Contract Definition -> 3. Atomic Generation (1 sub-task per turn) -> 4. Contract Verification.
- **Atomic Commits (Conventional Commits):**
  - Never combine HTML + CSS + JS in a single monolithic commit or one-shot dump.
  - Use Conventional Commits (`docs(spec): ...`, `feat(html): ...`, `feat(css): ...`, `feat(js): ...`, `fix(a11y): ...`, `fix(nav): ...`, `perf: ...`).
- **Verification Before Commit:**
  - Check DevTools Accessibility tree, `375px` viewport overflow, WCAG contrast, and DevTools Console (0 errors/warnings) before creating each atomic commit.

# GlitchCalc Kinetic Monochrome Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make GlitchCalc more noticeable with high-contrast monochrome styling and short input-driven motion.

**Architecture:** Preserve the current semantic HTML and gameplay closure. Update visual contrast in `styles.css`, then add one small JavaScript feedback function that restarts CSS animations after valid operations and round transitions.

**Tech Stack:** Semantic HTML, vanilla CSS, browser JavaScript, native `Element.classList`, `matchMedia`, and the existing browser self-check.

## Global Constraints

- Preserve all approved gameplay, scoring, streak, difficulty, restart, and move-trail behavior.
- Keep the site static and Vercel-compatible.
- Add no backend, storage, dependency, sound, or build step.
- Keep the existing responsive single-column layout.
- Preserve visible focus rings and 44px minimum touch targets.
- Respect `prefers-reduced-motion` in CSS and JavaScript.
- This directory is not a Git repository, so commit steps are omitted.

---

### Task 1: Increase monochrome contrast

**Files:**
- Modify: `styles.css`
- Modify: `index.html`

**Interfaces:**
- Consumes: Existing `.game-container`, `.session-strip`, `.calc-display`, `.btn`, `.btn-help`, `.modal-content`, and mobile breakpoint.
- Produces: A framed white game surface, inverted session strip, 2px calculator/button outlines, and responsive high-contrast states.

- [ ] **Step 1: Run the visual contract and verify it fails**

Open `http://localhost/GlitchCalc/` and evaluate:

```javascript
(() => {
    const frame = getComputedStyle(document.querySelector(".game-container"));
    const strip = getComputedStyle(document.querySelector(".session-strip"));
    const operation = getComputedStyle(document.querySelector(".btn-op"));
    return {
        frameBorder: frame.borderTopWidth,
        frameShadow: frame.boxShadow,
        stripBackground: strip.backgroundColor,
        operationBorder: operation.borderTopWidth
    };
})()
```

Expected current result:

```javascript
{
    frameBorder: "0px",
    frameShadow: "none",
    stripBackground: "rgba(0, 0, 0, 0)",
    operationBorder: "1px"
}
```

- [ ] **Step 2: Turn the game container into the visual frame**

Update `.game-container`:

```css
.game-container {
    width: 100%;
    max-width: 440px;
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 30px;
    background: var(--bg-surface);
    border: 2px solid var(--text-main);
    border-radius: 26px;
    box-shadow: 10px 10px 0 var(--text-main);
}
```

Increase body padding enough to contain the offset shadow.

- [ ] **Step 3: Invert the session strip**

Use:

```css
.session-strip {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    overflow: hidden;
    color: var(--text-inverse);
    background: var(--text-main);
    border: 2px solid var(--text-main);
    border-radius: 14px;
}

.session-metric + .session-metric {
    border-left: 1px solid rgba(255, 255, 255, 0.22);
}

.metric-label {
    color: #b8b8b2;
}

.metric-value {
    color: var(--text-inverse);
}
```

- [ ] **Step 4: Strengthen the calculator and controls**

Use a 2px near-black border on `.calc-display`, `.btn`, `.btn-help`, and `.modal-content`. Increase the calculator numeral scale and minimum height. Give operation buttons a monochrome inversion:

```css
.btn:hover:not(:disabled) {
    color: var(--text-inverse);
    background: var(--text-main);
    border-color: var(--text-main);
    transform: translate(-1px, -1px);
}

.btn:active:not(:disabled) {
    transform: translate(1px, 1px) scale(0.98);
}
```

Keep `.btn-next` black by default and invert it to white on hover. Keep the muted green/red result text, but make `.calc-display.state-won` primarily black with white text.

- [ ] **Step 5: Preserve the frame on mobile**

Inside `@media (max-width: 400px)`, use:

```css
.game-container {
    gap: 16px;
    padding: 18px;
    border-radius: 20px;
    box-shadow: 5px 5px 0 var(--text-main);
}
```

Keep document width at or below the viewport and all visible buttons at least 44px high.

- [ ] **Step 6: Bump the stylesheet cache key**

Change the stylesheet URL in `index.html` to:

```html
<link rel="stylesheet" href="styles.css?v=20260729c">
```

- [ ] **Step 7: Re-run the visual contract**

Expected:

```javascript
{
    frameBorder: "2px",
    stripBackground: "rgb(28, 28, 26)",
    operationBorder: "2px"
}
```

`frameShadow` must be non-empty and not `none`.

---

### Task 2: Add reactive motion and verify complete flows

**Files:**
- Modify: `script.js`
- Modify: `styles.css`
- Modify: `index.html`

**Interfaces:**
- Consumes: `elDisplay`, `elScore`, `elStreak`, `elStatus`, `gameStatus`, and the existing `applyOperation(operation)` update path.
- Produces: `restartAnimation(element, className)` and `playFeedback(type)`, where `type` is `"value"`, `"win"`, or `"loss"`.

- [ ] **Step 1: Add failing feedback assertions**

In `runSelfChecks()`, immediately after the operation-recording assertions, add:

```javascript
playFeedback("value");
assert(elDisplay.classList.contains("motion-value"), "value feedback class");

playFeedback("win");
assert(elDisplay.classList.contains("motion-win"), "win feedback class");
assert(elScore.classList.contains("motion-bump"), "score feedback class");
assert(elStreak.classList.contains("motion-bump"), "streak feedback class");

playFeedback("loss");
assert(elDisplay.classList.contains("motion-loss"), "loss feedback class");
assert(elStatus.classList.contains("motion-reveal"), "status feedback class");

elDisplay.classList.remove("motion-value", "motion-win", "motion-loss");
elScore.classList.remove("motion-bump");
elStreak.classList.remove("motion-bump");
elStatus.classList.remove("motion-reveal");
```

Open `http://localhost/GlitchCalc/?test=1`.

Expected: FAIL with `ReferenceError: playFeedback is not defined`.

- [ ] **Step 2: Implement the minimal feedback functions**

Add after the DOM references:

```javascript
var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function restartAnimation(element, className) {
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
}

function playFeedback(type) {
    if (reducedMotion.matches) return;

    if (type === "value") {
        restartAnimation(elDisplay, "motion-value");
        return;
    }

    restartAnimation(elDisplay, type === "win" ? "motion-win" : "motion-loss");
    restartAnimation(elStatus, "motion-reveal");

    if (type === "win") {
        restartAnimation(elScore, "motion-bump");
        restartAnimation(elStreak, "motion-bump");
    }
}
```

- [ ] **Step 3: Trigger feedback from the existing operation path**

After `updateInterface()` in `applyOperation(operation)`, add:

```javascript
playFeedback(
    gameStatus === "won" ? "win" :
    gameStatus === "lost" ? "loss" :
    "value"
);
```

Do not trigger feedback from `updateInterface()` itself; that function is called during initialization and self-check setup.

- [ ] **Step 4: Add the animation classes and keyframes**

Remove the existing `animation` declaration from `.calc-display.state-won` and delete the old `display-settle` keyframes so the new one-shot win animation owns that state. Then add:

```css
.motion-value {
    animation: value-snap 200ms cubic-bezier(0.2, 0.9, 0.25, 1);
}

.motion-win {
    animation: win-settle 360ms cubic-bezier(0.2, 0.9, 0.25, 1);
}

.motion-loss {
    animation: loss-shake 280ms ease-out;
}

.motion-bump {
    animation: metric-bump 320ms cubic-bezier(0.2, 0.9, 0.25, 1);
}

.motion-reveal,
.trail-step:last-child {
    animation: feedback-reveal 220ms ease-out;
}

@keyframes value-snap {
    0% { transform: translateY(4px) scale(0.96); opacity: 0.72; }
    100% { transform: translateY(0) scale(1); opacity: 1; }
}

@keyframes win-settle {
    0% { transform: scale(0.96); }
    55% { transform: scale(1.025); }
    100% { transform: scale(1); }
}

@keyframes loss-shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-5px); }
    50% { transform: translateX(4px); }
    75% { transform: translateX(-2px); }
}

@keyframes metric-bump {
    0% { transform: translateY(0); }
    45% { transform: translateY(-3px) scale(1.08); }
    100% { transform: translateY(0) scale(1); }
}

@keyframes feedback-reveal {
    0% { transform: translateX(-6px); opacity: 0; }
    100% { transform: translateX(0); opacity: 1; }
}
```

The existing `prefers-reduced-motion` rule reduces all animation duration; JavaScript also skips adding classes when reduced motion is active.

- [ ] **Step 5: Bump the stylesheet and script cache keys**

Use:

```html
<link rel="stylesheet" href="styles.css?v=20260729d">
<script src="script.js?v=20260729d"></script>
```

- [ ] **Step 6: Run the browser self-check**

Open `http://localhost/GlitchCalc/?test=1&verify=kinetic`.

Expected:

- No assertion failures.
- No uncaught local errors or warnings.
- At least three operation buttons render.
- Score and streak initialize to 0.

- [ ] **Step 7: Verify live desktop interaction**

Check:

- Valid operations animate the number and newest trail item once.
- Winning inverts the display and bumps score and streak once.
- Losing shakes the display once.
- Next puzzle and restart do not replay result animation.
- Hover inverts operation buttons; press compression remains visible.
- Focus rings remain visible.

- [ ] **Step 8: Verify mobile and reduced-motion layouts**

At 375 × 812:

- Document width equals viewport width.
- Frame and shadow remain visible without clipping.
- The metrics strip does not overlap.
- All visible buttons are at least 44px high.
- The help dialog stays inside the viewport.

With `prefers-reduced-motion: reduce`, state styling remains visible without meaningful motion.

- [ ] **Step 9: Run final static verification**

```powershell
$html = Get-Content -Raw index.html
$js = Get-Content -Raw script.js
$css = Get-Content -Raw styles.css

if ($html -notmatch 'styles\.css\?v=20260729d' -or $html -notmatch 'script\.js\?v=20260729d') {
    throw "Asset versions are stale"
}
if ($js -notmatch 'playFeedback' -or $js -notmatch 'prefers-reduced-motion') {
    throw "Motion behavior is missing"
}
if ($css -notmatch 'loss-shake' -or $css -notmatch 'metric-bump') {
    throw "Motion styles are missing"
}
if ($js -match 'localStorage|sessionStorage|fetch\(') {
    throw "Unexpected persistence or network code"
}
```

Expected: PASS with no output.

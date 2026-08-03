# GlitchCalc Focused Run Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add session scoring, streaks, difficulty, move history, and polished feedback to the existing static GlitchCalc game.

**Architecture:** Keep the existing HTML/CSS/JavaScript structure and JavaScript closure. Add only in-memory session state, render it through small existing-style update functions, and verify non-trivial behavior with assertions gated behind `?test=1`.

**Tech Stack:** Semantic HTML, vanilla CSS, browser JavaScript, native `<dialog>`, and browser `console.assert`.

## Global Constraints

- Use the existing `index.html`, `styles.css`, and `script.js` stack.
- Keep all state in memory; reloading resets the session.
- Add no backend, API, database, storage, dependency, or build step.
- Preserve randomized, BFS-verified puzzle generation.
- Preserve visible focus, live announcements, mobile support, and reduced-motion support.
- This directory is not a Git repository, so commit steps are omitted.

---

### Task 1: Add the focused-run interface structure

**Files:**
- Modify: `index.html`

**Interfaces:**
- Produces: DOM elements `score-value`, `streak-value`, `difficulty-value`, `move-trail`, and `btn-clr` for `script.js`.
- Consumes: Existing calculator, keypad, status, help dialog, and restart button IDs.

- [ ] **Step 1: Run the markup contract and verify it fails**

```powershell
$html = Get-Content -Raw index.html
@('score-value','streak-value','difficulty-value','move-trail') | ForEach-Object {
    if ($html -notmatch ('id="' + $_ + '"')) { throw "Missing $_" }
}
```

Expected: FAIL with `Missing score-value`.

- [ ] **Step 2: Add session metrics above the calculator**

Add this between `.game-header` and `.calculator`:

```html
<section class="session-strip" aria-label="Current run">
    <div class="session-metric">
        <span class="metric-label">Score</span>
        <strong class="metric-value" id="score-value">0</strong>
    </div>
    <div class="session-metric">
        <span class="metric-label">Streak</span>
        <strong class="metric-value" id="streak-value">0</strong>
    </div>
    <div class="session-metric">
        <span class="metric-label">Difficulty</span>
        <strong class="metric-value metric-value-text" id="difficulty-value">Easy</strong>
    </div>
</section>
```

- [ ] **Step 3: Add the move trail and clarify restart copy**

Add this immediately after `.calc-display`:

```html
<ol class="move-trail" id="move-trail" aria-label="Moves made"></ol>
```

Change `CLEAR` to `Restart puzzle`. Update the help dialog to explain that restart resets the current streak and that all progress resets on reload.

- [ ] **Step 4: Add page metadata**

Add:

```html
<meta name="description" content="A minimalist arithmetic puzzle game. Reach zero, build a streak, and sharpen your run.">
<meta name="theme-color" content="#fafaf8">
```

- [ ] **Step 5: Re-run the markup contract**

Run the command from Step 1.

Expected: PASS with no output.

---

### Task 2: Implement session state, scoring, move history, and self-checks

**Files:**
- Modify: `script.js`

**Interfaces:**
- Consumes: `score-value`, `streak-value`, `difficulty-value`, `move-trail`, existing puzzle controls, and operation objects shaped as `{ label, op, inv, n }`.
- Produces: `scoreRound(status, currentScore, currentStreak, remainingMoves) -> { score, streak, earned }`, `difficultyLabel(movesAllowed) -> string`, `restartPuzzle()`, and `runSelfChecks()`.

- [ ] **Step 1: Add failing browser assertions**

Add a `runSelfChecks()` function near the bottom of the closure and call it before `loadPuzzle()` only when the query string contains `test=1`:

```javascript
function runSelfChecks() {
    var win = scoreRound("won", 200, 2, 1);
    console.assert(win.score === 365, "win score");
    console.assert(win.streak === 3, "win streak");

    var loss = scoreRound("lost", 365, 3, 0);
    console.assert(loss.score === 365, "loss keeps score");
    console.assert(loss.streak === 0, "loss resets streak");

    console.assert(difficultyLabel(3) === "Easy", "easy label");
    console.assert(difficultyLabel(5) === "Medium", "medium label");
    console.assert(difficultyLabel(8) === "Hard", "hard label");

    for (var i = 0; i < 25; i++) {
        var puzzle = generatePuzzle(i % 7);
        console.assert(
            !!bfsVerify(puzzle.startValue, puzzle.targetValue, puzzle.buttons, puzzle.movesAllowed),
            "generated puzzle " + i + " is solvable"
        );
    }
}
```

At initialization:

```javascript
if (new URLSearchParams(window.location.search).get("test") === "1") {
    runSelfChecks();
}
loadPuzzle();
```

Open `http://localhost/GlitchCalc/?test=1`.

Expected: FAIL with `ReferenceError: scoreRound is not defined`.

- [ ] **Step 2: Add session and move-trail state**

Next to the existing state declarations, add:

```javascript
var score = 0;
var streak = 0;
var earnedPoints = 0;
var moveTrail = [];
```

Add DOM references for the four elements created in Task 1.

- [ ] **Step 3: Add the minimal pure scoring and difficulty functions**

```javascript
function scoreRound(status, currentScore, currentStreak, remainingMoves) {
    if (status !== "won") {
        return { score: currentScore, streak: 0, earned: 0 };
    }
    var nextStreak = currentStreak + 1;
    var earned = 100 + (remainingMoves * 25) + ((nextStreak - 1) * 20);
    return { score: currentScore + earned, streak: nextStreak, earned: earned };
}

function difficultyLabel(movesAllowed) {
    if (movesAllowed <= 3) return "Easy";
    if (movesAllowed <= 5) return "Medium";
    return "Hard";
}
```

- [ ] **Step 4: Record operations and results**

Change `applyOperation(opFn)` to accept the whole operation object:

```javascript
function applyOperation(operation) {
    if (gameStatus !== "playing") return;
    var raw = operation.op(currentValue);
    var normalized = normalizeValue(raw);
    if (!isValidNumber(normalized)) {
        elStatus.textContent = "That operation cannot be used here.";
        elStatus.className = "status-message";
        return;
    }
    currentValue = normalized;
    moveTrail.push({ operation: operation.label, value: currentValue });
    movesLeft--;
    checkGameState();
    updateInterface();
}
```

Update operation button listeners to call `applyOperation(btn)`.

- [ ] **Step 5: Score each completed round exactly once**

Keep `checkGameState()` as the only transition point:

```javascript
function checkGameState() {
    var nextStatus = currentValue === currentPuzzle.targetValue
        ? "won"
        : movesLeft <= 0 ? "lost" : "playing";

    if (nextStatus === "playing" || gameStatus !== "playing") return;

    gameStatus = nextStatus;
    var result = scoreRound(nextStatus, score, streak, movesLeft);
    score = result.score;
    streak = result.streak;
    earnedPoints = result.earned;
}
```

- [ ] **Step 6: Centralize puzzle restart behavior**

```javascript
function restartPuzzle() {
    if (gameStatus === "playing") streak = 0;
    currentValue = currentPuzzle.startValue;
    movesLeft = currentPuzzle.movesAllowed;
    gameStatus = "playing";
    earnedPoints = 0;
    moveTrail = [];
    renderKeypad();
    updateInterface();
}
```

Use `restartPuzzle()` for the footer restart control and retry action. In `loadPuzzle()`, reset `earnedPoints` and `moveTrail` without resetting session score or streak.

- [ ] **Step 7: Render session metrics and the move trail**

In `updateInterface()`, update the score, streak, and difficulty text. Create a `renderMoveTrail()` function that rebuilds the ordered list from `currentPuzzle.startValue` and `moveTrail` using `textContent`, then scrolls the latest item into view.

Use the win message:

```javascript
elStatus.textContent = "Solved · +" + earnedPoints + " points";
```

Use the loss message:

```javascript
elStatus.textContent = "Run ended. Try this puzzle again.";
```

- [ ] **Step 8: Run the browser self-check**

Open `http://localhost/GlitchCalc/?test=1` and inspect the console.

Expected: no assertion failures or uncaught errors; 25 generated puzzles verify as solvable.

---

### Task 3: Polish the minimalist interface and verify complete flows

**Files:**
- Modify: `styles.css`

**Interfaces:**
- Consumes: `.session-strip`, `.session-metric`, `.metric-label`, `.metric-value`, `.move-trail`, and existing game state classes.
- Produces: Responsive, focus-visible, reduced-motion-aware styling.

- [ ] **Step 1: Establish the warm-neutral visual tokens**

Keep the existing token names but update values:

```css
:root {
    --bg-main: #fafaf8;
    --bg-surface: #ffffff;
    --bg-hover: #f4f4f1;
    --bg-primary: #1c1c1a;
    --text-main: #1c1c1a;
    --text-muted: #71716b;
    --text-inverse: #ffffff;
    --border-color: #e7e7e2;
    --border-hover: #cdcdc6;
    --success: #287a52;
    --danger: #b54a4a;
}
```

Use `min-height: 100dvh` on `body`, keep the centered single-column layout, and increase `.game-container` to `max-width: 440px`.

- [ ] **Step 2: Style the session strip and trail**

Use a three-column grid for `.session-strip`, separators between metrics, small sentence-case labels, tabular numeric values, and no card shadow. Style `.move-trail` as a single-line horizontal sequence with subtle separators and native overflow.

- [ ] **Step 3: Refine controls and feedback**

Keep operation buttons at least 56px high. Use border/background/transform transitions rather than `transition: all`. Add a short display feedback animation through state classes, while keeping win green and loss red restrained. Rename `.btn-clr` visually if helpful but keep the selector for the existing ID.

- [ ] **Step 4: Respect reduced motion and narrow screens**

Add:

```css
@media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
        scroll-behavior: auto !important;
        transition-duration: 0.01ms !important;
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
    }
}
```

At `max-width: 400px`, keep all controls usable without horizontal page overflow and reduce only display/type spacing, not touch-target heights.

- [ ] **Step 5: Run static checks**

```powershell
$js = Get-Content -Raw script.js
$css = Get-Content -Raw styles.css
if ($js -notmatch 'scoreRound' -or $js -notmatch 'runSelfChecks') { throw "Missing game checks" }
if ($css -notmatch 'prefers-reduced-motion' -or $css -notmatch '100dvh') { throw "Missing responsive safeguards" }
```

Expected: PASS with no output.

- [ ] **Step 6: Verify in a desktop browser**

Check:

- A new run starts at score 0, streak 0, and Easy.
- Applying an operation appends its label and result to the move trail.
- A win adds the exact formula result once and increments the streak.
- Next puzzle preserves score and streak.
- A loss preserves score and resets streak.
- Restart restores the puzzle, clears the trail, and resets an active streak.
- Help opens, closes by button and backdrop, and returns focus.
- Every interactive element has a visible focus indicator.

- [ ] **Step 7: Verify the mobile layout**

At 375 × 812:

- No horizontal page scroll appears.
- The move trail scrolls inside its own row.
- Metric labels and values remain readable.
- All buttons remain at least 44px high.
- The dialog fits inside the viewport.


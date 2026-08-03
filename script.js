// script.js - GlitchCalc randomised infinite puzzle game

(function () {
    "use strict";

    // ── Operations pool ────────────────────────────────────────────────

    var OPS = [
        { label: "+{n}",  gen: function () { var n = randInt(1, 9);  return { label: "+" + n,  op: function (v) { return v + n; }, inv: function (v) { return v - n; }, n: n }; } },
        { label: "\u2212{n}", gen: function () { var n = randInt(1, 9);  return { label: "\u2212" + n, op: function (v) { return v - n; }, inv: function (v) { return v + n; }, n: n }; } },
        { label: "\u00D7{n}", gen: function () { var n = randInt(2, 5);  return { label: "\u00D7" + n, op: function (v) { return v * n; }, inv: function (v) { return v / n; }, n: n }; } },
        { label: "\u00F7{n}", gen: function () { var n = randInt(2, 5);  return { label: "\u00F7" + n, op: function (v) { return v / n; }, inv: function (v) { return v * n; }, n: n }; } },
        { label: "+{n}",  gen: function () { var n = randInt(10, 15); return { label: "+" + n,  op: function (v) { return v + n; }, inv: function (v) { return v - n; }, n: n }; } },
        { label: "\u2212{n}", gen: function () { var n = randInt(10, 15); return { label: "\u2212" + n, op: function (v) { return v - n; }, inv: function (v) { return v + n; }, n: n }; } },
        { label: "\u00D72", gen: function () { return { label: "\u00D72", op: function (v) { return v * 2; }, inv: function (v) { return v / 2; }, n: 2 }; } },
        { label: "x\u00B2", gen: function () { return { label: "x\u00B2", op: function (v) { return v * v; }, inv: function (v) { return Math.sqrt(v); }, n: 0 }; } }
    ];

    // ── Helpers ─────────────────────────────────────────────────────────

    function randInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    function pickRandom(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function shuffle(arr) {
        for (var i = arr.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
        }
        return arr;
    }

    function normalizeValue(value) {
        var rounded = Number(value.toFixed(10));
        return Object.is(rounded, -0) ? 0 : rounded;
    }

    function isValidNumber(value) {
        return typeof value === "number" &&
            isFinite(value) &&
            Math.abs(value) <= Number.MAX_SAFE_INTEGER;
    }

    function isInteger(v) {
        return isValidNumber(v) && Math.abs(v - Math.round(v)) < 1e-9;
    }

    function formatDisplay(value) {
        if (!isValidNumber(value)) return "Error";
        var s = String(value);
        if (s.length > 12) {
            var exp = value.toExponential(4);
            if (exp.length > 14) exp = value.toExponential(2);
            return exp;
        }
        return s;
    }

    function fontClass(value) {
        var len = formatDisplay(value).length;
        if (len > 10) return "font-xs";
        if (len > 7) return "font-sm";
        return "";
    }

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

    // ── Puzzle generation (backward from 0, BFS verified) ───────────────

    function generatePuzzle(difficulty) {
        var targetMoves = Math.min(2 + difficulty, 8);
        var maxAttempts = 300;

        for (var attempt = 0; attempt < maxAttempts; attempt++) {
            var ops = [];
            var val = 0;

            // Build a solution by working backwards from 0
            for (var s = 0; s < targetMoves; s++) {
                var candidates = [];
                for (var o = 0; o < OPS.length; o++) {
                    var generated = OPS[o].gen();
                    var next = normalizeValue(generated.inv(val));
                    if (!isValidNumber(next)) continue;
                    if (Math.abs(next) > 500) continue;
                    // Skip trivial no-ops
                    if (generated.label.charAt(0) === "\u00F7" && generated.n === 1) continue;
                    if (next === val) continue;
                    candidates.push({ ops: ops.concat([generated]), val: next });
                }
                if (candidates.length === 0) break;
                var pick = pickRandom(candidates);
                ops = pick.ops;
                val = pick.val;
            }

            // Must use at least 2 operations and land on an integer start
            if (ops.length < 2 || !isInteger(val)) continue;
            if (Math.abs(val) < 1) continue;

            var startValue = Math.round(val);

            // BFS to verify the puzzle is solvable from startValue
            var solution = bfsVerify(startValue, 0, ops, targetMoves);
            if (solution) {
                // Build button list from solution path (unique labels)
                var seen = {};
                var buttons = [];
                for (var b = 0; b < solution.length; b++) {
                    if (!seen[solution[b].label]) {
                        seen[solution[b].label] = true;
                        buttons.push(solution[b]);
                    }
                }
                // Add 1-2 extra random ops as distractors
                var extraCount = randInt(1, 2);
                var extraAdded = 0;
                while (extraAdded < extraCount && buttons.length < 5) {
                    var extra = pickRandom(OPS).gen();
                    if (!seen[extra.label]) {
                        seen[extra.label] = true;
                        buttons.push(extra);
                        extraAdded++;
                    }
                }
                return {
                    startValue: startValue,
                    targetValue: 0,
                    movesAllowed: targetMoves,
                    buttons: shuffle(buttons),
                    solution: solution
                };
            }
        }
        // Fallback: simple guaranteed puzzle
        return {
            startValue: 5,
            targetValue: 0,
            movesAllowed: 3,
            buttons: shuffle([
                { label: "+3", op: function (v) { return v + 3; }, inv: function (v) { return v - 3; } },
                { label: "\u22125", op: function (v) { return v - 5; }, inv: function (v) { return v + 5; } },
                { label: "\u00F71", op: function (v) { return v; }, inv: function (v) { return v; } }
            ]),
            solution: []
        };
    }

    function bfsVerify(start, target, solutionOps, maxMoves) {
        var buttonLabels = {};
        for (var i = 0; i < solutionOps.length; i++) {
            buttonLabels[solutionOps[i].label] = solutionOps[i];
        }
        var buttons = [];
        for (var key in buttonLabels) buttons.push(buttonLabels[key]);

        var visited = {};
        var queue = [{ value: start, moves: 0, path: [] }];
        visited[start + "_0"] = true;

        while (queue.length > 0) {
            var state = queue.shift();
            if (state.value === target && state.moves <= maxMoves) return state.path;
            if (state.moves >= maxMoves) continue;

            for (var j = 0; j < buttons.length; j++) {
                var raw = buttons[j].op(state.value);
                var norm = normalizeValue(raw);
                if (!isValidNumber(norm)) continue;
                var vkey = norm + "_" + (state.moves + 1);
                if (visited[vkey]) continue;
                visited[vkey] = true;
                queue.push({
                    value: norm,
                    moves: state.moves + 1,
                    path: state.path.concat([{ label: buttons[j].label, op: buttons[j].op }])
                });
            }
        }
        return null;
    }

    // ── State ───────────────────────────────────────────────────────────

    var puzzleNumber = 0;
    var currentValue = 0;
    var movesLeft = 0;
    var gameStatus = "playing"; // playing | won | lost
    var currentPuzzle = null;
    var difficulty = 0;
    var score = 0;
    var streak = 0;
    var earnedPoints = 0;
    var moveTrail = [];

    // ── DOM references ──────────────────────────────────────────────────

    var elBadgePuzzle = document.getElementById("badge-puzzle");
    var elBadgeMoves = document.getElementById("badge-moves");
    var elDisplay = document.getElementById("calc-display");
    var elStatus = document.getElementById("status-message");
    var elKeypad = document.getElementById("keypad");
    var elClr = document.getElementById("btn-clr");
    var elScore = document.getElementById("score-value");
    var elStreak = document.getElementById("streak-value");
    var elDifficulty = document.getElementById("difficulty-value");
    var elMoveTrail = document.getElementById("move-trail");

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

    // ── Core functions ──────────────────────────────────────────────────

    function loadPuzzle() {
        puzzleNumber++;
        difficulty = Math.floor((puzzleNumber - 1) / 3); // increase every 3 puzzles
        currentPuzzle = generatePuzzle(difficulty);
        currentValue = currentPuzzle.startValue;
        movesLeft = currentPuzzle.movesAllowed;
        gameStatus = "playing";
        earnedPoints = 0;
        moveTrail = [];
        renderKeypad();
        updateInterface();
    }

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
        playFeedback(
            gameStatus === "won" ? "win" :
            gameStatus === "lost" ? "loss" :
            "value"
        );
    }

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

    function renderMoveTrail() {
        elMoveTrail.innerHTML = "";

        var start = document.createElement("li");
        start.className = "trail-start";
        start.textContent = formatDisplay(currentPuzzle.startValue);
        elMoveTrail.appendChild(start);

        for (var i = 0; i < moveTrail.length; i++) {
            var step = document.createElement("li");
            step.className = "trail-step";
            step.textContent = moveTrail[i].operation + "  " + formatDisplay(moveTrail[i].value);
            elMoveTrail.appendChild(step);
        }

        elMoveTrail.scrollLeft = elMoveTrail.scrollWidth;
    }

    function updateInterface() {
        if (elBadgePuzzle) elBadgePuzzle.textContent = "Puzzle #" + puzzleNumber;
        if (elBadgeMoves) {
            elBadgeMoves.textContent = movesLeft + " move" + (movesLeft !== 1 ? "s" : "") + " left";
            if (movesLeft <= 1 && gameStatus === "playing") {
                elBadgeMoves.className = "badge badge-moves badge-warning";
            } else {
                elBadgeMoves.className = "badge badge-moves";
            }
        }
        elScore.classList.remove("motion-bump");
        elStreak.classList.remove("motion-bump");
        elScore.textContent = String(score);
        elStreak.textContent = String(streak);
        elDifficulty.textContent = difficultyLabel(currentPuzzle.movesAllowed);

        elDisplay.textContent = formatDisplay(currentValue);
        elDisplay.className = "calc-display";
        var sizeClass = fontClass(currentValue);
        if (sizeClass) elDisplay.classList.add(sizeClass);
        if (gameStatus !== "playing") elDisplay.classList.add("state-" + gameStatus);
        renderMoveTrail();

        if (gameStatus === "playing") {
            elStatus.textContent = "Reach 0 before you run out of moves.";
            elStatus.className = "status-message";
        } else if (gameStatus === "won") {
            elStatus.textContent = "Solved \u00B7 +" + earnedPoints + " points";
            elStatus.className = "status-message win";
            showNextButton();
        } else if (gameStatus === "lost") {
            elStatus.textContent = "Run ended. Try this puzzle again.";
            elStatus.className = "status-message lose";
            showRetryButton();
        }
        elClr.disabled = gameStatus === "won";

        var opBtns = elKeypad.querySelectorAll(".btn-op");
        for (var i = 0; i < opBtns.length; i++) {
            opBtns[i].disabled = gameStatus !== "playing";
        }
    }

    function renderKeypad() {
        elKeypad.innerHTML = "";
        var btns = currentPuzzle.buttons;
        for (var i = 0; i < btns.length; i++) {
            (function (btn) {
                var el = document.createElement("button");
                el.type = "button";
                el.className = "btn btn-op";
                el.textContent = btn.label;
                el.setAttribute("aria-label", "Operation " + btn.label);
                el.addEventListener("click", function () {
                    applyOperation(btn);
                });
                elKeypad.appendChild(el);
            })(btns[i]);
        }
    }

    function removeActionButtons() {
        var existing = elKeypad.querySelectorAll(".btn-next");
        for (var i = 0; i < existing.length; i++) existing[i].remove();
    }

    function showNextButton() {
        removeActionButtons();
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-next";
        btn.textContent = "Next Puzzle";
        btn.addEventListener("click", function () { loadPuzzle(); });
        elKeypad.appendChild(btn);
    }

    function showRetryButton() {
        removeActionButtons();
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-next";
        btn.textContent = "Try Again";
        btn.addEventListener("click", restartPuzzle);
        elKeypad.appendChild(btn);
    }

    // ── CLR ─────────────────────────────────────────────────────────────

    elClr.addEventListener("click", function () {
        if (gameStatus !== "won") restartPuzzle();
    });

    // ── Help Modal ──────────────────────────────────────────────────────

    var elHelpBtn = document.getElementById("btn-help");
    var elHelpModal = document.getElementById("help-modal");
    var elCloseHelp = document.getElementById("btn-close-help");

    function openHelp() { elHelpModal.showModal(); }
    function closeHelp() { elHelpModal.close(); elHelpBtn.focus(); }

    elHelpBtn.addEventListener("click", openHelp);
    elCloseHelp.addEventListener("click", closeHelp);

    // Close on backdrop click
    elHelpModal.addEventListener("click", function(event) {
        if (event.target === elHelpModal) {
            closeHelp();
        }
    });

    // ── Init ────────────────────────────────────────────────────────────

    function runSelfChecks() {
        function assert(condition, message) {
            if (!condition) throw new Error("Self-check failed: " + message);
        }

        var win = scoreRound("won", 200, 2, 1);
        assert(win.score === 365, "win score");
        assert(win.streak === 3, "win streak");

        var loss = scoreRound("lost", 365, 3, 0);
        assert(loss.score === 365, "loss keeps score");
        assert(loss.streak === 0, "loss resets streak");

        assert(difficultyLabel(3) === "Easy", "easy label");
        assert(difficultyLabel(5) === "Medium", "medium label");
        assert(difficultyLabel(8) === "Hard", "hard label");

        var savedState = {
            puzzleNumber: puzzleNumber,
            currentValue: currentValue,
            movesLeft: movesLeft,
            gameStatus: gameStatus,
            currentPuzzle: currentPuzzle,
            difficulty: difficulty,
            score: score,
            streak: streak,
            earnedPoints: earnedPoints,
            moveTrail: moveTrail
        };

        currentPuzzle = { startValue: 10, targetValue: 0, movesAllowed: 3, buttons: [] };
        currentValue = 10;
        movesLeft = 3;
        gameStatus = "playing";
        score = 200;
        streak = 2;
        earnedPoints = 0;
        moveTrail = [];

        applyOperation({ label: "+2", op: function (value) { return value + 2; } });
        assert(currentValue === 12, "operation updates value");
        assert(movesLeft === 2, "operation spends a move");
        assert(moveTrail.length === 1 && moveTrail[0].operation === "+2", "operation enters trail");

        if (!reducedMotion.matches) {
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
        }

        currentValue = 0;
        movesLeft = 1;
        checkGameState();
        var scoreAfterWin = score;
        checkGameState();
        assert(scoreAfterWin === 365 && score === scoreAfterWin, "win scores once");
        assert(streak === 3 && earnedPoints === 165, "win updates session");
        updateInterface();
        assert(elStatus.textContent === "Solved \u00B7 +165 points", "win message shows points");
        assert(elScore.textContent === "365" && elStreak.textContent === "3", "session metrics render");

        currentValue = 7;
        movesLeft = 0;
        gameStatus = "playing";
        score = 365;
        streak = 3;
        checkGameState();
        assert(gameStatus === "lost", "zero moves loses");
        assert(score === 365 && streak === 0, "loss keeps score and resets streak");

        currentValue = 4;
        movesLeft = 1;
        gameStatus = "playing";
        streak = 2;
        moveTrail = [{ operation: "\u22122", value: 8 }];
        restartPuzzle();
        assert(currentValue === 10 && movesLeft === 3, "restart restores puzzle");
        assert(streak === 0 && moveTrail.length === 0, "restart clears run state");
        assert(elDifficulty.textContent === "Easy", "difficulty renders");
        assert(elMoveTrail.children.length === 1 && elMoveTrail.textContent === "10", "restart renders clean trail");

        puzzleNumber = savedState.puzzleNumber;
        currentValue = savedState.currentValue;
        movesLeft = savedState.movesLeft;
        gameStatus = savedState.gameStatus;
        currentPuzzle = savedState.currentPuzzle;
        difficulty = savedState.difficulty;
        score = savedState.score;
        streak = savedState.streak;
        earnedPoints = savedState.earnedPoints;
        moveTrail = savedState.moveTrail;

        for (var i = 0; i < 25; i++) {
            var puzzle = generatePuzzle(i % 7);
            assert(
                !!bfsVerify(puzzle.startValue, puzzle.targetValue, puzzle.buttons, puzzle.movesAllowed),
                "generated puzzle " + i + " is solvable"
            );
        }
    }

    if (new URLSearchParams(window.location.search).get("test") === "1") {
        runSelfChecks();
    }
    loadPuzzle();

})();

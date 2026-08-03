# GlitchCalc focused-run redesign

## Goal

Make the existing infinite calculator puzzle more engaging while preserving its white, minimalist design and static Vercel-compatible architecture.

## Constraints

- Use the existing `index.html`, `styles.css`, and `script.js` stack.
- Keep all state in memory. Reloading the page resets the session.
- Do not add a backend, API, database, storage, dependency, or build step.
- Preserve the existing randomized, verified puzzle generator.

## Gameplay

The game remains an infinite sequence of puzzles whose difficulty increases every three puzzles.

The session tracks:

- **Score:** starts at 0 and remains until the page reloads.
- **Streak:** consecutive solved puzzles; a loss or manual restart resets it to 0.
- **Difficulty:** derived from the generated solution length: Easy for up to 3 moves, Medium for 4–5 moves, and Hard for 6–8 moves.
- **Move trail:** the starting value followed by every selected operation and resulting value.

On the first transition to a win:

1. Increment the streak.
2. Add `100 + (movesLeft × 25) + ((streak - 1) × 20)` to the score.
3. Show the earned points and the existing next-puzzle action.

A loss resets the streak but keeps the session score. Restarting the current puzzle also resets the streak, restores the initial value and move allowance, and clears the move trail.

## Interface

Keep the single-column calculator layout and add:

- A compact session strip for score, streak, and difficulty.
- A horizontally scrollable move trail below the calculator display.
- Clearer result feedback showing earned points on a win.
- A `Restart puzzle` control in place of the ambiguous `CLEAR` label.

The visual system stays light and restrained:

- Warm white background, near-black text, and one cool gray family.
- Characterful sans-serif headings with the existing monospace treatment for numbers and operations.
- Subtle borders, spacing, hover/press feedback, and short display transitions.
- Muted green and red only for win and loss states.
- Responsive sizing for narrow screens.

## State and flow

All session and puzzle state stays inside the existing JavaScript closure. Loading a puzzle resets only puzzle-specific state. Applying an operation records the operation and normalized result before checking the game state. Scoring runs once when the state changes from playing to won.

Invalid numeric operations do not consume a move and continue to use the inline status message. Operation buttons remain disabled after win or loss.

## Accessibility

- Preserve visible keyboard focus and semantic buttons.
- Keep score and status changes understandable through live regions.
- Give the move trail an accessible label.
- Respect `prefers-reduced-motion`.
- Keep touch targets at least 44 pixels high.

## Verification

Add a small browser-runnable self-check, enabled only with `?test=1`, covering:

- Generated puzzles remain solvable.
- Win scoring is applied once.
- Loss resets the streak without clearing the score.
- Restart restores the puzzle and clears its move trail.

Also manually verify the normal, win, loss, restart, help-dialog, mobile, and keyboard-focus flows.

## Explicit omissions

No persistence, accounts, leaderboard, timer, audio, daily challenge, hint system, undo system, analytics, or deployment changes are included.

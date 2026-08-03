# GlitchCalc kinetic monochrome design

## Goal

Make the current white minimalist game substantially more noticeable through stronger black-and-white contrast and purposeful interaction feedback.

## Constraints

- Preserve all approved gameplay, scoring, streak, difficulty, restart, and move-trail behavior.
- Keep the site static and Vercel-compatible.
- Add no backend, storage, dependency, sound, or build step.
- Keep the existing semantic HTML and responsive single-column layout.
- Preserve the current muted win and loss colors only as supporting state cues.

## Visual direction

The game becomes a compact monochrome instrument:

- Place the interface inside a white container with a 2px near-black outline, large corner radius, and crisp offset shadow.
- Increase the title weight and contrast.
- Turn the score, streak, and difficulty strip into a near-black band with white values and muted light labels.
- Give the calculator display a 2px outline, larger numerals, and stronger state inversion.
- Give operation buttons 2px outlines. Hover inverts them to black with white text; press feedback compresses them slightly.
- Keep secondary text gray and retain generous whitespace.
- Reduce the frame padding and shadow offset on narrow screens without weakening the hierarchy.

## Motion and feedback

Motion stays short, reactive, and tied to player input:

- Each valid operation gives the displayed number a 180–220ms snap.
- Each new move-trail item enters with a short fade and horizontal shift.
- A win inverts the calculator display, bumps score and streak once, and reveals the result message.
- A loss gives the display one restrained horizontal shake with a maximum 5px displacement.
- Primary actions retain hover lift and press compression.
- No element pulses, floats, or animates continuously.

The existing JavaScript update path triggers feedback only after valid operations and round transitions. Native browser animation APIs or CSS classes are sufficient; no animation library is added.

## Accessibility

- Preserve visible focus rings and 44px minimum touch targets.
- Do not encode win or loss through motion alone; status text and state styling remain explicit.
- Respect `prefers-reduced-motion` in CSS and JavaScript, reducing feedback to immediate state changes.
- Motion must not move surrounding layout or steal focus.

## Verification

- Keep the existing `?test=1` gameplay self-check green.
- Verify operation, win, loss, next-puzzle, restart, and help-dialog flows.
- Verify hover, press, and focus treatments.
- Verify no horizontal overflow at 375 × 812.
- Verify the frame, metrics, keypad, and dialog remain readable with reduced motion enabled.
- Confirm all static assets return HTTP 200 and no persistence or network code is added.

## Retained alternatives

These directions are intentionally saved for a later change of mind:

### Editorial monochrome

Use oversized typography, more asymmetrical spacing, quieter buttons, and subtle editorial transitions. This would feel more sophisticated and less overtly game-like.

### Arcade monochrome

Use faster shakes, larger streak reactions, flash transitions, and more dramatic result states. This would feel more energetic but would move further away from the minimalist brief.

Neither alternative is part of the current implementation.

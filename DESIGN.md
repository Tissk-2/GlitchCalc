---
name: GlitchCalc
description: A calm arithmetic puzzle presented as a crisp monochrome instrument.
colors:
  graphite: "#1c1c1a"
  soft-white: "#fafaf8"
  surface-white: "#ffffff"
  hover-neutral: "#f4f4f1"
  utility-gray: "#71716b"
  border-soft: "#e7e7e2"
  border-strong: "#cdcdc6"
  metric-muted: "#b8b8b2"
  success: "#287a52"
  danger: "#b54a4a"
typography:
  display:
    fontFamily: "Manrope, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(1.45rem, 5vw, 1.75rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.055em"
  body:
    fontFamily: "Manrope, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.5
  numeric:
    fontFamily: "Space Mono, ui-monospace, SFMono-Regular, Consolas, monospace"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1
  label:
    fontFamily: "Manrope, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "0.025em"
rounded:
  sm: "7px"
  md: "11px"
  strip: "14px"
  lg: "17px"
  frame: "26px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "10px"
  md: "14px"
  lg: "20px"
  xl: "30px"
components:
  game-frame:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.frame}"
    padding: "{spacing.xl}"
    width: "440px"
  session-strip:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.strip}"
    padding: "13px 14px 14px"
  calculator-display:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.graphite}"
    typography: "{typography.numeric}"
    rounded: "{rounded.lg}"
    padding: "30px 22px"
    height: "126px"
  button-operation:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.graphite}"
    typography: "{typography.numeric}"
    rounded: "{rounded.md}"
    height: "56px"
  button-primary:
    backgroundColor: "{colors.graphite}"
    textColor: "{colors.surface-white}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: "56px"
  button-secondary:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.utility-gray}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 18px"
    height: "44px"
---

# Design System: GlitchCalc

## 1. Overview

**Creative North Star: "The Quiet Puzzle Desk"**

GlitchCalc should feel like a single, well-made puzzle placed on a clear desk. The interface is compact, centered, and calm. Strong black geometry creates instant hierarchy while generous white space gives every number and control room to breathe.

The player task always comes before portfolio display. Visual craft appears through alignment, contrast, responsive feedback, and precise component states, never through ornament. The system explicitly rejects neon arcade styling, casino-like rewards, fake calculator skeuomorphism, excessive motion, noisy game dashboards, and portfolio decoration that interrupts the puzzle.

**Key Characteristics:**

- Restrained monochrome palette with muted semantic state colors.
- One stacked task flow inside a clearly bounded frame.
- Crisp borders and a structural offset shadow.
- System-first sans typography paired with a numeric monospace.
- Short, state-driven motion with a reduced-motion alternative.

## 2. Colors

The palette is a quiet field of soft whites and neutral grays, anchored by one near-black graphite.

### Primary

- **Graphite** (#1c1c1a): Carries the frame, metric strip, primary actions, focus rings, and the strongest text.

### Secondary

- **Success Green** (#287a52): Confirms a solved puzzle in status text only.
- **Danger Red** (#b54a4a): Marks low moves and loss states without overwhelming the monochrome structure.

### Neutral

- **Soft White** (#fafaf8): The page field and dialog surface.
- **Surface White** (#ffffff): The game frame, calculator display, and resting controls.
- **Hover Neutral** (#f4f4f1): Quiet hover and disabled backgrounds.
- **Utility Gray** (#71716b): Supporting instructions and secondary actions.
- **Soft Border** (#e7e7e2): Low-priority separators and state mixing.
- **Strong Border** (#cdcdc6): Trail arrows and firmer neutral dividers.
- **Metric Muted** (#b8b8b2): Small labels on the graphite metric strip.

### Named Rules

**The Graphite Hierarchy Rule.** Graphite carries structure and primary action. No competing accent color may take over the interface.

**The State Color Rule.** Green and red communicate outcomes only. They never become decorative brand accents.

## 3. Typography

**Display Font:** Manrope with system sans fallbacks
**Body Font:** Manrope with system sans fallbacks
**Label/Mono Font:** Space Mono with system monospace fallbacks

**Character:** The sans stack keeps the interface calm and familiar. Monospace is reserved for numbers, operations, and move history so the puzzle reads as an instrument rather than a marketing page. External font loading is not required.

### Hierarchy

- **Display** (700, clamp(1.45rem, 5vw, 1.75rem), 1): Product title only.
- **Headline** (700, 1.35rem, normal): Dialog headings.
- **Title** (600, 1rem, 1.15): Score, streak, and difficulty values.
- **Body** (400 to 500, 0.875rem, 1.5): Instructions, status text, and help content.
- **Label** (600, 0.69rem to 0.75rem, 0.025em to 0.045em, sentence case): Metrics, puzzle number, and remaining moves.
- **Numeric Display** (400, clamp(3rem, 14vw, 4rem), 1): Current puzzle value only.

### Named Rules

**The One Sans, One Mono Rule.** Use sans for language and mono for arithmetic. Never add a display font or a third family.

**The Numeric Focus Rule.** The current value is always the largest type on the screen.

## 4. Elevation

Depth is structural, not atmospheric. The game frame uses a crisp 10px graphite offset shadow that behaves like a physical backing plate. Most controls remain flat, with only tiny one-pixel definition. The dialog may use a restrained ambient shadow because it temporarily sits above the task.

### Shadow Vocabulary

- **Structural Frame** (box-shadow: 10px 10px 0 #1c1c1a): The desktop game frame. Reduce to 5px at the narrow breakpoint.
- **Control Definition** (box-shadow: 0 1px 0 rgba(28, 28, 26, 0.04)): Resting operation buttons.
- **Display Definition** (box-shadow: 0 1px 2px rgba(28, 28, 26, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.85)): Calculator surface only.
- **Dialog Lift** (box-shadow: 0 24px 70px rgba(28, 28, 26, 0.13)): Native help dialog only.

### Named Rules

**The Structural Shadow Rule.** Hard offset shadows define the main object. Soft shadows are reserved for temporary elevation and never decorate every component.

## 5. Components

Components are tactile and restrained. Borders provide affordance; short movement confirms interaction.

### Buttons

- **Shape:** Gently squared controls with an 11px radius and a 2px graphite border.
- **Primary:** Graphite fill, white text, 56px minimum height.
- **Hover / Focus:** Operation buttons invert to graphite and white; focus uses a 2px graphite outline with a 2px to 3px offset.
- **Active:** Translate by 1px and compress to 0.98 scale.
- **Secondary:** Transparent or white surface, Utility Gray text, 44px minimum height.
- **Disabled:** Reduce opacity to 0.38, remove the shadow, and keep the control visibly present.

### Cards / Containers

- **Corner Style:** The single game frame uses a 26px radius on desktop and 20px on narrow screens.
- **Background:** Surface White on Soft White.
- **Shadow Strategy:** One structural offset shadow, as defined in Elevation.
- **Border:** 2px Graphite.
- **Internal Padding:** 30px desktop, 18px narrow.

### Signature Calculator Display

- **Shape:** 17px radius with a 2px Graphite border.
- **Typography:** Right-aligned tabular monospace, scaled from 3rem to 4rem.
- **Win State:** Invert to Graphite with white text.
- **Loss State:** Keep the surface light; use Danger Red for the value and border cue.
- **Motion:** A valid move snaps for 200ms, a win settles for 360ms, and a loss shakes once for 280ms.

### Session Strip

- **Shape:** A three-column Graphite band with a 14px radius.
- **Hierarchy:** Muted small labels over white values; one-pixel translucent separators.
- **Behavior:** Score and streak bump once after a win, then return to their resting state.

### Help Dialog

- **Structure:** Native dialog centered in the viewport with a 17px radius and 2px Graphite border.
- **Backdrop:** Soft White at 88% opacity with an 8px blur.
- **Mobile:** Keep 14px viewport clearance and allow internal scrolling.

## 6. Do's and Don'ts

### Do:

- **Do** put the puzzle before the portfolio presentation.
- **Do** use Graphite (#1c1c1a) for structure, focus, and primary action.
- **Do** keep controls at least 44px high and preserve visible keyboard focus.
- **Do** use 150ms to 360ms motion only to explain a state change or valid input.
- **Do** respect reduced motion and keep status meaning visible without animation.
- **Do** preserve the centered single-column flow and narrow-screen containment.

### Don't:

- **Don't** use neon arcade styling.
- **Don't** use casino-like rewards.
- **Don't** use fake calculator skeuomorphism.
- **Don't** use excessive motion or continuous animation.
- **Don't** build noisy game dashboards around the puzzle.
- **Don't** add portfolio decoration that interrupts the puzzle.
- **Don't** add backend state, storage, external font requests, or decorative dependencies.
- **Don't** use glass cards, gradient text, oversized rounded cards, or soft shadows on every control.

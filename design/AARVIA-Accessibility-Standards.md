# AARVIA Accessibility Standards v1.0

**Status: In Progress**
**Phase: 2.3 | Date: December 2026**

**Target standard:** WCAG 2.2 Level AA

---

## 1. Colour Contrast

All text and interactive elements must meet WCAG 2.2 AA contrast requirements.

| Requirement | Minimum ratio |
|---|---|
| Normal text (< 18px or < 14px bold) | 4.5:1 |
| Large text (≥ 18px or ≥ 14px bold) | 3:1 |
| UI components and graphical objects | 3:1 |
| Focus indicators | 3:1 against adjacent colours |

### Validated dark theme combinations

| Foreground | Background | Ratio | Pass |
|---|---|---|---|
| White `#FFFFFF` | Surface base `#0B1B3B` | 17.0:1 | ✅ AAA |
| `#B8C9E3` secondary | Surface base `#0B1B3B` | 10.1:1 | ✅ AAA |
| Cyan `#06D6FF` | Surface base `#0B1B3B` | 9.7:1 | ✅ AAA |
| White `#FFFFFF` | Surface card `#122746` | 15.0:1 | ✅ AAA |
| `#B8C9E3` secondary | Surface card `#122746` | 8.9:1 | ✅ AAA |
| White on Electric Blue button | `#2563FF` | 4.9:1 | ✅ AA |
| `#4ADE80` success | Surface base | 9.8:1 | ✅ AAA |
| `#FCD34D` warning | Surface base | 11.8:1 | ✅ AAA |
| `#F87171` error | Surface base | 6.2:1 | ✅ AA |
| `#60A5FA` info | Surface base | 6.7:1 | ✅ AA |

**Rule:** Electric Blue (#2563FF) must never be used as body text on any navy surface (ratio 3.5:1 — insufficient for text).

---

## 2. Keyboard Navigation

Every interactive element must be reachable and operable by keyboard alone.

### Requirements

- All buttons, links, inputs, and controls must be focusable via Tab
- Tab order must follow the visual reading order (left to right, top to bottom)
- No keyboard traps except modals (focus must be trapped inside an open modal)
- Modal focus trap: Tab cycles through modal elements only; Escape closes the modal
- Dropdown menus: Arrow keys navigate options; Enter selects; Escape closes
- Sidebar navigation: Arrow keys navigate items; Enter activates
- Chat input: Enter sends message; Shift+Enter adds a new line

### Skip links

Provide a "Skip to main content" link as the first focusable element on every page. It is visually hidden until focused.

---

## 3. Focus Indicators

All interactive elements must have a visible focus indicator.

**Specification:**
- Style: 2px solid `#2563FF` (Electric Blue)
- Offset: 2px from the element boundary
- Must be visible on all surface colours (validated in §1)
- Never remove focus outlines with `outline: none` without providing a custom replacement

---

## 4. Semantic HTML and ARIA

### Headings

- Use heading levels in order (h1 → h2 → h3) — never skip levels
- One h1 per page (the page title)
- Headings must describe the content that follows them

### Landmarks

Every page must use semantic landmark elements:
- `<header>` — top navigation
- `<nav>` — sidebar and bottom navigation
- `<main>` — primary content area
- `<aside>` — contextual panels
- `<footer>` — page footer

### ARIA roles and labels

| Situation | Requirement |
|---|---|
| Icon button (no visible text) | `aria-label` describing the action |
| Loading state | `aria-busy="true"`, `aria-label="Loading"` |
| Disabled element | `aria-disabled="true"` |
| Modal | `role="dialog"`, `aria-modal="true"`, `aria-labelledby` pointing to title |
| Alert / toast | `role="alert"` or `aria-live="polite"` |
| Progress bar | `role="progressbar"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax` |
| Toggle | `aria-checked` |
| Expanded/collapsed | `aria-expanded` |
| Required field | `aria-required="true"` |
| Error message | `aria-describedby` linking input to error message |

### Form accessibility

- Every input must have an associated `<label>` (not just placeholder text)
- Error messages must be programmatically associated with their input via `aria-describedby`
- Required fields must be marked with `aria-required="true"` and a visible indicator
- Group related inputs with `<fieldset>` and `<legend>`

---

## 5. Screen Reader Support

- All images must have `alt` text (empty `alt=""` for decorative images)
- Icons used as functional elements must have `aria-label` or adjacent visible text
- Dynamic content updates (toasts, AI responses) must use `aria-live` regions
- AI thinking indicator: `aria-label="AARVIA is thinking"`, `aria-live="polite"`
- Chat messages: new messages announced via `aria-live="polite"`
- Page navigation: announce page title change on route change

---

## 6. Touch Accessibility (Mobile)

- Minimum touch target: 44×44px for all interactive elements
- Sufficient spacing between touch targets: minimum 8px
- Swipe gestures must have button alternatives
- Voice input is an enhancement — text input must always be available
- Pinch-to-zoom must not be disabled (`user-scalable=no` is prohibited)

---

## 7. Reduced Motion

Respect the `prefers-reduced-motion: reduce` media query.

| Animation | Reduced motion behaviour |
|---|---|
| All CSS transitions | Duration set to 0ms (instant) |
| Loading skeleton shimmer | Static background, no animation |
| Modal slide-in | Instant appear, no slide |
| Flashcard flip | Instant swap, no 3D flip |
| AI thinking dots | Static "…" text |
| Voice button pulse | Static red background |
| Progress bar fill | Instant fill, no animation |

---

## 8. Error Handling Accessibility

- Error messages must be specific: "Enter a valid email address" not "Invalid input"
- Errors must be announced to screen readers via `aria-live="assertive"`
- After form submission with errors, focus must move to the first error field
- Error state must use both colour and icon (never colour alone)

---

## 9. Language and Internationalisation

- Set `lang` attribute on the `<html>` element
- When UI language changes to Telugu or Hindi, update `lang` attribute accordingly
- Font stack falls back to Noto Sans Telugu / Noto Sans Devanagari automatically
- Text direction: LTR for all supported languages (Telugu, Hindi, English are all LTR)

---

## 10. Accessibility Checklist (per screen)

Before any screen is considered complete, verify:

- [ ] All text meets 4.5:1 contrast ratio
- [ ] All interactive elements are keyboard accessible
- [ ] Tab order is logical
- [ ] Focus indicators are visible
- [ ] All images have alt text
- [ ] All icon buttons have aria-label
- [ ] Headings are in correct order
- [ ] Landmark elements are present
- [ ] Forms have associated labels
- [ ] Error messages are programmatically associated
- [ ] Dynamic content uses aria-live
- [ ] Touch targets are 44×44px minimum on mobile
- [ ] Reduced motion is respected
- [ ] Screen reader tested (NVDA/VoiceOver)

---

*AARVIA — More Than AI. A Companion for Life.*

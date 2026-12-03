# AARVIA Design System v1.0

**Status: In Progress**
**Phase: 2.3 | Date: December 2026**

This document is the master design system reference for AARVIA. It consolidates all design foundations — colour, typography, spacing, elevation, motion, and layout — into a single authoritative source. All component specifications in `AARVIA-Component-Library.md` reference this document.

---

## 1. Design Principles

These five principles govern every design decision in AARVIA.

| Principle | Meaning in practice |
|---|---|
| Clarity first | Every screen has one primary action. Information hierarchy is always visible. |
| Honest feedback | Never indicate success before it happens. Every action has a visible result. |
| Student-paced | Dense information is broken into digestible steps. Progress is always visible. |
| Accessible by default | WCAG 2.2 AA minimum. Keyboard, screen reader, and reduced-motion support built in. |
| Consistent, not rigid | Components are reusable but context-appropriate. Spacing and colour are systematic. |

---

## 2. Colour System

### 2.1 Core Brand Palette

| Token | Hex | Role |
|---|---|---|
| `--color-navy` | `#0B1B3B` | Primary brand, navigation, dark surfaces |
| `--color-blue` | `#2563FF` | Primary actions, active states, focus rings |
| `--color-cyan` | `#06D6FF` | Accent highlights, selected indicators |
| `--color-mist` | `#E6F2FF` | Light supporting surfaces |
| `--color-neutral` | `#F5F8FF` | Light app background |
| `--color-white` | `#FFFFFF` | Cards, forms, clean content areas |

### 2.2 Dark Theme Surface Tokens (V1 Primary)

The Navy Dashboard is the V1 primary application theme.

| Token | Value | Role |
|---|---|---|
| `--surface-base` | `#0B1B3B` | Main page background |
| `--surface-sidebar` | `#07152E` | Navigation sidebar |
| `--surface-card` | `#122746` | Cards, panels |
| `--surface-elevated` | `#172D50` | Dropdowns, hover cards, modals |
| `--surface-scrim` | `rgba(7,21,46,0.80)` | Overlay behind modals |

### 2.3 Text Tokens

| Token | Value | Usage |
|---|---|---|
| `--text-primary` | `#FFFFFF` | Main body text on dark surfaces |
| `--text-secondary` | `#B8C9E3` | Secondary / caption text |
| `--text-disabled` | `#4B6080` | Disabled labels |
| `--text-placeholder` | `#6B84A3` | Input placeholders |

Light theme (future):

| Token | Value |
|---|---|
| `--text-primary-lt` | `#0B1B3B` |
| `--text-secondary-lt` | `#4B5A75` |
| `--text-disabled-lt` | `#94A3B8` |
| `--text-placeholder-lt` | `#94A3B8` |

### 2.4 Border Tokens

| Token | Value | Usage |
|---|---|---|
| `--border-default` | `rgba(255,255,255,0.08)` | Subtle card borders |
| `--border-strong` | `rgba(255,255,255,0.16)` | Visible separators |
| `--border-focus` | `#2563FF` | Focus ring on all interactive elements |
| `--border-active` | `#06D6FF` | Active / selected element |

### 2.5 Semantic Status Colours

**Dark surface (V1 primary):**

| State | Foreground | Background | Icon |
|---|---|---|---|
| Success | `#4ADE80` | `rgba(5,46,22,0.70)` | ✓ |
| Warning | `#FCD34D` | `rgba(69,26,3,0.70)` | ⚠ |
| Error | `#F87171` | `rgba(69,10,10,0.70)` | ✕ |
| Info | `#60A5FA` | `rgba(12,26,94,0.70)` | ℹ |

**Light surface (future):**

| State | Foreground | Background |
|---|---|---|
| Success | `#15803D` | `#DCFCE7` |
| Warning | `#92400E` | `#FEF3C7` |
| Error | `#B91C1C` | `#FEE2E2` |
| Info | `#1D4ED8` | `#DBEAFE` |

**Rule:** Status is never communicated by colour alone. Every status state uses an icon + colour together.

### 2.6 Interactive State Colours

| Token | Value | Usage |
|---|---|---|
| `--action-primary` | `#2563FF` | Primary button default |
| `--action-primary-hover` | `#4D7BFF` | Primary button hover |
| `--action-primary-active` | `#1D4FE0` | Primary button pressed |
| `--action-primary-text` | `#FFFFFF` | Label on primary button |
| `--action-disabled-bg` | `#1E3A5F` | Disabled button background |
| `--action-disabled-text` | `#4B6080` | Disabled button label |
| `--action-danger` | `#EF4444` | Destructive action default |
| `--action-danger-hover` | `#F87171` | Destructive action hover |

### 2.7 Contrast Validation

**On `--surface-base` (#0B1B3B):**

| Foreground | Ratio | WCAG |
|---|---|---|
| White `#FFFFFF` | 17.0:1 | ✅ AAA |
| `#B8C9E3` secondary text | 10.1:1 | ✅ AAA |
| Cyan `#06D6FF` | 9.7:1 | ✅ AAA |
| Electric Blue `#2563FF` | 3.5:1 | ⚠️ UI shapes / large text only — never body text |
| `#4ADE80` success fg | 9.8:1 | ✅ AAA |
| `#FCD34D` warning fg | 11.8:1 | ✅ AAA |
| `#F87171` error fg | 6.2:1 | ✅ AA |
| `#60A5FA` info fg | 6.7:1 | ✅ AA |

**On `--surface-card` (#122746):**

| Foreground | Ratio | WCAG |
|---|---|---|
| White `#FFFFFF` | 15.0:1 | ✅ AAA |
| `#B8C9E3` secondary text | 8.9:1 | ✅ AAA |
| Cyan `#06D6FF` | 8.6:1 | ✅ AAA |

**Key rule:** Electric Blue is approved for borders, focus rings, and buttons (with white label text). It must never be used as body text on any navy surface.

---

## 3. Typography System

### 3.1 Font Families

```
--font-heading: "Plus Jakarta Sans", "Noto Sans Telugu", "Noto Sans Devanagari", sans-serif;
--font-body:    "Inter", "Noto Sans Telugu", "Noto Sans Devanagari", sans-serif;
--font-mono:    "JetBrains Mono", "Fira Code", "Courier New", monospace;
```

- Plus Jakarta Sans — all headings and display text
- Inter — all body text, UI labels, captions
- Noto Sans Telugu / Devanagari — runtime fallback when UI language is Telugu or Hindi
- JetBrains Mono — code blocks in AI Tutor

### 3.2 Type Scale

| Token | Size | Line Height | Weight | Family | Usage |
|---|---|---|---|---|---|
| `display` | 40px | 48px | 800 | Heading | Welcome / auth hero |
| `h1` | 32px | 40px | 700 | Heading | Page titles |
| `h2` | 24px | 32px | 700 | Heading | Section titles |
| `h3` | 20px | 28px | 600 | Heading | Card group titles, modal titles |
| `h4` | 18px | 26px | 600 | Heading | Card titles |
| `body-lg` | 16px | 24px | 400 | Body | Chat messages, onboarding text |
| `body` | 15px | 22px | 400 | Body | Default UI text |
| `body-sm` | 14px | 20px | 400 | Body | Secondary text, table content |
| `caption` | 12px | 16px | 500 | Body | Labels, timestamps, helper text |
| `button` | 15px | 22px | 600 | Body | Button labels |
| `code` | 14px | 20px | 400 | Mono | Code blocks |
| `overline` | 11px | 16px | 600 | Body | Section overlines (uppercase) |

### 3.3 Typography Rules

- Sentence case everywhere except the AARVIA wordmark (always all-caps) and overline labels
- Maximum 3 heading levels visible in one viewport
- Mobile: never below 14px body; display/h1 may step down one token
- Letter spacing: `-0.5px` for large headings; `+1px` for overlines and labels
- Line length: 60–80 characters for body text; chat column max 760px

---

## 4. Spacing System

### 4.1 Base Scale (4px base)

| Token | Value | Semantic name | Usage |
|---|---|---|---|
| `--space-1` | 4px | `--gap-xs` | Icon-to-label gap |
| `--space-2` | 8px | `--gap-sm` | Within a component |
| `--space-3` | 12px | — | Tight component padding |
| `--space-4` | 16px | `--gap-md` | Between components |
| `--space-5` | 20px | — | Medium component padding |
| `--space-6` | 24px | `--gap-lg` | Between sections |
| `--space-8` | 32px | `--gap-xl` | Between page areas |
| `--space-10` | 40px | — | Large section padding |
| `--space-12` | 48px | — | Hero padding |
| `--space-16` | 64px | — | Page-level vertical rhythm |
| `--space-24` | 96px | — | Full-section separation |

### 4.2 Component Spacing Rules

| Context | Spacing |
|---|---|
| Icon to label | 4px |
| Inside a button | 8px vertical, 16px horizontal |
| Inside a card | 16–24px |
| Between cards in a grid | 16px |
| Between sections on a page | 24–32px |
| Page horizontal margins | 16px mobile / 24px tablet / 32px desktop |
| Form field gap | 16px |
| Form label to input | 6px |

### 4.3 Page Margins

| Token | Value | Breakpoint |
|---|---|---|
| `--margin-mobile` | 16px | ≤767px |
| `--margin-tablet` | 24px | 768–1023px |
| `--margin-desktop` | 32px | ≥1024px |

---

## 5. Border Radius

| Token | Value | Usage |
|---|---|---|
| `--radius-xs` | 4px | Checkboxes, tight chips |
| `--radius-sm` | 6px | Badges, small chips |
| `--radius-md` | 10px | Buttons, text inputs |
| `--radius-lg` | 16px | Cards, panels |
| `--radius-xl` | 24px | Modals, onboarding panels |
| `--radius-2xl` | 32px | Full-screen overlays |
| `--radius-full` | 9999px | Avatars, pill tags, voice button |

---

## 6. Shadows and Elevation

| Token | Value | Usage |
|---|---|---|
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.30)` | Default cards |
| `--shadow-md` | `0 4px 12px rgba(0,0,0,0.40)` | Hover state, dropdowns |
| `--shadow-lg` | `0 12px 32px rgba(0,0,0,0.50)` | Modals, drawers |
| `--glow-blue` | `0 0 20px rgba(37,99,255,0.35)` | Primary CTA hover, AI active state only |

**Elevation rules:**
- Level 0 (no shadow): resting cards on the same surface
- Level 1 (`shadow-sm`): cards floating above base
- Level 2 (`shadow-md`): hover state, dropdowns
- Level 3 (`shadow-lg`): modals and drawers
- Glow: primary CTA hover and AI Companion panel when active — use sparingly

---

## 7. Borders

| Token | Value | Usage |
|---|---|---|
| `--border-width-thin` | 1px | Default card and input borders |
| `--border-width-medium` | 2px | Focus rings |
| `--border-width-thick` | 3px | Active navigation indicator |

---

## 8. Iconography

- Library: Lucide (free, MIT, 24px grid, 2px stroke, round caps and joins)
- Do not mix with filled-style icon libraries

| Token | Size | Usage |
|---|---|---|
| `--icon-xs` | 12px | Inline text icons, caption level |
| `--icon-sm` | 16px | Button left icons, badge icons |
| `--icon-md` | 20px | Default UI icons in nav and cards |
| `--icon-lg` | 24px | Feature tile icons, empty state icons |
| `--icon-xl` | 32px | Modal header, page title decorators |
| `--icon-2xl` | 48px | Empty-state hero icons |

Icon colour follows text colour. Accent icons use Electric Blue. Never mix filled and outlined styles.

---

## 9. Motion

| Token | Value | Usage |
|---|---|---|
| `--duration-micro` | 100ms | Hover colour change, tooltip appear |
| `--duration-fast` | 150ms | Focus ring, badge appear |
| `--duration-normal` | 200ms | Dropdown open, tab change |
| `--duration-slow` | 250ms | Modal fade + 8px slide |
| `--duration-xslow` | 400ms | Page transition, skeleton reveal |

| Token | Value |
|---|---|
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` |
| `--ease-out` | `cubic-bezier(0, 0, 0.2, 1)` |
| `--ease-inout` | `cubic-bezier(0.4, 0, 0.2, 1)` |

**Rules:**
- Only functional motion: feedback, spatial continuity, focus
- No looping decorative animations
- No auto-playing motion that cannot be paused
- `prefers-reduced-motion`: replace all transitions with instant state changes (0ms)

---

## 10. Layout and Grid

### 10.1 Breakpoints

| Token | Value | Layout |
|---|---|---|
| `--bp-mobile` | 360px | Single column, bottom nav, 16px margins |
| `--bp-sm` | 480px | Single column, expanded |
| `--bp-tablet` | 768px | 2-column cards, collapsible sidebar |
| `--bp-desktop` | 1024px | Sidebar + content, 12-col grid |
| `--bp-wide` | 1280px | Content max-width cap |
| `--bp-max` | 1440px | Maximum supported viewport |

### 10.2 Grid

| Breakpoint | Columns | Gutter |
|---|---|---|
| Mobile | 4 | 16px |
| Tablet | 8 | 20px |
| Desktop | 12 | 24px |

### 10.3 Layout Measurements

| Token | Value | Usage |
|---|---|---|
| `--sidebar-width` | 260px | Expanded sidebar |
| `--sidebar-width-compact` | 64px | Collapsed icon-only sidebar |
| `--topbar-height` | 60px | Top navigation bar |
| `--bottomnav-height` | 64px | Mobile bottom navigation |
| `--content-max-width` | 1280px | Maximum content column width |
| `--chat-col-max-width` | 760px | AI Companion message area |

---

## 11. Focus and Accessibility Foundations

- Focus ring: 2px solid `--border-focus` (#2563FF), 2px offset, on all interactive elements
- Focus ring must be visible on all surface colours — validated in §2.7
- Minimum touch target: 44×44px on mobile
- Minimum click target: 32×32px on desktop
- All interactive elements must have accessible labels (aria-label or visible text)
- Colour is never the only signal of state — always pair with icon or text
- Reduced motion: all transitions replaced with instant state changes when `prefers-reduced-motion: reduce`

---

## 12. Dark / Light Theme Mapping Summary

| Element | Dark (V1) | Light (future) |
|---|---|---|
| Page background | `#0B1B3B` | `#F5F8FF` |
| Sidebar | `#07152E` | `#FFFFFF` |
| Card | `#122746` | `#FFFFFF` |
| Elevated surface | `#172D50` | `#FFFFFF` |
| Primary text | `#FFFFFF` | `#0B1B3B` |
| Secondary text | `#B8C9E3` | `#4B5A75` |
| Card border | `rgba(255,255,255,0.08)` | `#D6E2F5` |
| Primary action | `#2563FF` | `#2563FF` |
| Focus ring | `#2563FF` | `#2563FF` |

---

*AARVIA — More Than AI. A Companion for Life.*

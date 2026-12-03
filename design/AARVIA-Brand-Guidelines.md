# AARVIA Brand Guidelines v1.1

**Status: In Review**
**Phase: 2.1–2.3 | Last updated: December 3, 2026**

**Changelog**
- v1.1 (2026-12-03, later session): Added Part II — Navy Dashboard dark theme as V1 primary theme (supersedes the earlier "dark mode deferred" assumption). Replaced provisional functional colors with the user-approved semantic color system. 
- v1.0 (2026-12-03): Initial draft.

---

## 1. Brand Overview

### 1.1 Identity Summary

| Item | Value |
|---|---|
| Product name | AARVIA |
| Tagline | More Than AI. A Companion for Life. |
| Audience | College students (undergraduate/postgraduate) |
| Platforms | Web, Android, iOS |
| Languages | English, Telugu, Hindi |

### 1.2 Brand Personality

Five traits define how AARVIA looks, writes, and behaves:

1. **Intelligent** — clear, organized, confident. Never cluttered or gimmicky.
2. **Caring** — warm microcopy ("You've got this"), supportive empty states, no blame language.
3. **Dependable** — consistent UI, honest feedback, never claims success falsely.
4. **Respectful** — asks permission before consequential AI actions, respects privacy, no dark patterns.
5. **Growth-focused** — progress is always visible (study %, skills, habits).

**Visual translation:** clean layouts and strong hierarchy (intelligent), rounded corners and soft mist backgrounds (caring), consistent components everywhere (dependable), calm colors with no urgency-red by default (respectful), visible progress indicators (growth-focused).

### 1.3 Brand Voice (short version — full voice guide is a future task)

- Address the user as "you." Speak like a supportive senior, not a corporation.
- Short sentences. No jargon. No hype ("revolutionary", "game-changing").
- Errors are honest: "Couldn't save your task. Check your connection and try again."
- Microcopy examples:
  - Empty state: "No assignments yet. Add one and AARVIA will help you track it."
  - Success: "Task added ✓" (toast, auto-dismisses)
  - AI action confirmation: "AARVIA wants to add 3 tasks to your planner. Add them?"

---

## 2. Logo

### 2.1 Concept

The **Connected A**: a single continuous ribbon forming the letter A, symbolizing three connected streams of student life (Studies, Career, Personal Life) merging into one companion. The loop never breaks — representing continuity and companionship.

### 2.2 Construction

- The letter A built from one continuous stroke that loops at the apex.
- The counter (triangle opening) of the A references an upward arrow — growth.
- Geometric, circular-arc terminals, consistent stroke weight.
- Monoline construction: single stroke width throughout, minimum stroke = 1/5 of cap height.

### 2.3 Variants

| Variant | Use |
|---|---|
| **Primary** (Connected A + wordmark "AARVIA") | Login page, welcome screen, marketing |
| **Symbol only** (Connected A) | App icon, favicon, avatar, mobile nav |
| **Wordmark only** | Footer, email headers |
| **Monochrome** (navy on light / white on navy) | Single-color contexts, legal |

### 2.4 Clear Space & Minimum Size

- Clear space around the logo = height of the "A" crossbar on all sides.
- Minimum symbol size: 24px digital / 8mm print.
- Minimum wordmark lockup: 120px wide.

### 2.5 Rules

**Do:**
- Place on white, Light Neutral, Cool Mist, or Deep Navy backgrounds.
- Scale proportionally (corner-constrained).

**Don't:**
- Rotate, skew, outline, add gradients, add shadows, add glow.
- Place on busy photos or low-contrast colors (e.g., Cyan behind navy symbol).
- Recolor outside the approved palette.
- Use the chatbot-bubble, robot-head, or human-figure directions (explicitly rejected).

### 2.6 App Icon Specification (Android/iOS)

- **Shape:** iOS rounded-square (superellipse); Android adaptive icon with transparent-safe zone.
- **Background:** Deep Navy (#0B1B3B), flat, no gradient.
- **Foreground:** Connected A symbol in Electric Blue (#2563FF) with a Cyan (#06D6FF) accent segment on the loop.
- **Sizes to export:** 1024×1024 (master), 512×512 (Play Store), 180×180 (iOS), 192/48px (Android/web favicon).
- Keep 10% padding; no text in the icon.

> Status: concept and specs finalized; the actual vector artwork still needs to be drawn (Phase 2.2 deliverable).

---

## 3. Color System

### 3.1 Core Palette

| Token | Hex | Role |
|---|---|---|
| Deep Navy | `#0B1B3B` | Primary text, navigation, strong visual elements |
| Electric Blue | `#2563FF` | Primary actions, active navigation, highlights |
| Cyan | `#06D6FF` | Secondary accents, selected indicators |
| Cool Mist | `#E6F2FF` | Subtle backgrounds, supporting surfaces |
| Light Neutral | `#F5F8FF` | Application background, neutral surfaces |
| White | `#FFFFFF` | Cards, forms, clean content areas |

**Rule:** Light Neutral is never the primary text color.

### 3.2 Approved Semantic Color System (Light Surfaces)

Approved by user. Use these for light-theme or any screen built on white/Light Neutral surfaces.

| Token | Role | Foreground | Background |
|---|---|---|---|
| success | Completed tasks, saved confirmations | `#15803D` | `#DCFCE7` |
| warning | Due-soon assignments, at-risk progress | `#92400E` | `#FEF3C7` |
| error | Form errors, failed actions | `#B91C1C` | `#FEE2E2` |
| info | Informational states | `#1D4ED8` | `#DBEAFE` |
| secondary-text | Captions, secondary content | `#4B5A75` | — |
| disabled-text | Disabled labels | `#475569` | — |
| border-strong | UI boundaries, focus rings | `#64748B` | — |
| focus | Keyboard focus rings | `#2563FF` | — |
| disabled-bg | Disabled inputs and buttons | — | `#F1F5F9` |

**Rule:** Every status state also uses an icon — never color alone. Pairs: ✓ success, ⚠ warning, ✕ error, ℹ info.

### 3.3 Dark Navy Theme – V1 Primary Surface Tokens

**The Navy Dashboard is the V1 primary application theme.** The earlier decision to defer dark mode was superseded by the user selecting this direction. The light palette from §3.1–3.2 is preserved for a future light-theme option.

| Token name | Value | Role |
|---|---|---|
| surface-base | `#0B1B3B` | Main background |
| surface-sidebar | `#07152E` | Navigation sidebar |
| surface-card | `#122746` | Card backgrounds |
| surface-elevated | `#172D50` | Dropdowns, hover cards, modals |
| action-primary | `#2563FF` | Primary buttons and links |
| accent-highlight | `#06D6FF` | Highlights, selected indicators |
| text-primary | `#FFFFFF` | Main text on dark surfaces |
| text-secondary | `#B8C9E3` | Secondary / caption text on dark surfaces |

**Dark-theme semantic colors** (adapted from light tokens; darker semi-transparent backgrounds, same foreground meaning):

| Token | Foreground | Background | Notes |
|---|---|---|---|
| success | `#4ADE80` | `#052E16` at 70% opacity | Bright green readable on navy |
| warning | `#FCD34D` | `#451A03` at 70% opacity | Warm amber readable on navy |
| error | `#F87171` | `#450A0A` at 70% opacity | Coral red readable on navy |
| info | `#60A5FA` | `#0C1A5E` at 70% opacity | Soft blue readable on navy |

### 3.4 Contrast Table

**On dark navy surfaces (against `#0B1B3B`):**

| Foreground | Ratio | Verdict |
|---|---|---|
| White `#FFFFFF` | 17.0:1 | ✅ AAA |
| `#B8C9E3` (secondary text) | 10.1:1 | ✅ AAA |
| Electric Blue `#2563FF` | 3.5:1 | ⚠️ UI shapes and large text only, never body text |
| Cyan `#06D6FF` | 9.7:1 | ✅ AAA — safe for accent text on navy |
| `#4ADE80` (dark success fg) | 9.8:1 | ✅ AAA |
| `#FCD34D` (dark warning fg) | 11.8:1 | ✅ AAA |
| `#F87171` (dark error fg) | 6.2:1 | ✅ AA |
| `#60A5FA` (dark info fg) | 6.7:1 | ✅ AA |

Additional dark-surface checks (against card `#122746`, L≈0.020):
- White text on cards: **15.0:1** ✅
- `#B8C9E3` secondary text on cards: **8.9:1** ✅
- Cyan on cards: **8.6:1** ✅
- White on elevated `#172D50`: **13.7:1**; secondary text: **8.2:1** ✅
- Electric Blue focus ring against card surface: 3.3:1 ✅ (≥3:1 non-text requirement)

**Key dark-theme rule:** Electric Blue is strong enough for borders, focus rings, and buttons (with white text), but NOT for body text on navy. Use white or `#B8C9E3` for text; use Cyan for accent/selected text.

**On light surfaces (against `#FFFFFF`):**

| Foreground | Ratio | Verdict |
|---|---|---|
| Deep Navy `#0B1B3B` | 17.0:1 | ✅ AAA |
| `#4B5A75` (secondary text) | 7.0:1 | ✅ |
| White on Electric Blue | 4.9:1 | ✅ AA |
| `#15803D` (success fg) | 5.2:1 | ✅ AA |
| `#92400E` (warning fg) | 7.5:1 | ✅ |
| `#B91C1C` (error fg) | 6.3:1 | ✅ |

### 3.5 Usage Ratio

Dark theme 60-30-10:
- ~60% `surface-base` / `surface-card` areas
- ~30% structure (borders, secondary text, sidebar)
- ~10% Electric Blue + Cyan accents

**Avoid:** large Cyan backgrounds, full-width Electric Blue fills, light-colored text on colored status backgrounds (check every combination).

---

## 4. Typography

### 4.1 Families

| Role | Family | Weights | Why |
|---|---|---|---|
| Headings | **Plus Jakarta Sans** | Bold 700, SemiBold 600, ExtraBold 800 for display | Geometric, modern, friendly |
| Body/UI | **Inter** | Regular 400, Medium 500, SemiBold 600 | Best-in-class screen readability, huge language support |

Both are free Google Fonts. **Devanagari (Hindi) and Telugu coverage:** Inter and Plus Jakarta Sans have limited Telugu glyph coverage. When the UI language is Telugu or Hindi, the runtime font stack must fall back to **Noto Sans Telugu** / **Noto Sans Devanagari** (also free, also Google Fonts). Font stack:

```
--font-heading: "Plus Jakarta Sans", "Noto Sans Telugu", "Noto Sans Devanagari", sans-serif;
--font-body: "Inter", "Noto Sans Telugu", "Noto Sans Devanagari", sans-serif;
```

### 4.2 Type Scale (1.25 ratio, "major third")

| Token | Size / Line height | Weight | Use |
|---|---|---|---|
| display | 40/48 | 800 | Welcome/auth hero |
| h1 | 32/40 | 700 | Page titles |
| h2 | 24/32 | 700 | Section titles |
| h3 | 20/28 | 600 | Card group titles, modal titles |
| h4 | 18/26 | 600 | Card titles |
| body-lg | 16/24 | 400 | Chat messages, onboarding text |
| body | 15/22 | 400 | Default UI text |
| body-sm | 14/20 | 400 | Secondary text, table content |
| caption | 12/16 | 500 | Labels, timestamps, helper text |

**Mobile adjustment:** never below 14px body; allow display/h1 to step down one token.

**Rules:** one family per element type; no more than 3 heading levels visible in one viewport; sentence case everywhere (no ALL CAPS except small overline labels).

---

## 5. Spacing, Radius, Borders, Shadows, Elevation

### 5.1 Spacing scale (4px base)

`4, 8, 12, 16, 24, 32, 48, 64, 96`

- Inside a component: 4/8/12.
- Between related elements: 16.
- Between sections: 24/32.
- Page margins: 24 (mobile), 32–48 (desktop). Dashboard max content width: 1280px; chat column: 760px.

### 5.2 Border radius

| Token | Value | Use |
|---|---|---|
| sm | 6px | Badges, chips, checkboxes |
| md | 10px | Inputs, buttons |
| lg | 16px | Cards |
| xl | 24px | Modals, onboarding panels |
| full | 9999px | Avatars, voice button, pills |

### 5.3 Borders

- Standard: 1px solid `#D6E2F5` on cards.
- Focused input: 1px Electric Blue + 2px focus ring (see §3.3).
- No borders heavier than 1px in light mode except emphasis sidebars (3px active nav indicator).

### 5.4 Shadows (restrained, two levels)

| Token | Value | Use |
|---|---|---|
| shadow-sm | `0 1px 2px rgba(11,27,59,0.06)` | Cards at rest |
| shadow-md | `0 4px 12px rgba(11,27,59,0.10)` | Hover cards, dropdowns |
| shadow-lg | `0 12px 32px rgba(11,27,59,0.16)` | Modals |

All shadows are navy-tinted (never pure black). No glow shadows, no colored shadows.

### 5.5 Elevation meaning

Resting card → no shadow or shadow-sm. Hover → shadow-md (translate not required). Overlays/modals → shadow-lg + 40% navy scrim.

---

## 6. Iconography

- **Library: Lucide** (free, open-source, MIT) — consistent 24px grid, 2px stroke.
- Default icon size 20px (buttons/nav), 16px inline, 24px in feature tiles.
- Stroke width 2, round caps and joins.
- Color follows text color; accent icons in Electric Blue; never mix filled and outlined icon styles.
- Do not use emojis as functional icons in the UI (fine in chat content from the AI).

---

## 7. Imagery & Illustration

- Style: flat geometric shapes, thin line accents, palette limited to brand colors, one accent per illustration.
- Where used: empty states, onboarding, auth hero. Not in dense working screens.
- Free source direction: unDraw-style customization (recolor to brand palette).
- Photography (if ever needed): natural light, real students, no stock-photo stiffness. Not a priority for v1.

---

## 8. Motion

- Only functional motion: feedback, spatial continuity, focus.
- Durations: 150ms micro (hover), 200ms standard (dropdown), 250ms max (modal fade/slide 8px).
- Easing: ease-out for entrances, ease-in for exits.
- Never: looping decorative animations, parallax, auto-playing motion that can't be paused. Respect `prefers-reduced-motion` (replace transitions with instant state changes).

---

## 9. Layout & Grid (foundation for later phases)

| Breakpoint | Width | Layout |
|---|---|---|
| Mobile | 360–767px | Single column, bottom nav, 16px margins |
| Tablet | 768–1023px | 2-column cards, collapsible sidebar |
| Desktop | ≥1024px | Sidebar 260px + content, 12-col grid, 24px gutter |

Grid: 12 columns desktop / 8 tablet / 4 mobile. Content width 1280px max, centered.

---

## 10. Do / Don't Summary (quick reference card)

**Do**
- White cards on Light Neutral backgrounds with 1px borders
- Electric Blue only for primary actions and active states
- Deep Navy for all primary text
- Consistent 4px spacing rhythm
- Icons + labels for every status

**Don't**
- Gradients on large surfaces; more than one glassmorphic element per screen
- Light Neutral or Electric Blue as body text color
- Navy text on Electric Blue at normal sizes
- Crowded multi-panel dashboards without hierarchy
- Random success greens outside the approved tokens
- Color as the only signal of state

---

## 11. Open Items & Acceptance Criteria

### Finalized in this document
- Core 6-color palette (unchanged from master prompt)
- Approved semantic color system (light + dark variants)
- **Navy Dashboard as V1 primary theme** (surface tokens fully specified)
- Typography system incl. Telugu/Hindi fallback strategy
- Spacing, radius, border, shadow, grid foundations
- Logo concept, variants, clear space, app icon spec

### Still open (tracked for later phases)
1. **Vector logo artwork** — must be created in Figma or via SVG (Phase 2.2).
2. **Brand voice full guide** — extended writing rules (Phase 2.7 content pass).

### Acceptance criteria for Phase 2.1 ✅ Approved
- [x] Color palette finalized (core + semantic + dark theme)
- [x] Dark mode NOT deferred — Navy Dashboard is V1 primary theme
- [x] Logo concept direction approved (ribbon "A", no robot/bubble)
- [x] Typography scale approved
- [x] Semantic color additions approved
- [x] Dark-theme surface tokens defined and contrast-validated
- [ ] Logo vector artwork — to be created in Phase 2.2

---

*AARVIA — More Than AI. A Companion for Life.*

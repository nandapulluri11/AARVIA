# AARVIA High-Fidelity Design Specification v1.0

**Phase:** 2.6 · **Date:** December 3, 2026 · **Status:** Ready for Final Review

---

## 1. Visual System Applied

All high-fidelity screens use the approved **Navy Dashboard (Dark Theme)** tokens from `AARVIA-Design-Tokens.md` v1.0 and `AARVIA-Brand-Guidelines.md` v1.1:

- **Surfaces:** `--surface-sidebar` (`#07152E`), `--surface-base` (`#0B1B3B`), `--surface-card` (`#122746`), `--surface-elevated` (`#172D50`)
- **Brand & Actions:** `--action-primary` (`#2563FF`), `--accent-highlight` (`#06D6FF`), `--action-danger` (`#EF4444`)
- **Text:** `--text-primary` (`#FFFFFF`), `--text-secondary` (`#B8C9E3`)
- **Semantic Status:** Success (`#4ADE80` + `✓`), Warning (`#FCD34D` + `⚠`), Error (`#F87171` + `✕`), Info (`#60A5FA` + `ℹ`)
- **Typography:** `Plus Jakarta Sans` (headings), `Inter` (body & UI labels), `Noto Sans Telugu` / `Noto Sans Devanagari` (multilingual fallback)
- **Logo:** Approved Variation A (Classic Ribbon Primary) in desktop/mobile headers and auth; Variation B (Compact) in 64px collapsed tablet sidebar.

---

## 2. Shell & Navigation Architecture

| Viewport | Width | Navigation | Top Bar | Content Grid |
|---|---|---|---|---|
| **Desktop** | `1440×900` | Fixed `260px` sidebar (`#07152E`) with 10 modules + Settings + Profile footer | `64px` top bar with title, module sub-tabs, search, `EN`, bell, avatar | `32px` margins, `24px` gutters, 2–4 columns |
| **Tablet** | `1024×768` | Collapsed `64px` icon sidebar (`#07152E`) + expand toggle | `56px` top bar with title, sub-tabs, `EN`, bell, avatar | `24px` margins, 2-column cards |
| **Mobile** | `390×844` | Fixed `72px` bottom navigation (`Home`, `Chat`, `Planner`, `Growth`, `Profile`) | `44px` status bar + `56px` mobile header | `16px` margins, single-column stack |

---

## 3. AI Interaction Specification (Propose → Approve → Execute)

Every AI-initiated modification across Dashboard (`DASH-01`), AI Companion (`AI-02`), Reminders (`REM-01`), and Project Assistant (`PRJ-01`) follows a strict 3-step visual contract:
1. **Proposed State:** Shows exact items to be added/modified (`+5 study sessions`, dates, times, topics) with an explicit `⚠ Not yet added` / `ℹ Action Awaiting Approval` badge.
2. **User Decision Controls:** Primary `Approve` CTA (`#2563FF`), `Edit Times…` modal (`ai-companion-states.svg`), and `Cancel` / `Dismiss`.
3. **Executed / Failed State:** Only after confirmation does the UI transition to `✓ Added` (with Undo/View link) or `✕ Error` with retry.

---

## 4. Screen Coverage Distinction

- **Individually Designed High-Fidelity Screens (14 Desktop + 5 Tablet + 10 Mobile + 1 Component Sheet = 30 SVGs):** All primary Stage A, B, and C screens listed in `AARVIA-High-Fidelity-Design-Index.md`.
- **Screens Adapted from Established Patterns:** Remaining sub-views in the 83-screen inventory (e.g., `STU-03` Subject Detail, `TUT-06` Quiz Interface, `CAR-06` Full Roadmap, `MEM-04` Edit Memory) inherit the exact card, modal, tab, and form patterns established in `component-system-reference.svg` and `AARVIA-Screen-Layout-Reference.md`.

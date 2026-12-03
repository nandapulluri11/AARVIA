# AARVIA Visual Design Decisions v1.0

**Phase:** 2.6 · **Date:** December 3, 2026

---

## Key Visual Decisions Made During Phase 2.6

1. **Consistent SaaS Shell Across All 10 Modules:**
   Every authenticated desktop screen shares the identical `#07152E` 260px sidebar, `#0B1B3B` 64px top bar, `#122746` card elevation, and `#06D6FF` 3px active-item indicator bar so AARVIA reads as one unified platform.

2. **Minimum Readable Secondary Typography (`12px–13px`):**
   During DASH-01 and AI-02 reviews, `10px–11px` metadata was upgraded to `12px–13px` in `#B8C9E3` to guarantee comfortable readability on dark navy surfaces.

3. **Explicit AI Input & Voice Affordances:**
   The Dashboard AI entry bar and AI Companion composer separate the inner `#0B1B3B` input container from the `#06D6FF`-bordered `Voice` pill and `#2563FF` primary CTA, paired with dedicated Recording, Processing, and Unavailable voice states (`ai-companion-states.svg`).

4. **Visible Proposed Changes Before Approval:**
   Both `DASH-01` and `AI-02` render concrete proposed diffs (`+ Add 5 study sessions`, `Topics`, `⚠ No changes saved until you approve`) inside an elevated `#172D50` panel prior to user confirmation.

5. **Non-Color Semantic Indicators Everywhere:**
   Every status badge pairs a symbol (`✓`, `⚠`, `✕`, `ℹ`) with approved dark-surface semantic foreground/background pairs.

6. **Transparent Memory & Destructive Safeguards:**
   `AI-02` exposes a clickable `Memory On | Memory Settings →` pill in the top bar; `MEM-01` distinguishes disabled memories with dashed borders and a global disabled-state banner; `Clear Chat` and `Delete Account` require explicit destructive confirmation.

# AARVIA Logo Specification v1.0

**Status: Needs Review — Awaiting Variation Comparison Approval**
**Phase: 2.2 | Date: December 3, 2026**

---

## 1. Logo Design Objective

The AARVIA logo must:
- Form a recognizable letter **A** from a single continuous ribbon stroke.
- Symbolize three connected student life streams (Studies, Career, Personal Life) merging.
- Read clearly at any size from 24px app icon to full-bleed splash screen.
- Look original and professional — not like a generic AI icon or stock monogram.
- Work on both deep navy and white backgrounds.

---

## 2. Three Ribbon Variations

### Variation A — Classic Ribbon Primary

**Concept:**
The ribbon traces the full A outline: rising diagonally from bottom-left up to the apex, looping over the top in a smooth arc (the "continuous" loop), then descending to bottom-right. The crossbar is implied by a horizontal section of the same ribbon where it crosses the counter. The stroke is **not** constant width — it tapers slightly at the apex loop, like a stretched ribbon, adding elegance.

**Visual character:** Refined, balanced, formal. The tapered stroke creates visual weight at the base and lightness at the top — good for letterheads and large displays.

**Strong points:**
- Most recognizable as an A.
- Best for primary brand symbol.
- Professional and trustworthy.

**Trade-offs:**
- More visual complexity; needs minimum 40px for legibility.
- Tapered stroke is harder to draw precisely — needs Figma's pen tool with variable-width treatment.

**Recommended use:** Primary logo + wordmark lockup, splash screen, auth screen, marketing.

---

### Variation B — Classic Ribbon Compact

**Concept:**
Simplified version of A. Same continuous ribbon premise but the apex loop is tighter and the stroke width is constant (monoline). The crossbar is a clean horizontal break in the counter — more geometric, slightly less calligraphic. The overall shape is more square/contained, making it fit better into an icon grid.

**Visual character:** Clean, strong, geometric. Looks like a confident modern icon.

**Strong points:**
- Best small-size legibility.
- Fits perfectly in app icon containers (Android/iOS square).
- Easiest to draw accurately in Figma/Illustrator.
- Works as a standalone app icon without wordmark.

**Trade-offs:**
- Loses some of the ribbon "flow" elegance.
- Less distinctive as a pure ribbon concept; could look like a monogram.

**Recommended use:** App icon, favicon, mobile nav icon, avatar, small UI context.

---

### Variation C — Classic Ribbon Monoline

**Concept:**
Purest expression of the continuous ribbon concept. One hairline-weight stroke, constant thickness, traces the letter A including the loop at the apex — but the loop is wide and open, more like a knot or infinity figure. The crossbar is a separate element that visually "floats" or is omitted entirely, relying on the negative space of the counter to imply it.

**Visual character:** Minimal, editorial, airy. Feels more editorial / lifestyle brand than enterprise app.

**Strong points:**
- Very clean and modern.
- Scales to any size.
- Perfect for t-shirts, stickers, secondary brand moments.

**Trade-offs:**
- Without the crossbar the letter A is weaker — it may read as a tent shape or arch.
- Thin strokes disappear below 24px; not suitable as the primary app icon.
- Less "AI tech" feel; more editorial/fashion.

**Recommended use:** Secondary / alternative brand symbol, merchandise, watermark overlay.

---

## 3. Comparative Evaluation

| Criterion | A. Primary | B. Compact | C. Monoline |
|---|---|---|---|
| Recognizable as A | ✅ Strong | ✅ Good | ⚠️ Moderate |
| Simplicity | ⚠️ Moderate | ✅ High | ✅ Very high |
| Memorability | ✅ High | ✅ High | ⚠️ Moderate |
| Brand personality fit | ✅ Strong | ✅ Good | ⚠️ Moderate |
| Small-size legibility | ⚠️ Needs 40px+ | ✅ Works at 24px | ⚠️ Needs 32px+ |
| App icon suitability | ⚠️ Secondary | ✅ Primary | ✗ Not recommended |
| Vector feasibility | Moderate | Easy | Easy |
| Versatility | ✅ | ✅ | ⚠️ Limited |

> These are structural design assessments. No user testing has been conducted.

---

## 4. Recommended Direction

**Primary symbol: Variation A (Classic Ribbon Primary)**
Use for the main brand logo, auth screens, splash, and marketing. Pairs with the AARVIA wordmark.

**App icon: Variation B (Classic Ribbon Compact)**
Use for all icon contexts (Android, iOS, favicon, nav icon). Can optionally use the same symbol at the right scale.

**Secondary: Variation C (Monoline)**
Hold in reserve for merchandise, watermarks, or future brand evolution.

> Requires your approval before vector artwork is produced.

---

## 5. Wordmark Specification

### AARVIA Custom Wordmark

**Base font:** Plus Jakarta Sans, ExtraBold 800.
**Treatment:** Letter-spaced at +20 units; custom modifications:
- Double-A opening: the first "A" connects to the logo symbol via a shared left leg at the top.
- All letters geometrically aligned on the baseline.
- No italic or skew.
- Sentence case NOT applicable for the name — AARVIA is always all-caps.

**Wordmark color:**
- On dark background: White `#FFFFFF`
- On light background: Deep Navy `#0B1B3B`
- Do not colorize the wordmark in Electric Blue or Cyan — only the symbol uses accent color.

**Optional tagline:**
- "More Than AI. A Companion for Life."
- Font: Inter, Regular 400, 60% size of the wordmark.
- Color: `#B8C9E3` (dark) / `#4B5A75` (light).
- Left-aligned to the wordmark start edge.
- Use on welcome/auth screens only. Remove from app icon.

---

## 6. Required Logo Arrangements

| Arrangement | Description | Context |
|---|---|---|
| Primary Logo | Symbol (Var A) + wordmark + tagline | Auth screen, splash, marketing |
| Secondary Logo | Symbol (Var A) + wordmark | Navbar, dashboard header |
| Icon-only | Symbol (Var B, Compact) | App icon, favicon, avatar |
| Wordmark-only | AARVIA text only | Email footer, legal |
| Monochrome dark | Navy symbol + navy wordmark | Monochrome print (light paper) |
| Monochrome light | White symbol + white wordmark | Monochrome contexts (dark paper/material) |
| Dark-background | Symbol accent + white wordmark | On navy/dark surfaces (primary V1 usage) |
| Light-background | Symbol (navy) + navy wordmark | On white/light surfaces |

---

## 7. Color Usage in the Symbol

| Context | Stroke color | Background |
|---|---|---|
| Dark / Navy (V1 primary) | Electric Blue stroke + Cyan accent loop segment | Deep Navy |
| Light / White | Deep Navy stroke + Electric Blue accent loop segment | White or Light Neutral |
| Monochrome dark | Deep Navy, single fill | White |
| Monochrome light | White, single fill | Deep Navy |

**Accent logic:** The "loop" at the apex of the A (the ribbon knot) is in Cyan (#06D6FF) on dark backgrounds. This is the only place Cyan appears in the logo. The rest of the stroke is Electric Blue. This keeps the symbol feeling fresh without overusing the accent color.

---

## 8. Clear Space & Minimum Size

**Clear space:** height of the crossbar on all four sides.
**Minimum symbol size:** 24px digital / 8mm print.
**Minimum full lockup size:** symbol 40px + wordmark proportional.
**App icon minimum:** 48px (Figma artboard at 1024px, exported to all required sizes).

---

## 9. Asset Export Specifications

| Asset | Format | Size(s) | Transparency | Notes |
|---|---|---|---|---|
| Master logo (all variants) | SVG | Artboard | Yes | Vector source |
| Primary logo PNG | PNG | 2x and 3x | Yes | For web |
| App icon | PNG | 1024×1024, 512×512, 192×192, 48×48 | No (navy bg) | For stores |
| iOS app icon | PNG | 180×180, 1024×1024 | No | Superellipse clipped |
| Android adaptive | PNG | 108×108 (foreground layer) | Yes | For adaptive icon |
| Favicon | PNG/ICO | 32×32, 16×16 | Yes | Var B symbol only |
| SVG favicon | SVG | 32×32 | Yes | Modern browsers |
| Navbar | SVG | — | Yes | Responsive scale |
| Splash screen | SVG/PNG | 1×@3x | Yes | Dark navy bg |

> **Important limitation:** SVG source code can be written in this document as a construction guide, but actual polished vector artwork requires a vector editor (Figma or Illustrator). The SVG in §10 is a structural reference, not a production-ready asset. I will state clearly if something is a code scaffold vs. finished artwork.

---

## 10. SVG Construction Reference — Variation B (Compact)

This is an SVG construction skeleton — the geometric bones of the compact ribbon A. Use it as a starting point in Figma's pen/node editor. It is **not** the finished logo.

```svg
<!-- AARVIA Compact Ribbon A — Construction Reference -->
<!-- Artboard: 100×100 | Stroke: Electric Blue #2563FF | Accent: Cyan #06D6FF -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" fill="none">

  <!-- Main continuous A stroke (simplified path — to be refined in Figma) -->
  <!-- Starts bottom-left, rises to apex, crosses, descends to bottom-right -->
  <path
    d="
      M 20 85
      L 50 15
      L 80 85
    "
    stroke="#2563FF"
    stroke-width="8"
    stroke-linecap="round"
    stroke-linejoin="round"
  />

  <!-- Crossbar -->
  <line
    x1="31" y1="58"
    x2="69" y2="58"
    stroke="#2563FF"
    stroke-width="8"
    stroke-linecap="round"
  />

  <!-- Apex accent loop (Cyan ribbon segment) -->
  <!-- This replaces the sharp apex point with a looping arc -->
  <path
    d="
      M 42 28
      Q 50 10 58 28
    "
    stroke="#06D6FF"
    stroke-width="8"
    stroke-linecap="round"
    fill="none"
  />

</svg>
```

> This path is a geometric scaffold. In Figma, the sharp A angle must be replaced with smooth bezier curves using the Pen tool, and the apex loop must be drawn as a proper continuous path (not a separate element). The final logo must be one merged vector path.

---

## 11. Figma Construction Steps (Beginner Guide)

1. **Create a new Figma frame**: 1024×1024, background Deep Navy (#0B1B3B).
2. **Enable the grid**: View → Rulers, then drag out guides at 10% inset on all four sides (the safe zone).
3. **Place the SVG reference**: paste the SVG text above into Figma via "File → Import" to see the skeleton.
4. **Trace with the Pen tool (P key):**
   - Click bottom-left of the A (roughly x=200, y=850).
   - Drag upward, clicking each control point and dragging handles to create smooth curves.
   - At the apex: instead of a sharp point, make a small loop — click, then drag the handle to create an arc before coming back down.
   - Continue down the right leg to bottom-right (x=800, y=850).
   - Add the crossbar as part of the same path, or as a "Combined" vector using Boolean → Union.
5. **Set stroke**: 70px, round caps and joins, Align Center.
6. **Duplicate the apex arc**, change stroke to Cyan (#06D6FF) — this gives the accent segment.
7. **Merge to outlines**: Right-click → "Outline Stroke" to convert to filled shapes before export. This ensures the logo works at all sizes.
8. **Export**: right-click frame → Export as SVG (Include id attribute disabled) + PNG at 1×/2×/3×.

---

## 12. Acceptance Criteria

- [ ] Three variation concepts reviewed and compared
- [ ] Primary direction (Var A) approved for main brand symbol
- [ ] Compact direction (Var B) approved for app icon
- [ ] Wordmark specification approved
- [ ] Accent logic (Cyan apex on dark, navy body on light) approved
- [ ] SVG construction guide reviewed
- [ ] Actual vector artwork created in Figma (by you, with this guide)
- [ ] Figma exported to PNG at all required sizes
- [ ] Logo placed on both dark and light backgrounds and reviewed

---

*AARVIA — More Than AI. A Companion for Life.*

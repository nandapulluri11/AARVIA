# AARVIA Responsive Design Standards v1.0

**Status: In Progress**
**Phase: 2.3 | Date: December 2026**

---

## 1. Breakpoint System

| Name | Range | Target devices |
|---|---|---|
| Mobile | 360px – 767px | Phones |
| Tablet | 768px – 1023px | Tablets, large phones landscape |
| Desktop | 1024px – 1279px | Laptops, small monitors |
| Wide | 1280px – 1439px | Standard monitors |
| Max | ≥1440px | Large monitors (content capped at 1280px) |

---

## 2. Layout Behaviour by Breakpoint

### 2.1 Desktop (≥1024px)

- Persistent sidebar: 260px, fixed left
- Main content: fills remaining width, max 1280px total
- 12-column grid, 24px gutters
- Right panel: optional contextual panel (320px) for AI suggestions, details
- Page margins: 32px
- Cards: 3–4 per row

### 2.2 Tablet (768–1023px)

- Sidebar: collapsed to icon-only (64px) by default; expands on toggle
- Main content: fills remaining width
- 8-column grid, 20px gutters
- No right panel — contextual content moves below main content
- Page margins: 24px
- Cards: 2 per row

### 2.3 Mobile (<768px)

- Sidebar: hidden; replaced by bottom navigation (64px)
- Main content: full width, single column
- 4-column grid, 16px gutters
- Page margins: 16px
- Cards: 1 per row (full width)
- Top navigation bar: 60px, shows page title and hamburger

---

## 3. Navigation Adaptation

| Breakpoint | Navigation pattern |
|---|---|
| Desktop | Persistent sidebar (260px) |
| Tablet | Collapsible sidebar (icon-only default) |
| Mobile | Bottom navigation (5 items max) + top bar |

### Mobile navigation items (bottom bar)

1. Home
2. Chat (AI Companion)
3. Planner (Study Hub + Personal Life)
4. Growth (Career + Projects)
5. Profile

Secondary modules (AI Tutor, Memory, Reminders, Settings) are accessible via the Profile tab or a More menu.

---

## 4. Typography Adaptation

| Token | Desktop | Mobile |
|---|---|---|
| display | 40px | 32px (steps down to h1) |
| h1 | 32px | 28px |
| h2 | 24px | 22px |
| h3 | 20px | 18px |
| body-lg | 16px | 16px (unchanged) |
| body | 15px | 15px (unchanged) |
| body-sm | 14px | 14px (minimum, never smaller) |
| caption | 12px | 12px (minimum) |

---

## 5. Component Responsive Behaviour

### Buttons

- Full-width on mobile when used as a primary CTA in forms or onboarding
- Normal width on desktop
- FAB: always fixed bottom-right on mobile

### Cards

- Desktop: fixed width in grid columns
- Mobile: full width, stacked vertically
- Card padding: 20px desktop / 16px mobile

### Modals

- Desktop: centred, max-width 480px (default) or 640px (large)
- Mobile: full-screen slide-up sheet

### Tables

- Desktop: full table layout
- Tablet: horizontal scroll if needed
- Mobile: card-based list layout (each row becomes a card)

### Sidebar

- Desktop: always visible
- Tablet: icon-only, expandable
- Mobile: hidden, replaced by bottom nav

### Forms

- Desktop: up to 2 columns for short related fields
- Mobile: always single column

### Chat interface

- Desktop: sidebar (conversation history, 280px) + chat area
- Mobile: conversation history is a separate screen; chat area is full-screen

---

## 6. Touch Targets

All interactive elements on mobile must meet minimum touch target sizes:

| Element | Minimum size |
|---|---|
| Buttons | 44×44px |
| Navigation items | 44×44px |
| Checkboxes and radios | 44×44px touch area (visual may be smaller) |
| Icon buttons | 44×44px |
| Links in body text | 44px height minimum |

---

## 7. Responsive Images and Assets

- Use SVG for all icons and logos (scale without quality loss)
- Use `srcset` for raster images (1x, 2x, 3x)
- Illustrations: scale proportionally, never crop important content
- App icon: export at all required sizes (see Logo Specification)

---

## 8. Responsive Grid Reference

### Desktop (12 columns, 24px gutter, 32px margin)

```
|32px| col col col col col col col col col col col col |32px|
```

Common column spans:
- Full width: 12 cols
- Two-thirds: 8 cols
- Half: 6 cols
- One-third: 4 cols
- One-quarter: 3 cols

### Tablet (8 columns, 20px gutter, 24px margin)

Common spans:
- Full width: 8 cols
- Half: 4 cols
- One-third: ~3 cols

### Mobile (4 columns, 16px gutter, 16px margin)

- All content: 4 cols (full width)

---

## 9. Responsive Design Rules

1. Design mobile-first in implementation (CSS min-width breakpoints)
2. Never simply scale desktop layouts down to mobile — redesign for the context
3. Prioritise the most important content on mobile; secondary content can be hidden or moved
4. Test every screen at 360px, 768px, 1024px, and 1280px minimum
5. Never use fixed pixel widths for content containers — use max-width with 100% width
6. Ensure all text remains readable at all breakpoints (minimum 14px)
7. Ensure all touch targets meet 44×44px on mobile

---

*AARVIA — More Than AI. A Companion for Life.*

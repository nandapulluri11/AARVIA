# AARVIA Design Tokens v1.0

**Status: Needs Review**
**Phase: 2.3 | Date: December 3, 2026**

Design tokens are the smallest named design decisions in the system — colors, sizes, radii — stored as variables. They are the bridge between design and code. When we build AARVIA in React + Tailwind, every token here becomes either a CSS variable or a Tailwind config entry. That means: change one token, every component using it updates automatically.

---

## 1. Color Tokens

### 1.1 Core Brand Colors

```
--color-navy:        #0B1B3B   /* Primary brand: navigation, dark surfaces, text */
--color-blue:        #2563FF   /* Primary actions: buttons, links, active states */
--color-cyan:        #06D6FF   /* Accents: highlights, selected indicators */
--color-mist:        #E6F2FF   /* Light supporting surfaces */
--color-neutral:     #F5F8FF   /* Light app background */
--color-white:       #FFFFFF   /* Cards, forms, light content */
```

### 1.2 Dark Theme Surface Tokens (V1 Primary)

```
--surface-base:      #0B1B3B   /* Main page background */
--surface-sidebar:   #07152E   /* Navigation sidebar */
--surface-card:      #122746   /* Cards, panels */
--surface-elevated:  #172D50   /* Dropdowns, hover cards, modals */
--surface-scrim:     rgba(7, 21, 46, 0.80)  /* Overlay behind modals */
```

### 1.3 Text Tokens

```
/* Dark theme */
--text-primary:      #FFFFFF   /* Main body text */
--text-secondary:    #B8C9E3   /* Secondary / caption text */
--text-disabled:     #4B6080   /* Disabled labels */
--text-placeholder:  #6B84A3   /* Input placeholders */

/* Light theme (future) */
--text-primary-lt:   #0B1B3B
--text-secondary-lt: #4B5A75
--text-disabled-lt:  #94A3B8
--text-placeholder-lt: #94A3B8
```

### 1.4 Border Tokens

```
/* Dark theme */
--border-default:    rgba(255, 255, 255, 0.08)  /* Subtle card borders */
--border-strong:     rgba(255, 255, 255, 0.16)  /* Visible separators */
--border-focus:      #2563FF                    /* Focus ring (all interactive) */
--border-active:     #06D6FF                    /* Active/selected element */

/* Light theme (future) */
--border-default-lt: #D6E2F5
--border-strong-lt:  #64748B
--border-focus-lt:   #2563FF
```

### 1.5 Semantic (Status) Colors

```
/* Dark-surface adaptations */
--status-success-fg:  #4ADE80
--status-success-bg:  rgba(5, 46, 22, 0.70)
--status-warning-fg:  #FCD34D
--status-warning-bg:  rgba(69, 26, 3, 0.70)
--status-error-fg:    #F87171
--status-error-bg:    rgba(69, 10, 10, 0.70)
--status-info-fg:     #60A5FA
--status-info-bg:     rgba(12, 26, 94, 0.70)

/* Light-surface (approved in Phase 2.1) */
--status-success-fg-lt:  #15803D
--status-success-bg-lt:  #DCFCE7
--status-warning-fg-lt:  #92400E
--status-warning-bg-lt:  #FEF3C7
--status-error-fg-lt:    #B91C1C
--status-error-bg-lt:    #FEE2E2
--status-info-fg-lt:     #1D4ED8
--status-info-bg-lt:     #DBEAFE
```

### 1.6 Interactive State Colors

```
/* Electric Blue button states */
--action-primary:        #2563FF
--action-primary-hover:  #4D7BFF   /* Lighter on dark = perceived lighter */
--action-primary-active: #1D4FE0   /* Pressed / active */
--action-primary-text:   #FFFFFF   /* Label on primary button */

/* Disabled states */
--action-disabled-bg:    #1E3A5F   /* Disabled button on dark surface */
--action-disabled-text:  #4B6080

/* Destructive */
--action-danger:         #EF4444
--action-danger-hover:   #F87171
```

---

## 2. Typography Tokens

```
/* Font families */
--font-heading:   "Plus Jakarta Sans", "Noto Sans Telugu", "Noto Sans Devanagari", sans-serif;
--font-body:      "Inter", "Noto Sans Telugu", "Noto Sans Devanagari", sans-serif;
--font-mono:      "JetBrains Mono", "Fira Code", "Courier New", monospace;

/* Type scale */
--text-display:   40px;    /* line-height: 48px; weight: 800 */
--text-h1:        32px;    /* line-height: 40px; weight: 700 */
--text-h2:        24px;    /* line-height: 32px; weight: 700 */
--text-h3:        20px;    /* line-height: 28px; weight: 600 */
--text-h4:        18px;    /* line-height: 26px; weight: 600 */
--text-body-lg:   16px;    /* line-height: 24px; weight: 400 */
--text-body:      15px;    /* line-height: 22px; weight: 400 */
--text-body-sm:   14px;    /* line-height: 20px; weight: 400 */
--text-caption:   12px;    /* line-height: 16px; weight: 500 */

/* Font weights */
--weight-regular:    400;
--weight-medium:     500;
--weight-semibold:   600;
--weight-bold:       700;
--weight-extrabold:  800;

/* Letter spacing */
--tracking-tight:   -0.5px;   /* Large headings */
--tracking-normal:   0;
--tracking-wide:     0.5px;   /* Small caps / captions */
--tracking-wider:    1px;     /* Labels / overlines */
```

---

## 3. Spacing Tokens (4px base)

Every spacing decision uses a multiple of 4px. This creates rhythm and consistency.

```
--space-1:   4px
--space-2:   8px
--space-3:  12px
--space-4:  16px
--space-5:  20px
--space-6:  24px
--space-8:  32px
--space-10: 40px
--space-12: 48px
--space-16: 64px
--space-24: 96px

/* Named semantic shortcuts */
--gap-xs:    var(--space-1)   /* 4px  — icon-to-label */
--gap-sm:    var(--space-2)   /* 8px  — within a component */
--gap-md:    var(--space-4)   /* 16px — between components */
--gap-lg:    var(--space-6)   /* 24px — between sections */
--gap-xl:    var(--space-8)   /* 32px — between page areas */

/* Page margins */
--margin-mobile:   var(--space-4)   /* 16px */
--margin-tablet:   var(--space-6)   /* 24px */
--margin-desktop:  var(--space-8)   /* 32px */
```

---

## 4. Border Radius Tokens

```
--radius-xs:    4px     /* Checkboxes, tight chips */
--radius-sm:    6px     /* Badges, small chips */
--radius-md:   10px     /* Buttons, text inputs */
--radius-lg:   16px     /* Cards, panels */
--radius-xl:   24px     /* Modals, onboarding panels */
--radius-2xl:  32px     /* Full-screen overlays */
--radius-full: 9999px   /* Avatars, pill tags, voice button */
```

---

## 5. Shadow / Elevation Tokens

All shadows use the navy brand color (not black). Three levels of elevation only.

```
/* Dark theme — glow-free, navy-tinted */
--shadow-sm:  0 1px 2px rgba(0, 0, 0, 0.30);
--shadow-md:  0 4px 12px rgba(0, 0, 0, 0.40);
--shadow-lg:  0 12px 32px rgba(0, 0, 0, 0.50);

/* Electric Blue glow — ONLY for primary CTA hover / AI active state */
--glow-blue:  0 0 20px rgba(37, 99, 255, 0.35);

/* Light theme shadows */
--shadow-sm-lt: 0 1px 2px rgba(11, 27, 59, 0.06);
--shadow-md-lt: 0 4px 12px rgba(11, 27, 59, 0.10);
--shadow-lg-lt: 0 12px 32px rgba(11, 27, 59, 0.16);
```

**Elevation usage:**
- 0 (no shadow): Resting cards on the same surface level.
- sm: Default cards floating slightly above the base.
- md: Hover state, dropdowns.
- lg: Modals and drawers.
- glow-blue: Primary call-to-action hover, or the AI companion panel when active. Use sparingly.

---

## 6. Border Tokens (Width)

```
--border-width-thin:    1px    /* Default card/input borders */
--border-width-medium:  2px    /* Focus rings */
--border-width-thick:   3px    /* Active nav indicator sidebar accent */
```

---

## 7. Icon Tokens

```
--icon-xs:   12px   /* Inline text icons, caption level */
--icon-sm:   16px   /* Button left icons, badge icons */
--icon-md:   20px   /* Default UI icons in nav and cards */
--icon-lg:   24px   /* Feature tile icons, empty state icons */
--icon-xl:   32px   /* Modal header, page title decorators */
--icon-2xl:  48px   /* Empty-state hero icons */
```

Library: Lucide (free, MIT, 24px grid, 2px stroke, round caps/joins). Do not mix with filled-style icon libraries.

---

## 8. Motion Tokens

```
--duration-micro:    100ms   /* Hover color change, tooltip appear */
--duration-fast:     150ms   /* Focus ring, badge appear */
--duration-normal:   200ms   /* Dropdown open, tab change */
--duration-slow:     250ms   /* Modal fade + 8px slide */
--duration-xslow:    400ms   /* Page transition, skeleton reveal */

--ease-in:      cubic-bezier(0.4, 0, 1, 1)
--ease-out:     cubic-bezier(0, 0, 0.2, 1)   /* Entrance animations */
--ease-inout:   cubic-bezier(0.4, 0, 0.2, 1)
```

Respect `prefers-reduced-motion`: replace all transitions with instant state changes (0ms).

---

## 9. Layout and Grid Tokens

```
/* Breakpoints */
--bp-mobile:   360px
--bp-sm:       480px
--bp-tablet:   768px
--bp-desktop:  1024px
--bp-wide:     1280px
--bp-max:      1440px

/* Grid */
--grid-cols-mobile:   4
--grid-cols-tablet:   8
--grid-cols-desktop: 12
--grid-gutter:        24px

/* Layout measurements */
--sidebar-width:          260px
--sidebar-width-compact:   64px   /* Collapsed icon-only state */
--topbar-height:           60px
--bottomnav-height:        64px   /* Mobile bottom nav */
--content-max-width:     1280px   /* Caps the content column */
--chat-col-max-width:     760px   /* AI Companion message area */
```

---

## 10. Tailwind Configuration Reference

When we reach Phase 3, these tokens map directly to `tailwind.config.js`:

```js
// tailwind.config.js — AARVIA token bridge (preview — not production code)
module.exports = {
  theme: {
    extend: {
      colors: {
        navy:     '#0B1B3B',
        blue:     '#2563FF',
        cyan:     '#06D6FF',
        mist:     '#E6F2FF',
        neutral:  '#F5F8FF',
        surface: {
          base:     '#0B1B3B',
          sidebar:  '#07152E',
          card:     '#122746',
          elevated: '#172D50',
        },
        text: {
          primary:   '#FFFFFF',
          secondary: '#B8C9E3',
          disabled:  '#4B6080',
        },
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', '"Noto Sans Telugu"', '"Noto Sans Devanagari"', 'sans-serif'],
        body:    ['"Inter"',             '"Noto Sans Telugu"', '"Noto Sans Devanagari"', 'sans-serif'],
      },
      borderRadius: {
        xs: '4px', sm: '6px', md: '10px',
        lg: '16px', xl: '24px', '2xl': '32px',
      },
      spacing: {
        '1': '4px', '2': '8px', '3': '12px', '4': '16px',
        '5': '20px', '6': '24px', '8': '32px',
        '10': '40px', '12': '48px', '16': '64px',
      },
    },
  },
};
```

> This is a preview for planning. Final Tailwind config is a Phase 3 deliverable.

---

## Acceptance Criteria

- [ ] Token names reviewed and approved
- [ ] Dark theme surface tokens approved
- [ ] Semantic status colors (dark adaptations) approved
- [ ] Shadow/elevation levels agreed
- [ ] Motion tokens agreed
- [ ] Ready for use in component library specs (Phase 2.3B)

---

*AARVIA — More Than AI. A Companion for Life.*

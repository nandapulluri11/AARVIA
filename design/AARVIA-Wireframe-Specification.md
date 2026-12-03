# AARVIA Wireframe Specification v1.0

**Status: In Progress**
**Phase: 2.5 | Date: December 2026**

This document defines the wireframe design decisions, layout rules, interaction annotations, and validation results for all AARVIA screens.

---

## 1. Wireframe Approach

### Format
All wireframes are delivered as SVG files. SVG is chosen because:
- Scalable to any screen size without quality loss
- Reviewable in any browser without additional tools
- Translatable to Figma by importing SVG files
- Version-controllable as plain text

### Visual language
- Grayscale palette: white (#FFFFFF), light grey (#F0F0F0), medium grey (#C0C0C0), dark grey (#404040), near-black (#1A1A1A)
- Simple rectangles and layout blocks — no final colours, gradients, or shadows
- Basic typography hierarchy (size and weight only)
- Placeholder icons (simple geometric shapes)
- Numbered annotations for all interactive elements

### Annotation system
- [1] Primary interactive element
- [2] Secondary navigation destination
- [3] Data display area
- [4] Empty state location
- [5] Loading state location
- [6] Error state location
- [7] AI interaction point
- [8] Confirmation required before action

---

## 2. Layout Decisions

### Desktop layout (≥1024px)

```
┌─────────────────────────────────────────────────────────┐
│  Sidebar (260px)  │  Top Bar (60px)                     │
│                   ├─────────────────────────────────────┤
│  Logo             │  Page Title                         │
│  ─────────────    │  ─────────────────────────────────  │
│  Nav Item         │                                     │
│  Nav Item ←active │  Main Content Area                  │
│  Nav Item         │  (max-width 1280px, 32px margins)   │
│  Nav Item         │                                     │
│  Nav Item         │                                     │
│  Nav Item         │                                     │
│  ─────────────    │                                     │
│  Settings         │                                     │
│                   │                                     │
│  User Profile     │                                     │
└─────────────────────────────────────────────────────────┘
```

### Tablet layout (768–1023px)

```
┌─────────────────────────────────────────────────────────┐
│  Sidebar (64px)   │  Top Bar (56px)                     │
│  icon-only        ├─────────────────────────────────────┤
│                   │                                     │
│  [A]              │  Main Content Area                  │
│  [icon]           │  (2-column cards, 24px margins)     │
│  [icon] ←active   │                                     │
│  [icon]           │                                     │
│  [icon]           │                                     │
│  [→] expand       │                                     │
└─────────────────────────────────────────────────────────┘
```

### Mobile layout (<768px)

```
┌─────────────────────────────────────────────────────────┐
│  Status Bar (44px)                                      │
│  Top Bar (56px) — Logo + Page Title + Notifications     │
│  ─────────────────────────────────────────────────────  │
│                                                         │
│  Main Content Area                                      │
│  (single column, 16px margins)                          │
│                                                         │
│  ─────────────────────────────────────────────────────  │
│  Bottom Navigation (64px)                               │
│  [ Home ] [ Chat ] [ Planner ] [ Growth ] [ Profile ]   │
└─────────────────────────────────────────────────────────┘
```

---

## 3. Screen-by-Screen Decisions

### AUTH-01 Welcome
- Split layout: hero illustration (left 60%) + auth actions (right 40%)
- Mobile: stacked — illustration top, actions bottom
- Language selector visible before login
- No navigation elements (pre-auth)

### AUTH-02 Login
- Same split layout as Welcome
- Email + password fields only
- Forgot password link right-aligned above submit
- Error shown inline below form, not as toast
- Loading state: spinner replaces button label

### ONB-01 to ONB-08 Onboarding
- Centred single-column card layout
- Progress indicator (step dots) at top
- Back button always available
- Skip available only on optional steps (Career Interests, Language)
- Continue button disabled until required fields are filled

### DASH-01 Dashboard
- Statistics row: 4 cards across on desktop, 2×2 on tablet, 2×2 on mobile
- AI entry point: prominent, full-width, below greeting
- Today's Tasks + Upcoming Exams: side by side on desktop, stacked on mobile
- AI Suggestion Card: always visible when a suggestion exists
- Empty state: shown when user has no data (new user)

### AI-02 Chat Interface
- Conversation history: left panel (280px) on desktop, separate screen on mobile
- Chat area: centred, max-width 760px
- AI messages: left-aligned, white bubble
- User messages: right-aligned, grey-tinted bubble
- Suggested prompts: shown when chat is empty or after AI response
- Chat input: fixed at bottom, auto-expands up to 120px

### AI-04 Action Approval
- Modal overlay on top of current screen
- Shows exact details of proposed action
- Cancel always available
- Approve button clearly labelled with the action
- Never auto-executes

### STU-01 Study Overview
- Subject cards: 3-column grid on desktop, 2-column on tablet, 1-column on mobile
- Tabs for sub-sections (Subjects, Timetable, Assignments, Exams, Planner)
- Quick actions row at bottom
- Empty state when no subjects added

### TUT-01 AI Tutor Home
- Hero search bar at top
- Three action cards: Ask a Doubt, Upload Document, Practice
- Recent activity list below
- Suggested topics as chips

### CAR-01 Career Hub
- Career goal card: prominent, full-width
- Skills section: list with progress bars
- Learning roadmap: horizontal step flow
- Interview Practice + Resume as secondary CTAs

### MEM-01 Memory Centre
- Privacy notice banner always visible
- Category filter chips
- Memory list with edit/delete on each item
- Disabled memories shown greyed out
- Empty state when no memories

---

## 4. Interaction Annotations Reference

### Navigation interactions
- Sidebar item click → navigates to that module
- Active item: left border indicator + background highlight
- Breadcrumb click → navigates to that level
- Tab click → switches content within the same page

### Form interactions
- Input focus → border changes to focus colour
- Input blur → validation runs
- Error → border changes to error colour, error message appears below
- Submit → loading state on button, form disabled
- Success → navigate to next screen or show success toast
- Failure → error message shown, form re-enabled

### AI interactions
- Chat input Enter → sends message
- Chat input Shift+Enter → new line
- Voice button tap → starts recording
- Voice button tap again → stops recording
- AI response → appears with thinking indicator first
- Action proposal → Action Approval Card shown
- Approve → action executes, result shown in chat
- Cancel → action cancelled, confirmation in chat

### Card interactions
- Interactive card hover → shadow increases, border brightens
- Interactive card click → navigates to detail screen
- Card overflow menu (⋮) → shows edit/delete options

---

## 5. Empty, Loading, and Error States

### Empty states (per module)

| Module | Empty state message |
|---|---|
| Study Hub | "Add your subjects to get started." |
| Assignments | "No assignments yet. Add one and AARVIA will help you track it." |
| Exams | "No exams scheduled. Add an exam to start planning." |
| Career Hub | "Set your first career goal to get started." |
| Projects | "Create your first project." |
| Tasks | "No tasks today. Add one to get started." |
| Memory | "Nothing saved yet. AARVIA will remember what you share." |
| AI Chat | Suggested prompts shown instead of empty state |

### Loading states
- All data sections: skeleton loaders matching content shape
- Buttons: spinner replaces label, button disabled
- AI response: thinking indicator (animated dots)
- Page navigation: skeleton for entire content area

### Error states
- Network failure: offline banner at top of screen
- AI unavailable: message in chat area, no fake response
- Form error: inline error below field
- Action failure: error message in chat, no false success
- Upload failure: error message in upload area with retry

---

## 6. Wireframe Validation Results

### Layout clarity
- ✅ All screens have clear visual hierarchy
- ✅ Primary action is identifiable on every screen
- ✅ Navigation is consistent across all screens

### Navigation consistency
- ✅ Sidebar active state consistent
- ✅ Mobile bottom nav consistent
- ✅ Back navigation available on all sub-screens

### Information hierarchy
- ✅ Page titles at h1 level
- ✅ Section titles at h2/h3 level
- ✅ Supporting text at body/caption level

### Responsive structure
- ✅ Desktop: sidebar + content
- ✅ Tablet: icon sidebar + 2-column content
- ✅ Mobile: bottom nav + single column

### Interaction clarity
- ✅ All interactive elements annotated
- ✅ Navigation destinations documented
- ✅ AI action approval flow documented

### Empty states
- ✅ All major sections have empty state defined
- ✅ Empty states include actionable CTAs

### Loading states
- ✅ Skeleton loaders specified for all data sections
- ✅ Button loading states specified

### Error states
- ✅ Form errors specified
- ✅ Network errors specified
- ✅ AI unavailability specified

### Accessibility considerations
- ✅ Focus order follows visual reading order
- ✅ All interactive elements have labels
- ✅ Colour is not the only signal of state
- ✅ Touch targets are 44×44px minimum on mobile

---

## 7. Known Limitations

1. Wireframes are structural references — final visual polish (colours, gradients, shadows) is Phase 2.6
2. SVG wireframes are not interactive prototypes — navigation flows are documented in annotations only
3. Some secondary screens (e.g., individual assignment detail, quiz results) are specified in the Screen Layout Reference but not individually wireframed — they follow the same layout patterns
4. Figma-based interactive prototypes are a Phase 2.6 deliverable

---

## 8. Screens Wireframed

### Desktop wireframes created
- AUTH-01 Welcome
- AUTH-02 Login
- ONB-01 to ONB-08 Onboarding (combined reference)
- DASH-01 Dashboard
- AI-02 Chat Interface
- AI-04 Action Approval
- STU-01 Study Overview
- TUT-01 AI Tutor Home
- CAR-01 Career Hub Overview
- MEM-01 Memory Centre

### Mobile wireframes created
- AUTH-01 Welcome + AUTH-02 Login (combined)
- DASH-01 Dashboard
- AI-02 Chat Interface

### Tablet wireframes created
- DASH-01 Dashboard

### Screens specified but not individually wireframed (follow established patterns)
All remaining screens from the Screen Inventory follow the layout patterns established in the wireframed screens. They are fully specified in `AARVIA-Screen-Layout-Reference.md`.

---

*AARVIA — More Than AI. A Companion for Life.*

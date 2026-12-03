# AARVIA Component Usage Guidelines v1.0

**Status: In Progress**
**Phase: 2.3 | Date: December 2026**

This document defines when to use each component, how to combine them correctly, and what to avoid. It is the practical companion to `AARVIA-Component-Library.md`.

---

## 1. Button Usage Rules

### Hierarchy on a single screen

Every screen must have at most one Primary Button visible at a time. If two actions are equally important, use Primary + Secondary. Never place two Primary Buttons side by side.

| Situation | Button choice |
|---|---|
| Single most important action | Primary |
| Secondary action alongside primary | Secondary |
| Inline action in a list or table | Tertiary or Ghost |
| Irreversible action (delete, remove) | Destructive — always with confirmation dialog |
| Icon-only toolbar action | Icon Button with `aria-label` |
| Primary mobile CTA | FAB or full-width Primary |

### Button placement

- Form submit: bottom-right of form, Primary
- Modal footer: Cancel (left, Secondary) + Confirm (right, Primary or Destructive)
- Card actions: bottom of card, Tertiary or Ghost
- Inline actions: right-aligned, Icon Button

### Loading state

Always show a loading state when a button triggers an async operation. Disable the button during loading to prevent double-submission.

### Destructive actions

Never execute a destructive action immediately. Always show a Confirmation Dialog (A5.4) first. The Confirmation Dialog must describe exactly what will be deleted or removed.

---

## 2. Card Usage Rules

### When to use cards

Use cards to group related information that belongs together. Do not use cards for every piece of content — flat lists are appropriate for dense data.

### Card nesting

Do not nest cards inside cards. If you need a sub-section inside a card, use a divider or a subtle background change (`--surface-base` inside a `--surface-card`).

### Interactive vs. static cards

If a card is clickable, it must have:
- `role="button"` or be wrapped in a link
- Visible hover state
- Keyboard focus ring
- A clear destination or action

If a card is purely informational, it must not have hover or pointer cursor.

### Card density

- Dashboard: 3–4 cards per row on desktop, 2 on tablet, 1 on mobile
- Lists: full-width cards, stacked vertically
- Statistics: 4 per row on desktop

---

## 3. Form Usage Rules

### Label placement

Always place labels above inputs, never inside (placeholder text is not a label substitute). Labels use caption/500 style.

### Helper text

Use helper text below an input to explain format requirements before the user makes an error. Do not wait for an error to explain the expected format.

### Error messages

- Show errors after the user has interacted with the field (on blur or on submit)
- Never show errors on a field the user has not touched
- Error message: caption, `--status-error-fg`, with ✕ icon
- Error border: `--status-error-fg`

### Required fields

Mark required fields with an asterisk (*) in the label. Provide a legend at the top of the form: "* Required".

### Form layout

- Single-column forms on mobile
- Two-column forms allowed on desktop for short related fields (e.g., First Name / Last Name)
- Group related fields with a section heading (h4)
- Spacing between fields: 16px

---

## 4. Navigation Usage Rules

### Web navigation

- Use the Sidebar (A4.1) on all desktop screens
- The sidebar is always visible on desktop (≥1024px)
- On tablet (768–1023px), the sidebar collapses to icon-only by default
- On mobile (<768px), the sidebar is hidden; use the Mobile Bottom Navigation (A4.6)

### Mobile navigation

- Bottom navigation: maximum 5 items
- Items must be the most-used destinations
- Secondary destinations go in a "More" menu or a drawer
- Never duplicate a bottom nav item in the sidebar

### Active state

Only one navigation item can be active at a time. The active item uses the left border indicator (3px `--color-blue`) in the sidebar and the Cyan colour in the bottom nav.

### Breadcrumbs

Use breadcrumbs on pages that are 3 or more levels deep. Do not use breadcrumbs on top-level pages.

---

## 5. Feedback Component Usage Rules

### Toast notifications

| Situation | Toast type | Duration |
|---|---|---|
| Action completed successfully | Success | 4 seconds, auto-dismiss |
| Informational update | Info | 4 seconds, auto-dismiss |
| Warning that needs attention | Warning | Persistent until dismissed |
| Action failed | Error | Persistent until dismissed |

Never show more than 3 toasts simultaneously. Stack them vertically.

### Modals

Use modals for:
- Confirmation dialogs
- Forms that create or edit a single item
- Focused tasks that require full attention

Do not use modals for:
- Navigation
- Displaying large amounts of content
- Errors that can be shown inline

### Empty states

Every list, table, or data section must have an empty state. The empty state must:
- Explain what the section is for
- Tell the user how to add their first item
- Include a primary action button where appropriate

### Loading skeletons

Show loading skeletons instead of spinners for content that takes more than 300ms to load. The skeleton must match the shape of the content it replaces.

---

## 6. AI Component Usage Rules

### Action approval

The Action Approval Card (B1.9) must be shown for every consequential AI action:
- Adding tasks or reminders
- Modifying saved memory
- Creating study plans
- Sending or scheduling anything

The AI must never execute a consequential action without explicit user approval.

### AI message bubbles

- AI messages: left-aligned, `--surface-elevated` background
- User messages: right-aligned, blue-tinted background
- Never mix the two styles
- Timestamps are shown below each message, not inline

### Suggested prompts

Show suggested prompts only when the chat is empty or when the AI has just responded. Do not show them mid-conversation unless the user explicitly requests suggestions.

### Voice input

The voice button must clearly indicate its recording state:
- Default: microphone icon, neutral colour
- Recording: red background, pulsing animation
- Processing: spinner

Always provide a text fallback. Voice input is an enhancement, not a requirement.

---

## 7. Memory Component Usage Rules

### User control

The user must always be able to:
- View all saved memories
- Edit any memory
- Delete any memory
- Disable a memory from being used by the AI
- Export all memories

The AI must never save a memory without the user's knowledge. Memory saving must be visible and confirmable.

### Memory categories

Memories must always be categorised. The category helps users find and manage their memories. Do not allow uncategorised memories.

---

## 8. Combining Components

### Dashboard layout pattern

```
Topbar
├── Sidebar (left, fixed)
└── Main content area
    ├── Page header (h1 + breadcrumb)
    ├── Statistics row (Statistics Cards)
    ├── Primary content (cards, lists)
    └── Secondary content (progress, suggestions)
```

### Form page pattern

```
Page header
├── Form card (--surface-card, --radius-xl)
│   ├── Section heading (h3)
│   ├── Form fields (stacked, 16px gap)
│   └── Form actions (Cancel + Submit)
```

### Chat page pattern

```
Sidebar (conversation history)
└── Chat area
    ├── Message list (scrollable)
    ├── Suggested prompts (when empty)
    └── Chat input (fixed bottom)
```

---

## 9. What to Avoid

- Do not use Electric Blue as body text on any dark surface
- Do not use colour as the only signal of state
- Do not nest cards inside cards
- Do not place two Primary Buttons on the same screen
- Do not execute destructive actions without confirmation
- Do not execute AI actions without user approval
- Do not use placeholder text as a label substitute
- Do not show errors on fields the user has not touched
- Do not use looping decorative animations
- Do not use emojis as functional UI icons
- Do not mix filled and outlined icon styles

---

*AARVIA — More Than AI. A Companion for Life.*

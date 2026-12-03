# AARVIA Component Library v1.0

**Status: In Progress**
**Phase: 2.3 | Date: December 2026**

This document specifies every reusable UI component in AARVIA. All tokens reference `AARVIA-Design-System.md`. All usage rules reference `AARVIA-Component-Usage-Guidelines.md`.

---

## SECTION A — CORE COMPONENTS

---

### A1. BUTTONS

#### A1.1 Primary Button

**Purpose:** The single most important action on a screen.

**Variants:** Default, Hover, Focus, Disabled, Loading

**Sizes:**
- Large: height 48px, padding 12px 24px, font `button` 15px/600
- Medium: height 40px, padding 10px 20px, font `button` 15px/600
- Small: height 32px, padding 6px 14px, font `caption` 12px/600

**Properties:**
- Background: `--action-primary` (#2563FF)
- Text: `--action-primary-text` (#FFFFFF)
- Border radius: `--radius-md` (10px)
- Icon: optional left icon at `--icon-sm` (16px)

**States:**
- Default: background `#2563FF`
- Hover: background `#4D7BFF`, shadow `--glow-blue`
- Focus: 2px `--border-focus` ring, 2px offset
- Active/Pressed: background `#1D4FE0`
- Disabled: background `--action-disabled-bg`, text `--action-disabled-text`, cursor not-allowed
- Loading: spinner replaces label, button disabled

**Responsive:** Full width on mobile when used as a primary CTA in forms.

**Accessibility:** `role="button"`, keyboard activatable via Enter and Space, `aria-disabled` when disabled, `aria-busy` when loading.

---

#### A1.2 Secondary Button

**Purpose:** Secondary action alongside a primary button.

**Variants:** Default, Hover, Focus, Disabled

**Sizes:** Same as Primary Button.

**Properties:**
- Background: transparent
- Border: 1px solid `--border-strong`
- Text: `--text-primary` (#FFFFFF)
- Border radius: `--radius-md`

**States:**
- Hover: background `--surface-elevated`, border `--border-active`
- Focus: 2px `--border-focus` ring
- Disabled: opacity 40%, cursor not-allowed

---

#### A1.3 Tertiary Button

**Purpose:** Low-emphasis action, often in toolbars or inline.

**Properties:**
- Background: transparent, no border
- Text: `--text-secondary` (#B8C9E3)
- Hover: text `--text-primary`, background `rgba(255,255,255,0.06)`

---

#### A1.4 Ghost Button

**Purpose:** Subtle action in dense UI areas.

**Properties:**
- Background: transparent
- Text: `--color-blue` (#2563FF)
- Hover: background `rgba(37,99,255,0.10)`

---

#### A1.5 Destructive Button

**Purpose:** Irreversible actions — delete, remove, revoke.

**Properties:**
- Background: `--action-danger` (#EF4444)
- Text: #FFFFFF
- Hover: background `--action-danger-hover` (#F87171)
- Always paired with a confirmation dialog before execution

---

#### A1.6 Icon Button

**Purpose:** Compact action with icon only — toolbar, card actions.

**Sizes:**
- Large: 40×40px, icon `--icon-md` (20px)
- Medium: 32×32px, icon `--icon-sm` (16px)

**Properties:**
- Background: transparent
- Border radius: `--radius-md`
- Hover: background `rgba(255,255,255,0.08)`
- Must have `aria-label` — no visible text

---

#### A1.7 Floating Action Button (FAB)

**Purpose:** Primary mobile action — add task, start chat.

**Properties:**
- Size: 56×56px
- Background: `--action-primary`
- Icon: `--icon-lg` (24px), white
- Border radius: `--radius-full`
- Shadow: `--shadow-md`
- Hover: `--glow-blue`
- Position: fixed, bottom-right, 24px from edges

---

#### A1.8 Loading Button

**Purpose:** Indicates an async action is in progress.

**Properties:**
- Spinner: 16px, white, replaces label
- Button remains same size, disabled state
- `aria-busy="true"`, `aria-label` updated to "Loading…"

---

### A2. CARDS

#### A2.1 Standard Card

**Purpose:** General-purpose content container.

**Properties:**
- Background: `--surface-card` (#122746)
- Border: 1px solid `--border-default`
- Border radius: `--radius-lg` (16px)
- Padding: 20px
- Shadow: `--shadow-sm`

**States:**
- Hover (interactive cards): `--shadow-md`, border `--border-strong`

---

#### A2.2 Interactive Card

**Purpose:** Clickable card that navigates or triggers an action.

**Additional properties:**
- Cursor: pointer
- Hover: `--shadow-md`, border `--border-strong`, slight background lighten to `--surface-elevated`
- Focus: 2px `--border-focus` ring
- `role="button"` or wrapped in `<a>` / `<button>`

---

#### A2.3 Statistics Card

**Purpose:** Display a single metric with label and trend.

**Structure:**
- Icon (top-left, `--icon-lg`)
- Metric value (h2 or h3)
- Label (caption)
- Trend indicator (optional: up/down arrow + percentage)

---

#### A2.4 Progress Card

**Purpose:** Show completion progress for a subject, goal, or habit.

**Structure:**
- Title (h4)
- Subtitle (caption)
- Progress bar (full width)
- Percentage label (right-aligned caption)

---

#### A2.5 Task Card

**Purpose:** Represent a single task with status and due date.

**Structure:**
- Checkbox (left)
- Task title (body)
- Due date (caption, right)
- Priority badge (optional)
- Overflow menu (icon button, right)

---

#### A2.6 Subject Card

**Purpose:** Represent an academic subject in Study Hub.

**Structure:**
- Subject colour indicator (left border, 3px)
- Subject name (h4)
- Credits / semester (caption)
- Progress bar
- Completion percentage

---

#### A2.7 Assignment Card

**Purpose:** Represent a single assignment.

**Structure:**
- Assignment title (body)
- Subject badge
- Due date with urgency colour (warning if ≤3 days)
- Status badge (Pending / Submitted / Overdue)

---

#### A2.8 Exam Card

**Purpose:** Represent an upcoming exam with countdown.

**Structure:**
- Subject name (h4)
- Exam type (caption)
- Date and time
- Countdown (days remaining, prominent)
- Study progress (optional progress bar)

---

#### A2.9 Project Card

**Purpose:** Represent a project in Project Assistant.

**Structure:**
- Project name (h4)
- Tech stack badges (row)
- Progress bar
- Task count (caption)
- Last updated (caption)

---

#### A2.10 Career Goal Card

**Purpose:** Represent a career goal in Career Hub.

**Structure:**
- Goal title (h4)
- Target role / domain (caption)
- Skill completion progress
- Next recommended action (body-sm)

---

#### A2.11 AI Suggestion Card

**Purpose:** Display a proactive AI recommendation.

**Structure:**
- AI icon (Cyan, left)
- Suggestion text (body)
- Action buttons (Accept / Dismiss)
- Subtle Cyan left border accent

---

### A3. FORM COMPONENTS

#### A3.1 Text Input

**Properties:**
- Height: 44px
- Background: `--surface-elevated`
- Border: 1px solid `--border-default`
- Border radius: `--radius-md`
- Padding: 10px 14px
- Font: body (15px/400)
- Placeholder: `--text-placeholder`

**States:**
- Focus: border `--border-focus`, 2px focus ring
- Error: border `--status-error-fg`, error message below
- Disabled: background `--action-disabled-bg`, text `--text-disabled`
- Filled: border `--border-strong`

**Structure:** Label (above, caption/500) → Input → Helper text or error message (below, caption)

---

#### A3.2 Password Input

**Extends:** Text Input

**Additional:** Toggle visibility icon button (right side), `type="password"` / `type="text"` toggle.

---

#### A3.3 Search Input

**Properties:**
- Search icon (left, `--icon-sm`)
- Clear button (right, appears when value present)
- Height: 40px
- Border radius: `--radius-md`

---

#### A3.4 Textarea

**Extends:** Text Input

**Additional:**
- Min height: 96px
- Resize: vertical only
- Character count (optional, bottom-right caption)

---

#### A3.5 Dropdown / Select

**Properties:**
- Same dimensions as Text Input
- Chevron icon (right)
- Options panel: `--surface-elevated`, `--shadow-md`, `--radius-md`
- Option hover: background `rgba(255,255,255,0.06)`
- Selected option: Cyan left indicator, text `--text-primary`

---

#### A3.6 Multi-Select

**Extends:** Dropdown

**Additional:**
- Selected items shown as chips inside the input
- Chip: background `rgba(37,99,255,0.20)`, text `--color-blue`, remove icon

---

#### A3.7 Checkbox

**Properties:**
- Size: 18×18px
- Border radius: `--radius-xs` (4px)
- Unchecked: border `--border-strong`
- Checked: background `--action-primary`, white checkmark icon
- Indeterminate: background `--action-primary`, white dash
- Focus: 2px `--border-focus` ring

---

#### A3.8 Radio Button

**Properties:**
- Size: 18×18px
- Border radius: `--radius-full`
- Selected: outer ring `--action-primary`, inner dot white

---

#### A3.9 Toggle / Switch

**Properties:**
- Track: 44×24px, border radius `--radius-full`
- Off: background `--border-strong`
- On: background `--action-primary`
- Thumb: 20×20px, white, border radius `--radius-full`
- Transition: `--duration-normal`

---

#### A3.10 Date Picker

**Properties:**
- Trigger: Text Input with calendar icon
- Calendar panel: `--surface-elevated`, `--shadow-lg`, `--radius-lg`
- Selected date: `--action-primary` background, white text
- Today: Cyan underline
- Navigation: month/year with chevron buttons

---

#### A3.11 Time Picker

**Properties:**
- Trigger: Text Input with clock icon
- Panel: scrollable hour/minute columns
- Selected: `--action-primary` highlight

---

#### A3.12 File Upload

**Properties:**
- Drop zone: dashed border `--border-strong`, `--radius-lg`, 80px height minimum
- Hover / drag-over: border `--border-active`, background `rgba(6,214,255,0.05)`
- Uploaded file: file name + size + remove icon
- Supported formats shown as caption below

---

### A4. NAVIGATION

#### A4.1 Sidebar (Desktop)

**Properties:**
- Width: `--sidebar-width` (260px)
- Background: `--surface-sidebar` (#07152E)
- Border right: 1px solid `--border-default`
- Fixed position, full height

**Structure:**
- Logo area (top, 60px height)
- Navigation items (scrollable)
- User profile section (bottom)

**Navigation item:**
- Height: 44px
- Padding: 0 16px
- Icon (`--icon-md`) + label (body/500)
- Active: background `rgba(37,99,255,0.15)`, left border 3px `--color-blue`, text `--text-primary`
- Hover: background `rgba(255,255,255,0.05)`
- Focus: 2px `--border-focus` ring

---

#### A4.2 Collapsible Sidebar

**Extends:** Sidebar

**Collapsed state:**
- Width: `--sidebar-width-compact` (64px)
- Icons only, no labels
- Tooltip on hover showing label
- Toggle button at top

---

#### A4.3 Top Navigation Bar

**Properties:**
- Height: `--topbar-height` (60px)
- Background: `--surface-sidebar`
- Border bottom: 1px solid `--border-default`
- Fixed, full width

**Structure (left to right):**
- Hamburger / sidebar toggle (mobile)
- Page title (h3)
- Search (optional)
- Notification bell
- User avatar

---

#### A4.4 Breadcrumbs

**Properties:**
- Font: caption (12px/500)
- Separator: `/` or chevron icon, `--text-disabled`
- Current page: `--text-primary`
- Previous pages: `--text-secondary`, underline on hover

---

#### A4.5 Tabs

**Properties:**
- Tab height: 40px
- Font: body/500
- Active tab: `--text-primary`, bottom border 2px `--color-blue`
- Inactive: `--text-secondary`
- Hover: `--text-primary`
- Underline style (not pill/background style)

---

#### A4.6 Mobile Bottom Navigation

**Properties:**
- Height: `--bottomnav-height` (64px)
- Background: `--surface-sidebar`
- Border top: 1px solid `--border-default`
- Fixed, full width, bottom

**Items:** 5 maximum
- Icon (`--icon-md`) + label (overline, 11px)
- Active: icon and label `--color-cyan`
- Inactive: `--text-secondary`

---

#### A4.7 User Profile Menu

**Properties:**
- Trigger: avatar button (top-right of sidebar or topbar)
- Panel: `--surface-elevated`, `--shadow-lg`, `--radius-lg`, min-width 200px
- Items: icon + label, same as nav items
- Divider between groups
- Destructive item (Sign out) in `--action-danger` colour

---

### A5. FEEDBACK COMPONENTS

#### A5.1 Toast Notification

**Properties:**
- Position: top-right (desktop), top-center (mobile)
- Width: 320px max
- Background: `--surface-elevated`
- Border left: 3px solid (status colour)
- Border radius: `--radius-md`
- Shadow: `--shadow-md`
- Auto-dismiss: 4 seconds (success/info), persistent (error/warning)
- Icon + message + optional action link

---

#### A5.2 Alert Banner

**Purpose:** Inline alert within a page section.

**Properties:**
- Background: status background colour
- Border left: 3px solid status foreground
- Border radius: `--radius-md`
- Padding: 12px 16px
- Icon + title + optional description + optional dismiss

---

#### A5.3 Modal

**Properties:**
- Overlay: `--surface-scrim`
- Panel: `--surface-elevated`, `--shadow-lg`, `--radius-xl`
- Width: 480px (default), 640px (large), full-screen (mobile)
- Header: title (h3) + close button
- Body: scrollable if content exceeds 60vh
- Footer: action buttons (right-aligned)
- Focus trap: keyboard focus stays within modal
- Close: Escape key, close button, overlay click (configurable)

---

#### A5.4 Confirmation Dialog

**Extends:** Modal

**Properties:**
- Width: 400px
- Icon (warning or danger, `--icon-xl`)
- Title (h3)
- Description (body)
- Two buttons: Cancel (secondary) + Confirm (primary or destructive)

---

#### A5.5 Tooltip

**Properties:**
- Background: `--surface-elevated`
- Border: 1px solid `--border-strong`
- Border radius: `--radius-sm`
- Font: caption (12px)
- Max width: 240px
- Delay: 300ms appear, instant dismiss
- Arrow pointing to trigger

---

#### A5.6 Popover

**Extends:** Tooltip

**Properties:**
- Larger, interactive content allowed
- Close button
- Min width: 200px

---

#### A5.7 Empty State

**Properties:**
- Centred layout
- Illustration or icon (`--icon-2xl`, `--text-secondary`)
- Title (h3)
- Description (body, `--text-secondary`)
- Optional primary action button

**Examples:**
- No assignments: "No assignments yet. Add one and AARVIA will help you track it."
- No subjects: "Add your subjects to get started."
- No memory: "Nothing saved yet. AARVIA will remember what you share."

---

#### A5.8 Loading Skeleton

**Properties:**
- Background: `--surface-elevated`
- Shimmer animation: gradient sweep, `--duration-xslow` loop
- Matches the shape of the content it replaces
- `aria-busy="true"`, `aria-label="Loading…"`
- Reduced motion: static background, no shimmer

---

#### A5.9 Error State

**Purpose:** Full-section or full-page error.

**Structure:**
- Error icon (`--icon-2xl`, `--status-error-fg`)
- Title: "Something went wrong"
- Description: specific error message
- Retry button (primary)

---

#### A5.10 Progress Indicator

**Linear:**
- Height: 6px
- Background: `--border-default`
- Fill: `--action-primary` or `--color-cyan`
- Border radius: `--radius-full`
- Animated fill transition

**Circular:**
- SVG circle, stroke-dasharray animation
- Sizes: 32px, 48px, 64px
- Track: `--border-default`
- Fill: `--action-primary`

---

### A6. DATA DISPLAY

#### A6.1 Table

**Properties:**
- Header row: background `--surface-elevated`, font body/600
- Body rows: alternating `--surface-card` / transparent
- Row hover: background `rgba(255,255,255,0.04)`
- Cell padding: 12px 16px
- Border bottom: 1px solid `--border-default`
- Sortable column: sort icon (up/down/neutral)

---

#### A6.2 Badge

**Properties:**
- Height: 20px
- Padding: 2px 8px
- Border radius: `--radius-sm`
- Font: caption (12px/600)
- Variants: success, warning, error, info, neutral, primary

---

#### A6.3 Avatar

**Properties:**
- Sizes: 24px, 32px, 40px, 48px, 64px
- Border radius: `--radius-full`
- Fallback: initials on `--action-primary` background
- Border: 2px solid `--surface-card` (when stacked)

---

#### A6.4 Timeline

**Properties:**
- Vertical line: 2px solid `--border-default`
- Node: 10px circle, `--action-primary` fill
- Item: node + content card to the right
- Completed node: `--status-success-fg`
- Current node: `--color-cyan`, pulsing ring

---

#### A6.5 Status Indicator

**Properties:**
- Dot: 8px circle
- Colours: success green, warning amber, error red, info blue, neutral grey
- Always paired with a text label

---

#### A6.6 Calendar Cell

**Properties:**
- Size: 36×36px minimum
- Today: Cyan underline or dot
- Has event: small dot below date number
- Selected: `--action-primary` background, white text
- Other month: `--text-disabled`

---

## SECTION B — AARVIA-SPECIFIC COMPONENTS

---

### B1. AI COMPANION COMPONENTS

#### B1.1 AI Message Bubble

**Properties:**
- Background: `--surface-elevated`
- Border radius: `--radius-lg`, flat bottom-left corner
- Max width: 80% of chat column
- Padding: 12px 16px
- Font: body-lg (16px/400)
- AI avatar: 28px, left-aligned, top of bubble
- Timestamp: caption, below bubble, `--text-secondary`

---

#### B1.2 User Message Bubble

**Properties:**
- Background: `rgba(37,99,255,0.20)`
- Border: 1px solid `rgba(37,99,255,0.30)`
- Border radius: `--radius-lg`, flat bottom-right corner
- Max width: 80%
- Right-aligned
- No avatar

---

#### B1.3 Chat Input

**Properties:**
- Background: `--surface-elevated`
- Border: 1px solid `--border-default`
- Border radius: `--radius-xl`
- Padding: 12px 16px
- Min height: 48px, max height: 120px (auto-expand)
- Right side: voice button + send button
- Focus: border `--border-focus`

---

#### B1.4 Voice Input Button

**Properties:**
- Size: 40×40px
- Border radius: `--radius-full`
- Default: icon `--text-secondary`
- Active/Recording: background `--action-danger`, pulsing ring animation
- `aria-label="Start voice input"` / `"Stop recording"`

---

#### B1.5 AI Thinking Indicator

**Properties:**
- Three dots, animated bounce sequence
- Colour: `--text-secondary`
- Shown in an AI message bubble shell
- `aria-label="AARVIA is thinking"`
- Reduced motion: static "…" text

---

#### B1.6 AI Response Card

**Purpose:** Structured AI response with sections, not plain text.

**Properties:**
- Background: `--surface-elevated`
- Border left: 3px solid `--color-cyan`
- Border radius: `--radius-lg`
- Sections: title, body, action buttons

---

#### B1.7 Suggested Prompts

**Properties:**
- Horizontal scroll row of chips
- Chip: background `rgba(255,255,255,0.06)`, border `--border-default`, border radius `--radius-full`
- Font: body-sm (14px)
- Hover: border `--border-active`, background `rgba(6,214,255,0.08)`

---

#### B1.8 Quick Actions Bar

**Properties:**
- Row of icon + label buttons below chat input
- Background: transparent
- Items: Study, Remind, Plan, Search
- Font: caption (12px)

---

#### B1.9 Action Approval Card

**Purpose:** AI proposes an action; user must approve before execution.

**Properties:**
- Background: `--surface-elevated`
- Border: 1px solid `--color-cyan`
- Border radius: `--radius-lg`
- Header: "AARVIA wants to…" (caption, Cyan)
- Body: description of proposed action
- Footer: Cancel (secondary) + Approve (primary)
- Never auto-executes

---

#### B1.10 Conversation History Item

**Properties:**
- Height: 48px
- Icon (chat bubble, `--icon-sm`)
- Title: first message truncated (body-sm)
- Date: caption, right
- Hover: background `rgba(255,255,255,0.05)`
- Active: background `rgba(37,99,255,0.15)`, left border 3px `--color-blue`

---

### B2. STUDY HUB COMPONENTS

#### B2.1 Subject Card

See A2.6. Additional: subject colour is user-assigned from a palette of 8 approved colours.

#### B2.2 Syllabus Progress Item

**Properties:**
- Topic name (body)
- Completion checkbox
- Sub-topics (collapsible, indented 16px)
- Completed: strikethrough, `--text-secondary`

#### B2.3 Assignment Item

See A2.7. List variant (no card shell, border-bottom separator).

#### B2.4 Exam Countdown

**Properties:**
- Large number (h1) showing days remaining
- "days until [exam name]" (body-sm)
- Colour: normal → `--text-primary`; ≤7 days → `--status-warning-fg`; ≤2 days → `--status-error-fg`

#### B2.5 Timetable Event

**Properties:**
- Coloured left border (subject colour)
- Time range (caption)
- Subject name (body/600)
- Room / location (caption, optional)
- Height proportional to duration

#### B2.6 Study Session Card

**Properties:**
- Subject name (h4)
- Duration (body)
- Start / Pause / End controls
- Active timer display (h2, monospace)
- Progress ring (circular progress)

#### B2.7 Topic Completion Indicator

**Properties:**
- Circular progress (48px)
- Percentage (caption, centre)
- Colour: `--action-primary` fill

---

### B3. AI TUTOR COMPONENTS

#### B3.1 Explanation Card

**Properties:**
- Background: `--surface-card`
- Border left: 3px solid `--color-cyan`
- Title (h4)
- Body text (body-lg)
- Expandable sections for detailed explanation

#### B3.2 Code Block

**Properties:**
- Background: `#0A1628` (darker than surface-base)
- Font: `--font-mono`, code (14px)
- Border radius: `--radius-md`
- Padding: 16px
- Language label (caption, top-right)
- Copy button (icon button, top-right)
- Syntax highlighting: keywords `--color-cyan`, strings `#4ADE80`, comments `--text-secondary`

#### B3.3 Document Upload Card

See A3.12. Additional: shows document preview thumbnail after upload.

#### B3.4 Summary Card

**Properties:**
- Background: `--surface-elevated`
- Border: 1px solid `--border-default`
- Title: "Summary" (h4)
- Key points as bulleted list (body-sm)
- Source document reference (caption)

#### B3.5 Quiz Question Card

**Properties:**
- Question number (caption, `--color-cyan`)
- Question text (body-lg)
- Answer options (radio buttons, full-width)
- Submit button
- Result state: correct (success) / incorrect (error) with explanation

#### B3.6 Flashcard

**Properties:**
- Size: 320×200px minimum
- Front: question (h3, centred)
- Back: answer (body-lg, centred)
- Flip animation: 3D card flip, `--duration-slow`
- Reduced motion: instant swap

---

### B4. CAREER HUB COMPONENTS

#### B4.1 Career Goal Card

See A2.10.

#### B4.2 Skill Progress Bar

**Properties:**
- Skill name (body-sm, left)
- Level label (caption, right): Beginner / Intermediate / Advanced / Expert
- Progress bar (full width)
- Fill colour: `--action-primary`

#### B4.3 Skill Gap Indicator

**Properties:**
- Skill name (body-sm)
- Current level (badge)
- Required level (badge, `--status-warning-fg`)
- Gap arrow indicator

#### B4.4 Learning Roadmap Item

**Properties:**
- Step number (circle, `--action-primary`)
- Title (body/600)
- Description (body-sm)
- Status: Not started / In progress / Completed
- Connected by vertical line to next item

#### B4.5 Interview Practice Card

**Properties:**
- Question (body-lg)
- Difficulty badge
- Category badge
- Practice button (primary)
- Previous answer (collapsible)

---

### B5. PROJECT ASSISTANT COMPONENTS

#### B5.1 Project Overview Card

See A2.9.

#### B5.2 Project Task Item

**Properties:**
- Checkbox
- Task title (body)
- Assignee avatar (optional)
- Due date (caption)
- Priority badge
- Status badge

#### B5.3 Technology Stack Badge

**Properties:**
- Background: `rgba(37,99,255,0.15)`
- Border: 1px solid `rgba(37,99,255,0.30)`
- Border radius: `--radius-sm`
- Font: caption/600
- Tech icon (16px, optional)

#### B5.4 Project Milestone

**Properties:**
- Milestone name (body/600)
- Due date (caption)
- Task count (caption)
- Completion percentage (progress bar)
- Status badge

---

### B6. PERSONAL LIFE MANAGER COMPONENTS

#### B6.1 Daily Task Item

**Properties:**
- Checkbox (left)
- Task title (body)
- Priority dot (coloured, left of title)
- Due time (caption, right)
- Category badge (optional)

#### B6.2 Calendar Event

**Properties:**
- Coloured left border (category colour)
- Event title (body-sm/600)
- Time range (caption)
- Location (caption, optional)

#### B6.3 Habit Tracker Row

**Properties:**
- Habit name (body)
- 7-day grid of circles (filled = completed, empty = missed)
- Streak count (caption, right)
- Today's circle: larger, interactive

#### B6.4 Goal Progress Card

**Properties:**
- Goal title (h4)
- Target date (caption)
- Progress bar
- Milestone list (collapsible)

#### B6.5 Reminder Item

**Properties:**
- Bell icon (`--icon-sm`)
- Reminder text (body-sm)
- Date/time (caption)
- Snooze and dismiss actions

---

### B7. PERSONAL MEMORY COMPONENTS

#### B7.1 Memory Item

**Properties:**
- Category icon (left, `--icon-md`)
- Memory title (body/600)
- Preview text (body-sm, 2 lines max, truncated)
- Date saved (caption, right)
- Edit and delete icon buttons (appear on hover)

#### B7.2 Memory Category Chip

**Properties:**
- Icon + label
- Background: `rgba(255,255,255,0.06)`
- Border radius: `--radius-full`
- Active: background `rgba(37,99,255,0.20)`, border `--border-active`

#### B7.3 Memory Edit Dialog

**Extends:** Modal

**Properties:**
- Title: "Edit Memory"
- Textarea (pre-filled with existing content)
- Category dropdown
- Save and Cancel buttons

#### B7.4 Memory Permission Control

**Properties:**
- Toggle (A3.9) with label: "Allow AARVIA to use this memory"
- Description (body-sm, `--text-secondary`)
- Warning when disabling: "AARVIA won't use this in future responses"

#### B7.5 Memory Disabled State

**Properties:**
- Greyed-out memory item (opacity 50%)
- "Memory disabled" badge
- Re-enable link

---

*AARVIA — More Than AI. A Companion for Life.*

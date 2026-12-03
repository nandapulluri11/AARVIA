# AARVIA Screen Layout Reference v1.0

**Status: In Progress**
**Phase: 2.5 | Date: December 2026**

This document provides layout specifications for all AARVIA screens. Screens that have individual SVG wireframes are noted. All other screens follow the layout patterns defined here.

---

## Layout Pattern Library

### Pattern A: List + Detail (Master-Detail)
Used by: Study Hub, Career Hub, Project Assistant, Personal Life Manager

```
Desktop:
┌──────────────────────────────────────────────────────┐
│ Page Header (title + primary action button)          │
├──────────────────────────────────────────────────────┤
│ Filter / Tab row                                     │
├──────────────────────────────────────────────────────┤
│ List items (full width, card or row style)           │
│ ─────────────────────────────────────────────────── │
│ List item                                            │
│ ─────────────────────────────────────────────────── │
│ List item                                            │
│ ─────────────────────────────────────────────────── │
│ Empty state (when list is empty)                     │
└──────────────────────────────────────────────────────┘
```

### Pattern B: Card Grid
Used by: Study Overview, Project Dashboard, Career Goals

```
Desktop (3 columns):
┌──────────────────────────────────────────────────────┐
│ Page Header                                          │
├──────────────────────────────────────────────────────┤
│ [Card]    [Card]    [Card]                           │
│ [Card]    [Card]    [Card]                           │
│ [Empty state — full width]                           │
└──────────────────────────────────────────────────────┘

Tablet (2 columns):
[Card]    [Card]
[Card]    [Card]

Mobile (1 column):
[Card]
[Card]
```

### Pattern C: Form Page
Used by: Add Subject, Add Assignment, Add Exam, Add Task, Create Project, Add Career Goal

```
┌──────────────────────────────────────────────────────┐
│ Page Header (title + breadcrumb)                     │
├──────────────────────────────────────────────────────┤
│ ┌────────────────────────────────────────────────┐   │
│ │ Form Card (--surface-card, --radius-xl)        │   │
│ │                                                │   │
│ │ Section heading (h3)                           │   │
│ │ Field label                                    │   │
│ │ [Input]                                        │   │
│ │ Field label                                    │   │
│ │ [Input]                                        │   │
│ │ ─────────────────────────────────────────────  │   │
│ │ [Cancel]              [Save / Create]          │   │
│ └────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────┘
```

### Pattern D: Detail Page
Used by: Subject Detail, Assignment Detail, Project Detail, Career Goal Detail

```
┌──────────────────────────────────────────────────────┐
│ Breadcrumb                                           │
│ Page Header (title + action buttons)                 │
├──────────────────────────────────────────────────────┤
│ ┌──────────────────────┐  ┌─────────────────────┐   │
│ │ Main content (8 col) │  │ Side panel (4 col)  │   │
│ │                      │  │ (stats, actions)    │   │
│ │ Tabs                 │  │                     │   │
│ │ Tab content          │  │                     │   │
│ └──────────────────────┘  └─────────────────────┘   │
└──────────────────────────────────────────────────────┘
Mobile: side panel moves below main content
```

### Pattern E: Settings Page
Used by: All Settings screens

```
┌──────────────────────────────────────────────────────┐
│ Page Header                                          │
├──────────────────────────────────────────────────────┤
│ Settings section heading                             │
│ ┌────────────────────────────────────────────────┐   │
│ │ Setting item: label + description + control    │   │
│ ├────────────────────────────────────────────────┤   │
│ │ Setting item: label + description + control    │   │
│ ├────────────────────────────────────────────────┤   │
│ │ Setting item: label + description + control    │   │
│ └────────────────────────────────────────────────┘   │
│ Settings section heading                             │
│ ┌────────────────────────────────────────────────┐   │
│ │ Destructive setting (e.g., Delete Account)     │   │
│ └────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────┘
```

---

## Screen-by-Screen Layout Reference

### Authentication Screens

**AUTH-03 Registration**
- Pattern: Split (same as AUTH-01)
- Fields: Full name, Email, Password, Confirm password
- Password strength indicator below password field
- Terms and privacy policy checkbox
- Submit: "Create Account"
- Link to login

**AUTH-04 Forgot Password**
- Pattern: Centred card (no split — simpler)
- Field: Email address
- Submit: "Send Reset Link"
- Success state: "Check your email for a reset link"
- Back to login link

**AUTH-05 Reset Password**
- Pattern: Centred card
- Fields: New password, Confirm new password
- Password strength indicator
- Submit: "Reset Password"

---

### Onboarding Screens

**ONB-03 College Information**
- Pattern: Centred card (same as ONB-02)
- Fields: College name (text), City (text), State (dropdown)
- Continue / Back

**ONB-05 Academic Year**
- Pattern: Centred card
- Fields: Current year (radio: 1st/2nd/3rd/4th), Current semester (dropdown)
- Continue / Back

---

### Dashboard

**DASH-02 Notifications Panel**
- Pattern: Slide-in panel from right (320px wide)
- Sections: Today, Yesterday, Earlier
- Notification item: icon + title + time + read/unread indicator
- Mark all as read button
- Empty state: "No notifications"

---

### AI Companion

**AI-01 AI Companion Home**
- Pattern: Split (conversation history left, new chat prompt right)
- Left: conversation history list (same as sidebar in AI-02)
- Right: centred "Start a new conversation" with suggested prompts
- New Chat button prominent

**AI-03 Voice Interaction**
- Pattern: Full-screen overlay on AI-02
- Large pulsing circle (recording indicator)
- "Listening…" label
- Stop button (large, centred)
- Transcribed text shown below as it appears
- Cancel button

**AI-05 Conversation History**
- Pattern: List (Pattern A)
- Items: conversation title + date + preview
- Search bar at top
- Delete conversation option (swipe on mobile, hover on desktop)

---

### Study Hub

**STU-02 Subject List**
- Pattern: Card Grid (Pattern B)
- Same as STU-01 subjects section, full page

**STU-03 Subject Detail**
- Pattern: Detail Page (Pattern D)
- Tabs: Overview, Syllabus, Assignments, Exams
- Overview: progress stats, upcoming items
- Syllabus: topic list with checkboxes
- Assignments: assignment list
- Exams: exam list

**STU-04 Syllabus Tracker**
- Pattern: List (Pattern A)
- Hierarchical: Unit → Topics → Sub-topics
- Collapsible units
- Completion checkboxes
- Progress bar per unit

**STU-05 Timetable**
- Pattern: Calendar grid (weekly view)
- Days as columns, time slots as rows
- Event blocks coloured by subject
- Add event button
- Week navigation (prev/next)

**STU-06 Assignment List**
- Pattern: List (Pattern A)
- Filter tabs: All, Pending, Submitted, Overdue
- Sort: by due date, by subject
- Assignment item: title + subject + due date + status badge

**STU-07 Assignment Detail**
- Pattern: Detail Page (Pattern D)
- Fields: title, description, subject, due date, status
- Edit button
- Mark as submitted button
- Delete option

**STU-08 Exam Schedule**
- Pattern: List (Pattern A)
- Sorted by date (soonest first)
- Exam item: subject + type + date + countdown + study progress

**STU-09 Exam Detail**
- Pattern: Detail Page (Pattern D)
- Exam info: subject, type, date, time, room
- Syllabus coverage progress
- Study plan section
- "Create Study Plan" AI action button

**STU-10 Study Planner**
- Pattern: Calendar + list hybrid
- Weekly calendar view showing study sessions
- List of upcoming sessions below
- AI-generated plan shown with approval state

**STU-11 Study Session**
- Pattern: Focused single-card layout
- Subject name (large)
- Active timer (h1, monospace)
- Start / Pause / End controls
- Topic being studied (editable)
- Session notes (textarea)

**STU-12 Add Subject**
- Pattern: Form Page (Pattern C)
- Fields: Subject name, Credits, Semester, Colour (picker)

**STU-13 Add Assignment**
- Pattern: Form Page (Pattern C)
- Fields: Title, Subject (dropdown), Due date, Description, Priority

**STU-14 Add Exam**
- Pattern: Form Page (Pattern C)
- Fields: Subject, Exam type, Date, Time, Room/Location

---

### AI Tutor

**TUT-02 Doubt Solving**
- Pattern: Chat interface (same as AI-02 but tutor-focused)
- Subject context selector at top
- Explanation cards for structured responses
- Code blocks for programming questions
- "Generate practice questions" button after explanation

**TUT-03 Document Upload**
- Pattern: Centred card
- Drop zone (large, dashed border)
- Supported formats: PDF, PNG, JPG, DOCX
- File size limit shown
- Upload progress bar
- Uploaded file preview

**TUT-04 Document Summary**
- Pattern: Detail Page (Pattern D)
- Document thumbnail (left)
- AI-generated summary (right)
- Key points as bulleted list
- "Generate Practice Questions" button
- "Ask about this document" button

**TUT-05 Practice Questions**
- Pattern: List (Pattern A)
- Topic selector at top
- Question items with difficulty badge
- "Start Quiz" button

**TUT-06 Quiz Interface**
- Pattern: Focused single-card layout
- Question number / total (progress)
- Question text (large)
- Answer options (radio buttons, full width)
- Submit answer button
- Result shown after submission (correct/incorrect + explanation)
- Next question button

**TUT-07 Quiz Results**
- Pattern: Centred card
- Score (large, circular progress)
- Correct / incorrect breakdown
- Review answers list
- Retry button

**TUT-08 Flashcards**
- Pattern: Focused single-card layout
- Card counter (e.g., "3 of 20")
- Flashcard (large, centred, flippable)
- Previous / Next navigation
- "I know this" / "Review again" buttons

---

### Career Hub

**CAR-02 Career Goals**
- Pattern: Card Grid (Pattern B)
- Career goal cards
- Add goal button

**CAR-03 Career Goal Detail**
- Pattern: Detail Page (Pattern D)
- Tabs: Overview, Skills, Roadmap
- Overview: goal info, progress, next action
- Skills: required vs. current skills
- Roadmap: step-by-step learning path

**CAR-04 Skills**
- Pattern: List (Pattern A)
- Filter: All, Strong, Needs Work, Gap
- Skill item: name + proficiency bar + level badge

**CAR-05 Skill Gaps**
- Pattern: List (Pattern A)
- Gap items: skill name + current level + required level + gap indicator
- "Add to roadmap" action per item

**CAR-06 Learning Roadmap**
- Pattern: Timeline (vertical on mobile, horizontal on desktop)
- Step items: number + title + description + status + resources

**CAR-07 Resume Assistance**
- Pattern: Detail Page (Pattern D)
- Resume sections: Summary, Education, Experience, Skills, Projects
- AI suggestions shown inline per section
- Export button

**CAR-08 Interview Practice**
- Pattern: List + focused card
- Question list with difficulty and category filters
- Practice mode: one question at a time, record/type answer
- AI feedback on answer

**CAR-09 Add Career Goal**
- Pattern: Form Page (Pattern C)
- Fields: Goal title, Target role, Domain, Timeline

---

### Project Assistant

**PRJ-01 Project Dashboard**
- Pattern: Card Grid (Pattern B)
- Project cards with status, progress, tech stack
- Create project button

**PRJ-02 Project Detail**
- Pattern: Detail Page (Pattern D)
- Tabs: Overview, Tasks, Milestones, Stack, Docs
- Overview: description, progress, team (if any)

**PRJ-03 Task Management**
- Pattern: List (Pattern A)
- Filter: All, To Do, In Progress, Done
- Task items with checkbox, assignee, due date, priority

**PRJ-04 Milestone Tracker**
- Pattern: Timeline (Pattern)
- Milestone items with due date, task count, completion

**PRJ-05 Technology Stack**
- Pattern: Card Grid (small cards)
- Tech badge cards with icon, name, version
- Add technology button

**PRJ-06 Documentation Assistance**
- Pattern: Chat + document hybrid
- AI chat on left, document preview on right
- Generate README, API docs, etc.

**PRJ-07 Create Project**
- Pattern: Form Page (Pattern C)
- Fields: Name, Description, Tech stack (multi-select), Target date

---

### Personal Life Manager

**PLM-01 Task Dashboard**
- Pattern: List (Pattern A)
- Filter tabs: Today, This Week, All, Completed
- Task items with checkbox, priority, due date
- FAB: Add task

**PLM-02 Daily Planner**
- Pattern: Timeline (vertical, time-based)
- Time slots from 6 AM to 11 PM
- Events and tasks placed in time slots
- Current time indicator

**PLM-03 Calendar**
- Pattern: Calendar grid
- Month view default, week view option
- Events shown as coloured dots or blocks
- Day click → shows day's events

**PLM-04 Habit Tracker**
- Pattern: List (Pattern A)
- Habit items with 7-day grid + streak count
- Add habit button

**PLM-05 Goals**
- Pattern: Card Grid (Pattern B)
- Goal cards with progress bar, target date

**PLM-06 Goal Detail**
- Pattern: Detail Page (Pattern D)
- Goal info, progress, milestone list

**PLM-07 Reminders**
- Pattern: List (Pattern A)
- Reminder items with time, snooze, dismiss
- Filter: Upcoming, Past

**PLM-08 Add Task**
- Pattern: Form Page (Pattern C)
- Fields: Title, Priority, Due date/time, Category, Reminder toggle

**PLM-09 Add Habit**
- Pattern: Form Page (Pattern C)
- Fields: Habit name, Frequency, Reminder time, Category

**PLM-10 Add Goal**
- Pattern: Form Page (Pattern C)
- Fields: Goal title, Description, Target date, Category

---

### Personal Memory

**MEM-02 Memory Category**
- Pattern: List (Pattern A)
- Same as MEM-01 but filtered to one category

**MEM-03 Memory Detail**
- Pattern: Centred card
- Full memory content
- Category badge
- Date saved
- Edit and Delete buttons
- AI usage toggle

**MEM-04 Edit Memory**
- Pattern: Modal (on desktop), full-screen form (on mobile)
- Textarea with existing content
- Category dropdown
- Save / Cancel

**MEM-05 Delete Confirmation**
- Pattern: Confirmation Dialog (A5.4)
- "Delete this memory? This cannot be undone."
- Cancel / Delete buttons

**MEM-06 Memory Settings**
- Pattern: Settings Page (Pattern E)
- Global memory toggle: "Allow AARVIA to use my memories"
- Per-category toggles
- "Delete all memories" (destructive, with confirmation)

---

### Settings

**SET-01 Settings Home**
- Pattern: Settings Page (Pattern E)
- Categories as clickable rows with chevron

**SET-02 Profile**
- Pattern: Form Page (Pattern C)
- Avatar upload
- Fields: Name, Email (read-only), College, Course, Year

**SET-03 Language**
- Pattern: Settings Page (Pattern E)
- Radio buttons: English, Telugu, Hindi

**SET-04 Notifications**
- Pattern: Settings Page (Pattern E)
- Toggles per notification type

**SET-05 Privacy**
- Pattern: Settings Page (Pattern E)
- AI data usage toggles
- Memory usage toggle
- Link to Memory Settings

**SET-06 Memory Preferences**
- Pattern: Settings Page (Pattern E)
- Same as MEM-06

**SET-07 Data Export**
- Pattern: Centred card
- "Export all your AARVIA data"
- Format: JSON
- Request Export button
- Success: "Your data will be sent to your email"

**SET-08 Account Deletion**
- Pattern: Centred card (destructive)
- Warning message
- Password confirmation field
- "Delete My Account" button (destructive)
- Confirmation dialog before execution

---

*AARVIA — More Than AI. A Companion for Life.*

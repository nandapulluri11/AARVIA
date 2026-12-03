# AARVIA User Flows v1.0

**Status: In Progress**
**Phase: 2.4 | Date: December 2026**

This document defines the primary user journeys through AARVIA. Each flow maps the sequence of screens, decisions, and states a user encounters when completing a key activity.

---

## Flow 1: New Student Onboarding

**Goal:** A new user creates an account and reaches a personalised dashboard.

**Entry point:** AUTH-01 Welcome screen

```
AUTH-01 Welcome
    │
    ├── [Tap "Create Account"]
    │
AUTH-03 Registration
    │   ├── Enter name, email, password
    │   ├── [Validation: all fields required, email format, password strength]
    │   └── [Tap "Create Account"]
    │
    ├── [Success] → ONB-01 Welcome to AARVIA
    │
ONB-01 Welcome to AARVIA
    │   └── [Tap "Let's get started"]
    │
ONB-02 Student Information
    │   ├── Full name (pre-filled from registration)
    │   ├── Date of birth (optional)
    │   └── [Tap "Continue"]
    │
ONB-03 College Information
    │   ├── College name
    │   ├── City, State
    │   └── [Tap "Continue"]
    │
ONB-04 Course and Branch
    │   ├── Degree type (B.Tech / B.Sc / BCA / etc.)
    │   ├── Course name
    │   ├── Branch / Specialisation
    │   └── [Tap "Continue"]
    │
ONB-05 Academic Year
    │   ├── Current year (1st / 2nd / 3rd / 4th)
    │   ├── Current semester
    │   └── [Tap "Continue"]
    │
ONB-06 Career Interests
    │   ├── Multi-select career domains
    │   └── [Tap "Continue"]
    │
ONB-07 Language Preference
    │   ├── English / Telugu / Hindi
    │   └── [Tap "Continue"]
    │
ONB-08 Onboarding Complete
    │   ├── Summary of entered information
    │   └── [Tap "Go to Dashboard"]
    │
DASH-01 Main Dashboard (personalised, empty state)
```

**Error states:**
- Registration: email already exists → show inline error, offer login link
- Any onboarding step: network failure → show error toast, allow retry
- User skips optional fields → proceed normally

**Skip behaviour:** Career interests and language preference can be skipped; defaults are applied (no career goal, English language).

---

## Flow 2: AI Companion Conversation

**Goal:** A user asks AARVIA a question and receives a contextual response.

**Entry point:** DASH-01 Dashboard → AI Companion card, or AI-01 directly

```
AI-01 AI Companion Home
    │   ├── [New conversation] or [Select existing conversation]
    │
AI-02 Chat Interface
    │   ├── User types a message in chat input
    │   ├── [Tap Send or press Enter]
    │   │
    │   ├── AI-05 Thinking indicator shown
    │   │
    │   ├── [AI response received]
    │   │   ├── Plain text response → AI message bubble
    │   │   └── Structured response → AI Response Card (B1.6)
    │   │
    │   ├── [User reads response]
    │   │   ├── [Follow-up question] → repeat from "User types"
    │   │   ├── [AI suggests action] → AI-04 Action Approval
    │   │   └── [Conversation ends] → stays on AI-02
    │
AI-04 Action Approval (if AI proposes a consequential action)
    │   ├── Shows proposed action clearly
    │   ├── [Tap "Approve"] → action executes → result shown in chat
    │   └── [Tap "Cancel"] → action cancelled → confirmation in chat
```

**Error states:**
- AI unavailable: show "AARVIA is unavailable right now. Try again in a moment." — no false response
- Network failure: show error toast, message not sent indicator
- Action execution fails: show failure message in chat, do not claim success

---

## Flow 3: Study Planning

**Goal:** A user sets up their study plan for an upcoming exam.

**Entry point:** DASH-01 or STU-01 Study Overview

```
STU-01 Study Overview
    │
STU-02 Subject List
    │   └── [Select a subject]
    │
STU-03 Subject Detail
    │   ├── View syllabus progress
    │   ├── View upcoming exams
    │   └── [Tap "Create Study Plan"]
    │
    ├── AI Companion activated in context
    │   ├── AI reviews syllabus, exam date, current progress
    │   ├── AI proposes a study schedule
    │   └── AI-04 Action Approval: "Add study sessions to your planner?"
    │
    ├── [User approves]
    │   ├── Tasks created in PLM-01
    │   ├── Reminders created in PLM-07
    │   └── STU-10 Study Planner updated
    │
STU-10 Study Planner
    │   └── User reviews and adjusts the plan
```

**Error states:**
- No exam date set: AI prompts user to add exam date first
- Syllabus not set up: AI prompts user to add syllabus topics
- Action approval declined: no tasks created, user stays on subject detail

---

## Flow 4: AI Tutor — Doubt Solving

**Goal:** A user gets help understanding a concept.

**Entry point:** TUT-01 Tutor Home

```
TUT-01 Tutor Home
    │   ├── [Tap "Ask a Doubt"]
    │   ├── [Tap "Upload Document"]
    │   └── [Tap "Practice Questions"]
    │
    ├── Path A: Ask a Doubt
    │   │
    │   TUT-02 Doubt Solving Interface
    │       ├── User types question
    │       ├── AI responds with explanation (TUT-01 Explanation Card)
    │       ├── Code block shown if relevant (B3.2)
    │       └── [Follow-up questions] → repeat
    │
    ├── Path B: Upload Document
    │   │
    │   TUT-03 Document Upload
    │       ├── User uploads PDF or image
    │       ├── [Upload success] → AI processes document
    │       │
    │       TUT-04 Document Summary
    │           ├── AI-generated summary shown
    │           ├── [Tap "Generate Practice Questions"] → TUT-05
    │           └── [Tap "Ask about this document"] → TUT-02 with context
    │
    └── Path C: Practice Questions
        │
        TUT-05 Practice Questions
            ├── User selects topic
            ├── AI generates questions
            ├── [Tap "Start Quiz"] → TUT-06
            │
            TUT-06 Quiz Interface
                ├── Questions shown one at a time
                ├── User selects answer
                ├── [Submit answer] → result shown (correct/incorrect + explanation)
                └── [Complete quiz] → TUT-07 Quiz Results
```

**Error states:**
- Document upload fails: show error, allow retry
- Unsupported file format: show supported formats, clear error message
- AI unavailable: show fallback message

---

## Flow 5: Career Development

**Goal:** A user sets a career goal and starts tracking their progress.

**Entry point:** CAR-01 Career Overview

```
CAR-01 Career Overview
    │   └── [Tap "Add Career Goal"]
    │
CAR-09 Add Career Goal
    │   ├── Target role / domain
    │   ├── Target timeline
    │   └── [Save]
    │
CAR-03 Career Goal Detail
    │   ├── AI analyses goal and suggests required skills
    │   ├── [Review skill gaps] → CAR-05 Skill Gaps
    │   └── [Create roadmap] → AI-04 Action Approval
    │
    ├── [User approves roadmap]
    │
CAR-06 Learning Roadmap
    │   ├── Step-by-step learning path shown
    │   ├── [Mark step complete] → progress updates
    │   └── [View skills] → CAR-04 Skills
    │
CAR-04 Skills
    │   └── User updates skill proficiency levels
```

---

## Flow 6: Project Management

**Goal:** A user creates a project and tracks its progress.

**Entry point:** PRJ-01 Project Dashboard

```
PRJ-01 Project Dashboard
    │   └── [Tap "New Project"]
    │
PRJ-07 Create Project
    │   ├── Project name
    │   ├── Description
    │   ├── Technology stack
    │   ├── Target completion date
    │   └── [Create]
    │
PRJ-02 Project Detail
    │   ├── [Add tasks] → PRJ-03 Task Management
    │   ├── [Add milestones] → PRJ-04 Milestone Tracker
    │   └── [Get AI assistance] → AI Companion with project context
    │
PRJ-03 Task Management
    │   ├── Add, edit, complete tasks
    │   └── [Back to project]
    │
PRJ-04 Milestone Tracker
    │   ├── Add milestones with due dates
    │   └── Mark milestones complete
```

---

## Flow 7: Personal Planning

**Goal:** A user adds a task with a reminder.

**Entry point:** PLM-01 Task Dashboard or DASH-01

```
PLM-01 Task Dashboard
    │   └── [Tap "Add Task" or FAB]
    │
PLM-08 Add Task
    │   ├── Task title
    │   ├── Priority (High / Medium / Low)
    │   ├── Due date and time
    │   ├── Category (optional)
    │   ├── Add reminder toggle
    │   └── [Save]
    │
    ├── [Reminder added] → PLM-07 Reminders updated
    │
PLM-01 Task Dashboard
    │   └── New task appears in list
    │
    ├── [Task due] → Reminder notification shown
    │
    └── [Mark complete] → task checked off, success toast
```

---

## Flow 8: Personal Memory Management

**Goal:** A user reviews, edits, and manages their saved memories.

**Entry point:** MEM-01 Memory Centre

```
MEM-01 Memory Centre
    │   ├── View all memories by category
    │   ├── [Select category] → MEM-02 Memory Category
    │   └── [Select memory] → MEM-03 Memory Detail
    │
MEM-03 Memory Detail
    │   ├── [Tap "Edit"] → MEM-04 Edit Memory
    │   └── [Tap "Delete"] → MEM-05 Delete Confirmation
    │
MEM-04 Edit Memory
    │   ├── Edit content in textarea
    │   ├── Change category
    │   └── [Save] → MEM-03 updated
    │
MEM-05 Delete Confirmation
    │   ├── "Delete this memory? This cannot be undone."
    │   ├── [Cancel] → back to MEM-03
    │   └── [Delete] → memory removed, back to MEM-01
    │
MEM-06 Memory Settings
    │   ├── Toggle AI usage per memory
    │   └── Global memory on/off
```

**Rule:** The AI never saves a memory without the user's knowledge. Memory saving is always visible and confirmable.

---

## Flow 9: Voice Interaction

**Goal:** A user interacts with AARVIA using voice input.

**Entry point:** AI-02 Chat Interface

```
AI-02 Chat Interface
    │   └── [Tap voice button]
    │
AI-03 Voice Interaction
    │   ├── Microphone permission requested (first time)
    │   │   ├── [Granted] → recording starts
    │   │   └── [Denied] → show message: "Microphone access needed for voice input"
    │   │
    │   ├── Recording active: pulsing red button, "Listening…" label
    │   ├── [User speaks]
    │   ├── [Tap to stop] or [silence detected]
    │   │
    │   ├── Speech processing: spinner shown
    │   ├── Transcribed text shown in chat input
    │   ├── [User confirms or edits text]
    │   └── [Send] → normal AI conversation flow
```

**Error states:**
- Microphone permission denied: show clear message, offer text input
- Speech not recognised: show "Couldn't understand. Try again or type your message."
- Voice unavailable (browser/device): hide voice button, text input only

---

## Flow 10: Privacy and Account Management

**Goal:** A user reviews their privacy settings and exports their data.

**Entry point:** SET-01 Settings

```
SET-01 Settings Home
    │
    ├── [Tap "Privacy"] → SET-05 Privacy
    │   ├── Review AI data usage permissions
    │   ├── Toggle memory usage on/off
    │   └── [Save changes]
    │
    ├── [Tap "Data Export"] → SET-07 Data Export
    │   ├── "Export all your AARVIA data"
    │   ├── [Tap "Request Export"]
    │   ├── Confirmation: "Your data will be prepared and sent to your email"
    │   └── [Confirm] → export initiated, success toast
    │
    └── [Tap "Delete Account"] → SET-08 Account Deletion
        ├── Warning: "This will permanently delete all your data"
        ├── Requires password confirmation
        ├── [Cancel] → back to Settings
        └── [Confirm Delete] → account deletion initiated
            └── AUTH-01 Welcome (logged out)
```

---

## Edge Cases and Empty States

| State | Screen | Behaviour |
|---|---|---|
| No subjects added | STU-01 | Empty state: "Add your subjects to get started" + Add button |
| No assignments | STU-06 | Empty state: "No assignments yet. Add one and AARVIA will help you track it." |
| No upcoming exams | STU-08 | Empty state: "No exams scheduled. Add an exam to start planning." |
| No career goal | CAR-01 | Empty state: "Set your first career goal to get started." |
| No projects | PRJ-01 | Empty state: "Create your first project." |
| No saved memory | MEM-01 | Empty state: "Nothing saved yet. AARVIA will remember what you share." |
| AI unavailable | Any AI screen | "AARVIA is unavailable right now. Try again in a moment." — no false response |
| Network offline | Any screen | Offline banner: "You're offline. Some features may not be available." |
| Action failed | Post-approval | Error in chat: "Couldn't complete that action. Try again." — never claim success |
| Reminder permission denied | PLM-08 | "Notification permission needed. Enable in device settings." |

---

*AARVIA — More Than AI. A Companion for Life.*

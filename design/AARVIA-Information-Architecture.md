# AARVIA Information Architecture v1.0

**Status: In Progress**
**Phase: 2.4 | Date: December 2026**

This document defines the complete navigation structure, sitemap, and screen inventory for AARVIA across web and mobile platforms.

---

## 1. Navigation Philosophy

AARVIA organises student life into 10 core modules. The navigation must:
- Surface the most-used modules immediately
- Keep the AI Companion always accessible
- Group related modules logically
- Adapt cleanly between web and mobile without losing functionality

---

## 2. Web Navigation Structure

### 2.1 Primary Sidebar Navigation

```
AARVIA (logo)
│
├── Home                    → Dashboard
├── AI Companion            → Chat interface
├── My Studies              → Study Hub
│   ├── Subjects
│   ├── Timetable
│   ├── Assignments
│   ├── Exams
│   └── Study Planner
├── AI Tutor                → Tutor interface
│   ├── Ask a Doubt
│   ├── Upload Document
│   ├── Practice Questions
│   ├── Quiz
│   └── Flashcards
├── Career                  → Career Hub
│   ├── Career Goals
│   ├── Skills
│   ├── Learning Roadmap
│   ├── Resume
│   └── Interview Practice
├── Projects                → Project Assistant
│   ├── My Projects
│   └── [Project detail]
├── My Life                 → Personal Life Manager
│   ├── Tasks
│   ├── Calendar
│   ├── Habits
│   └── Goals
├── Reminders               → Smart Reminders
├── Memory                  → Personal Memory
│   ├── Saved Memories
│   └── Memory Settings
│
└── [Bottom of sidebar]
    └── Settings
        ├── Profile
        ├── Language
        ├── Notifications
        ├── Privacy
        ├── Memory Preferences
        ├── Data Export
        └── Account Deletion
```

### 2.2 Navigation Groups

| Group | Items | Rationale |
|---|---|---|
| Core | Home, AI Companion | Always visible, highest frequency |
| Academic | My Studies, AI Tutor | Primary student use case |
| Growth | Career, Projects | Career and skill development |
| Personal | My Life, Reminders, Memory | Personal organisation |
| Account | Settings | Low frequency, bottom of sidebar |

---

## 3. Mobile Navigation Structure

### 3.1 Bottom Navigation (5 items)

```
[ Home ] [ Chat ] [ Planner ] [ Growth ] [ Profile ]
```

| Tab | Maps to | Icon |
|---|---|---|
| Home | Dashboard | house |
| Chat | AI Companion | message-circle |
| Planner | Study Hub + Personal Life Manager | calendar |
| Growth | Career Hub + Project Assistant | trending-up |
| Profile | Settings + Memory + Account | user |

### 3.2 Secondary Access (via Profile tab or More menu)

- AI Tutor
- Reminders
- Personal Memory
- Language Settings
- Privacy Settings
- Data Export

### 3.3 Web vs. Mobile Navigation Differences

| Feature | Web | Mobile |
|---|---|---|
| Navigation type | Persistent sidebar | Bottom navigation |
| AI Companion access | Sidebar item | Dedicated Chat tab |
| Study Hub | Sidebar item with sub-items | Planner tab |
| Personal Life | Sidebar item | Planner tab (combined) |
| Career + Projects | Separate sidebar items | Growth tab (combined) |
| Settings | Sidebar bottom | Profile tab |
| AI Tutor | Sidebar item | Via Profile / More |
| Memory | Sidebar item | Via Profile |

---

## 4. Complete Screen Inventory

### 4.1 Authentication

| Screen ID | Screen Name | Description |
|---|---|---|
| AUTH-01 | Welcome | App intro, login and register CTAs |
| AUTH-02 | Login | Email + password, forgot password link |
| AUTH-03 | Registration | Name, email, password, confirm password |
| AUTH-04 | Forgot Password | Email input, send reset link |
| AUTH-05 | Reset Password | New password + confirm (from email link) |
| AUTH-06 | Email Verification | Verification code entry (if applicable) |

### 4.2 Onboarding

| Screen ID | Screen Name | Description |
|---|---|---|
| ONB-01 | Welcome to AARVIA | Brief product intro, "Let's get started" |
| ONB-02 | Student Information | Full name, date of birth, gender (optional) |
| ONB-03 | College Information | College name, city, state |
| ONB-04 | Course and Branch | Degree type, course, branch/specialisation |
| ONB-05 | Academic Year | Current year, semester, academic calendar |
| ONB-06 | Career Interests | Select career domains (multi-select) |
| ONB-07 | Language Preference | English / Telugu / Hindi |
| ONB-08 | Onboarding Complete | Summary, "Go to Dashboard" |

### 4.3 Dashboard

| Screen ID | Screen Name | Description |
|---|---|---|
| DASH-01 | Main Dashboard | Overview of all modules, AI entry point |
| DASH-02 | Notifications Panel | All notifications, read/unread |

### 4.4 AI Companion

| Screen ID | Screen Name | Description |
|---|---|---|
| AI-01 | AI Companion Home | New chat, conversation history |
| AI-02 | Chat Interface | Active conversation |
| AI-03 | Voice Interaction | Voice input active state |
| AI-04 | Action Approval | AI proposes action, user approves |
| AI-05 | Conversation History | List of past conversations |

### 4.5 Study Hub

| Screen ID | Screen Name | Description |
|---|---|---|
| STU-01 | Study Overview | All subjects, progress summary |
| STU-02 | Subject List | All subjects with progress |
| STU-03 | Subject Detail | Single subject: syllabus, assignments, exams |
| STU-04 | Syllabus Tracker | Topic-by-topic completion |
| STU-05 | Timetable | Weekly class schedule |
| STU-06 | Assignment List | All assignments across subjects |
| STU-07 | Assignment Detail | Single assignment details |
| STU-08 | Exam Schedule | All upcoming exams |
| STU-09 | Exam Detail | Single exam: date, syllabus, study progress |
| STU-10 | Study Planner | AI-generated study plan |
| STU-11 | Study Session | Active study timer |
| STU-12 | Add Subject | Form to add a new subject |
| STU-13 | Add Assignment | Form to add an assignment |
| STU-14 | Add Exam | Form to add an exam |

### 4.6 AI Tutor

| Screen ID | Screen Name | Description |
|---|---|---|
| TUT-01 | Tutor Home | Entry point: ask doubt, upload, practice |
| TUT-02 | Doubt Solving | Chat-style doubt interface |
| TUT-03 | Document Upload | Upload PDF/image for AI analysis |
| TUT-04 | Document Summary | AI-generated summary of uploaded document |
| TUT-05 | Practice Questions | AI-generated questions on a topic |
| TUT-06 | Quiz Interface | Timed or untimed quiz |
| TUT-07 | Quiz Results | Score, correct/incorrect breakdown |
| TUT-08 | Flashcards | Flip-card study mode |

### 4.7 Career Hub

| Screen ID | Screen Name | Description |
|---|---|---|
| CAR-01 | Career Overview | Goals, skills summary, roadmap progress |
| CAR-02 | Career Goals | List of career goals |
| CAR-03 | Career Goal Detail | Single goal: skills, roadmap, progress |
| CAR-04 | Skills | All skills with proficiency levels |
| CAR-05 | Skill Gaps | Skills needed vs. current level |
| CAR-06 | Learning Roadmap | Step-by-step learning path |
| CAR-07 | Resume Assistance | Resume sections, AI suggestions |
| CAR-08 | Interview Practice | Question bank, practice mode |
| CAR-09 | Add Career Goal | Form to define a new career goal |

### 4.8 Project Assistant

| Screen ID | Screen Name | Description |
|---|---|---|
| PRJ-01 | Project Dashboard | All projects, status overview |
| PRJ-02 | Project Detail | Single project: tasks, milestones, stack |
| PRJ-03 | Task Management | All tasks for a project |
| PRJ-04 | Milestone Tracker | Project milestones and progress |
| PRJ-05 | Technology Stack | Tech stack for a project |
| PRJ-06 | Documentation Assistance | AI-assisted project documentation |
| PRJ-07 | Create Project | Form to create a new project |

### 4.9 Personal Life Manager

| Screen ID | Screen Name | Description |
|---|---|---|
| PLM-01 | Task Dashboard | All personal tasks |
| PLM-02 | Daily Planner | Today's schedule and tasks |
| PLM-03 | Calendar | Monthly/weekly calendar view |
| PLM-04 | Habit Tracker | All habits with streak tracking |
| PLM-05 | Goals | Personal goals and progress |
| PLM-06 | Goal Detail | Single goal with milestones |
| PLM-07 | Reminders | All reminders |
| PLM-08 | Add Task | Form to add a task |
| PLM-09 | Add Habit | Form to add a habit |
| PLM-10 | Add Goal | Form to add a goal |

### 4.10 Personal Memory

| Screen ID | Screen Name | Description |
|---|---|---|
| MEM-01 | Memory Centre | All saved memories, categories |
| MEM-02 | Memory Category | Memories filtered by category |
| MEM-03 | Memory Detail | Single memory full view |
| MEM-04 | Edit Memory | Edit memory content and category |
| MEM-05 | Delete Confirmation | Confirm memory deletion |
| MEM-06 | Memory Settings | AI usage permissions per memory |

### 4.11 Settings

| Screen ID | Screen Name | Description |
|---|---|---|
| SET-01 | Settings Home | All settings categories |
| SET-02 | Profile | Name, photo, college info |
| SET-03 | Language | UI language selection |
| SET-04 | Notifications | Notification preferences |
| SET-05 | Privacy | Data usage, AI permissions |
| SET-06 | Memory Preferences | Global memory settings |
| SET-07 | Data Export | Export all user data |
| SET-08 | Account Deletion | Delete account confirmation flow |

---

## 5. Screen Count Summary

| Module | Screen count |
|---|---|
| Authentication | 6 |
| Onboarding | 8 |
| Dashboard | 2 |
| AI Companion | 5 |
| Study Hub | 14 |
| AI Tutor | 8 |
| Career Hub | 9 |
| Project Assistant | 7 |
| Personal Life Manager | 10 |
| Personal Memory | 6 |
| Settings | 8 |
| **Total** | **83** |

---

## 6. User States

Every screen must handle these states:

| State | Description |
|---|---|
| New user | No data, empty states with onboarding prompts |
| Returning user | Data present, normal UI |
| Empty section | No items in a list — show empty state component |
| Loading | Data fetching — show skeleton loaders |
| Error | Request failed — show error state with retry |
| Offline | No network — show offline banner |
| AI unavailable | AI service down — show graceful fallback message |
| Action pending approval | AI proposed action awaiting user confirmation |
| Action failed | AI action execution failed — show error, do not claim success |

---

*AARVIA — More Than AI. A Companion for Life.*

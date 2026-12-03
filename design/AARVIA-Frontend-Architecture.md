# AARVIA Frontend Architecture v1.0

**Phase:** 2.7–2.10 · **Date:** December 3, 2026  
**Stack:** React 19 + TypeScript 5.8 + Vite 6 + Tailwind CSS 4 + Lucide React + Vitest

---

## 1. Directory Structure

```text
src/
├── app/
│   └── App.tsx                # Root application state, routing, toast manager
├── components/
│   ├── ai/
│   │   ├── AarviaLogo.tsx     # Approved Variation A/B Ribbon-A SVG logo
│   │   └── AIActionApprovalCard.tsx # Propose -> Approve -> Execute -> Result
│   ├── layout/
│   │   └── AppShell.tsx       # Responsive Sidebar (260px/64px), TopBar (64px), MobileBottomNav
│   └── ui/
│       ├── Badge.tsx          # Semantic badges with non-color symbols (✓ ⚠ ✕ ℹ)
│       ├── Button.tsx         # Primary, Secondary, Tertiary, Ghost, Destructive, Icon, Loading
│       ├── Card.tsx           # Standard, Elevated, Accent surfaces
│       ├── EmptyState.tsx     # EmptyState + SkeletonLine
│       ├── Input.tsx          # Input (label, error, focus) + Toggle switch
│       ├── Modal.tsx          # Accessible dialog (role="dialog", aria-modal, Escape)
│       ├── ProgressBar.tsx    # ARIA progressbar
│       ├── Tabs.tsx           # ARIA tablist/tab
│       └── Toast.tsx          # aria-live="polite" toast notifications
├── data/
│   └── sampleData.ts          # Realistic student sample data (separated from backend state)
├── features/
│   ├── auth/AuthOnboardingPage.tsx
│   ├── career/CareerHubPage.tsx
│   ├── companion/AICompanionPage.tsx
│   ├── dashboard/DashboardPage.tsx
│   ├── memory/MemoryPage.tsx
│   ├── personal-life/PersonalLifePage.tsx
│   ├── projects/ProjectsPage.tsx
│   ├── reminders/RemindersPage.tsx
│   ├── settings/SettingsPage.tsx
│   ├── showcase/ComponentShowcasePage.tsx
│   ├── studies/StudyHubPage.tsx
│   └── tutor/AITutorPage.tsx
├── services/
│   └── aiService.ts           # Clean AI service abstraction (currently simulated/mock)
├── styles/
│   └── tokens.css             # Approved Phase 2.3 CSS custom properties + reduced-motion
├── test/
│   ├── setup.ts
│   └── aarvia.test.tsx        # Vitest + Testing Library integration & a11y tests
├── types/
│   └── aarvia.ts              # Shared TypeScript interfaces
├── index.css
└── main.tsx
```

---

## 2. State & Data Boundaries

- **Sample / Simulated State:** All initial tasks, subjects, exams, conversations, reminders, projects, and memories are loaded from `src/data/sampleData.ts` and managed in React state inside `src/app/App.tsx`.
- **AI Abstraction:** `src/services/aiService.ts` exposes `AIServiceClient` (`isMockMode: true`) so Phase 3 can swap in FastAPI endpoints without refactoring UI components.

import type {
  ConversationThread,
  ExamItem,
  MemoryItem,
  ProjectItem,
  ReminderItem,
  SubjectItem,
  TaskItem,
} from '../types/aarvia';

/**
 * Sample student data for Phase 2.7 frontend demonstration.
 * Clearly separated from persisted backend user data (pending Phase 3 API integration).
 */
export const SAMPLE_STUDENT = {
  name: 'Nanda Kishore',
  firstName: 'Nanda',
  initials: 'NK',
  yearBranch: '3rd Year · CSE · Sem 5',
  email: 'nanda.kishore@university.edu',
  college: 'JNTU College of Engineering',
};

export const SAMPLE_TASKS: TaskItem[] = [
  {
    id: 't1',
    title: 'Complete DBMS Normalization Assignment',
    category: 'DBMS',
    dueLabel: 'Due 5:00 PM',
    priority: 'high',
    completed: false,
    timeBlock: '4:00 PM – 5:00 PM',
  },
  {
    id: 't2',
    title: 'Revise OS Process Scheduling (Chapter 7)',
    category: 'OS',
    dueLabel: 'Study · 45 min',
    priority: 'normal',
    completed: false,
    timeBlock: '7:00 PM – 7:45 PM',
  },
  {
    id: 't3',
    title: 'Submit AI Study Assistant Project Proposal',
    category: 'Project',
    dueLabel: 'Completed',
    priority: 'normal',
    completed: true,
    timeBlock: '11:00 AM',
  },
  {
    id: 't4',
    title: 'Practice 5 SQL & React Interview Questions',
    category: 'Career',
    dueLabel: '6:30 PM',
    priority: 'normal',
    completed: false,
    timeBlock: '5:30 PM – 6:15 PM',
  },
];

export const SAMPLE_EXAMS: ExamItem[] = [
  {
    id: 'e1',
    subject: 'DBMS',
    title: 'DBMS — Unit Test 2',
    dateTime: '9 Dec · 10:00 AM',
    location: 'Room 204',
    daysLeft: 5,
    readiness: 70,
  },
  {
    id: 'e2',
    subject: 'Operating Systems',
    title: 'Operating Systems — Mid Sem',
    dateTime: '14 Dec · 2:00 PM',
    location: 'Hall A',
    daysLeft: 10,
    readiness: 50,
  },
  {
    id: 'e3',
    subject: 'Data Structures',
    title: 'Data Structures — Lab Viva',
    dateTime: '19 Dec · 9:30 AM',
    location: 'Lab 3',
    daysLeft: 15,
    readiness: 80,
  },
];

export const SAMPLE_SUBJECTS: SubjectItem[] = [
  {
    id: 's1',
    code: 'DBMS',
    name: 'Database Management Systems',
    credits: 4,
    progress: 70,
    assignmentsCount: 2,
    examNote: 'Unit Test 2 on 9 Dec',
    status: 'warning',
  },
  {
    id: 's2',
    code: 'Operating Systems',
    name: 'OS · 4 Credits',
    credits: 4,
    progress: 50,
    assignmentsCount: 1,
    examNote: 'Mid Sem on 14 Dec',
    status: 'on_track',
  },
  {
    id: 's3',
    code: 'Data Structures',
    name: 'DSA · 4 Credits',
    credits: 4,
    progress: 80,
    assignmentsCount: 0,
    examNote: 'Lab Viva on 19 Dec',
    status: 'on_track',
  },
  {
    id: 's4',
    code: 'Mathematics',
    name: 'Engineering Maths IV · 3 Credits',
    credits: 3,
    progress: 30,
    assignmentsCount: 1,
    examNote: 'Exam in 18 days',
    status: 'behind',
  },
  {
    id: 's5',
    code: 'Computer Networks',
    name: 'CN · 3 Credits',
    credits: 3,
    progress: 80,
    assignmentsCount: 0,
    examNote: 'No exam scheduled',
    status: 'on_track',
  },
  {
    id: 's6',
    code: 'DBMS Lab',
    name: 'Practical · 2 Credits',
    credits: 2,
    progress: 70,
    assignmentsCount: 1,
    examNote: 'Lab record due next week',
    status: 'on_track',
  },
];

export const SAMPLE_CONVERSATIONS: ConversationThread[] = [
  {
    id: 'c1',
    title: 'Study plan for DBMS exam',
    group: 'Today',
    subtitle: '10:32 AM · Action pending',
    messages: [
      {
        id: 'm1',
        sender: 'ai',
        text: "Hi Nanda! I'm AARVIA. I see your DBMS Unit Test 2 is in 5 days and you're at 70% syllabus coverage. How can I help today?",
        timestamp: '10:30 AM',
      },
      {
        id: 'm2',
        sender: 'user',
        text: 'Build me a 5-day revision plan for my DBMS Unit Test 2 and add the study blocks to my planner.',
        timestamp: '10:31 AM',
      },
      {
        id: 'm3',
        sender: 'ai',
        text: '5-Day DBMS Unit Test 2 Revision Plan',
        timestamp: '10:32 AM',
        contextNote: 'Checked Semester 5 timetable & DBMS syllabus (70%)',
        scheduleItems: [
          { day: 'Day 1 · Today', topic: 'ER Diagrams & Relational Model', time: '7:00–7:45 PM' },
          { day: 'Day 2 · 5 Dec', topic: 'SQL Queries, Subqueries & Joins', time: '7:00–7:45 PM' },
          { day: 'Day 3 · 6 Dec', topic: 'Normalization — 1NF, 2NF, 3NF & BCNF', time: '7:00–7:45 PM' },
          { day: 'Day 4 · 7 Dec', topic: 'Transactions, ACID & Concurrency Control', time: '7:00–7:45 PM' },
          { day: 'Day 5 · 8 Dec', topic: 'Timed Mock Quiz & Weak-Area Review', time: '7:00–7:45 PM' },
        ],
        actionProposal: {
          id: 'act-dbms-plan',
          title: 'Add 5-Day DBMS Revision Plan',
          description: 'Review proposed changes before saving to your planner.',
          state: 'pending_approval',
          changes: [
            {
              id: 'chg-1',
              targetModule: 'planner',
              summary: '+ Add 5 study sessions (4–8 Dec · 7:00–7:45 PM) to Study Planner',
              details: 'Topics: ER Diagrams, SQL Joins, 1NF–BCNF Normalization, Transactions',
            },
            {
              id: 'chg-2',
              targetModule: 'reminders',
              summary: '+ Add 1 exam-prep reminder (8 Dec · 6:00 PM) to Reminders',
              details: 'Timed Mock Quiz alert',
            },
          ],
        },
      },
    ],
  },
  {
    id: 'c2',
    title: 'Full Stack Career Roadmap',
    group: 'Yesterday',
    subtitle: 'SQL & React skill gaps',
    messages: [
      {
        id: 'm2-1',
        sender: 'ai',
        text: 'Your SQL skills are strong (80%). Focusing on React Hooks & State Management next will raise your Full Stack readiness above 60%.',
        timestamp: 'Yesterday',
      },
    ],
  },
  {
    id: 'c3',
    title: 'OS Process Scheduling Doubt',
    group: 'Yesterday',
    subtitle: 'Round Robin vs SJF',
    messages: [
      {
        id: 'm3-1',
        sender: 'ai',
        text: 'Shortest Job First (SJF) minimizes average waiting time, while Round Robin ensures fair CPU time slices across interactive processes.',
        timestamp: 'Yesterday',
      },
    ],
  },
];

export const SAMPLE_MEMORIES: MemoryItem[] = [
  {
    id: 'mem-1',
    category: 'Academic',
    content: 'Struggling with 1NF–BCNF Normalization in DBMS',
    savedDate: '29 Nov',
    usedBy: 'AI Tutor & Study Hub',
    enabled: true,
  },
  {
    id: 'mem-2',
    category: 'Career',
    content: 'Target Role: Full Stack Developer (React, SQL, Node.js)',
    savedDate: '1 Dec',
    usedBy: 'Career Hub & AI Companion',
    enabled: true,
  },
  {
    id: 'mem-3',
    category: 'Profile',
    content: '3rd Year B.Tech CSE · Semester 5 · Prefers concise examples',
    savedDate: '28 Nov',
    usedBy: 'All AARVIA modules',
    enabled: true,
  },
  {
    id: 'mem-4',
    category: 'Preferences',
    content: 'Preferred study time: 9:00 PM to 11:00 PM',
    savedDate: '30 Nov',
    usedBy: 'Paused',
    enabled: false,
  },
];

export const SAMPLE_REMINDERS: ReminderItem[] = [
  {
    id: 'r1',
    category: 'Assignment',
    title: 'OS Assignment 3 — Process Scheduling',
    subtitle: 'Operating Systems · Push + Email alert',
    dueLabel: 'Today · 5:00 PM',
    urgency: 'warning',
    approved: true,
  },
  {
    id: 'r2',
    category: 'Assignment',
    title: 'DBMS Normalization Assignment',
    subtitle: 'DBMS · Push alert 24h & 2h before',
    dueLabel: 'Fri, 6 Dec · 11:59 PM',
    urgency: 'info',
    approved: true,
  },
  {
    id: 'r3',
    category: 'Exam',
    title: 'DBMS — Unit Test 2',
    subtitle: '9 Dec · 10:00 AM · Room 204 · 24h & 1h alerts',
    dueLabel: 'In 5 days',
    urgency: 'warning',
    approved: true,
  },
  {
    id: 'r4',
    category: 'Task',
    title: 'DBMS Timed Mock Quiz Reminder',
    subtitle: '8 Dec · 6:00 PM · Proposed by AI Companion',
    dueLabel: 'Awaiting Approval',
    urgency: 'proposed',
    approved: false,
  },
];

export const SAMPLE_PROJECTS: ProjectItem[] = [
  {
    id: 'p1',
    name: 'AI Study Assistant',
    subtitle: 'Semester 5 Mini Project · Solo Build',
    progress: 68,
    status: 'selected',
    stack: ['React', 'FastAPI', 'Python', 'PostgreSQL'],
    nextMilestone: 'Quiz & Flashcard API (Due 12 Dec)',
  },
  {
    id: 'p2',
    name: 'Student Portal Redesign',
    subtitle: 'Team Project · 3 Contributors',
    progress: 82,
    status: 'on_track',
    stack: ['Next.js', 'Tailwind', 'SQL', 'Git'],
    nextMilestone: 'Final Demo & Viva Report (18 Dec)',
  },
];

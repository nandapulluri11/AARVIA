export type NavRoute =
  | 'dashboard'
  | 'companion'
  | 'studies'
  | 'tutor'
  | 'career'
  | 'projects'
  | 'personal-life'
  | 'reminders'
  | 'memory'
  | 'settings'
  | 'auth'
  | 'showcase';

export type LanguageCode = 'EN' | 'TE' | 'HI';

export type AIActionLifecycleState =
  | 'suggested'
  | 'pending_approval'
  | 'approved'
  | 'executing'
  | 'completed'
  | 'failed'
  | 'cancelled';

export interface ProposedChange {
  id: string;
  targetModule: 'planner' | 'reminders' | 'memory' | 'projects';
  summary: string;
  details: string;
}

export interface AIActionProposal {
  id: string;
  title: string;
  description: string;
  changes: ProposedChange[];
  state: AIActionLifecycleState;
  errorMessage?: string;
  resultMessage?: string;
}

export interface TaskItem {
  id: string;
  title: string;
  category: 'DBMS' | 'OS' | 'Career' | 'Personal' | 'Project';
  dueLabel: string;
  priority: 'high' | 'normal';
  completed: boolean;
  timeBlock?: string;
}

export interface SubjectItem {
  id: string;
  code: string;
  name: string;
  credits: number;
  progress: number;
  assignmentsCount: number;
  examNote: string;
  status: 'on_track' | 'warning' | 'behind';
}

export interface ExamItem {
  id: string;
  subject: string;
  title: string;
  dateTime: string;
  location: string;
  daysLeft: number;
  readiness: number;
}

export interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  contextNote?: string;
  scheduleItems?: { day: string; topic: string; time: string }[];
  actionProposal?: AIActionProposal;
}

export interface ConversationThread {
  id: string;
  title: string;
  group: 'Today' | 'Yesterday' | 'Previous 7 Days';
  subtitle: string;
  messages: ChatMessage[];
}

export interface MemoryItem {
  id: string;
  title?: string;
  category: 'Academic' | 'Learning' | 'Career' | 'Communication' | 'Profile' | 'Preferences';
  content: string;
  savedDate: string;
  updatedAt?: string;
  usedBy: string;
  status?: 'pending_approval' | 'approved' | 'rejected' | 'disabled';
  source?: 'user' | 'ai_proposal';
  enabled: boolean;
}

export interface ReminderItem {
  id: string;
  category: 'Assignment' | 'Exam' | 'Task';
  title: string;
  subtitle: string;
  dueLabel: string;
  urgency: 'warning' | 'info' | 'proposed';
  approved: boolean;
}

export interface ProjectItem {
  id: string;
  name: string;
  subtitle: string;
  progress: number;
  status: 'selected' | 'on_track';
  stack: string[];
  nextMilestone: string;
}

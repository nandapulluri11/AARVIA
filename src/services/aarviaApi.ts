import { apiRequest, setAuthToken } from './apiClient';
import type { MemoryItem, TaskItem } from '../types/aarvia';

export interface BackendAuthResponse {
  access_token: string;
  token_type: string;
}

export interface BackendUserMe {
  id: string;
  email: string;
  full_name: string;
  college: string;
  course: string;
  branch: string;
  academic_year: string;
  semester: string;
  preferred_language: 'EN' | 'TE' | 'HI';
  memory_enabled: boolean;
}

export const aarviaApi = {
  async login(email: string, password: string): Promise<BackendAuthResponse> {
    const res = await apiRequest<BackendAuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAuthToken(res.access_token);
    return res;
  },

  async register(payload: {
    email: string;
    password: string;
    full_name: string;
    college?: string;
    preferred_language?: 'EN' | 'TE' | 'HI';
  }): Promise<BackendAuthResponse> {
    const res = await apiRequest<BackendAuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setAuthToken(res.access_token);
    return res;
  },

  logout() {
    setAuthToken(null);
  },

  exportMyData() {
    return apiRequest<Record<string, unknown>>('/users/me/export');
  },

  deleteMyAccount() {
    return apiRequest<void>('/users/me', { method: 'DELETE' });
  },

  forgotPassword(email: string) {
    return apiRequest<{ accepted: boolean; email_configured: boolean; message: string }>(
      '/auth/forgot-password',
      {
        method: 'POST',
        body: JSON.stringify({ email }),
      }
    );
  },

  getMe() {
    return apiRequest<BackendUserMe>('/users/me');
  },

  getDashboardOverview() {
    return apiRequest<{
      metrics: {
        study_progress: number;
        pending_assignments: number;
        upcoming_exams: number;
        career_progress: number;
        active_reminders: number;
      };
      tasks: TaskItem[];
    }>('/dashboard/overview');
  },

  listTasks() {
    return apiRequest<TaskItem[]>('/tasks');
  },

  createTask(title: string, opts?: { category?: string; due_label?: string; time_block?: string }) {
    return apiRequest<TaskItem>('/tasks', {
      method: 'POST',
      body: JSON.stringify({ title, ...opts }),
    });
  },

  listMemories() {
    return apiRequest<MemoryItem[]>('/memory');
  },

  listConversations() {
    return apiRequest<Array<{ id: string; title: string; created_at: string }>>('/conversations');
  },

  createConversation(title = 'New Conversation') {
    return apiRequest<{ id: string; title: string; created_at: string }>('/conversations', {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
  },

  getConversation(conversationId: string) {
    return apiRequest<{
      id: string;
      title: string;
      created_at: string;
      messages: Array<{ id: string; sender: 'user' | 'ai'; content: string; is_mock: boolean; created_at: string }>;
    }>(`/conversations/${conversationId}`);
  },

  deleteConversation(conversationId: string) {
    return apiRequest<void>(`/conversations/${conversationId}`, { method: 'DELETE' });
  },

  clearConversationMessages(conversationId: string) {
    return apiRequest<void>(`/conversations/${conversationId}/messages`, { method: 'DELETE' });
  },

  createMemory(payload: {
    title?: string;
    category: MemoryItem['category'];
    content: string;
    status?: 'pending_approval' | 'approved';
  }) {
    return apiRequest<MemoryItem>('/memories', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateMemory(memoryId: string, payload: { title?: string; content?: string; enabled?: boolean }) {
    return apiRequest<MemoryItem>(`/memories/${memoryId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  approveMemory(memoryId: string) {
    return apiRequest<MemoryItem>(`/memories/${memoryId}/approve`, { method: 'POST' });
  },

  rejectMemory(memoryId: string) {
    return apiRequest<MemoryItem>(`/memories/${memoryId}/reject`, { method: 'POST' });
  },

  disableMemory(memoryId: string) {
    return apiRequest<MemoryItem>(`/memories/${memoryId}/disable`, { method: 'POST' });
  },

  enableMemory(memoryId: string) {
    return apiRequest<MemoryItem>(`/memories/${memoryId}/enable`, { method: 'POST' });
  },

  deleteMemory(memoryId: string) {
    return apiRequest<void>(`/memories/${memoryId}`, { method: 'DELETE' });
  },

  clearAllMemories() {
    return apiRequest<{ cleared: number }>('/memories/clear', {
      method: 'POST',
      body: JSON.stringify({ confirm: true }),
    });
  },

  getPreferences() {
    return apiRequest<{
      preferred_language: 'EN' | 'TE' | 'HI';
      memory_enabled: boolean;
      notifications_enabled: boolean;
    }>('/preferences');
  },

  updatePreferences(payload: {
    preferred_language?: 'EN' | 'TE' | 'HI';
    memory_enabled?: boolean;
    notifications_enabled?: boolean;
  }) {
    return apiRequest<{
      preferred_language: 'EN' | 'TE' | 'HI';
      memory_enabled: boolean;
      notifications_enabled: boolean;
    }>('/preferences', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  // ── Phase 8 Study Management & AI Study Plans ────────────────────────────
  listSubjects(includeArchived = false) {
    return apiRequest<Array<{
      id: string;
      code: string;
      name: string;
      description: string;
      semester: string;
      credits: number;
      progress: number;
      status: 'on_track' | 'warning' | 'behind';
      archived: boolean;
    }>>(`/subjects?include_archived=${includeArchived}`);
  },

  createSubject(payload: { code: string; name: string; semester?: string; credits?: number; description?: string }) {
    return apiRequest<{
      id: string;
      code: string;
      name: string;
      description: string;
      semester: string;
      credits: number;
      progress: number;
      status: 'on_track' | 'warning' | 'behind';
      archived: boolean;
    }>('/subjects', { method: 'POST', body: JSON.stringify(payload) });
  },

  updateSubject(subjectId: string, payload: { name?: string; archived?: boolean; credits?: number }) {
    return apiRequest(`/subjects/${subjectId}`, { method: 'PATCH', body: JSON.stringify(payload) });
  },

  deleteSubject(subjectId: string, force = false) {
    return apiRequest<void>(`/subjects/${subjectId}?force=${force}`, { method: 'DELETE' });
  },

  listTopics(subjectId: string) {
    return apiRequest<Array<{
      id: string;
      subject_id: string;
      unit_name: string;
      title: string;
      priority: 'high' | 'medium' | 'low';
      estimated_minutes: number;
      status: 'not_started' | 'in_progress' | 'completed';
    }>>(`/subjects/${subjectId}/topics`);
  },

  createTopic(subjectId: string, payload: { unit_name: string; title: string; priority?: 'high' | 'medium' | 'low'; estimated_minutes?: number }) {
    return apiRequest(`/subjects/${subjectId}/topics`, { method: 'POST', body: JSON.stringify(payload) });
  },

  updateTopic(topicId: string, payload: { status?: 'not_started' | 'in_progress' | 'completed'; title?: string }) {
    return apiRequest(`/topics/${topicId}`, { method: 'PATCH', body: JSON.stringify(payload) });
  },

  deleteTopic(topicId: string) {
    return apiRequest<void>(`/topics/${topicId}`, { method: 'DELETE' });
  },

  listAssignments() {
    return apiRequest<Array<{
      id: string;
      subject_id: string | null;
      title: string;
      due_label: string;
      priority: 'high' | 'normal' | 'low';
      status: 'not_started' | 'in_progress' | 'submitted' | 'completed';
      overdue: boolean;
    }>>('/assignments');
  },

  createAssignment(payload: { title: string; subject_id?: string | null; due_label?: string; priority?: 'high' | 'normal' | 'low' }) {
    return apiRequest('/assignments', { method: 'POST', body: JSON.stringify(payload) });
  },

  updateAssignment(assignmentId: string, payload: { status?: 'not_started' | 'in_progress' | 'submitted' | 'completed' }) {
    return apiRequest(`/assignments/${assignmentId}`, { method: 'PATCH', body: JSON.stringify(payload) });
  },

  deleteAssignment(assignmentId: string) {
    return apiRequest<void>(`/assignments/${assignmentId}`, { method: 'DELETE' });
  },

  listExams() {
    return apiRequest<Array<{
      id: string;
      subject_id: string | null;
      title: string;
      exam_date: string | null;
      start_time: string;
      date_time_label: string;
      location: string;
      days_left: number;
      preparation_status: string;
    }>>('/exams');
  },

  createExam(payload: { title: string; subject_id?: string | null; exam_date: string; start_time?: string; location?: string }) {
    return apiRequest('/exams', { method: 'POST', body: JSON.stringify(payload) });
  },

  listStudySessions() {
    return apiRequest<Array<{
      id: string;
      subject_id: string | null;
      title: string;
      scheduled_date: string;
      start_time: string;
      duration_minutes: number;
      status: 'planned' | 'in_progress' | 'completed' | 'skipped';
    }>>('/study-sessions');
  },

  createStudySession(payload: { title: string; subject_id?: string | null; scheduled_date: string; start_time?: string; duration_minutes?: number }) {
    return apiRequest('/study-sessions', { method: 'POST', body: JSON.stringify(payload) });
  },

  updateStudySession(sessionId: string, payload: { status?: 'planned' | 'in_progress' | 'completed' | 'skipped'; actual_duration?: number }) {
    return apiRequest(`/study-sessions/${sessionId}`, { method: 'PATCH', body: JSON.stringify(payload) });
  },

  generateStudyPlan(payload: { subject_id: string; target_date: string; daily_minutes: number }) {
    return apiRequest<{
      id: string;
      subject_id: string | null;
      title: string;
      target_date: string;
      daily_minutes: number;
      status: string;
      rationale: string;
      sessions: Array<{ title: string; scheduled_date: string; start_time: string; duration_minutes: number; is_revision: boolean }>;
    }>('/study-plans/generate', { method: 'POST', body: JSON.stringify(payload) });
  },

  approveStudyPlan(planId: string) {
    return apiRequest<{ id: string; status: string; created_session_count: number }>(`/study-plans/${planId}/approve`, {
      method: 'POST',
    });
  },

  // ── Phase 9 Study Resources & AI Tutor ───────────────────────────────────
  uploadStudyResource(file: File, subjectId?: string) {
    const form = new FormData();
    form.append('file', file);
    if (subjectId) form.append('subject_id', subjectId);
    return apiRequest<{
      id: string;
      subject_id: string | null;
      original_filename: string;
      mime_type: string;
      file_size: number;
      processing_status: string;
      char_count: number;
    }>('/study-resources/upload', { method: 'POST', body: form });
  },

  listStudyResources(subjectId?: string) {
    const q = subjectId ? `?subject_id=${encodeURIComponent(subjectId)}` : '';
    return apiRequest<Array<{
      id: string;
      subject_id: string | null;
      original_filename: string;
      mime_type: string;
      file_size: number;
      processing_status: string;
      char_count: number;
    }>>(`/study-resources${q}`);
  },

  deleteStudyResource(resourceId: string) {
    return apiRequest<void>(`/study-resources/${resourceId}`, { method: 'DELETE' });
  },

  tutorChat(payload: {
    question: string;
    subject_id?: string;
    resource_ids: string[];
    style?: 'simple' | 'detailed' | 'step_by_step';
    language?: 'EN' | 'TE' | 'HI';
  }) {
    return apiRequest<{
      answer: string;
      language: string;
      is_mock: boolean;
      grounded_in_documents: boolean;
      source_references: Array<{ resource_id: string; filename: string; excerpt: string }>;
    }>('/tutor/chat', { method: 'POST', body: JSON.stringify(payload) });
  },

  tutorSummarize(payload: { resource_ids: string[]; language?: 'EN' | 'TE' | 'HI' }) {
    return apiRequest<{
      summary: string;
      important_concepts: string[];
      key_definitions: string[];
      revision_points: string[];
      sources: Array<{ resource_id: string; filename: string; excerpt: string }>;
      is_mock: boolean;
    }>('/tutor/summarize', { method: 'POST', body: JSON.stringify(payload) });
  },

  tutorPracticeQuestions(payload: { topic: string; resource_ids: string[]; count?: number; language?: 'EN' | 'TE' | 'HI' }) {
    return apiRequest<{
      questions: Array<{
        id: string;
        question_type: 'mcq' | 'short_answer' | 'conceptual';
        prompt: string;
        options: string[];
        explanation_on_request: string;
      }>;
      sources: Array<{ resource_id: string; filename: string; excerpt: string }>;
      is_mock: boolean;
    }>('/tutor/practice-questions', { method: 'POST', body: JSON.stringify(payload) });
  },

  // ── Phase 10 Career Goals & Personalized Planning ────────────────────────
  getCareerProfile() {
    return apiRequest<{
      interests: string[];
      preferred_subjects: string[];
      skills_have: string[];
      skills_want: string[];
      learning_style: string;
      short_term_goal: string;
      long_term_interests: string;
      education_level: string;
      preferred_industries: string[];
    }>('/career/profile');
  },

  updateCareerProfile(payload: Record<string, unknown>) {
    return apiRequest('/career/profile', { method: 'PATCH', body: JSON.stringify(payload) });
  },

  listCareerCatalog(category?: string) {
    const q = category ? `?category=${encodeURIComponent(category)}` : '';
    return apiRequest<Array<{
      id: string;
      title: string;
      category: string;
      short_description: string;
      responsibilities: string[];
      relevant_subjects: string[];
      useful_skills: string[];
      beginner_opportunities: string[];
      note: string;
    }>>(`/career/catalog${q}`);
  },

  listCareerSkills() {
    return apiRequest<Array<{
      id: string;
      name: string;
      category: string;
      proficiency_level: 'beginner' | 'developing' | 'intermediate' | 'advanced';
      proficiency: number;
      wants_to_learn: boolean;
      is_gap: boolean;
    }>>('/career/skills');
  },

  createCareerSkill(payload: {
    name: string;
    category: string;
    proficiency_level: 'beginner' | 'developing' | 'intermediate' | 'advanced';
    wants_to_learn?: boolean;
  }) {
    return apiRequest('/career/skills', { method: 'POST', body: JSON.stringify(payload) });
  },

  deleteCareerSkill(skillId: string) {
    return apiRequest<void>(`/career/skills/${skillId}`, { method: 'DELETE' });
  },

  listCareerGoals() {
    return apiRequest<Array<{
      id: string;
      title: string;
      description: string;
      target_timeline: string;
      status: string;
      progress: number;
    }>>('/career/goals');
  },

  createCareerGoal(payload: { title: string; description?: string; career_identifier?: string; target_timeline?: string }) {
    return apiRequest('/career/goals', { method: 'POST', body: JSON.stringify(payload) });
  },

  deleteCareerGoal(goalId: string) {
    return apiRequest<void>(`/career/goals/${goalId}`, { method: 'DELETE' });
  },

  getCareerGuidance(payload: { interests: string[]; question: string }) {
    return apiRequest<{ guidance: string; suggested_careers: string[]; assumptions: string; is_mock: boolean }>(
      '/career/guidance',
      { method: 'POST', body: JSON.stringify(payload) }
    );
  },

  generateRoadmap(payload: { career_goal_id?: string; career_id: string; starting_level: string }) {
    return apiRequest<{
      id: string;
      title: string;
      description: string;
      status: string;
      stages: Array<{ stage_number: number; title: string; suggested_effort: string; activities: string[] }>;
      milestones: Array<{ id: string; title: string; status: string; sequence_number: number }>;
    }>('/career/roadmaps/generate', { method: 'POST', body: JSON.stringify(payload) });
  },

  approveRoadmap(roadmapId: string) {
    return apiRequest<{
      id: string;
      status: string;
      milestones: Array<{ id: string; title: string; status: string; sequence_number: number }>;
      created_milestone_count: number;
    }>(`/career/roadmaps/${roadmapId}/approve`, { method: 'POST' });
  },

  updateMilestone(milestoneId: string, status: 'not_started' | 'in_progress' | 'completed') {
    return apiRequest(`/career/milestones/${milestoneId}`, { method: 'PATCH', body: JSON.stringify({ status }) });
  },

  // ── Phase 11 Notifications, Reminders & Notification Preferences ─────────
  listNotifications(params?: { notification_type?: string; is_read?: boolean }) {
    const qs = new URLSearchParams();
    if (params?.notification_type) qs.set('notification_type', params.notification_type);
    if (params?.is_read !== undefined) qs.set('is_read', String(params.is_read));
    const q = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<Array<{
      id: string;
      title: string;
      message: string;
      notification_type: string;
      related_entity_type: string | null;
      related_entity_id: string | null;
      is_read: boolean;
      created_at: string;
    }>>(`/notifications${q}`);
  },

  unreadNotificationCount() {
    return apiRequest<{ unread_count: number }>('/notifications/unread-count');
  },

  markNotificationRead(notificationId: string) {
    return apiRequest(`/notifications/${notificationId}/read`, { method: 'PATCH' });
  },

  markAllNotificationsRead() {
    return apiRequest<{ marked_read: number }>('/notifications/mark-all-read', { method: 'POST' });
  },

  deleteNotification(notificationId: string) {
    return apiRequest<void>(`/notifications/${notificationId}`, { method: 'DELETE' });
  },

  listRemindersV2(status?: string) {
    const q = status ? `?status=${encodeURIComponent(status)}` : '';
    return apiRequest<Array<{
      id: string;
      title: string;
      description: string;
      timezone: string;
      recurrence: 'none' | 'daily' | 'weekly';
      status: 'scheduled' | 'sent' | 'cancelled' | 'failed';
      reminder_datetime: string | null;
    }>>(`/reminders${q}`);
  },

  createReminderV2(payload: {
    title: string;
    description?: string;
    reminder_datetime?: string;
    timezone?: string;
    recurrence?: 'none' | 'daily' | 'weekly';
    create_notification?: boolean;
  }) {
    return apiRequest('/reminders', { method: 'POST', body: JSON.stringify(payload) });
  },

  cancelReminder(reminderId: string) {
    return apiRequest(`/reminders/${reminderId}/cancel`, { method: 'POST' });
  },

  deleteReminder(reminderId: string) {
    return apiRequest<void>(`/reminders/${reminderId}`, { method: 'DELETE' });
  },

  getNotificationPreferences() {
    return apiRequest<{
      enabled: boolean;
      assignment_enabled: boolean;
      exam_enabled: boolean;
      study_session_enabled: boolean;
      career_milestone_enabled: boolean;
      personal_reminder_enabled: boolean;
      default_lead_time: 60 | 720 | 1440;
      timezone: string;
      quiet_hours_enabled: boolean;
      quiet_hours_start: string;
      quiet_hours_end: string;
      voice_enabled: boolean;
    }>('/notification-preferences');
  },

  updateNotificationPreferences(payload: Record<string, unknown>) {
    return apiRequest('/notification-preferences', { method: 'PATCH', body: JSON.stringify(payload) });
  },

  resetNotificationPreferences() {
    return apiRequest('/notification-preferences/reset', { method: 'POST' });
  },

  updateTask(taskId: string, payload: { title?: string; category?: string; due_label?: string; priority?: string; completed?: boolean; time_block?: string }) {
    return apiRequest<TaskItem>(`/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteTask(taskId: string) {
    return apiRequest<void>(`/tasks/${taskId}`, { method: 'DELETE' });
  },

  approveAction(proposalId: string) {
    return apiRequest<{ id: string; status: string; message: string }>(`/actions/${proposalId}/approve`, {
      method: 'POST',
    });
  },

  cancelAction(proposalId: string) {
    return apiRequest<{ id: string; status: string }>(`/actions/${proposalId}/cancel`, {
      method: 'POST',
    });
  },

  listProjects() {
    return apiRequest<Array<{
      id: string;
      name: string;
      subtitle: string;
      description: string;
      status: string;
      target_date: string;
      progress: number;
      stack: string[];
      tasks: Array<{ id: string; title: string; completed: boolean }>;
      created_at?: string;
      updated_at?: string;
    }>>('/projects');
  },

  createProject(payload: { name: string; subtitle?: string; description?: string; status?: string; target_date?: string; stack?: string[] }) {
    return apiRequest<{
      id: string;
      name: string;
      subtitle: string;
      description: string;
      status: string;
      target_date: string;
      progress: number;
      stack: string[];
      tasks: Array<{ id: string; title: string; completed: boolean }>;
    }>('/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getProject(projectId: string) {
    return apiRequest<{
      id: string;
      name: string;
      subtitle: string;
      description: string;
      status: string;
      target_date: string;
      progress: number;
      stack: string[];
      tasks: Array<{ id: string; title: string; completed: boolean }>;
    }>(`/projects/${projectId}`);
  },

  updateProject(projectId: string, payload: { name?: string; subtitle?: string; description?: string; status?: string; target_date?: string; stack?: string[]; progress?: number }) {
    return apiRequest<{
      id: string;
      name: string;
      subtitle: string;
      description: string;
      status: string;
      target_date: string;
      progress: number;
      stack: string[];
      tasks: Array<{ id: string; title: string; completed: boolean }>;
    }>(`/projects/${projectId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteProject(projectId: string) {
    return apiRequest<void>(`/projects/${projectId}`, { method: 'DELETE' });
  },

  createProjectTask(projectId: string, payload: { title: string; completed?: boolean }) {
    return apiRequest<{ id: string; title: string; completed: boolean; project_progress: number }>(`/projects/${projectId}/tasks`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateProjectTask(projectId: string, taskId: string, payload: { title?: string; completed?: boolean }) {
    return apiRequest<{ id: string; title: string; completed: boolean; project_progress: number }>(`/projects/${projectId}/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteProjectTask(projectId: string, taskId: string) {
    return apiRequest<void>(`/projects/${projectId}/tasks/${taskId}`, {
      method: 'DELETE',
    });
  },

  listHabits() {
    return apiRequest<Array<{
      id: string;
      name: string;
      streak_days: number;
      target_days: number;
      completed_count: number;
      completed_today: boolean;
      progress: number;
    }>>('/habits');
  },

  createHabit(payload: { name: string; target_days?: number }) {
    return apiRequest<{
      id: string;
      name: string;
      streak_days: number;
      target_days: number;
      completed_count: number;
      completed_today: boolean;
      progress: number;
    }>('/habits', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateHabit(habitId: string, payload: { name?: string; target_days?: number; completed_today?: boolean }) {
    return apiRequest<{
      id: string;
      name: string;
      streak_days: number;
      target_days: number;
      completed_count: number;
      completed_today: boolean;
      progress: number;
    }>(`/habits/${habitId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteHabit(habitId: string) {
    return apiRequest<void>(`/habits/${habitId}`, { method: 'DELETE' });
  },

  listGoals() {
    return apiRequest<Array<{
      id: string;
      title: string;
      status: string;
      target_date: string;
      progress: number;
    }>>('/goals');
  },

  createGoal(payload: { title: string; status?: string; target_date?: string; progress?: number }) {
    return apiRequest<{
      id: string;
      title: string;
      status: string;
      target_date: string;
      progress: number;
    }>('/goals', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateGoal(goalId: string, payload: { title?: string; status?: string; target_date?: string; progress?: number }) {
    return apiRequest<{
      id: string;
      title: string;
      status: string;
      target_date: string;
      progress: number;
    }>(`/goals/${goalId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteGoal(goalId: string) {
    return apiRequest<void>(`/goals/${goalId}`, { method: 'DELETE' });
  },
};

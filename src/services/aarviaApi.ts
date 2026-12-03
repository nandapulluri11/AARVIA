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

  createTask(title: string) {
    return apiRequest<TaskItem>('/tasks', {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
  },

  listMemories() {
    return apiRequest<MemoryItem[]>('/memory');
  },
};

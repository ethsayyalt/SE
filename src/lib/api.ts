import type {
  AuthSessionResponse,
  NotesWorkspaceResponse,
  PersonalNote,
  SchoolComparisonResult,
  SchoolDetail,
  SchoolFilterState,
  SchoolProsCons,
  SchoolsListResponse,
  ThemeMode,
} from '../types/app.ts';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

let inMemorySessionToken: string | null = null;

export function setInMemorySessionToken(token: string | null): void {
  inMemorySessionToken = token;
}

export async function requestJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (inMemorySessionToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${inMemorySessionToken}`);
  }
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
    ...init,
    credentials: 'include',
    headers,
  });

  let payload: unknown = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    payload = await response.json();
  }

  if (!response.ok) {
    const errorMessage =
      typeof payload === 'object' &&
      payload !== null &&
      'error' in payload &&
      typeof (payload as { error: unknown }).error === 'string'
        ? (payload as { error: string }).error
        : 'Request failed. Please try again.';
    throw new ApiError(errorMessage, response.status);
  }

  return payload as T;
}

export interface SessionCheckResponse {
  authenticated: boolean;
  user: AuthSessionResponse['user'] | null;
  preferences: AuthSessionResponse['preferences'] | null;
  sessionToken?: string;
}

function buildSchoolQueryString(filters: SchoolFilterState): string {
  const params = new URLSearchParams();
  if (filters.search.trim()) params.set('search', filters.search.trim());
  if (filters.educationLevel !== 'all') {
    params.set('educationLevel', filters.educationLevel);
  }
  if (filters.schoolType !== 'all') {
    params.set('schoolType', filters.schoolType);
  }
  if (filters.region) params.set('region', filters.region);
  if (filters.province) params.set('province', filters.province);
  if (filters.city) params.set('city', filters.city);
  if (filters.strand) params.set('strand', filters.strand);
  if (filters.program.trim()) params.set('program', filters.program.trim());
  if (filters.tuitionAvailability !== 'all') {
    params.set('tuitionAvailability', filters.tuitionAvailability);
  }
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export const api = {
  getSession: () => requestJson<SessionCheckResponse>('/api/auth/session'),

  register: (data: {
    username: string;
    password: string;
    confirmPassword: string;
  }) =>
    requestJson<AuthSessionResponse & { sessionToken?: string }>(
      '/api/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
    ),

  login: (data: { username: string; password: string }) =>
    requestJson<AuthSessionResponse & { sessionToken?: string }>(
      '/api/auth/login',
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
    ),

  logout: () =>
    requestJson<{ ok: boolean }>('/api/auth/logout', {
      method: 'POST',
    }),

  updateTheme: (theme: ThemeMode) =>
    requestJson<{ theme: ThemeMode }>('/api/preferences/theme', {
      method: 'PATCH',
      body: JSON.stringify({ theme }),
    }),

  getSchools: (filters: SchoolFilterState, signal?: AbortSignal) =>
    requestJson<SchoolsListResponse>(
      `/api/schools${buildSchoolQueryString(filters)}`,
      { signal },
    ),

  getSchoolDetail: (schoolId: number, signal?: AbortSignal) =>
    requestJson<{ school: SchoolDetail }>(`/api/schools/${schoolId}`, {
      signal,
    }),

  saveSchool: (schoolId: number) =>
    requestJson<{ saved: boolean; schoolId: number }>(
      `/api/saved-schools/${schoolId}`,
      { method: 'POST' },
    ),

  unsaveSchool: (schoolId: number) =>
    requestJson<{ saved: boolean; schoolId: number }>(
      `/api/saved-schools/${schoolId}`,
      { method: 'DELETE' },
    ),

  getNotes: (signal?: AbortSignal) =>
    requestJson<NotesWorkspaceResponse>('/api/notes', { signal }),

  upsertNote: (schoolId: number, content: string) =>
    requestJson<{ note: PersonalNote }>(`/api/notes/${schoolId}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    }),

  deleteNote: (schoolId: number) =>
    requestJson<{ ok: boolean; schoolId: number }>(`/api/notes/${schoolId}`, {
      method: 'DELETE',
    }),

  generateSchoolProsCons: (schoolId: number, refresh = false) =>
    requestJson<{ prosCons: SchoolProsCons; cached: boolean }>(
      `/api/ai/pros-cons/${schoolId}`,
      {
        method: 'POST',
        body: JSON.stringify({ refresh }),
      },
    ),

  compareSchools: (data: {
    schoolAId: number;
    schoolBId: number;
    focus?: string;
  }) =>
    requestJson<{ comparison: SchoolComparisonResult }>('/api/ai/compare', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

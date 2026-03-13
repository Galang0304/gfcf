const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

function getToken(): string | null {
  return localStorage.getItem('gfcf_token');
}

export function setToken(token: string) {
  localStorage.setItem('gfcf_token', token);
}

export function clearToken() {
  localStorage.removeItem('gfcf_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

// Auth
export const api = {
  login: (email: string, password: string) =>
    request<{ token: string; user: any }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (name: string, email: string, password: string, biodata?: { childFullName?: string; childNickname?: string; childBirthDate?: string; childDiagnosis?: string; childAllergies?: string; childNotes?: string }) =>
    request<{ token: string; user: any }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, ...biodata }),
    }),

  // Journal
  getJournal: () => request<any[]>('/api/journal'),
  createJournal: (entry: any) =>
    request<any>('/api/journal', { method: 'POST', body: JSON.stringify(entry) }),
  deleteJournal: (id: string) =>
    request<any>(`/api/journal/${id}`, { method: 'DELETE' }),

  // Biodata
  getBiodata: () => request<any>('/api/biodata'),
  saveBiodata: (data: any) =>
    request<any>('/api/biodata', { method: 'PUT', body: JSON.stringify(data) }),

  // Checklist
  getChecklist: () => request<any[]>('/api/checklist'),
  toggleChecklist: (itemId: string, completed: boolean) =>
    request<any>(`/api/checklist/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed }),
    }),

  // Admin
  getParents: () => request<any[]>('/api/admin/parents'),
  getParentDetail: (parentId: number) => request<any>(`/api/admin/parents/${parentId}`),
  saveAdminNotes: (parentId: number, adminNotes: string) =>
    request<any>(`/api/admin/parents/${parentId}/notes`, { method: 'PUT', body: JSON.stringify({ adminNotes }) }),

  // Modules
  getModules: () => request<any[]>('/api/modules'),
  createModule: (formData: FormData) => {
    const token = getToken();
    return fetch(`${API_URL}/api/modules`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    }).then(async (res) => {
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Request failed: ${res.status}`);
      }
      return res.json();
    });
  },
  updateModule: (id: number, formData: FormData) => {
    const token = getToken();
    return fetch(`${API_URL}/api/modules/${id}`, {
      method: 'PUT',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    }).then(async (res) => {
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Request failed: ${res.status}`);
      }
      return res.json();
    });
  },
  deleteModule: (id: number) =>
    request<any>(`/api/modules/${id}`, { method: 'DELETE' }),
  getUploadUrl: (filename: string) => `${API_URL}/uploads/${filename}`,

  // Rotation
  getRotation: () => request<any>('/api/rotation'),
  getRotationForUser: (userId: number) => request<any>(`/api/rotation/user/${userId}`),
  saveRotationForUser: (userId: number, weeks: any[]) =>
    request<any>(`/api/rotation/user/${userId}`, {
      method: 'PUT',
      body: JSON.stringify({ weeks }),
    }),
};

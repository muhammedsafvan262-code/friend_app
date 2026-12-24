export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export type UserRole =
  | 'NORMAL_USER'
  | 'ORGANIZATION'
  | 'CELEBRITY'
  | 'CUSTOMER_CARE'
  | 'SUPER_ADMIN';

export interface StoredSession {
  accessToken: string;
  user: {
    id: string;
    phone: string;
    name: string;
    role: UserRole;
    city: string;
    isPremium: boolean;
    status: string;
  };
}

export function getSession(): StoredSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem('fc_session');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setSession(session: StoredSession | null) {
  if (typeof window === 'undefined') return;
  if (!session) {
    localStorage.removeItem('fc_session');
    return;
  }
  localStorage.setItem('fc_session', JSON.stringify(session));
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const session = getSession();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (session?.accessToken) {
    headers.Authorization = `Bearer ${session.accessToken}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    cache: 'no-store',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

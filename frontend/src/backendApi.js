const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const SESSION_KEY = 'medifriend-session';

async function request(path, { token, ...options } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}/api${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Cannot reach the MediFriend backend. Start MySQL and the backend server, then try again.');
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return body;
}

function saveSession(session) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session.user;
}

export async function createAccount(details) {
  return saveSession(await request('/auth/register', {
    method: 'POST', body: JSON.stringify(details),
  }));
}

export async function signIn(details) {
  return saveSession(await request('/auth/login', {
    method: 'POST', body: JSON.stringify(details),
  }));
}

export async function restoreSession() {
  const raw = sessionStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  const session = JSON.parse(raw);
  try {
    const response = await request('/auth/me', { token: session.token });
    session.user = response.user;
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session.user;
  } catch (error) {
    if (error.status === 401) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    throw error;
  }
}

export async function signOut() {
  const raw = sessionStorage.getItem(SESSION_KEY);
  if (raw) {
    try {
      const session = JSON.parse(raw);
      await request('/auth/logout', { method: 'POST', token: session.token });
    } catch { /* Local sign-out still completes if the API is offline. */ }
  }
  sessionStorage.removeItem(SESSION_KEY);
}

function currentToken() {
  const session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
  if (!session?.token) throw new Error('Your session ended. Please sign in again.');
  return session.token;
}

export function loadUserData() {
  return request('/state', { token: currentToken() });
}

export function saveUserData(data) {
  return request('/state', { method: 'PUT', token: currentToken(), body: JSON.stringify(data) });
}

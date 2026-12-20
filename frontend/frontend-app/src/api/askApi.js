const API = import.meta.env.VITE_API_URL || "http://localhost:8000";
const TOKEN_KEY = "schemebot_token";

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function parseError(res, fallback) {
  let detail = fallback;
  try {
    const body = await res.json();
    if (typeof body?.detail === "string") {
      detail = body.detail;
    } else if (Array.isArray(body?.detail) && body.detail[0]?.msg) {
      detail = body.detail[0].msg;
    }
  } catch {
    // Keep fallback message when response body is not JSON
  }
  const error = new Error(detail);
  error.status = res.status;
  return error;
}

function authHeaders(token, extra = {}) {
  return token
    ? { ...extra, Authorization: `Bearer ${token}` }
    : { ...extra };
}

export async function signupUser({ name, email, password }) {
  const res = await fetch(`${API}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  if (!res.ok) throw await parseError(res, "Unable to create account.");
  return res.json();
}

export async function loginUser({ email, password }) {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw await parseError(res, "Invalid email or password.");
  return res.json();
}

export async function fetchCurrentUser(token) {
  const res = await fetch(`${API}/auth/me`, {
    headers: authHeaders(token),
  });
  if (!res.ok) throw await parseError(res, "Session expired.");
  return res.json();
}

export async function askQuestion(question, { token, sessionId = "default" } = {}) {
  const res = await fetch(`${API}/ask`, {
    method: "POST",
    headers: authHeaders(token, { "Content-Type": "application/json" }),
    body: JSON.stringify({ question, session_id: sessionId }),
  });
  if (!res.ok) throw await parseError(res, `Request failed (${res.status})`);
  return res.json();
}

export async function fetchChatSessions({ token } = {}) {
  const res = await fetch(`${API}/chat/sessions`, {
    headers: authHeaders(token),
  });
  if (!res.ok) throw await parseError(res, "Could not load chat list.");
  return res.json();
}

export async function deleteChatSession({ token, sessionId } = {}) {
  const res = await fetch(`${API}/chat/sessions/${encodeURIComponent(sessionId)}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  if (!res.ok) throw await parseError(res, "Could not delete chat.");
  return res.json();
}

export async function fetchChatHistory({ token, sessionId = "default" } = {}) {
  const params = new URLSearchParams({ session_id: sessionId });
  const res = await fetch(`${API}/chat/history?${params.toString()}`, {
    headers: authHeaders(token),
  });
  if (!res.ok) throw await parseError(res, "Could not load chat history.");
  return res.json();
}

export async function clearChatHistory({ token, sessionId = "default" } = {}) {
  const params = new URLSearchParams({ session_id: sessionId });
  const res = await fetch(`${API}/chat/history?${params.toString()}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
  if (!res.ok) throw await parseError(res, "Could not clear chat history.");
  return res.json();
}

export async function checkHealth() {
  const res = await fetch(`${API}/health`);
  if (!res.ok) throw new Error("Backend not healthy");
  return res.json();
}

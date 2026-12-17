// Central place for talking to the backend. Every request goes through here,
// so the token header and error handling are written only once.
const TOKEN_KEY = "jobtrack_token";

// Token storage (wrapped in try/catch because browsers can block storage)
export const tokenStorage = {
  get() {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  },
  set(token) {
    try { localStorage.setItem(TOKEN_KEY, token); } catch { /* ignore */ }
  },
  remove() {
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
  },
};

// AuthContext registers a function here that logs the user out when the server says
// the token is invalid or expired (HTTP 401 on a normal request).
let onUnauthorized = null;
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

async function request(method, path, body) {
  const headers = { "Content-Type": "application/json" };
  const token = tokenStorage.get();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    // fetch only throws when the server cannot be reached at all
    throw new Error("Cannot reach the server. Please check that it is running.");
  }

  // The body may be empty or not JSON if something went wrong, so parse safely
  let data = {};
  try { data = await response.json(); } catch { /* keep empty object */ }

  if (!response.ok) {
    // A 5xx with no JSON body usually means the server is down (the Vite proxy answers 500)
    const fallback = response.status >= 500
      ? "The server is not responding. Please try again later."
      : `Request failed (${response.status})`;
    const error = new Error(data.message || fallback);
    error.status = response.status;
    error.fieldErrors = data.errors || {}; // per-field messages from server validation
    // 401 on login/register just means wrong credentials, so only log out on other requests
    if (response.status === 401 && !path.startsWith("/auth/") && onUnauthorized) onUnauthorized();
    throw error;
  }
  return data;
}

export const apiGet = (path) => request("GET", path);
export const apiPost = (path, body) => request("POST", path, body);
export const apiPut = (path, body) => request("PUT", path, body);
export const apiDelete = (path) => request("DELETE", path);

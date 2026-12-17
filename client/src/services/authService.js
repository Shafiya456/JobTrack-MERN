import { apiPost } from "./api.js";

// Expected response from the server (built in Phase 4):
// { success: true, data: { token: "...", user: { id, name, email } } }
export async function loginUser(email, password) {
  const result = await apiPost("/auth/login", { email, password });
  return result.data;
}

export async function registerUser(name, email, password) {
  const result = await apiPost("/auth/register", { name, email, password });
  return result.data;
}

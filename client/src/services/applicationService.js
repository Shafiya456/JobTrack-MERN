import { apiDelete, apiGet, apiPost, apiPut } from "./api.js";

// All calls return the `data` part of the server response:
// { success: true, data: ... }  (the list also has a `count`)

// params example: { search: "acme", status: "Interview", sort: "appliedDate", order: "desc" }
export async function fetchApplications(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) query.set(key, value);
  });
  const queryString = query.toString();
  const result = await apiGet(`/applications${queryString ? `?${queryString}` : ""}`);
  return result.data;
}

export async function fetchApplication(id) {
  return (await apiGet(`/applications/${id}`)).data;
}

export async function createApplication(data) {
  return (await apiPost("/applications", data)).data;
}

export async function updateApplication(id, data) {
  return (await apiPut(`/applications/${id}`, data)).data;
}

export async function deleteApplication(id) {
  await apiDelete(`/applications/${id}`);
}

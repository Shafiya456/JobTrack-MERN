import { apiGet, apiPut } from "./api.js";

export async function fetchProfile() {
  return (await apiGet("/profile")).data.user;
}

export async function updateProfile(name, email) {
  return (await apiPut("/profile", { name, email })).data.user;
}

export async function changePassword(currentPassword, newPassword) {
  await apiPut("/profile/password", { currentPassword, newPassword });
}

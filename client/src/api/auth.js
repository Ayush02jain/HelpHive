import { apiRequest } from "./http.js";

export async function fetchCommunities(signal) {
  const res = await apiRequest("/communities", { signal });
  return res.data;
}

export async function fetchMe(signal) {
  const res = await apiRequest("/auth/me", { signal });
  return res.data;
}

export async function registerAccount(payload) {
  const res = await apiRequest("/auth/register", {
    method: "POST",
    body: payload,
  });
  return res.data;
}

export async function loginAccount(payload) {
  const res = await apiRequest("/auth/login", {
    method: "POST",
    body: payload,
  });
  return res.data;
}

export async function logoutAccount() {
  const res = await apiRequest("/auth/logout", {
    method: "POST",
    body: {},
  });
  return res.data;
}

export async function fetchUserProfile(userId, signal) {
  const res = await apiRequest(`/users/${userId}`, { signal });
  return res.data;
}

export async function updateMyProfile(payload) {
  const res = await apiRequest("/users/me", {
    method: "PATCH",
    body: payload,
  });
  return res.data;
}

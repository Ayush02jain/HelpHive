import { apiRequest } from "./http.js";

export function fetchBoardErrands({ category, q, page = 1, limit = 12 }, signal) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q) params.set("q", q);
  params.set("page", String(page));
  params.set("limit", String(limit));
  return apiRequest(`/errands?${params.toString()}`, { signal });
}

export function searchNearbyErrands(payload, signal) {
  return apiRequest("/errands/search", {
    method: "POST",
    body: payload,
    signal,
  });
}

export function fetchMyErrands({ view, page = 1, limit = 12 }, signal) {
  const params = new URLSearchParams({
    view,
    page: String(page),
    limit: String(limit),
  });
  return apiRequest(`/errands/mine?${params.toString()}`, { signal });
}

export async function fetchErrandDetail(id, signal) {
  const res = await apiRequest(`/errands/${id}`, { signal });
  return res.data;
}

export async function createErrand(payload) {
  const res = await apiRequest("/errands", { method: "POST", body: payload });
  return res.data;
}

export async function editErrand(id, payload) {
  const res = await apiRequest(`/errands/${id}`, {
    method: "PATCH",
    body: payload,
  });
  return res.data;
}

export async function acceptErrand(id) {
  const res = await apiRequest(`/errands/${id}/accept`, {
    method: "POST",
    body: {},
  });
  return res.data;
}

export async function releaseErrand(id) {
  const res = await apiRequest(`/errands/${id}/release`, {
    method: "POST",
    body: {},
  });
  return res.data;
}

export async function markDoneErrand(id) {
  const res = await apiRequest(`/errands/${id}/mark-done`, {
    method: "POST",
    body: {},
  });
  return res.data;
}

export async function confirmErrand(id) {
  const res = await apiRequest(`/errands/${id}/confirm`, {
    method: "POST",
    body: {},
  });
  return res.data;
}

export async function cancelErrand(id) {
  const res = await apiRequest(`/errands/${id}/cancel`, {
    method: "POST",
    body: {},
  });
  return res.data;
}

export async function updateCoordination(id, note) {
  const res = await apiRequest(`/errands/${id}/coordination`, {
    method: "PATCH",
    body: { note },
  });
  return res.data;
}

export async function createReview(id, payload) {
  const res = await apiRequest(`/errands/${id}/review`, {
    method: "POST",
    body: payload,
  });
  return res.data;
}

export function fetchAdminErrands({ page = 1, limit = 12 }, signal) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  return apiRequest(`/admin/errands?${params.toString()}`, { signal });
}

export async function adminCancelErrand(id, reason) {
  const res = await apiRequest(`/admin/errands/${id}/cancel`, {
    method: "POST",
    body: { reason },
  });
  return res.data;
}

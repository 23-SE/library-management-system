import { getToken } from '../auth.js';

const API = import.meta.env.VITE_API_URL;

async function call(path, options = {}) {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const m = data.message;
    const err = new Error(Array.isArray(m) ? m.join(', ') : m || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const requestBorrow = (bookId) =>
  call('/borrow-requests', { method: 'POST', body: JSON.stringify({ bookId: Number(bookId) }) });
export const getMyRequests = () => call('/borrow-requests/mine');
export const getAllRequests = () => call('/borrow-requests');
export const updateRequestStatus = (id, status) =>
  call(`/borrow-requests/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });

export const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : '-');
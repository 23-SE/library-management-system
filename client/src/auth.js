export function getToken() {
    return localStorage.getItem('token');
}

export function getRole() {
    const token = getToken();
    if (!token) return null;
    try {
        const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(atob(part)).role ?? null;
    } catch{
        return null;
    }
}

export function getAuthUser() {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(part));
    // exp is in seconds
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}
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
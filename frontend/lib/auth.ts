export const adminTokenKey = 'adminToken';
export const clientTokenKey = 'clientToken';

export function getToken(key: string): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(key);
}

export function setToken(key: string, token: string) {
  localStorage.setItem(key, token);
}

export function clearToken(key: string) {
  localStorage.removeItem(key);
}

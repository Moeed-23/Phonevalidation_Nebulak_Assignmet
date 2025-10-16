export function saveToken(token){ if (typeof window !== 'undefined') localStorage.setItem('jwt', token); }
export function clearToken(){ if (typeof window !== 'undefined') localStorage.removeItem('jwt'); }
export function getToken(){ if (typeof window !== 'undefined') return localStorage.getItem('jwt'); return null; }

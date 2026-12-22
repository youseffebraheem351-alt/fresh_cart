import { jwtDecode } from 'jwt-decode';

/**
 * The stored session, kept in one place so every request reads the token that
 * is valid right now instead of a copy taken when a service was created.
 *
 * Every function is safe to call while the app is prerendered on the server:
 * without a browser there is no storage and nothing is read or written.
 */

const TOKEN_KEY = 'token';
const USER_KEY = 'auth-user';

export interface StoredUser {
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
}

export interface DecodedToken {
  id?: string;
  name?: string;
  role?: string;
  iat?: number;
  exp?: number;
  [key: string]: unknown;
}

function storageAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return !!window.localStorage;
  } catch {
    return false;
  }
}

export function readToken(): string | null {
  if (!storageAvailable()) return null;
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function decodeToken(token: string): DecodedToken | null {
  try {
    return jwtDecode<DecodedToken>(token);
  } catch {
    return null;
  }
}

/** True while the token exists and its expiry is still in the future. */
export function isTokenValid(token: string | null): boolean {
  if (!token) return false;
  const decoded = decodeToken(token);
  if (!decoded) return false;
  return typeof decoded.exp !== 'number' || decoded.exp * 1000 > Date.now();
}

/** The stored token, only while it is still valid. An expired one is dropped. */
export function currentToken(): string | null {
  const token = readToken();
  if (!token) return null;
  if (!isTokenValid(token)) {
    clearSession();
    return null;
  }
  return token;
}

export function readStoredUser(): StoredUser | null {
  if (!storageAvailable()) return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as StoredUser) : null;
  } catch {
    return null;
  }
}

export function saveSession(token: string, user: StoredUser): void {
  if (storageAvailable()) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify({
        name: user?.name,
        email: user?.email,
        phone: user?.phone,
        role: user?.role
      }));
    } catch {
      /* storage unavailable */
    }
  }
}

/** Drops the stored session quietly. The visitor continues as a guest. */
export function clearSession(): void {
  if (!storageAvailable()) return;
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage unavailable */
  }
}

/** The signed-in user's id, taken from the token the API issued. */
export function currentUserId(): string | null {
  const token = currentToken();
  if (!token) return null;
  return decodeToken(token)?.id ?? null;
}

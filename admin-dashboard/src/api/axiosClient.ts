import axios, { type AxiosResponse } from 'axios';
import {
  buildCacheKey,
  clearApiCache,
  deleteInFlight,
  getCachedResponse,
  getInFlight,
  setCachedResponse,
  setInFlight,
} from './apiCache';

export { clearApiCache };

export const TOKEN_STORAGE_KEY = 'accessToken';
export const ADMIN_USER_KEY = 'adminUser';

export function getStoredToken(): string | null {
  const token = sessionStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) return token;
  // Clean up any legacy persistent localStorage token from earlier versions
  if (localStorage.getItem(TOKEN_STORAGE_KEY)) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(ADMIN_USER_KEY);
  }
  return null;
}

export function setAuthSession(token: string, admin?: unknown): void {
  clearApiCache();
  sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  if (admin !== undefined) {
    sessionStorage.setItem(ADMIN_USER_KEY, JSON.stringify(admin));
  }
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(ADMIN_USER_KEY);
}

export function getStoredAdmin<T>(): T | null {
  try {
    const raw = sessionStorage.getItem(ADMIN_USER_KEY);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore malformed JSON
  }
  return null;
}

export function clearAuthSession(): void {
  clearApiCache();
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(ADMIN_USER_KEY);
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(ADMIN_USER_KEY);
}

function resolveCoreApiUrl(): string {
  const envUrl = import.meta.env.VITE_CORE_API_URL as string | undefined;
  if (
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
  ) {
    if (!envUrl || envUrl.includes('localhost') || envUrl.includes('127.0.0.1')) {
      return '/core-api';
    }
  }
  return envUrl || 'http://localhost:3001';
}

export function resolveClientPortalUrl(): string {
  const envUrl = (import.meta.env.VITE_CLIENT_URL as string | undefined)?.trim();
  const isLocalhost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  if (!isLocalhost) {
    if (!envUrl || envUrl.includes('localhost') || envUrl.includes('127.0.0.1')) {
      return 'https://logen-phongtro.vercel.app/';
    }
    return envUrl;
  }

  return envUrl || 'http://localhost:5174/';
}

export const CLIENT_PORTAL_URL = resolveClientPortalUrl();

const baseAdapter = axios.getAdapter(axios.defaults.adapter);

const axiosClient = axios.create({
  baseURL: resolveCoreApiUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  adapter: (config) => {
    const method = (config.method || 'get').toLowerCase();
    const isBinary = config.responseType === 'blob' || config.responseType === 'arraybuffer';

    if (method !== 'get' || isBinary) {
      if (['post', 'put', 'patch', 'delete'].includes(method)) {
        clearApiCache();
        return baseAdapter(config).finally(() => {
          clearApiCache();
        });
      }
      return baseAdapter(config);
    }

    const token = getStoredToken();
    const key = buildCacheKey(config.url || '', config.params, token);
    const cached = getCachedResponse<AxiosResponse>(key);
    if (cached) {
      return Promise.resolve({ ...cached, config });
    }

    const existing = getInFlight<AxiosResponse>(key);
    if (existing) {
      return existing.then((res) => ({ ...res, config }));
    }

    const reqPromise = baseAdapter(config)
      .then((res) => {
        if (res.status >= 200 && res.status < 300) {
          setCachedResponse(key, res);
        }
        return res;
      })
      .finally(() => {
        deleteInFlight(key);
      });

    setInFlight(key, reqPromise);
    return reqPromise;
  },
});

// Request Interceptor: Tự động đính kèm JWT token vào mọi request (trừ /auth/login)
axiosClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    const isLoginRequest = config.url?.includes('/auth/login');
    if (token && !isLoginRequest) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor: Tự động xóa token & chuyển về /login nếu lỗi 401
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isLoginRequest = error.config?.url?.includes('/auth/login');

    if (status === 401 && !isLoginRequest) {
      clearAuthSession();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export default axiosClient;

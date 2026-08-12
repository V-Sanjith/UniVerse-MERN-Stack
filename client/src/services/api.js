import axios from 'axios';

const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return `${window.location.origin}/api`;
  }
  return 'http://localhost:5000/api';
};

const API_BASE_URL = getApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request interceptor: attach JWT token ───────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('universe_token') || localStorage.getItem('campushub_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: handle auth errors globally ──────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const code = error?.response?.data?.code;

    if (status === 401) {
      // Clear stored credentials so the user is forced to log in again
      localStorage.removeItem('universe_token');
      localStorage.removeItem('universe_user');
      localStorage.removeItem('campushub_token');
      localStorage.removeItem('campushub_user');

      const isPublicPage =
        window.location.pathname === '/' ||
        window.location.pathname.startsWith('/login') ||
        window.location.pathname.startsWith('/register');

      if (!isPublicPage) {
        // Give a short delay so any in-flight UI can settle
        const msg =
          code === 'SESSION_RESET'
            ? 'Server was restarted — please log in again.'
            : 'Session expired — please log in again.';

        window.location.href = `/login?reason=${encodeURIComponent(msg)}`;
      }
    }

    return Promise.reject(error);
  }
);

export default api;

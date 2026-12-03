import axios from 'axios';

export const USER_TOKEN_KEY = 'vs_user_token';
export const ADMIN_TOKEN_KEY = 'vs_admin_token';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE
});

/**
 * Resolves uploaded media paths (e.g. /uploads/photo.png) against the backend origin
 * when frontend and backend are hosted on separate domains (Netlify + Render).
 */
export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('/uploads/') && /^https?:\/\//i.test(API_BASE)) {
    const backendOrigin = API_BASE.replace(/\/api\/?$/, '');
    return `${backendOrigin}${url}`;
  }
  return url;
}

/**
 * Attaches either the admin token (for admin API calls) or user token.
 */
api.interceptors.request.use((config) => {
  const isAdminRoute = Boolean(config.useAdminAuth);
  const token = isAdminRoute
    ? localStorage.getItem(ADMIN_TOKEN_KEY)
    : localStorage.getItem(USER_TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export const ASSET_BASE = API_BASE.replace(/\/api\/?$/, '');

export function resolveImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${ASSET_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
}

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('wc_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const path = window.location.pathname;
      if (localStorage.getItem('wc_token') && !path.startsWith('/login') && !path.startsWith('/register')) {
        localStorage.removeItem('wc_token');
        localStorage.removeItem('wc_user');
        window.dispatchEvent(new CustomEvent('wc:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export default api;

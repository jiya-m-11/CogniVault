import axios from 'axios';
import { NODE_URL, PYTHON_URL } from './api';

function getStoredToken() {
  return (
    sessionStorage.getItem('cognivault_token') ||
    sessionStorage.getItem('temp_cognivault_token') ||
    null
  );
}

function isApiUrl(url) {
  if (typeof url !== 'string') return false;
  return url.startsWith(NODE_URL) || url.startsWith(PYTHON_URL);
}

// Attach Bearer JWT automatically to all axios calls to CogniVault backends
axios.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token && isApiUrl(config.url || '')) {
    config.headers = config.headers || {};
    if (!config.headers.Authorization && !config.headers.authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Attach Bearer JWT automatically to all fetch() calls to CogniVault backends
const originalFetch = window.fetch.bind(window);
window.fetch = (input, init = {}) => {
  const url = typeof input === 'string' ? input : input?.url || '';
  const token = getStoredToken();
  if (token && isApiUrl(url)) {
    const headers = new Headers(init.headers || (input instanceof Request ? input.headers : undefined));
    if (!headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return originalFetch(input, { ...init, headers });
  }
  return originalFetch(input, init);
};

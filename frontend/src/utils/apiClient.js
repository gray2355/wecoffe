import axios from 'axios';

const API_BASE_URL = '/api';
const AUTH_TOKEN_KEY = 'sipgo_token';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const validationErrors = Object.values(error.response?.data?.errors ?? {})
      .flat()
      .filter(Boolean);
    const message =
      error.response?.data?.message ||
      validationErrors.join(' ') ||
      error.message ||
      'Terjadi kesalahan pada server.';

    // Pertahankan response/status Axios agar pemanggil dapat menangani 401/403.
    error.message = message;

    return Promise.reject(error);
  },
);

export const getData = (response) => response.data?.data ?? response.data ?? [];

export function getListData(response) {
  const data = getData(response);
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.data) ? data.data : [];
}

export default apiClient;

import axios from 'axios';

const AUTH_STORAGE_KEY = 'naocaio_auth_v1';

export class ApiError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '',
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    const accessToken = raw ? (JSON.parse(raw) as { accessToken?: string }).accessToken : undefined;
    if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  } catch {
    // Storage might be unavailable (e.g. private browsing); public requests still work.
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const data = error.response?.data as { detail?: string; message?: string } | undefined;
      const message = data?.detail ?? data?.message ?? error.message ?? 'Falha ao comunicar com a API.';
      return Promise.reject(new ApiError(message, error.response?.status));
    }
    return Promise.reject(error);
  },
);

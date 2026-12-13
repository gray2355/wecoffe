import { create } from 'zustand';
import apiClient from '../utils/apiClient';
import { getStoredUser, getUserRole } from '../utils/authHelpers';

const TOKEN_KEY = 'sipgo_token';
const USER_KEY = 'sipgo_user';
const initialToken = localStorage.getItem(TOKEN_KEY);

export const useAuthStore = create((set, get) => ({
  user: initialToken ? getStoredUser() : null,
  token: initialToken,
  isAuthenticated: Boolean(initialToken),

  saveAuthentication: ({ token, user }) => {
    if (!token || !user) throw new Error('Data login tidak lengkap.');
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    set({ user, token, isAuthenticated: true });
    return user;
  },

  clearAuthentication: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    set({ user: null, token: null, isAuthenticated: false });
  },

  login: async (email, password) => {
    const { data } = await apiClient.post('/login', { email, password });
    return get().saveAuthentication(data);
  },

  loginCustomer: async (email, password) => {
    const user = await get().login(email, password);
    if (!['customer', 'member', 'pelanggan'].includes(getUserRole(user))) {
      try {
        await get().logout();
      } catch {
        // Local session is cleared even if the server logout fails.
      }
      throw new Error('Akun ini bukan akun Customer.');
    }
    return user;
  },

  register: async (formData) => {
    const { data } = await apiClient.post('/register', formData);
    return get().saveAuthentication(data);
  },

  logout: async () => {
    const token = get().token;
    try {
      if (token) await apiClient.post('/logout');
    } finally {
      if (get().token === token) get().clearAuthentication();
    }
  },
}));

export default useAuthStore;

import { create } from 'zustand';
import api from '../services/api';
import { connectSocket, disconnectSocket } from '../services/socket';

const storedUser = localStorage.getItem('campusiq_user');
const storedToken = localStorage.getItem('campusiq_token');

export const useAuthStore = create((set) => ({
  user: storedUser ? JSON.parse(storedUser) : null,
  token: storedToken || null,
  loading: false,

  login: async (email, password) => {
    set({ loading: true });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      const { user, token } = data.data;
      localStorage.setItem('campusiq_token', token);
      localStorage.setItem('campusiq_user', JSON.stringify(user));
      connectSocket(token);
      set({ user, token, loading: false });
      return user;
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  register: async (payload) => {
    set({ loading: true });
    try {
      const { data } = await api.post('/auth/register', payload);
      const { user, token } = data.data;
      localStorage.setItem('campusiq_token', token);
      localStorage.setItem('campusiq_user', JSON.stringify(user));
      connectSocket(token);
      set({ user, token, loading: false });
      return user;
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  logout: () => {
    localStorage.removeItem('campusiq_token');
    localStorage.removeItem('campusiq_user');
    disconnectSocket();
    set({ user: null, token: null });
  },
}));

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    return data;
  },
  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    return data;
  },
  async logout() {
    const { data } = await api.post('/auth/logout');
    return data;
  },
  async getMe() {
    const { data } = await api.get('/auth/me');
    return data;
  },
};

export const adminService = {
  async getStats() {
    const { data } = await api.get('/admin/stats');
    return data;
  },
};

export const studentService = {
  async getAll(params = {}) {
    const { data } = await api.get('/students', { params });
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/students/${id}`);
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/students', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/students/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/students/${id}`);
    return data;
  },
};

export default api;

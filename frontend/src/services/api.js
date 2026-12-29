import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getFileUrl = (relativePath) => {
  if (!relativePath) return '';
  if (relativePath.startsWith('http')) return relativePath;
  const apiBase = import.meta.env.VITE_API_URL || '/api';
  if (apiBase.startsWith('http')) {
    return `${apiBase.replace(/\/api\/?$/, '')}${relativePath}`;
  }
  return relativePath;
};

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
  async getAnalytics() {
    const { data } = await api.get('/admin/analytics');
    return data;
  },
  async getReport(type) {
    const { data } = await api.get(`/admin/reports/${type}`);
    return data;
  },
  async downloadReportCsv(type) {
    const response = await api.get(`/admin/reports/${type}?format=csv`, {
      responseType: 'blob',
    });
    return response.data;
  },
};

export const studentService = {
  async getMyDashboard() {
    const { data } = await api.get('/students/me/dashboard');
    return data;
  },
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

export const teacherService = {
  async getAll(params = {}) {
    const { data } = await api.get('/teachers', { params });
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/teachers/${id}`);
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/teachers', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/teachers/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/teachers/${id}`);
    return data;
  },
};

export const courseService = {
  async getAll(params = {}) {
    const { data } = await api.get('/courses', { params });
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/courses/${id}`);
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/courses', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/courses/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/courses/${id}`);
    return data;
  },
  async assignTeachers(id, teacherIds) {
    const { data } = await api.put(`/courses/${id}/assign-teachers`, { teacherIds });
    return data;
  },
  async enrollStudents(id, studentIds) {
    const { data } = await api.put(`/courses/${id}/enroll-students`, { studentIds });
    return data;
  },
};

export const attendanceService = {
  async getAll(params = {}) {
    const { data } = await api.get('/attendance', { params });
    return data;
  },
  async getByStudent(studentId) {
    const { data } = await api.get(`/attendance/student/${studentId}`);
    return data;
  },
  async getByCourse(courseId, params = {}) {
    const { data } = await api.get(`/attendance/course/${courseId}`, { params });
    return data;
  },
  async mark(payload) {
    const { data } = await api.post('/attendance', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/attendance/${id}`, payload);
    return data;
  },
};

export const assignmentService = {
  async getAll(params = {}) {
    const { data } = await api.get('/assignments', { params });
    return data;
  },
  async create(formData) {
    const { data } = await api.post('/assignments', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async update(id, formData) {
    const { data } = await api.put(`/assignments/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/assignments/${id}`);
    return data;
  },
  async submit(id, formData) {
    const { data } = await api.post(`/assignments/${id}/submit`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async getSubmissions(id) {
    const { data } = await api.get(`/assignments/${id}/submissions`);
    return data;
  },
  async evaluate(submissionId, payload) {
    const { data } = await api.put(
      `/assignments/submissions/${submissionId}/evaluate`,
      payload
    );
    return data;
  },
};

export const examService = {
  async getAll(params = {}) {
    const { data } = await api.get('/exams', { params });
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/exams', payload);
    return data;
  },
  async togglePublish(id, isPublished) {
    const { data } = await api.put(`/exams/${id}/publish`, { isPublished });
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/exams/${id}`);
    return data;
  },
  async getResults(id) {
    const { data } = await api.get(`/exams/${id}/results`);
    return data;
  },
  async saveResults(id, entries) {
    const { data } = await api.post(`/exams/${id}/results`, { entries });
    return data;
  },
  async getMyResults() {
    const { data } = await api.get('/exams/my-results');
    return data;
  },
};

export const noticeService = {
  async getAll(params = {}) {
    const { data } = await api.get('/notices', { params });
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/notices', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/notices/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/notices/${id}`);
    return data;
  },
};

export const profileService = {
  async get() {
    const { data } = await api.get('/profile');
    return data;
  },
  async update(payload) {
    const { data } = await api.put('/profile', payload);
    return data;
  },
  async uploadAvatar(formData) {
    const { data } = await api.post('/profile/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};

export const searchService = {
  async query(q) {
    const { data } = await api.get('/search', { params: { q } });
    return data;
  },
};

export default api;

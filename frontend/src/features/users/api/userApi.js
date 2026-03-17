import api from '@/shared/api/axiosInstance';

export const userApi = {
  getAll: (params) => api.get('/users', { params }).then(r => r.data),
  getTeamEligible: () => api.get('/users/team-eligible').then(r => r.data),
  getById: (id) => api.get(`/users/${id}`).then(r => r.data),
  getMe: () => api.get('/users/me').then(r => r.data),
  create: (data) => api.post('/users', data).then(r => r.data),
  updateMe: (data) => api.put('/users/me', data).then(r => r.data),
  update: (id, data) => api.put(`/users/${id}`, data).then(r => r.data),
  changeRole: (id, role) => api.patch(`/users/${id}/role`, { role }).then(r => r.data),
  toggleActive: (id) => api.patch(`/users/${id}/toggle-active`).then(r => r.data),
  delete: (id) => api.delete(`/users/${id}`).then(r => r.data),
  uploadAvatar: (formData) => api.post('/users/me/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }).then(r => r.data),
};

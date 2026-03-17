import api from '@/shared/api/axiosInstance';

export const clientApi = {
  getAll: (params) => api.get('/clients', { params }).then(r => r.data),
  getById: (id) => api.get(`/clients/${id}`).then(r => r.data),
  create: (data) => api.post('/clients', data).then(r => r.data),
  update: (id, data) => api.put(`/clients/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/clients/${id}`).then(r => r.data),
};

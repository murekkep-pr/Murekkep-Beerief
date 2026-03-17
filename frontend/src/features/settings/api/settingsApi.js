import api from '@/shared/api/axiosInstance';

export const serviceItemApi = {
  getAll: (activeOnly = true) => api.get('/service-items', { params: { activeOnly } }).then(r => r.data),
  create: (data) => api.post('/service-items', data).then(r => r.data),
  update: (id, data) => api.put(`/service-items/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/service-items/${id}`).then(r => r.data),
};

export const dailyScheduleApi = {
  getMine: (date) => api.get('/daily-schedule', { params: { date } }).then(r => r.data),
  getAgency: (date) => api.get('/daily-schedule/agency', { params: { date } }).then(r => r.data),
  add: (data) => api.post('/daily-schedule', data).then(r => r.data),
  remove: (id) => api.delete(`/daily-schedule/${id}`).then(r => r.data),
};

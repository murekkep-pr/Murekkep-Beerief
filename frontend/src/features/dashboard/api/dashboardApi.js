import api from '@/shared/api/axiosInstance';

export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats').then(r => r.data),
};

import api from '@/shared/api/axiosInstance';

export const reportApi = {
  getStats: (params) => api.get('/reports/stats', { params }).then(r => r.data),
  downloadExcel: (params) =>
    api.get('/reports/excel', { params, responseType: 'blob' }).then(r => r.data),
  downloadClientPdf: (clientId, params) =>
    api.get(`/reports/client-pdf/${clientId}`, { params, responseType: 'blob' }).then(r => r.data),
};

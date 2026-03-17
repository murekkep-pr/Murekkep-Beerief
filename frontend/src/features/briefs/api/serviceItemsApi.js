import api from '@/shared/api/axiosInstance';

export const serviceItemsApi = {
  getAll: async (activeOnly = true) => {
    const response = await api.get(`/service-items?activeOnly=${activeOnly}`);
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/service-items/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/service-items', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/service-items/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/service-items/${id}`);
    return response.data;
  },

  exportExcel: async () => {
    const response = await api.get('/service-items/export-excel', {
      responseType: 'blob'
    });
    return response.data;
  },

  importExcel: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/service-items/import-excel', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }
};

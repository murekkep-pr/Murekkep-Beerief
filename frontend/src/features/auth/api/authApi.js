import api from '@/shared/api/axiosInstance';

export const authApi = {
  login: async (credentials) => {
    // API adresi backend'e göre şekillenecek, şimdilik mock formatında bırakıyoruz
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },
  
  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  resetPassword: async (email, token, newPassword) => {
    const response = await api.post('/auth/reset-password', { email, token, newPassword });
    return response.data;
  },
  
  changePassword: async (currentPassword, newPassword) => {
    const response = await api.post('/users/me/change-password', { currentPassword, newPassword });
    return response.data;
  }
};

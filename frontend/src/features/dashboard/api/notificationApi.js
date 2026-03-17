import api from '@/shared/api/axiosInstance';

export const notificationApi = {
  getAll: (params) => api.get('/notifications', { params }).then(r => r.data),
  getUnreadCount: () => api.get('/notifications/unread-count').then(r => r.data),
  markRead: (id) => api.patch(`/notifications/${id}/read`).then(r => r.data),
  markAllRead: () => api.patch('/notifications/read-all').then(r => r.data),
};

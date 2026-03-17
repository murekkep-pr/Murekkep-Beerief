import api from '@/shared/api/axiosInstance';

export const briefApi = {
  // Listeleme
  getAll: (params) => api.get('/briefs', { params }).then(r => r.data),
  getCompleted: (params) => api.get('/briefs/completed', { params }).then(r => r.data),
  getPendingApproval: () => api.get('/briefs/pending-approval').then(r => r.data),
  getMyTasks: () => api.get('/briefs/my-tasks').then(r => r.data),
  getById: (id) => api.get(`/briefs/${id}`).then(r => r.data),

  // CRUD
  create: (data) => api.post('/briefs', data).then(r => r.data),
  update: (id, data) => api.put(`/briefs/${id}`, data).then(r => r.data),
  delete: (id) => api.delete(`/briefs/${id}`).then(r => r.data),

  // Durum aksiyonları
  close: (id) => api.patch(`/briefs/${id}/close`).then(r => r.data),
  sendToClient: (id, isSent) => api.patch(`/briefs/${id}/send-to-client`, isSent).then(r => r.data),

  // Proje takımı
  addTeamMember: (briefId, data) => api.post(`/briefs/${briefId}/team`, data).then(r => r.data),
  removeTeamMember: (briefId, userId) => api.delete(`/briefs/${briefId}/team/${userId}`).then(r => r.data),
  completeMyWork: (briefId) => api.patch(`/briefs/${briefId}/team/complete`).then(r => r.data),

  // Revize
  addRevision: (briefId, data) => api.post(`/briefs/${briefId}/revisions`, data).then(r => r.data),
  deleteRevision: (briefId, revisionId) => api.delete(`/briefs/${briefId}/revisions/${revisionId}`).then(r => r.data),

  // Görevler
  addTask: (briefId, data) => api.post(`/briefs/${briefId}/tasks`, data).then(r => r.data),
  toggleTask: (briefId, taskId) => api.patch(`/briefs/${briefId}/tasks/${taskId}/toggle`).then(r => r.data),
  assignUserToTask: (briefId, taskId, data) => api.post(`/briefs/${briefId}/tasks/${taskId}/assignees`, data).then(r => r.data),

  // Yorum
  addComment: (briefId, data) => api.post(`/briefs/${briefId}/comments`, data).then(r => r.data),

  // Yaratıcı fikir
  addCreativeIdea: (briefId, data) => api.post(`/briefs/${briefId}/creative-ideas`, data).then(r => r.data),

  // Dosya yükleme
  uploadWorkFile: (briefId, formData) =>
    api.post(`/briefs/${briefId}/files/work`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data),
  uploadDefinitionDoc: (briefId, formData) =>
    api.post(`/briefs/${briefId}/files/definition`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data),
  uploadExampleWork: (briefId, formData) =>
    api.post(`/briefs/${briefId}/files/example`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data),
  uploadCreativeIdeaFile: (briefId, formData) =>
    api.post(`/briefs/${briefId}/files/creative-idea-file`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data),
  uploadRevisionFile: (briefId, formData) =>
    api.post(`/briefs/${briefId}/files/revision-file`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data),
  deleteWorkFile: (briefId, fileId) => api.delete(`/briefs/${briefId}/files/${fileId}`).then(r => r.data),

  // Metin yazarı alanı & AI
  updateCopywritingText: (briefId, text) => api.patch(`/briefs/${briefId}/copywriting`, { text }).then(r => r.data),
  getAiSuggestion: (data) => api.post('/briefs/ai-assist', data).then(r => r.data),
};

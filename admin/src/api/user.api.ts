import api from '@/lib/axios'

export const userApi = {
  getAll: (params?: { role?: string; page?: number; limit?: number; search?: string }) =>
    api.get('/users', { params }).then(r => r.data),

  getById: (id: string) => api.get(`/users/${id}`).then(r => r.data.user),

  createInstructor: (data: { name: string; email: string; password: string }) =>
    api.post('/users/instructor', data).then(r => r.data.user),

  toggleStatus: (id: string) => api.patch(`/users/${id}/toggle-status`).then(r => r.data.user),

  getLeaderboard: () => api.get('/users/leaderboard').then(r => r.data.users),
}

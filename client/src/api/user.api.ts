import api from '@/lib/axios'

export const userApi = {
  updateProfile: (data: { name?: string; language?: string }) =>
    api.put('/users/profile', data).then(r => r.data.user),

  getLeaderboard: () =>
    api.get('/users/leaderboard').then(r => r.data.users),
}

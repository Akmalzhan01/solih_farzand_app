import api from '@/lib/axios'

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }).then(r => r.data),

  getMe: () => api.get('/auth/me').then(r => r.data.user),
}

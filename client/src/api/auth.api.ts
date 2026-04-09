import api from '@/lib/axios'

export const authApi = {
  register: (data: { name: string; email: string; password: string; language: string }) =>
    api.post('/auth/register', data).then(r => r.data),

  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }).then(r => r.data),

  getMe: () => api.get('/auth/me').then(r => r.data.user),
}

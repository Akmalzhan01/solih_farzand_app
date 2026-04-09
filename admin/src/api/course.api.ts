import api from '@/lib/axios'

export const courseApi = {
  getAll: (params?: { category?: string; level?: string; page?: number; search?: string }) =>
    api.get('/courses', { params }),

  getManage: () => api.get('/courses/manage').then(r => r.data),

  getBySlug: (slug: string) => api.get(`/courses/slug/${slug}`).then(r => r.data.course),

  create: (data: FormData) =>
    api.post('/courses', data),

  update: (id: string, data: FormData) =>
    api.put(`/courses/${id}`, data),

  delete: (id: string) => api.delete(`/courses/${id}`),

  // Bo'limlar
  getUnits: (courseId: string) =>
    api.get(`/courses/${courseId}/units`).then(r => r.data.units),

  createUnit: (courseId: string, data: object) =>
    api.post(`/courses/${courseId}/units`, data).then(r => r.data.unit),

  updateUnit: (id: string, data: object) =>
    api.put(`/units/${id}`, data).then(r => r.data.unit),

  deleteUnit: (id: string) => api.delete(`/units/${id}`),
}

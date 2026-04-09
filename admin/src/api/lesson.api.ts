import api from '@/lib/axios'

export const lessonApi = {
  getByUnit: (unitId: string) =>
    api.get(`/units/${unitId}/lessons`).then(r => r.data.lessons),

  getById: (id: string) => api.get(`/lessons/${id}`).then(r => r.data.lesson),

  create: (unitId: string, data: FormData) =>
    api.post(`/units/${unitId}/lessons`, data).then(r => r.data.lesson),

  update: (id: string, data: FormData) =>
    api.put(`/lessons/${id}`, data).then(r => r.data.lesson),

  delete: (id: string) => api.delete(`/lessons/${id}`),

  // Mashqlar
  getExercises: (lessonId: string) =>
    api.get(`/lessons/${lessonId}/exercises`).then(r => r.data.exercises),

  createExercise: (lessonId: string, data: object) =>
    api.post(`/lessons/${lessonId}/exercises`, data),

  updateExercise: (id: string, data: object) => api.put(`/exercises/${id}`, data),

  deleteExercise: (id: string) => api.delete(`/exercises/${id}`),
}

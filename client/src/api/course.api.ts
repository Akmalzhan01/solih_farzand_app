import api from '@/lib/axios'

export const courseApi = {
  getAll: (params?: { category?: string; level?: string; page?: number; search?: string }) =>
    api.get('/courses', { params }).then(r => r.data),

  getBySlug: (slug: string) =>
    api.get(`/courses/slug/${slug}`).then(r => r.data.course),

  getUnits: (courseId: string) =>
    api.get(`/courses/${courseId}/units`).then(r => r.data.units),

  getLessonsByUnit: (unitId: string) =>
    api.get(`/units/${unitId}/lessons`).then(r => r.data.lessons),

  getLessonById: (id: string) =>
    api.get(`/lessons/${id}`).then(r => r.data.lesson),

  getExercises: (lessonId: string) =>
    api.get(`/lessons/${lessonId}/exercises`).then(r => r.data.exercises),

  getPrevLesson: (lessonId: string) =>
    api.get(`/lessons/${lessonId}/prev`).then(r => r.data.prevLessonId as string | null),
}

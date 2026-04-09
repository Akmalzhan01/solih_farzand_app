import api from '@/lib/axios'

export const enrollmentApi = {
  getCourseStudents: (courseId: string) => api.get(`/enrollments/course/${courseId}`),

  addNote: (progressId: string, data: { instructorNote?: string; instructorScore?: number }) =>
    api.patch(`/enrollments/lesson-progress/${progressId}/note`, data),
}

import api from '@/lib/axios'

export const enrollmentApi = {
  enroll: (courseId: string) =>
    api.post(`/enrollments/${courseId}`).then(r => r.data),

  getMyEnrollments: () =>
    api.get('/enrollments/my').then(r => r.data.enrollments),

  completeLesson: (lessonId: string, data: { score?: number; maxScore?: number }) =>
    api.post(`/enrollments/complete-lesson/${lessonId}`, data).then(r => r.data),

  getCourseProgress: (courseId: string) =>
    api.get(`/enrollments/progress/${courseId}`).then(r => r.data.completedLessonIds as string[]),
}

import { Router } from 'express';
import {
  enrollCourse,
  getMyEnrollments,
  getCourseStudents,
  completeLesson,
  getCourseProgress,
  addInstructorNote,
} from '../controllers/enrollment.controller';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.post('/:courseId', protect, authorize('student'), enrollCourse);
router.get('/my', protect, authorize('student'), getMyEnrollments);
router.get('/course/:courseId', protect, authorize('admin', 'instructor'), getCourseStudents);
router.post('/complete-lesson/:lessonId', protect, authorize('student'), completeLesson);
router.get('/progress/:courseId', protect, authorize('student'), getCourseProgress);
router.patch('/lesson-progress/:progressId/note', protect, authorize('admin', 'instructor'), addInstructorNote);

export default router;

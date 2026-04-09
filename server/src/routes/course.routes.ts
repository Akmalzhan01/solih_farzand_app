import { Router } from 'express';
import {
  getAllCourses,
  getManageCourses,
  getCourseBySlug,
  createCourse,
  updateCourse,
  deleteCourse,
} from '../controllers/course.controller';
import { getUnitsByCourse, createUnit } from '../controllers/unit.controller';
import { protect, authorize } from '../middleware/auth';
import { uploadImage } from '../middleware/upload';

const router = Router();

// Ochiq (autentifikatsiya shart emas)
router.get('/', getAllCourses);
router.get('/slug/:slug', getCourseBySlug);

// Admin/Instructor
router.get('/manage', protect, authorize('admin', 'instructor'), getManageCourses);
router.post('/', protect, authorize('admin', 'instructor'), uploadImage.single('thumbnail'), createCourse);
router.put('/:id', protect, authorize('admin', 'instructor'), uploadImage.single('thumbnail'), updateCourse);
router.delete('/:id', protect, authorize('admin'), deleteCourse);

// Bo'limlar (course ichida)
router.get('/:courseId/units', getUnitsByCourse);
router.post('/:courseId/units', protect, authorize('admin', 'instructor'), createUnit);

export default router;

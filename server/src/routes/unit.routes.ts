import { Router } from 'express';
import { updateUnit, deleteUnit } from '../controllers/unit.controller';
import { getLessonsByUnit, createLesson } from '../controllers/lesson.controller';
import { protect, authorize } from '../middleware/auth';
import { uploadVideo } from '../middleware/upload';

const router = Router();

router.put('/:id', protect, authorize('admin', 'instructor'), updateUnit);
router.delete('/:id', protect, authorize('admin', 'instructor'), deleteUnit);

// Darslar (unit ichida)
router.get('/:unitId/lessons', getLessonsByUnit);
router.post('/:unitId/lessons', protect, authorize('admin', 'instructor'), uploadVideo.single('video'), createLesson);

export default router;

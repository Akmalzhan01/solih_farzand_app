import { Router } from 'express';
import { getLessonById, getPrevLesson, updateLesson, deleteLesson } from '../controllers/lesson.controller';
import { getExercisesByLesson, createExercise } from '../controllers/exercise.controller';
import { protect, authorize } from '../middleware/auth';
import { uploadVideo } from '../middleware/upload';

const router = Router();

router.get('/:id/prev', protect, getPrevLesson);
router.get('/:id', protect, getLessonById);
router.put('/:id', protect, authorize('admin', 'instructor'), uploadVideo.single('video'), updateLesson);
router.delete('/:id', protect, authorize('admin', 'instructor'), deleteLesson);

// Mashqlar (lesson ichida)
router.get('/:lessonId/exercises', protect, getExercisesByLesson);
router.post('/:lessonId/exercises', protect, authorize('admin', 'instructor'), createExercise);

export default router;

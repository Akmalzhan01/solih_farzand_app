import { Router } from 'express';
import { updateExercise, deleteExercise } from '../controllers/exercise.controller';
import { protect, authorize } from '../middleware/auth';

const router = Router();

router.put('/:id', protect, authorize('admin', 'instructor'), updateExercise);
router.delete('/:id', protect, authorize('admin', 'instructor'), deleteExercise);

export default router;

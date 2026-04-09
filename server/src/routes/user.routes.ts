import { Router } from 'express';
import {
  getAllUsers,
  getUserById,
  createInstructor,
  updateProfile,
  toggleUserStatus,
  getLeaderboard,
} from '../controllers/user.controller';
import { protect, authorize } from '../middleware/auth';
import { uploadAvatar } from '../middleware/upload';

const router = Router();

router.get('/leaderboard', getLeaderboard);
router.get('/', protect, authorize('admin'), getAllUsers);
router.get('/:id', protect, authorize('admin', 'instructor'), getUserById);
router.post('/instructor', protect, authorize('admin'), createInstructor);
router.put('/profile', protect, uploadAvatar.single('avatar'), updateProfile);
router.patch('/:id/toggle-status', protect, authorize('admin'), toggleUserStatus);

export default router;

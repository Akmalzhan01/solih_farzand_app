import { Response } from 'express';
import User from '../models/User';
import { v2 as cloudinary } from 'cloudinary';
import { uploadToCloudinary } from '../middleware/upload';
import { AuthRequest } from '../middleware/auth';

// @desc  Barcha foydalanuvchilar (admin)
// @route GET /api/users
export const getAllUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { role, page = 1, limit = 20, search } = req.query;

    const filter: Record<string, unknown> = {};
    if (role) filter.role = role;
    if (search) filter.name = { $regex: search, $options: 'i' };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(filter);
    const users = await User.find(filter).skip(skip).limit(Number(limit)).sort({ createdAt: -1 });

    res.json({ success: true, total, page: Number(page), users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Foydalanuvchini olish
// @route GET /api/users/:id
export const getUserById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404).json({ success: false, message: 'Foydalanuvchi topilmadi.' });
      return;
    }
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Instructor qo'shish (admin)
// @route POST /api/users/instructor
export const createInstructor = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, email, password, language } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      res.status(400).json({ success: false, message: 'Bu email allaqachon mavjud.' });
      return;
    }

    const instructor = await User.create({ name, email, password, language, role: 'instructor' });
    res.status(201).json({ success: true, user: instructor });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Foydalanuvchi profilini yangilash
// @route PUT /api/users/profile
export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, language } = req.body;
    const update: Record<string, unknown> = {};
    if (name) update.name = name;
    if (language) update.language = language;

    // Avatar yuklangan bo'lsa
    if (req.file) {
      if (req.user?.avatarPublicId) {
        await cloudinary.uploader.destroy(req.user.avatarPublicId)
      }
      const result = await uploadToCloudinary(req.file.buffer, {
        folder: 'solih_farzand/avatars',
        transformation: [{ width: 200, height: 200, crop: 'fill', gravity: 'face' }],
      })
      update.avatar = result.secure_url
      update.avatarPublicId = result.public_id
    }

    const user = await User.findByIdAndUpdate(req.user?._id, update, { new: true });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Foydalanuvchini bloklash/faollashtirish (admin)
// @route PATCH /api/users/:id/toggle-status
export const toggleUserStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404).json({ success: false, message: 'Foydalanuvchi topilmadi.' });
      return;
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({ success: true, message: `Foydalanuvchi ${user.isActive ? 'faollashtirildi' : 'bloklandi'}.`, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Leaderboard (top 50 XP bo'yicha)
// @route GET /api/users/leaderboard
export const getLeaderboard = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const users = await User.find({ role: 'student', isActive: true })
      .select('name avatar xp streak')
      .sort({ xp: -1 })
      .limit(50);

    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

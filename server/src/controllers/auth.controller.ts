import { Request, Response } from 'express';
import User from '../models/User';
import { generateToken } from '../utils/jwt';
import { AuthRequest } from '../middleware/auth';

// @desc  Ro'yxatdan o'tish (faqat student)
// @route POST /api/auth/register
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, language } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({ success: false, message: 'Bu email allaqachon ro\'yxatdan o\'tgan.' });
      return;
    }

    const user = await User.create({ name, email, password, language, role: 'student' });
    const token = generateToken(user);

    res.status(201).json({ success: true, token, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Kirish
// @route POST /api/auth/login
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      res.status(401).json({ success: false, message: 'Email yoki parol noto\'g\'ri.' });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({ success: false, message: 'Hisobingiz bloklangan.' });
      return;
    }

    const token = generateToken(user);
    res.json({ success: true, token, user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Joriy foydalanuvchini olish
// @route GET /api/auth/me
export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  res.json({ success: true, user: req.user });
};

import { Request, Response } from 'express';
import Unit from '../models/Unit';
import Course from '../models/Course';
import { AuthRequest } from '../middleware/auth';

// @desc  Kurs bo'limlari
// @route GET /api/courses/:courseId/units
export const getUnitsByCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const units = await Unit.find({ course: req.params.courseId }).sort({ order: 1 });
    res.json({ success: true, units });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Bo'lim yaratish
// @route POST /api/courses/:courseId/units
export const createUnit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      res.status(404).json({ success: false, message: 'Kurs topilmadi.' });
      return;
    }

    if (req.user?.role === 'instructor' && course.instructor.toString() !== req.user._id?.toString()) {
      res.status(403).json({ success: false, message: 'Ruxsat yo\'q.' });
      return;
    }

    const { title, description, order } = req.body;

    const unit = await Unit.create({
      course: req.params.courseId,
      title: typeof title === 'string' ? JSON.parse(title) : title,
      description: description
        ? (typeof description === 'string' ? JSON.parse(description) : description)
        : { uz: '', ru: '', ky: '' },
      order,
    });

    res.status(201).json({ success: true, unit });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Bo'limni yangilash
// @route PUT /api/units/:id
export const updateUnit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const unit = await Unit.findById(req.params.id);
    if (!unit) {
      res.status(404).json({ success: false, message: 'Bo\'lim topilmadi.' });
      return;
    }

    const { title, description, order, isPublished } = req.body;
    if (title) unit.title = typeof title === 'string' ? JSON.parse(title) : title;
    if (description) unit.description = typeof description === 'string' ? JSON.parse(description) : description;
    if (order !== undefined) unit.order = order;
    if (isPublished !== undefined) unit.isPublished = isPublished;

    await unit.save();
    res.json({ success: true, unit });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Bo'limni o'chirish
// @route DELETE /api/units/:id
export const deleteUnit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const unit = await Unit.findByIdAndDelete(req.params.id);
    if (!unit) {
      res.status(404).json({ success: false, message: 'Bo\'lim topilmadi.' });
      return;
    }
    res.json({ success: true, message: 'Bo\'lim o\'chirildi.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

import { Request, Response } from 'express';
import Exercise from '../models/Exercise';
import { AuthRequest } from '../middleware/auth';

// @desc  Dars mashqlari
// @route GET /api/lessons/:lessonId/exercises
export const getExercisesByLesson = async (req: Request, res: Response): Promise<void> => {
  try {
    const exercises = await Exercise.find({ lesson: req.params.lessonId }).sort({ order: 1 });
    res.json({ success: true, exercises });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Mashq yaratish
// @route POST /api/lessons/:lessonId/exercises
export const createExercise = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { type, question, options, pairs, explanation, points, order } = req.body;

    const exercise = await Exercise.create({
      lesson: req.params.lessonId,
      type,
      question,
      options: options || [],
      pairs: pairs || [],
      explanation: explanation || undefined,
      points: points || 5,
      order: order || 1,
    });

    res.status(201).json({ success: true, exercise });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Mashq yangilash
// @route PUT /api/exercises/:id
export const updateExercise = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const exercise = await Exercise.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!exercise) {
      res.status(404).json({ success: false, message: 'Mashq topilmadi.' });
      return;
    }
    res.json({ success: true, exercise });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Mashq o'chirish
// @route DELETE /api/exercises/:id
export const deleteExercise = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const exercise = await Exercise.findByIdAndDelete(req.params.id);
    if (!exercise) {
      res.status(404).json({ success: false, message: 'Mashq topilmadi.' });
      return;
    }
    res.json({ success: true, message: 'Mashq o\'chirildi.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

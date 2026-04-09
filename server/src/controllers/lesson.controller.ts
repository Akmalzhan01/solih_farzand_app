import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Lesson from '../models/Lesson';
import Unit from '../models/Unit';
import Course from '../models/Course';
import { v2 as cloudinary } from 'cloudinary';
import { uploadToCloudinary } from '../middleware/upload';
import { AuthRequest } from '../middleware/auth';

const recalculateCourseXp = async (courseId: string): Promise<void> => {
  const result = await Lesson.aggregate([
    { $match: { course: new mongoose.Types.ObjectId(courseId) } },
    { $group: { _id: null, total: { $sum: '$xpReward' } } },
  ]);
  const totalXp = result[0]?.total ?? 0;
  await Course.findByIdAndUpdate(courseId, { totalXp });
};

const extractYoutubeId = (url: string): string | null => {
  const regex = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/;
  const match = url.match(regex);
  return match ? match[1] : null;
};

// @desc  Bo'lim darslari
// @route GET /api/units/:unitId/lessons
export const getLessonsByUnit = async (req: Request, res: Response): Promise<void> => {
  try {
    const lessons = await Lesson.find({ unit: req.params.unitId }).sort({ order: 1 });
    res.json({ success: true, lessons });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Bitta dars
// @route GET /api/lessons/:id
export const getLessonById = async (req: Request, res: Response): Promise<void> => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      res.status(404).json({ success: false, message: 'Dars topilmadi.' });
      return;
    }
    res.json({ success: true, lesson });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Oldingi dars ID (ketma-ket qulflar uchun)
// @route GET /api/lessons/:id/prev
export const getPrevLesson = async (req: Request, res: Response): Promise<void> => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      res.status(404).json({ success: false, message: 'Dars topilmadi.' });
      return;
    }

    // Xuddi shu unitda, tartib raqami kichikroq bo'lgan oxirgi dars
    const prevInUnit = await Lesson.findOne({
      unit: lesson.unit,
      order: { $lt: lesson.order },
      isPublished: true,
    }).sort({ order: -1 });

    if (prevInUnit) {
      res.json({ success: true, prevLessonId: prevInUnit._id.toString() });
      return;
    }

    // Oldingi unitni topish
    const currentUnit = await Unit.findById(lesson.unit);
    if (!currentUnit) {
      res.json({ success: true, prevLessonId: null });
      return;
    }

    const prevUnit = await Unit.findOne({
      course: currentUnit.course,
      order: { $lt: currentUnit.order },
    }).sort({ order: -1 });

    if (!prevUnit) {
      res.json({ success: true, prevLessonId: null });
      return;
    }

    // Oldingi unitning oxirgi darsi
    const lastInPrevUnit = await Lesson.findOne({
      unit: prevUnit._id,
      isPublished: true,
    }).sort({ order: -1 });

    res.json({ success: true, prevLessonId: lastInPrevUnit ? lastInPrevUnit._id.toString() : null });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Dars yaratish
// @route POST /api/units/:unitId/lessons
export const createLesson = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, type, youtubeUrl, content, order, xpReward, duration, courseId } = req.body;

    const lessonData: Record<string, unknown> = {
      unit: req.params.unitId,
      course: courseId,
      title: JSON.parse(title),
      description: description ? JSON.parse(description) : undefined,
      type,
      order,
      xpReward: xpReward || 10,
      duration,
    };

    if (youtubeUrl) {
      lessonData.youtubeUrl = youtubeUrl;
      lessonData.youtubeVideoId = extractYoutubeId(youtubeUrl);
    }

    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer, {
        folder: 'solih_farzand/videos',
        resource_type: 'video',
      });
      lessonData.cloudinaryUrl = result.secure_url;
      lessonData.cloudinaryPublicId = result.public_id;
    }

    if (content) lessonData.content = JSON.parse(content);

    const lesson = await Lesson.create(lessonData);
    await recalculateCourseXp(courseId);
    res.status(201).json({ success: true, lesson });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Dars yangilash
// @route PUT /api/lessons/:id
export const updateLesson = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      res.status(404).json({ success: false, message: 'Dars topilmadi.' });
      return;
    }

    const { title, description, type, youtubeUrl, content, order, xpReward, duration, isPublished } = req.body;

    if (title) lesson.title = JSON.parse(title);
    if (description) lesson.description = JSON.parse(description);
    if (type) lesson.type = type;
    if (order !== undefined) lesson.order = order;
    if (xpReward !== undefined) lesson.xpReward = xpReward;
    if (duration !== undefined) lesson.duration = duration;
    if (isPublished !== undefined) lesson.isPublished = isPublished;
    if (content) lesson.content = JSON.parse(content);

    if (youtubeUrl) {
      lesson.youtubeUrl = youtubeUrl;
      lesson.youtubeVideoId = extractYoutubeId(youtubeUrl) || undefined;
    }

    if (req.file) {
      if (lesson.cloudinaryPublicId) {
        await cloudinary.uploader.destroy(lesson.cloudinaryPublicId, { resource_type: 'video' });
      }
      const result = await uploadToCloudinary(req.file.buffer, {
        folder: 'solih_farzand/videos',
        resource_type: 'video',
      });
      lesson.cloudinaryUrl = result.secure_url;
      lesson.cloudinaryPublicId = result.public_id;
    }

    await lesson.save();
    await recalculateCourseXp(lesson.course.toString());
    res.json({ success: true, lesson });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Dars o'chirish
// @route DELETE /api/lessons/:id
export const deleteLesson = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      res.status(404).json({ success: false, message: 'Dars topilmadi.' });
      return;
    }

    if (lesson.cloudinaryPublicId) {
      await cloudinary.uploader.destroy(lesson.cloudinaryPublicId, { resource_type: 'video' });
    }

    const courseId = lesson.course.toString();
    await lesson.deleteOne();
    await recalculateCourseXp(courseId);
    res.json({ success: true, message: 'Dars o\'chirildi.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

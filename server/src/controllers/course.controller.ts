import { Request, Response } from 'express';
import slugify from 'slugify';
import Course from '../models/Course';
import { v2 as cloudinary } from 'cloudinary';
import { uploadToCloudinary } from '../middleware/upload';
import { AuthRequest } from '../middleware/auth';

// @desc  Barcha kurslar
// @route GET /api/courses
export const getAllCourses = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, level, page = 1, limit = 12, search } = req.query;

    const filter: Record<string, unknown> = { isPublished: true };
    if (category) filter.category = category;
    if (level) filter.level = level;
    if (search) {
      filter.$or = [
        { 'title.uz': { $regex: search, $options: 'i' } },
        { 'title.ru': { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Course.countDocuments(filter);
    const courses = await Course.find(filter)
      .populate('instructor', 'name avatar')
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.json({ success: true, total, page: Number(page), courses });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Admin/Instructor uchun barcha kurslar (publish bo'lmaganlar ham)
// @route GET /api/courses/manage
export const getManageCourses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const filter: Record<string, unknown> = {};
    if (req.user?.role === 'instructor') filter.instructor = req.user._id;

    const courses = await Course.find(filter)
      .populate('instructor', 'name avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, courses });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Bitta kurs
// @route GET /api/courses/slug/:slug
export const getCourseBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const course = await Course.findOne({ slug: req.params.slug }).populate('instructor', 'name avatar');
    if (!course) {
      res.status(404).json({ success: false, message: 'Kurs topilmadi.' });
      return;
    }
    res.json({ success: true, course });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Kurs yaratish (admin/instructor)
// @route POST /api/courses
export const createCourse = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, category, level, instructor } = req.body;

    const parsedTitle = JSON.parse(title);
    const baseSlug = slugify(parsedTitle.uz, { lower: true, strict: true });
    const slugExists = await Course.findOne({ slug: baseSlug });
    const slug = slugExists ? `${baseSlug}-${Date.now()}` : baseSlug;

    const courseData: Record<string, unknown> = {
      title: parsedTitle,
      description: JSON.parse(description),
      category,
      level,
      slug,
      instructor: instructor || req.user?._id,
    };

    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer, {
        folder: 'solih_farzand/images',
        transformation: [{ width: 800, height: 600, crop: 'limit' }],
      });
      courseData.thumbnail = result.secure_url;
      courseData.thumbnailPublicId = result.public_id;
    }

    const course = await Course.create(courseData);
    res.status(201).json({ success: true, course });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Server xatosi.'
    res.status(500).json({ success: false, message: 'Server xatosi.', error: message });
  }
};

// @desc  Kurs yangilash
// @route PUT /api/courses/:id
export const updateCourse = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      res.status(404).json({ success: false, message: 'Kurs topilmadi.' });
      return;
    }

    if (req.user?.role === 'instructor' && course.instructor.toString() !== req.user._id?.toString()) {
      res.status(403).json({ success: false, message: 'Ruxsat yo\'q.' });
      return;
    }

    const { title, description, category, level, isPublished } = req.body;
    if (title) course.title = JSON.parse(title);
    if (description) course.description = JSON.parse(description);
    if (category) course.category = category;
    if (level) course.level = level;
    if (isPublished !== undefined) course.isPublished = isPublished === 'true';

    if (req.file) {
      if (course.thumbnailPublicId) await cloudinary.uploader.destroy(course.thumbnailPublicId);
      const result = await uploadToCloudinary(req.file.buffer, {
        folder: 'solih_farzand/images',
        transformation: [{ width: 800, height: 600, crop: 'limit' }],
      });
      course.thumbnail = result.secure_url;
      course.thumbnailPublicId = result.public_id;
    }

    await course.save();
    res.json({ success: true, course });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)
    console.error('[updateCourse]', msg, error)
    res.status(500).json({ success: false, message: msg })
  }
};

// @desc  Kurs o'chirish (faqat admin)
// @route DELETE /api/courses/:id
export const deleteCourse = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      res.status(404).json({ success: false, message: 'Kurs topilmadi.' });
      return;
    }

    if (course.thumbnailPublicId) await cloudinary.uploader.destroy(course.thumbnailPublicId);
    await course.deleteOne();

    res.json({ success: true, message: 'Kurs o\'chirildi.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

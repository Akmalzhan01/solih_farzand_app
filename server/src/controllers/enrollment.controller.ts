import { Response } from 'express';
import Enrollment from '../models/Enrollment';
import Course from '../models/Course';
import Lesson from '../models/Lesson';
import LessonProgress from '../models/LessonProgress';
import Certificate from '../models/Certificate';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';

// @desc  Kursga yozilish
// @route POST /api/enrollments/:courseId
export const enrollCourse = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course || !course.isPublished) {
      res.status(404).json({ success: false, message: 'Kurs topilmadi.' });
      return;
    }

    const existing = await Enrollment.findOne({ student: req.user?._id, course: req.params.courseId });
    if (existing) {
      res.status(400).json({ success: false, message: 'Siz allaqachon bu kursga yozilgansiz.' });
      return;
    }

    const enrollment = await Enrollment.create({ student: req.user?._id, course: req.params.courseId });
    res.status(201).json({ success: true, enrollment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Mening kurslarim
// @route GET /api/enrollments/my
export const getMyEnrollments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const enrollments = await Enrollment.find({ student: req.user?._id })
      .populate('course', 'title thumbnail slug category level totalXp')
      .sort({ enrolledAt: -1 });

    res.json({ success: true, enrollments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Kurs studentlari (instructor/admin)
// @route GET /api/enrollments/course/:courseId
export const getCourseStudents = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const enrollments = await Enrollment.find({ course: req.params.courseId })
      .populate('student', 'name email avatar xp streak')
      .sort({ enrolledAt: -1 });

    res.json({ success: true, enrollments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Dars yakunlash va XP berish
// @route POST /api/enrollments/complete-lesson/:lessonId
export const completeLesson = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { score, maxScore } = req.body;
    const lesson = await Lesson.findById(req.params.lessonId);
    if (!lesson) {
      res.status(404).json({ success: false, message: 'Dars topilmadi.' });
      return;
    }

    let progress = await LessonProgress.findOne({ student: req.user?._id, lesson: lesson._id });

    if (!progress) {
      progress = new LessonProgress({
        student: req.user?._id,
        lesson: lesson._id,
        course: lesson.course,
      });
    }

    progress.attempts += 1;
    progress.score = score || 0;
    progress.maxScore = maxScore || 0;

    // Birinchi marta yakunlash - XP berish
    const isFirstCompletion = !progress.completed;
    if (!progress.completed) {
      progress.completed = true;
      progress.completedAt = new Date();
      progress.xpEarned = lesson.xpReward;
    }

    await progress.save();

    // XP va streak yangilash
    let newProgressPercent = 0;
    if (isFirstCompletion) {
      await updateUserXpAndStreak(req.user?._id?.toString() as string, lesson.xpReward);
      newProgressPercent = await updateCourseProgress(req.user?._id?.toString() as string, lesson.course.toString());
    }

    res.json({ success: true, progress, xpEarned: isFirstCompletion ? lesson.xpReward : 0, courseProgress: newProgressPercent });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Student kurs progressi (completed lesson IDs)
// @route GET /api/enrollments/progress/:courseId
export const getCourseProgress = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const completed = await LessonProgress.find({
      student: req.user?._id,
      course: req.params.courseId,
      completed: true,
    }).select('lesson');

    const completedLessonIds = completed.map(p => p.lesson.toString());
    res.json({ success: true, completedLessonIds });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// @desc  Instructor: student darsiga izoh/ball qo'yish
// @route PATCH /api/enrollments/lesson-progress/:progressId/note
export const addInstructorNote = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { instructorNote, instructorScore } = req.body;

    const progress = await LessonProgress.findByIdAndUpdate(
      req.params.progressId,
      { instructorNote, instructorScore },
      { new: true }
    ).populate('student', 'name avatar');

    if (!progress) {
      res.status(404).json({ success: false, message: 'Progress topilmadi.' });
      return;
    }

    res.json({ success: true, progress });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server xatosi.', error });
  }
};

// XP va streak yangilash
const updateUserXpAndStreak = async (userId: string, xp: number): Promise<void> => {
  const user = await User.findById(userId);
  if (!user) return;

  user.xp += xp;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const lastActive = user.streak.lastActiveDate ? new Date(user.streak.lastActiveDate) : null;

  if (lastActive) {
    lastActive.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      // Ketma-ket kun
      user.streak.current += 1;
      if (user.streak.current > user.streak.longest) {
        user.streak.longest = user.streak.current;
      }
    } else if (diffDays > 1) {
      // Streak uzildi
      user.streak.current = 1;
    }
    // diffDays === 0 bo'lsa - bugun allaqachon o'qigan, streak o'zgarmaydi
  } else {
    user.streak.current = 1;
    user.streak.longest = 1;
  }

  user.streak.lastActiveDate = today;
  await user.save();
};

// Kurs progressini yangilash
const updateCourseProgress = async (studentId: string, courseId: string): Promise<number> => {
  const totalLessons = await Lesson.countDocuments({ course: courseId });
  const completedLessons = await LessonProgress.countDocuments({
    student: studentId,
    course: courseId,
    completed: true,
  });

  const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const enrollment = await Enrollment.findOneAndUpdate(
    { student: studentId, course: courseId },
    { progress: progressPercent },
    { new: true }
  );

  // Kurs yakunlandi - sertifikat berish
  if (progressPercent === 100 && enrollment && !enrollment.isCompleted) {
    enrollment.isCompleted = true;
    enrollment.completedAt = new Date();
    await enrollment.save();
    await issueCertificate(studentId, courseId);
  }

  return progressPercent;
};

// Sertifikat berish
const issueCertificate = async (studentId: string, courseId: string): Promise<void> => {
  const existing = await Certificate.findOne({ student: studentId, course: courseId });
  if (existing) return;

  const certNumber = `SF-${Date.now()}-${studentId.slice(-4).toUpperCase()}`;

  await Certificate.create({
    student: studentId,
    course: courseId,
    certificateUrl: '', // keyinchalik PDF generatsiya qilinadi
    certificatePublicId: '',
    certificateNumber: certNumber,
  });
};

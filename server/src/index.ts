import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db';
import './config/cloudinary'; // Cloudinary sozlamalarini yuklash
import Course from './models/Course';
import Lesson from './models/Lesson';

// Routes
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import courseRoutes from './routes/course.routes';
import unitRoutes from './routes/unit.routes';
import lessonRoutes from './routes/lesson.routes';
import exerciseRoutes from './routes/exercise.routes';
import enrollmentRoutes from './routes/enrollment.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// MongoDB ulanish
connectDB();

// Middleware
app.use(cors({
  origin: [
    process.env.CLIENT_URL || 'http://localhost:3000',
    process.env.ADMIN_URL || 'http://localhost:3001',
    process.env.INSTRUCTOR_URL || 'http://localhost:3002',
  ],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'OK', message: 'Solih Farzand server ishlayapti!' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/units', unitRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/exercises', exerciseRoutes);
app.use('/api/enrollments', enrollmentRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route topilmadi.' });
});

app.listen(PORT, async () => {
  console.log(`Server ${PORT}-portda ishlamoqda (${process.env.NODE_ENV})`);
  // Barcha kurslar totalXp ni bir marta qayta hisoblash
  try {
    const courses = await Course.find({});
    for (const course of courses) {
      const result = await Lesson.aggregate([
        { $match: { course: new mongoose.Types.ObjectId(course._id.toString()) } },
        { $group: { _id: null, total: { $sum: '$xpReward' } } },
      ]);
      const totalXp = result[0]?.total ?? 0;
      if (course.totalXp !== totalXp) {
        await Course.findByIdAndUpdate(course._id, { totalXp });
      }
    }
    console.log(`✅ ${courses.length} ta kurs totalXp yangilandi`);
  } catch (e) {
    console.error('totalXp yangilashda xato:', e);
  }
});

export default app;

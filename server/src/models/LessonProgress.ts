import mongoose, { Document, Schema } from 'mongoose';

export interface ILessonProgress extends Document {
  student: mongoose.Types.ObjectId;
  lesson: mongoose.Types.ObjectId;
  course: mongoose.Types.ObjectId;
  completed: boolean;
  score: number;
  maxScore: number;
  attempts: number;
  xpEarned: number;
  // Instructor tomonidan
  instructorNote?: string;
  instructorScore?: number;
  completedAt?: Date;
}

const LessonProgressSchema = new Schema<ILessonProgress>(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    lesson: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    completed: { type: Boolean, default: false },
    score: { type: Number, default: 0 },
    maxScore: { type: Number, default: 0 },
    attempts: { type: Number, default: 0 },
    xpEarned: { type: Number, default: 0 },
    instructorNote: { type: String },
    instructorScore: { type: Number },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

LessonProgressSchema.index({ student: 1, lesson: 1 }, { unique: true });
LessonProgressSchema.index({ student: 1, course: 1 });

export default mongoose.model<ILessonProgress>('LessonProgress', LessonProgressSchema);

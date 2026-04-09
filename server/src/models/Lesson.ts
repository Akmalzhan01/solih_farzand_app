import mongoose, { Document, Schema } from 'mongoose';
import { ILocalizedText } from './Course';

export interface ILesson extends Document {
  unit: mongoose.Types.ObjectId;
  course: mongoose.Types.ObjectId;
  title: ILocalizedText;
  description: ILocalizedText;
  type: 'video' | 'quiz' | 'text' | 'mixed' | 'flashcard';
  // YouTube
  youtubeUrl?: string;
  youtubeVideoId?: string;
  // Cloudinary
  cloudinaryUrl?: string;
  cloudinaryPublicId?: string;
  // Matn darsi uchun
  content?: ILocalizedText;
  order: number;
  xpReward: number;
  duration?: number; // daqiqada
  isPublished: boolean;
}

const LocalizedTextSchema = {
  uz: { type: String, default: '' },
  ru: { type: String, default: '' },
  ky: { type: String, default: '' },
};

const LessonSchema = new Schema<ILesson>(
  {
    unit: { type: Schema.Types.ObjectId, ref: 'Unit', required: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    title: {
      uz: { type: String, required: true },
      ru: { type: String, required: true },
      ky: { type: String, required: true },
    },
    description: LocalizedTextSchema,
    type: { type: String, enum: ['video', 'quiz', 'text', 'mixed', 'flashcard'], required: true },
    youtubeUrl: { type: String },
    youtubeVideoId: { type: String },
    cloudinaryUrl: { type: String },
    cloudinaryPublicId: { type: String },
    content: LocalizedTextSchema,
    order: { type: Number, required: true, default: 1 },
    xpReward: { type: Number, default: 10 },
    duration: { type: Number },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

LessonSchema.index({ unit: 1, order: 1 });
LessonSchema.index({ course: 1 });

export default mongoose.model<ILesson>('Lesson', LessonSchema);

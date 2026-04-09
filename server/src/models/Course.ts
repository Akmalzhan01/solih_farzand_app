import mongoose, { Document, Schema } from 'mongoose';

export interface ILocalizedText {
  uz: string;
  ru: string;
  ky: string;
}

export interface ICourse extends Document {
  title: ILocalizedText;
  description: ILocalizedText;
  thumbnail?: string;
  thumbnailPublicId?: string;
  instructor: mongoose.Types.ObjectId;
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  isPublished: boolean;
  totalXp: number;
  slug: string;
  createdAt: Date;
}

const LocalizedTextSchema = {
  uz: { type: String, required: true },
  ru: { type: String, required: true },
  ky: { type: String, required: true },
};

const CourseSchema = new Schema<ICourse>(
  {
    title: LocalizedTextSchema,
    description: LocalizedTextSchema,
    thumbnail: { type: String },
    thumbnailPublicId: { type: String },
    instructor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    category: {
      type: String,
      required: true,
      enum: ['quron', 'hadis', 'fiqh', 'aqida', 'arabcha', 'tarix', 'axloq', 'boshqa'],
    },
    level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    isPublished: { type: Boolean, default: false },
    totalXp: { type: Number, default: 0 },
    slug: { type: String, unique: true },
  },
  { timestamps: true }
);

export default mongoose.model<ICourse>('Course', CourseSchema);

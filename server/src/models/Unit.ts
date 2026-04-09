import mongoose, { Document, Schema } from 'mongoose';
import { ILocalizedText } from './Course';

export interface IUnit extends Document {
  course: mongoose.Types.ObjectId;
  title: ILocalizedText;
  description: ILocalizedText;
  order: number;
  isPublished: boolean;
}

const LocalizedTextSchema = {
  uz: { type: String, default: '' },
  ru: { type: String, default: '' },
  ky: { type: String, default: '' },
};

const UnitSchema = new Schema<IUnit>(
  {
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    title: LocalizedTextSchema,
    description: LocalizedTextSchema,
    order: { type: Number, required: true, default: 1 },
    isPublished: { type: Boolean, default: false },
  },
  { timestamps: true }
);

UnitSchema.index({ course: 1, order: 1 });

export default mongoose.model<IUnit>('Unit', UnitSchema);

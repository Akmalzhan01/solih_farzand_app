import mongoose, { Document, Schema } from 'mongoose';
import { ILocalizedText } from './Course';

interface IOption {
  text: ILocalizedText;
  isCorrect: boolean;
}

interface IMatchPair {
  left: ILocalizedText;
  right: ILocalizedText;
}

export interface IExercise extends Document {
  lesson: mongoose.Types.ObjectId;
  type: 'multiple_choice' | 'fill_blank' | 'true_false' | 'flashcard' | 'matching';
  question: ILocalizedText;
  options: IOption[];
  pairs: IMatchPair[];
  explanation?: ILocalizedText;
  points: number;
  order: number;
}

const LocalizedTextSchema = {
  uz: { type: String, default: '' },
  ru: { type: String, default: '' },
  ky: { type: String, default: '' },
};

const ExerciseSchema = new Schema<IExercise>(
  {
    lesson: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
    type: {
      type: String,
      enum: ['multiple_choice', 'fill_blank', 'true_false', 'flashcard', 'matching'],
      required: true,
    },
    question: {
      uz: { type: String, required: true },
      ru: { type: String, default: '' },
      ky: { type: String, default: '' },
    },
    options: [
      {
        text: LocalizedTextSchema,
        isCorrect: { type: Boolean, required: true },
      },
    ],
    pairs: [
      {
        left: LocalizedTextSchema,
        right: LocalizedTextSchema,
      },
    ],
    explanation: LocalizedTextSchema,
    points: { type: Number, default: 5 },
    order: { type: Number, default: 1 },
  },
  { timestamps: true }
);

ExerciseSchema.index({ lesson: 1, order: 1 });

export default mongoose.model<IExercise>('Exercise', ExerciseSchema);

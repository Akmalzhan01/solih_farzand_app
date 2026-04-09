import mongoose, { Document, Schema } from 'mongoose';

export interface ICertificate extends Document {
  student: mongoose.Types.ObjectId;
  course: mongoose.Types.ObjectId;
  certificateUrl: string;
  certificatePublicId: string;
  certificateNumber: string;
  issuedAt: Date;
}

const CertificateSchema = new Schema<ICertificate>(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    certificateUrl: { type: String, required: true },
    certificatePublicId: { type: String, required: true },
    certificateNumber: { type: String, required: true, unique: true },
    issuedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

CertificateSchema.index({ student: 1, course: 1 }, { unique: true });

export default mongoose.model<ICertificate>('Certificate', CertificateSchema);

import mongoose, { Schema, Document } from 'mongoose';

export interface IDocument extends Document {
  project: mongoose.Types.ObjectId;
  name: string;
  type: string;
  fileUrl: string;
  fileSize?: number;
  uploadedBy: mongoose.Types.ObjectId;
  createdAt: Date;
}

const DocumentSchema = new Schema<IDocument>(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, required: true, trim: true },
    fileUrl: { type: String, required: true },
    fileSize: { type: Number, default: 0 },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

export default mongoose.model<IDocument>('Document', DocumentSchema);

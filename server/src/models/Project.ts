import mongoose, { Schema, Document } from 'mongoose';

export interface IProject extends Document {
  user: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  location?: string;
  estimatedBudget: number;
  startDate?: Date;
  expectedCompletionDate?: Date;
  status: 'Planning' | 'In Progress' | 'On Hold' | 'Completed';
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    location: { type: String, trim: true },
    estimatedBudget: { type: Number, required: true, min: 0 },
    startDate: { type: Date },
    expectedCompletionDate: { type: Date },
    status: {
      type: String,
      enum: ['Planning', 'In Progress', 'On Hold', 'Completed'],
      default: 'Planning',
    },
  },
  { timestamps: true },
);

export default mongoose.model<IProject>('Project', ProjectSchema);

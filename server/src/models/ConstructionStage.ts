import mongoose, { Schema, Document } from 'mongoose';

export interface IConstructionStage extends Document {
  project: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  estimatedBudget: number;
  actualCost: number;
  progress: number;
  status: 'Not Started' | 'In Progress' | 'Completed' | 'Delayed';
  startDate?: Date;
  expectedEndDate?: Date;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const ConstructionStageSchema = new Schema<IConstructionStage>(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    estimatedBudget: { type: Number, default: 0, min: 0 },
    actualCost: { type: Number, default: 0, min: 0 },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    status: {
      type: String,
      enum: ['Not Started', 'In Progress', 'Completed', 'Delayed'],
      default: 'Not Started',
    },
    startDate: { type: Date },
    expectedEndDate: { type: Date },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export default mongoose.model<IConstructionStage>('ConstructionStage', ConstructionStageSchema);

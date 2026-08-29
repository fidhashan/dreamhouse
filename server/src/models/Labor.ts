import mongoose, { Schema, Document } from 'mongoose';

export interface ILabor extends Document {
  project: mongoose.Types.ObjectId;
  workerName: string;
  role: string;
  phone?: string;
  stage?: mongoose.Types.ObjectId;
  dailyRate: number;
  daysWorked: number;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  startDate?: Date;
  endDate?: Date;
  notes?: string;
  createdBy: mongoose.Types.ObjectId;
}

const LaborSchema = new Schema<ILabor>(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    workerName: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    stage: { type: Schema.Types.ObjectId, ref: 'ConstructionStage' },
    dailyRate: { type: Number, required: true, min: 0 },
    daysWorked: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    paidAmount: { type: Number, default: 0, min: 0 },
    pendingAmount: { type: Number, default: 0, min: 0 },
    startDate: { type: Date },
    endDate: { type: Date },
    notes: { type: String, trim: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

export default mongoose.model<ILabor>('Labor', LaborSchema);

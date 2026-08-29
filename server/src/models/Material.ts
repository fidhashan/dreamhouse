import mongoose, { Schema, Document } from 'mongoose';

export interface IMaterial extends Document {
  project: mongoose.Types.ObjectId;
  materialName: string;
  category: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  totalCost: number;
  purchaseDate: Date;
  stage?: mongoose.Types.ObjectId;
  vendor?: mongoose.Types.ObjectId;
  paymentStatus: 'Paid' | 'Partially Paid' | 'Pending';
  notes?: string;
  createdBy: mongoose.Types.ObjectId;
}

const MaterialSchema = new Schema<IMaterial>(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    materialName: { type: String, required: true, trim: true },
    category: { type: String, trim: true },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, required: true, trim: true },
    pricePerUnit: { type: Number, required: true, min: 0 },
    totalCost: { type: Number, required: true, min: 0 },
    purchaseDate: { type: Date, required: true },
    stage: { type: Schema.Types.ObjectId, ref: 'ConstructionStage' },
    vendor: { type: Schema.Types.ObjectId, ref: 'Vendor' },
    paymentStatus: {
      type: String,
      enum: ['Paid', 'Partially Paid', 'Pending'],
      default: 'Pending',
    },
    notes: { type: String, trim: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

export default mongoose.model<IMaterial>('Material', MaterialSchema);

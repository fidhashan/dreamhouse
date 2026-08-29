import mongoose, { Schema, Document } from 'mongoose';

export interface IExpense extends Document {
  project: mongoose.Types.ObjectId;
  stage?: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  amount: number;
  date: Date;
  category: string;
  paymentMethod?: string;
  paymentStatus: 'Paid' | 'Partially Paid' | 'Pending';
  vendor?: mongoose.Types.ObjectId;
  notes?: string;
  receipt?: string;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseSchema = new Schema<IExpense>(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    stage: { type: Schema.Types.ObjectId, ref: 'ConstructionStage' },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    amount: { type: Number, required: true, min: 0 },
    date: { type: Date, required: true },
    category: {
      type: String,
      enum: ['Materials', 'Labor', 'Contractor', 'Transportation', 'Equipment', 'Electrical', 'Plumbing', 'Furniture', 'Government Fees', 'Architect', 'Engineer', 'Other'],
      default: 'Other',
    },
    paymentMethod: {
      type: String,
      enum: ['Cash', 'UPI', 'Bank Transfer', 'Card', 'Cheque', 'Other'],
      default: 'Other',
    },
    paymentStatus: {
      type: String,
      enum: ['Paid', 'Partially Paid', 'Pending'],
      default: 'Pending',
    },
    vendor: { type: Schema.Types.ObjectId, ref: 'Vendor' },
    notes: { type: String, trim: true },
    receipt: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

export default mongoose.model<IExpense>('Expense', ExpenseSchema);

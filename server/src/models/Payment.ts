import mongoose, { Schema, Document } from 'mongoose';

export interface IPayment extends Document {
  project: mongoose.Types.ObjectId;
  expense?: mongoose.Types.ObjectId;
  amount: number;
  paymentDate: Date;
  paymentMethod: 'Cash' | 'UPI' | 'Bank Transfer' | 'Card' | 'Cheque' | 'Other';
  referenceNumber?: string;
  notes?: string;
  createdBy: mongoose.Types.ObjectId;
}

const PaymentSchema = new Schema<IPayment>(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    expense: { type: Schema.Types.ObjectId, ref: 'Expense' },
    amount: { type: Number, required: true, min: 0 },
    paymentDate: { type: Date, required: true },
    paymentMethod: {
      type: String,
      enum: ['Cash', 'UPI', 'Bank Transfer', 'Card', 'Cheque', 'Other'],
      default: 'UPI',
    },
    referenceNumber: { type: String, trim: true },
    notes: { type: String, trim: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

export default mongoose.model<IPayment>('Payment', PaymentSchema);

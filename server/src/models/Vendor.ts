import mongoose, { Schema, Document } from 'mongoose';

export interface IVendor extends Document {
  project: mongoose.Types.ObjectId;
  name: string;
  company?: string;
  phone?: string;
  email?: string;
  address?: string;
  category: string;
  notes?: string;
  createdBy: mongoose.Types.ObjectId;
}

const VendorSchema = new Schema<IVendor>(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    name: { type: String, required: true, trim: true },
    company: { type: String, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: { type: String, trim: true },
    category: {
      type: String,
      enum: ['Cement Supplier', 'Steel Supplier', 'Electrical Contractor', 'Plumbing Contractor', 'Painting Contractor', 'Carpenter', 'Mason', 'Architect', 'Engineer', 'Interior Designer', 'Other'],
      default: 'Other',
    },
    notes: { type: String, trim: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

export default mongoose.model<IVendor>('Vendor', VendorSchema);

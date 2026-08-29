export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
}

export type ProjectStatus = 'Planning' | 'In Progress' | 'On Hold' | 'Completed';

export interface Project {
  _id: string;
  user: string;
  name: string;
  description?: string;
  location?: string;
  estimatedBudget: number;
  startDate?: string;
  expectedCompletionDate?: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

export type StageStatus = 'Not Started' | 'In Progress' | 'Completed' | 'Delayed';

export interface ConstructionStage {
  _id: string;
  project: string;
  name: string;
  description?: string;
  estimatedBudget: number;
  actualCost: number;
  progress: number;
  status: StageStatus;
  startDate?: string;
  expectedEndDate?: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export const EXPENSE_CATEGORIES = [
  'Materials',
  'Labor',
  'Contractor',
  'Transportation',
  'Equipment',
  'Electrical',
  'Plumbing',
  'Furniture',
  'Government Fees',
  'Architect',
  'Engineer',
  'Other',
] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const PAYMENT_METHODS = ['Cash', 'UPI', 'Bank Transfer', 'Card', 'Cheque', 'Other'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ['Paid', 'Partially Paid', 'Pending'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface Expense {
  _id: string;
  project: string;
  stage?: string | ConstructionStage;
  title: string;
  description?: string;
  amount: number;
  date: string;
  category: ExpenseCategory;
  paymentMethod?: PaymentMethod;
  paymentStatus: PaymentStatus;
  vendor?: string | Vendor;
  notes?: string;
  receipt?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface Material {
  _id: string;
  project: string;
  materialName: string;
  category: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  totalCost: number;
  purchaseDate: string;
  stage?: string | ConstructionStage;
  vendor?: string | Vendor;
  paymentStatus: PaymentStatus;
  notes?: string;
  createdBy: string;
}

export interface Labor {
  _id: string;
  project: string;
  workerName: string;
  role: string;
  phone?: string;
  stage?: string | ConstructionStage;
  dailyRate: number;
  daysWorked: number;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  startDate?: string;
  endDate?: string;
  notes?: string;
  createdBy: string;
}

export const VENDOR_CATEGORIES = [
  'Cement Supplier',
  'Steel Supplier',
  'Electrical Contractor',
  'Plumbing Contractor',
  'Painting Contractor',
  'Carpenter',
  'Mason',
  'Architect',
  'Engineer',
  'Interior Designer',
  'Other',
] as const;
export type VendorCategory = (typeof VENDOR_CATEGORIES)[number];

export interface Vendor {
  _id: string;
  project: string;
  name: string;
  company?: string;
  phone?: string;
  email?: string;
  address?: string;
  category: VendorCategory;
  notes?: string;
  createdBy: string;
}

export interface Payment {
  _id: string;
  project: string;
  expense?: string | Expense;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  referenceNumber?: string;
  notes?: string;
  createdBy: string;
}

export interface ProjectDocument {
  _id: string;
  project: string;
  name: string;
  type: string;
  fileUrl: string;
  fileSize?: number;
  uploadedBy: string;
  createdAt: string;
}

export interface DashboardData {
  totalBudget: number;
  totalSpent: number;
  remainingBudget: number;
  pending: number;
  expensePercentage: number;
  stages: ConstructionStage[];
  recentExpenses: Expense[];
}

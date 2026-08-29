import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import User from '../models/User';
import Project from '../models/Project';
import ConstructionStage from '../models/ConstructionStage';
import Expense from '../models/Expense';
import Material from '../models/Material';
import Labor from '../models/Labor';
import Vendor from '../models/Vendor';
import Payment from '../models/Payment';

dotenv.config();

const DEMO_EMAIL = 'demo@dreamhouse.app';
const DEMO_PASSWORD = 'password123';

const DEFAULT_STAGES = [
  'Planning & Design', 'Land Preparation', 'Foundation', 'Basement', 'Structure', 'Walls', 'Roofing', 'Plumbing',
  'Electrical', 'Flooring', 'Doors & Windows', 'Painting', 'Kitchen', 'Bathroom', 'Interior', 'Exterior',
  'Landscaping', 'Final Works',
];

const STAGE_BUDGETS: Record<string, number> = {
  'Planning & Design': 150000,
  'Land Preparation': 200000,
  Foundation: 500000,
  Basement: 300000,
  Structure: 800000,
  Walls: 400000,
  Roofing: 300000,
  Plumbing: 200000,
  Electrical: 200000,
  Flooring: 300000,
  'Doors & Windows': 250000,
  Painting: 200000,
  Kitchen: 250000,
  Bathroom: 200000,
  Interior: 500000,
  Exterior: 150000,
  Landscaping: 100000,
  'Final Works': 100000,
};

async function seed() {
  await connectDB();

  let user = await User.findOne({ email: DEMO_EMAIL });
  if (!user) {
    const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 10);
    user = await User.create({ name: 'Anas Muhammed', email: DEMO_EMAIL, phone: '9876543210', password: hashedPassword });
    console.log(`Created demo user: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  } else {
    console.log(`Demo user already exists: ${DEMO_EMAIL}`);
  }

  const existingProject = await Project.findOne({ user: user._id, name: 'Dream House' });
  if (existingProject) {
    console.log('Demo project already seeded. Skipping.');
    await mongoose.connection.close();
    return;
  }

  const project = await Project.create({
    user: user._id,
    name: 'Dream House',
    description: 'A modern 3BHK independent house with a small garden and rooftop terrace.',
    location: 'Thrissur, Kerala',
    estimatedBudget: 3000000,
    startDate: new Date('2026-01-01'),
    expectedCompletionDate: new Date('2026-12-31'),
    status: 'In Progress',
  });

  const stageDocs = await ConstructionStage.insertMany(
    DEFAULT_STAGES.map((name, index) => ({
      project: project._id,
      name,
      estimatedBudget: STAGE_BUDGETS[name] || 0,
      actualCost: 0,
      progress: index < 3 ? 100 : index === 3 ? 65 : 0,
      status: index < 3 ? 'Completed' : index === 3 ? 'In Progress' : 'Not Started',
      order: index,
    })),
  );

  const stageByName = new Map(stageDocs.map((stage) => [stage.name, stage]));
  const foundation = stageByName.get('Foundation')!;
  const structure = stageByName.get('Structure')!;
  const roofing = stageByName.get('Roofing')!;
  const electrical = stageByName.get('Electrical')!;
  const plumbing = stageByName.get('Plumbing')!;

  const vendors = await Vendor.insertMany([
    { project: project._id, name: 'ABC Building Materials', category: 'Cement Supplier', phone: '9876500001', createdBy: user._id },
    { project: project._id, name: 'Kerala Steel Traders', category: 'Steel Supplier', phone: '9876500002', createdBy: user._id },
    { project: project._id, name: 'Rahul Mason Works', category: 'Mason', phone: '9876500003', createdBy: user._id },
    { project: project._id, name: 'Bright Electricals', category: 'Electrical Contractor', phone: '9876500004', createdBy: user._id },
    { project: project._id, name: 'AquaFlow Plumbing', category: 'Plumbing Contractor', phone: '9876500005', createdBy: user._id },
  ]);

  const expenses = await Expense.insertMany([
    { project: project._id, stage: foundation._id, title: 'Cement Purchase', amount: 48500, date: new Date('2026-01-15'), category: 'Materials', paymentMethod: 'UPI', paymentStatus: 'Paid', vendor: vendors[0]._id, createdBy: user._id },
    { project: project._id, stage: foundation._id, title: 'Excavation Work', amount: 65000, date: new Date('2026-01-20'), category: 'Contractor', paymentMethod: 'Bank Transfer', paymentStatus: 'Paid', createdBy: user._id },
    { project: project._id, stage: structure._id, title: 'Steel Supply', amount: 176000, date: new Date('2026-02-14'), category: 'Materials', paymentMethod: 'Bank Transfer', paymentStatus: 'Paid', vendor: vendors[1]._id, createdBy: user._id },
    { project: project._id, stage: structure._id, title: 'Mason Work - Wall Construction', amount: 125000, date: new Date('2026-03-08'), category: 'Labor', paymentMethod: 'Cash', paymentStatus: 'Partially Paid', vendor: vendors[2]._id, createdBy: user._id },
    { project: project._id, stage: roofing._id, title: 'Roofing Sheets & Labor', amount: 210000, date: new Date('2026-04-05'), category: 'Contractor', paymentMethod: 'Cheque', paymentStatus: 'Pending', createdBy: user._id },
    { project: project._id, stage: electrical._id, title: 'Electrical Wiring', amount: 92000, date: new Date('2026-04-20'), category: 'Electrical', paymentMethod: 'UPI', paymentStatus: 'Partially Paid', vendor: vendors[3]._id, createdBy: user._id },
    { project: project._id, stage: plumbing._id, title: 'Plumbing Pipes & Fittings', amount: 68000, date: new Date('2026-05-02'), category: 'Plumbing', paymentMethod: 'UPI', paymentStatus: 'Pending', vendor: vendors[4]._id, createdBy: user._id },
    { project: project._id, title: 'Architect Consultation Fee', amount: 75000, date: new Date('2026-01-05'), category: 'Architect', paymentMethod: 'Bank Transfer', paymentStatus: 'Paid', createdBy: user._id },
    { project: project._id, title: 'Government Building Permit', amount: 45000, date: new Date('2026-01-10'), category: 'Government Fees', paymentMethod: 'Bank Transfer', paymentStatus: 'Paid', createdBy: user._id },
    { project: project._id, stage: structure._id, title: 'Sand & Aggregate Transport', amount: 32000, date: new Date('2026-03-15'), category: 'Transportation', paymentMethod: 'Cash', paymentStatus: 'Paid', createdBy: user._id },
  ]);

  for (const stage of [foundation, structure]) {
    const total = expenses.filter((expense) => expense.stage?.toString() === stage._id.toString()).reduce((sum, expense) => sum + expense.amount, 0);
    stage.actualCost = total;
    await stage.save();
  }
  roofing.actualCost = 210000;
  await roofing.save();
  electrical.actualCost = 92000;
  await electrical.save();
  plumbing.actualCost = 68000;
  await plumbing.save();

  await Material.insertMany([
    { project: project._id, materialName: 'Cement', category: 'Cement', quantity: 200, unit: 'bags', pricePerUnit: 380, totalCost: 76000, purchaseDate: new Date('2026-01-15'), stage: foundation._id, vendor: vendors[0]._id, paymentStatus: 'Paid', createdBy: user._id },
    { project: project._id, materialName: 'Steel TMT Bars', category: 'Steel', quantity: 2500, unit: 'kg', pricePerUnit: 68, totalCost: 170000, purchaseDate: new Date('2026-02-14'), stage: structure._id, vendor: vendors[1]._id, paymentStatus: 'Paid', createdBy: user._id },
    { project: project._id, materialName: 'Red Bricks', category: 'Bricks', quantity: 12000, unit: 'nos', pricePerUnit: 9, totalCost: 108000, purchaseDate: new Date('2026-02-28'), stage: structure._id, vendor: vendors[0]._id, paymentStatus: 'Partially Paid', createdBy: user._id },
    { project: project._id, materialName: 'River Sand', category: 'Sand', quantity: 15, unit: 'loads', pricePerUnit: 6500, totalCost: 97500, purchaseDate: new Date('2026-03-01'), stage: structure._id, paymentStatus: 'Paid', createdBy: user._id },
  ]);

  await Labor.insertMany([
    { project: project._id, workerName: 'Rahul', role: 'Mason', phone: '9876511111', stage: structure._id, dailyRate: 1000, daysWorked: 25, totalAmount: 25000, paidAmount: 20000, pendingAmount: 5000, startDate: new Date('2026-02-20'), createdBy: user._id },
    { project: project._id, workerName: 'Suresh', role: 'Helper', phone: '9876522222', stage: structure._id, dailyRate: 600, daysWorked: 25, totalAmount: 15000, paidAmount: 15000, pendingAmount: 0, startDate: new Date('2026-02-20'), createdBy: user._id },
    { project: project._id, workerName: 'Vinod', role: 'Electrician', phone: '9876533333', stage: electrical._id, dailyRate: 1200, daysWorked: 10, totalAmount: 12000, paidAmount: 6000, pendingAmount: 6000, startDate: new Date('2026-04-18'), createdBy: user._id },
  ]);

  await Payment.insertMany([
    { project: project._id, expense: expenses[0]._id, amount: 48500, paymentDate: new Date('2026-01-15'), paymentMethod: 'UPI', referenceNumber: 'UPI100234567', createdBy: user._id },
    { project: project._id, expense: expenses[2]._id, amount: 176000, paymentDate: new Date('2026-02-14'), paymentMethod: 'Bank Transfer', referenceNumber: 'TXN889912', createdBy: user._id },
    { project: project._id, expense: expenses[3]._id, amount: 80000, paymentDate: new Date('2026-03-08'), paymentMethod: 'Cash', createdBy: user._id },
  ]);

  console.log('Seed data created successfully.');
  console.log(`Login with: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  await mongoose.connection.close();
}

seed().catch((error) => {
  console.error('Seeding failed:', error);
  process.exit(1);
});

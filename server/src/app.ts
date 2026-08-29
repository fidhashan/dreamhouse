import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import { uploadsDir } from './utils/uploadsPath';
import authRoutes from './routes/authRoutes';
import projectRoutes from './routes/projectRoutes';
import stageRoutes from './routes/stageRoutes';
import expenseRoutes from './routes/expenseRoutes';
import materialRoutes from './routes/materialRoutes';
import laborRoutes from './routes/laborRoutes';
import vendorRoutes from './routes/vendorRoutes';
import paymentRoutes from './routes/paymentRoutes';
import documentRoutes from './routes/documentRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import { sendError, sendSuccess } from './utils/response';

dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use('/uploads', express.static(uploadsDir));

app.get('/api/health', (_req, res) => {
  sendSuccess(res, 200, 'DreamHouse server is running');
});

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/stages', stageRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/labor', laborRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use((err: any, _req: any, res: any, _next: any) => {
  console.error(err);
  const status = err.statusCode || 500;
  const message = err.message || 'Something went wrong';
  sendError(res, status, message);
});

export default app;

import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { getPaymentsByProject, createPayment, updatePayment, deletePayment } from '../controllers/paymentController';

const router = Router();

router.use(authMiddleware);
router.get('/project/:projectId', getPaymentsByProject);
router.post('/project/:projectId', createPayment);
router.put('/:id', updatePayment);
router.delete('/:id', deletePayment);

export default router;

import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { getExpensesByProject, createExpense, getExpenseById, updateExpense, deleteExpense } from '../controllers/expenseController';

const router = Router();

router.use(authMiddleware);
router.get('/project/:projectId', getExpensesByProject);
router.post('/project/:projectId', createExpense);
router.get('/:id', getExpenseById);
router.put('/:id', updateExpense);
router.delete('/:id', deleteExpense);

export default router;

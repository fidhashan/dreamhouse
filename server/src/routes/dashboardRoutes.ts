import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { getDashboard } from '../controllers/dashboardController';

const router = Router();

router.use(authMiddleware);
router.get('/:projectId', getDashboard);

export default router;

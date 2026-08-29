import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { getLaborsByProject, createLabor, updateLabor, deleteLabor } from '../controllers/laborController';

const router = Router();

router.use(authMiddleware);
router.get('/project/:projectId', getLaborsByProject);
router.post('/project/:projectId', createLabor);
router.put('/:id', updateLabor);
router.delete('/:id', deleteLabor);

export default router;

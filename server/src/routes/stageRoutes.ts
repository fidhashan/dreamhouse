import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { getStagesByProject, createStage, updateStage, deleteStage } from '../controllers/stageController';

const router = Router();

router.use(authMiddleware);
router.get('/project/:projectId', getStagesByProject);
router.post('/project/:projectId', createStage);
router.put('/:id', updateStage);
router.delete('/:id', deleteStage);

export default router;

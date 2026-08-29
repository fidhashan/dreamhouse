import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { getMaterialsByProject, createMaterial, updateMaterial, deleteMaterial } from '../controllers/materialController';

const router = Router();

router.use(authMiddleware);
router.get('/project/:projectId', getMaterialsByProject);
router.post('/project/:projectId', createMaterial);
router.put('/:id', updateMaterial);
router.delete('/:id', deleteMaterial);

export default router;

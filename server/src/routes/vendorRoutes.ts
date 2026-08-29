import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { getVendorsByProject, createVendor, updateVendor, deleteVendor } from '../controllers/vendorController';

const router = Router();

router.use(authMiddleware);
router.get('/project/:projectId', getVendorsByProject);
router.post('/project/:projectId', createVendor);
router.put('/:id', updateVendor);
router.delete('/:id', deleteVendor);

export default router;

import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware';
import { getDocumentsByProject, createDocument, deleteDocument, upload } from '../controllers/documentController';

const router = Router();

router.use(authMiddleware);
router.get('/project/:projectId', getDocumentsByProject);
router.post('/project/:projectId', upload, createDocument);
router.delete('/:id', deleteDocument);

export default router;

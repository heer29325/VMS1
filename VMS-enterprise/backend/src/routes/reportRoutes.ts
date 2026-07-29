import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { generateReport } from '../controllers/reportController';

const router = Router();
router.use(authenticate);
router.get('/:type', authorize('ADMIN', 'RECEPTIONIST'), generateReport);
export default router;
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { getDashboardStats } from '../controllers/adminController';

const router = Router();
router.use(authenticate);
router.get('/dashboard/stats', authorize('ADMIN'), getDashboardStats);
export default router;
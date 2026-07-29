import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
const router = Router();
router.use(authenticate);
router.get('/', authorize('ADMIN', 'RECEPTIONIST'), (req, res) => {
  res.json({ success: true, data: [] });
});
router.post('/', authorize('ADMIN', 'RECEPTIONIST'), (req, res) => {
  res.json({ success: true, data: {} });
});
export default router;

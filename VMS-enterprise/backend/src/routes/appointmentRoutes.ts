import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { getAppointments, approveAppointment, rejectAppointment, checkIn, checkOut } from '../controllers/appointmentController';

const router = Router();
router.use(authenticate);

router.get('/', authorize('ADMIN', 'RECEPTIONIST', 'APPROVER'), getAppointments);
router.post('/:id/approve', authorize('ADMIN', 'APPROVER'), approveAppointment);
router.post('/:id/reject', authorize('ADMIN', 'APPROVER'), rejectAppointment);
router.post('/:id/checkin', authorize('ADMIN', 'RECEPTIONIST'), checkIn);
router.post('/:id/checkout', authorize('ADMIN', 'RECEPTIONIST'), checkOut);

export default router;
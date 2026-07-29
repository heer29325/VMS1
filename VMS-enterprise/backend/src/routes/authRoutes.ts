import { Router } from 'express';
import { login, registerVisitor, verifyOTP } from '../controllers/authController';
import { loginLimiter } from '../middleware/rateLimiter';
const router = Router();
router.post('/login', loginLimiter, login);
router.post('/register-visitor', registerVisitor);
router.post('/verify-otp', verifyOTP);
export default router;

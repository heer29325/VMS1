import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import { prisma } from '../../prisma/client'; 
import { generateNumericOTP, storeOTP, verifyStoredOTP } from '../services/otpService';
import { sendEmail, sendSMS } from '../services/notificationService';
import { logger } from '../utils/logger';

export const registerVisitor = async (req: Request, res: Response) => {
  try {
    const { email, mobile, password, full_name, company, purpose, visit_date, host_email } = req.body;
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { mobile }] }
    });
    if (existing) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        mobile,
        password_hash: hashed,
        full_name
      }
    });
    const visitor = await prisma.visitor.create({
      data: {
        first_name: full_name.split(' ')[0],
        last_name: full_name.split(' ').slice(1).join(' ') || ' ',
        email,
        mobile,
        company,
        created_by: user.id
      }
    });
    const hostEmployee = await prisma.employee.findFirst({
      where: { user: { email: host_email } }
    });
    if (!hostEmployee) {
      return res.status(404).json({ success: false, message: 'Host not found' });
    }
    const appointment = await prisma.appointment.create({
      data: {
        visitor_id: visitor.id,
        host_employee_id: hostEmployee.id,
        location_id: hostEmployee.location_id,
        department_id: hostEmployee.department_id,
        purpose,
        visit_date: new Date(visit_date),
        status: 'PENDING'
      }
    });
    const { generateQRToken } = await import('../services/qrService');
    const qrToken = generateQRToken(Number(appointment.id));
    await prisma.appointment.update({
      where: { id: appointment.id },
      data: { qr_code: qrToken }
    });
    const otp = generateNumericOTP();
    storeOTP(`verify_${mobile}`, otp);
    await sendSMS(mobile, `Your VMS OTP is ${otp}`);
    res.status(201).json({
      success: true,
      message: 'Visitor registered successfully. Please verify OTP.',
      data: { visitorId: visitor.id, appointmentId: appointment.id }
    });
  } catch (err) {
    logger.error('Register visitor error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({
      where: { email },
      include: { user_roles: { include: { role: true } } }
    });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    if (user.locked_until && user.locked_until > new Date()) {
      return res.status(403).json({ success: false, message: 'Account locked. Try later.' });
    }
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      await prisma.user.update({
        where: { id: user.id },
        data: { failed_login_attempts: { increment: 1 } }
      });
      const attempts = user.failed_login_attempts + 1;
      if (attempts >= 5) {
        await prisma.user.update({
          where: { id: user.id },
          data: { locked_until: new Date(Date.now() + 30 * 60 * 1000) }
        });
      }
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { failed_login_attempts: 0, last_login_at: new Date() }
    });
    if (user.is_mfa_enabled) {
      const tempToken = jwt.sign({ userId: Number(user.id) }, process.env.JWT_SECRET!, { expiresIn: '5m' });
      const otp = generateNumericOTP();
      storeOTP(`mfa_${user.id}`, otp);
      await sendSMS(user.mobile, `Your MFA OTP is ${otp}`);
      return res.json({ success: true, mfaRequired: true, tempToken });
    }
    const roles = user.user_roles.map((ur: any) => ur.role.name);
    const accessToken = jwt.sign(
      { userId: Number(user.id), roles },
      process.env.JWT_SECRET!,
      { expiresIn: '15m' }
    );
    const refreshToken = jwt.sign(
      { userId: Number(user.id), jti: randomUUID() },
      process.env.JWT_REFRESH_SECRET!,
      { expiresIn: '7d' }
    );
    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        user_id: user.id,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });
    res.json({
      success: true,
      accessToken,
      refreshToken,
      user: { id: Number(user.id), email: user.email, full_name: user.full_name, roles }
    });
  } catch (err) {
    logger.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const verifyOTP = async (req: Request, res: Response) => {
  try {
    const { tempToken, otp } = req.body;
    const decoded = jwt.verify(tempToken, process.env.JWT_SECRET!) as any;
    const userId = decoded.userId;
    const valid = verifyStoredOTP(`mfa_${userId}`, otp);
    if (!valid) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }
    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
      include: { user_roles: { include: { role: true } } }
    });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const roles = user.user_roles.map((ur: any) => ur.role.name);
    const accessToken = jwt.sign(
      { userId: Number(user.id), roles },
      process.env.JWT_SECRET!,
      { expiresIn: '15m' }
    );
    const refreshToken = jwt.sign(
      { userId: Number(user.id) },
      process.env.JWT_REFRESH_SECRET!,
      { expiresIn: '7d' }
    );
    res.json({ success: true, accessToken, refreshToken });
  } catch (err) {
    logger.error('OTP verification error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

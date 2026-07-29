import { Response } from 'express';
import { prisma } from '../../prisma/client';
import { generateQRToken } from '../services/qrService';
import { generateBadge } from '../services/badgeService';
import { logger } from '../utils/logger';
import { AuthRequest } from '../middleware/auth';

// ---- Helpers ----
const getId = (param: any): number => {
  const id = Number(param);
  if (isNaN(id)) throw new Error('Invalid ID');
  return id;
};

// ---- Controllers ----
export const getAppointments = async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.query;
    const where: any = {};
    if (status) where.status = status;

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        visitor: true,
        host: { include: { user: true } },
        location: true,
        department: true,
        approvals: true,
      },
      orderBy: { visit_date: 'desc' },
    });
    res.json({ success: true, data: appointments });
  } catch (err) {
    console.error('Get appointments error:', err); // also console.log
    logger.error('Get appointments error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: String(err) });
  }
};

export const getAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const id = getId(req.params.id);
    const appointment = await prisma.appointment.findUnique({
      where: { id: BigInt(id) },
      include: {
        visitor: true,
        host: { include: { user: true, department: true } },
        location: true,
        department: true,
        approvals: { include: { approver: { include: { user: true } } } },
      },
    });
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    res.json({ success: true, data: appointment });
  } catch (err) {
    if (err instanceof Error && err.message === 'Invalid ID') {
      return res.status(400).json({ success: false, message: 'Invalid ID' });
    }
    logger.error('Get appointment error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const createAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const {
      visitor_id,
      host_employee_id,
      location_id,
      department_id,
      purpose,
      meeting_subject,
      visit_date,
      visit_time,
    } = req.body;

    const appointment = await prisma.appointment.create({
      data: {
        visitor_id: BigInt(visitor_id),
        host_employee_id: BigInt(host_employee_id),
        location_id: BigInt(location_id),
        department_id: BigInt(department_id),
        purpose,
        meeting_subject,
        visit_date: new Date(visit_date),
        visit_time,
        status: 'PENDING',
      },
    });

    // Generate QR token
    const qrToken = generateQRToken(Number(appointment.id));
    await prisma.appointment.update({
      where: { id: appointment.id },
      data: { qr_code: qrToken },
    });

    res.status(201).json({ success: true, data: appointment });
  } catch (err) {
    logger.error('Create appointment error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const approveAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const id = getId(req.params.id);
    const { comments } = req.body;

    // Get the employee ID for the current user
    const employee = await prisma.employee.findUnique({
      where: { user_id: req.user!.id },
    });
    if (!employee) {
      return res.status(403).json({ success: false, message: 'User is not an employee' });
    }

    const appointment = await prisma.appointment.update({
      where: { id: BigInt(id) },
      data: {
        status: 'APPROVED',
        approvals: {
          create: {
            approver_employee_id: employee.id,
            status: 'APPROVED',
            comments,
            actioned_at: new Date(),
          },
        },
      },
      include: { visitor: true },
    });

    res.json({ success: true, data: appointment });
  } catch (err) {
    if (err instanceof Error && err.message === 'Invalid ID') {
      return res.status(400).json({ success: false, message: 'Invalid ID' });
    }
    logger.error('Approve appointment error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const rejectAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const id = getId(req.params.id);
    const { comments } = req.body;

    const employee = await prisma.employee.findUnique({
      where: { user_id: req.user!.id },
    });
    if (!employee) {
      return res.status(403).json({ success: false, message: 'User is not an employee' });
    }

    const appointment = await prisma.appointment.update({
      where: { id: BigInt(id) },
      data: {
        status: 'REJECTED',
        approvals: {
          create: {
            approver_employee_id: employee.id,
            status: 'REJECTED',
            comments,
            actioned_at: new Date(),
          },
        },
      },
      include: { visitor: true },
    });

    res.json({ success: true, data: appointment });
  } catch (err) {
    if (err instanceof Error && err.message === 'Invalid ID') {
      return res.status(400).json({ success: false, message: 'Invalid ID' });
    }
    logger.error('Reject appointment error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const checkIn = async (req: AuthRequest, res: Response) => {
  try {
    const id = getId(req.params.id);

    const appointment = await prisma.appointment.update({
      where: { id: BigInt(id) },
      data: {
        status: 'CHECKED_IN',
        check_in_time: new Date(),
        checkin_logs: {
          create: {
            action: 'CHECK_IN',
            performed_by_user_id: req.user?.id || null,
            device_info: req.headers['user-agent'] || '',
            ip_address: req.ip || '',
          },
        },
      },
      include: { visitor: true, host: { include: { user: true } } },
    });

    let badgeUrl = appointment.badge_url;
    if (!badgeUrl) {
      badgeUrl = await generateBadge(Number(appointment.id));
    }

    res.json({ success: true, data: { ...appointment, badge_url: badgeUrl } });
  } catch (err) {
    if (err instanceof Error && err.message === 'Invalid ID') {
      return res.status(400).json({ success: false, message: 'Invalid ID' });
    }
    logger.error('Check-in error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const checkOut = async (req: AuthRequest, res: Response) => {
  try {
    const id = getId(req.params.id);

    const appointment = await prisma.appointment.update({
      where: { id: BigInt(id) },
      data: {
        status: 'CHECKED_OUT',
        check_out_time: new Date(),
        checkin_logs: {
          create: {
            action: 'CHECK_OUT',
            performed_by_user_id: req.user?.id || null,
            device_info: req.headers['user-agent'] || '',
            ip_address: req.ip || '',
          },
        },
      },
    });

    res.json({ success: true, data: appointment });
  } catch (err) {
    if (err instanceof Error && err.message === 'Invalid ID') {
      return res.status(400).json({ success: false, message: 'Invalid ID' });
    }
    logger.error('Check-out error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
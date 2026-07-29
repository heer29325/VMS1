import { Response } from 'express';
import { prisma } from '../../prisma/client';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export const generateReport = async (req: AuthRequest, res: Response) => {
  try {
    const { type, from, to, format } = req.query;
    const fromDate = new Date(from as string);
    const toDate = new Date(to as string);
    toDate.setHours(23, 59, 59, 999);

    let data: any[] = [];

    switch (type) {
      case 'visitors':
        data = await prisma.appointment.findMany({
          where: {
            visit_date: { gte: fromDate, lte: toDate },
          },
          include: {
            visitor: true,
            host: { include: { user: true } },
            location: true,
            department: true,
          },
          orderBy: { visit_date: 'desc' },
        });
        break;
      case 'contractors':
        data = await prisma.visitor.findMany({
          where: {
            visitor_category: 'CONTRACTOR',
            created_at: { gte: fromDate, lte: toDate },
          },
        });
        break;
      case 'departments':
        data = await prisma.department.findMany({
          include: {
            appointments: {
              where: { visit_date: { gte: fromDate, lte: toDate } },
            },
          },
        });
        break;
      case 'audit':
        data = await prisma.auditLog.findMany({
          where: { created_at: { gte: fromDate, lte: toDate } },
          include: { user: true },
          orderBy: { created_at: 'desc' },
          take: 1000,
        });
        break;
      default:
        return res.status(400).json({ success: false, message: 'Invalid report type' });
    }

    // In a real app, you would generate PDF/Excel/CSV here.
    // For now, return the data as JSON.
    res.json({
      success: true,
      data: {
        reportType: type,
        from: fromDate.toISOString(),
        to: toDate.toISOString(),
        format,
        count: data.length,
        data,
        // Simulate a download URL – replace with actual file generation
        url: null,
      },
    });
  } catch (err) {
    logger.error('Report generation error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
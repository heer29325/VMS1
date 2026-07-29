import { Response } from 'express';
import { prisma } from '../../prisma/client';
import { AuthRequest } from '../middleware/auth';
import { logger } from '../utils/logger';

export const getDashboardStats = async (req: AuthRequest, res: Response) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      totalVisitors,
      todayVisitors,
      pendingApprovals,
      checkedIn,
      trends,
      categories,
    ] = await Promise.all([
      prisma.visitor.count(),
      prisma.appointment.count({
        where: {
          visit_date: { gte: today, lt: tomorrow },
        },
      }),
      prisma.appointment.count({
        where: { status: 'PENDING' },
      }),
      prisma.appointment.count({
        where: { status: 'CHECKED_IN' },
      }),
      // Last 7 days trend (dummy example – adjust as needed)
      prisma.$queryRaw`
        SELECT DATE(visit_date) as date, COUNT(*) as count
        FROM Appointment
        WHERE visit_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
        GROUP BY DATE(visit_date)
        ORDER BY date ASC
      `,
      prisma.$queryRaw`
        SELECT visitor_category as name, COUNT(*) as value
        FROM Visitor
        GROUP BY visitor_category
      `,
    ]);

    res.json({
      success: true,
      data: {
        totalVisitors,
        todayVisitors,
        pendingApprovals,
        checkedIn,
        trends: trends || [],
        categories: categories || [],
      },
    });
  } catch (err) {
    logger.error('Dashboard stats error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
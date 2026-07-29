import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../../prisma/client';
import { logger } from '../utils/logger';
export interface AuthRequest extends Request {
  user?: { id: bigint; roles: string[] };
}
export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    const user = await prisma.user.findUnique({
      where: { id: BigInt(decoded.userId) },
      include: { user_roles: { include: { role: true } } }
    });
    if (!user || !user.is_active) {
      return res.status(401).json({ success: false, message: 'User inactive or not found' });
    }
    req.user = {
      id: user.id,
      roles: user.user_roles.map(ur => ur.role.name)
    };
    next();
  } catch (err) {
    logger.error('Auth error:', err);
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

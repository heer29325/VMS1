import { Request, Response, NextFunction } from 'express';
import { prisma } from '../../prisma/client';
import { AuthRequest } from './auth';
export const auditLog = (action: string, resourceType: string) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    const oldResJson = res.json;
    let responseBody: any;
    res.json = function (body) {
      responseBody = body;
      return oldResJson.call(this, body);
    };
    res.on('finish', async () => {
      const userId = req.user?.id || null;
      const resourceId = req.params.id ? BigInt(req.params.id) : null;
      await prisma.auditLog.create({
        data: {
          user_id: userId,
          action,
          resource_type: resourceType,
          resource_id: resourceId,
          new_value: responseBody?.data || undefined,
          ip_address: req.ip,
          user_agent: req.headers['user-agent']
        }
      });
    });
    next();
  };
};

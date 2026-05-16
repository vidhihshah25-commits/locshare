import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../index';

export interface AuthRequest extends Request {
  user?: { userId: string; email: string; displayName: string };
}

export const authenticateToken = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Access token required' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string; email: string };
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) return res.status(401).json({ error: 'User not found' });
    req.user = { userId: user.id, email: user.email, displayName: user.displayName };
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

export const requireConsent = (action: string) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    const { sessionId } = req.params;
    const userId = req.user!.userId;
    const consent = await prisma.consent.findUnique({
      where: { sharingSessionId_userId: { sharingSessionId: sessionId, userId } },
    });
    if (!consent || consent.status !== 'APPROVED') {
      await logAudit(userId, sessionId, 'CONSENT_REQUIRED', 'SharingSession', sessionId, { action, consentStatus: consent?.status });
      return res.status(403).json({ error: 'Consent required for this action', consentStatus: consent?.status });
    }
    next();
  };
};

export const logAudit = async (userId: string | null, sessionId: string | null, action: string, resource: string, resourceId: string | null, details: any, req?: AuthRequest) => {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        sessionId,
        action,
        resource,
        resourceId,
        details,
        ipAddress: req?.ip || null,
        userAgent: req?.get('user-agent') || null,
      },
    });
  } catch (err) {
    console.error('Audit log failed:', err);
  }
};

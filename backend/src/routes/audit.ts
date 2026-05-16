import express from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth';

const router = express.Router();

router.get('/my-logs', async (req: AuthRequest, res) => {
  const { limit, action } = req.query;
  const where: any = { userId: req.user!.userId };
  if (action) where.action = action;
  const logs = await prisma.auditLog.findMany({
    where, orderBy: { timestamp: 'desc' }, take: limit ? parseInt(limit as string) : 100,
  });
  res.json(logs);
});

router.get('/session/:sessionId', async (req: AuthRequest, res) => {
  const { sessionId } = req.params;
  const session = await prisma.sharingSession.findUnique({ where: { id: sessionId } });
  if (!session) return res.status(404).json({ error: 'Session not found' });
  if (session.senderId !== req.user!.userId && session.recipientId !== req.user!.userId) return res.status(403).json({ error: 'Not authorized' });
  const logs = await prisma.auditLog.findMany({ where: { sessionId }, orderBy: { timestamp: 'desc' } });
  res.json(logs);
});

router.get('/export', async (req: AuthRequest, res) => {
  const logs = await prisma.auditLog.findMany({ where: { userId: req.user!.userId }, orderBy: { timestamp: 'desc' } });
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="audit-logs-${Date.now()}.json"`);
  res.json({ userId: req.user!.userId, exportedAt: new Date(), logs });
});

export default router;

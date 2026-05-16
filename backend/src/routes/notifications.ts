import express from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth';

const router = express.Router();

router.get('/', async (req: AuthRequest, res) => {
  const { unreadOnly } = req.query;
  const where: any = { userId: req.user!.userId };
  if (unreadOnly === 'true') where.isRead = false;
  const notifications = await prisma.notification.findMany({ where, orderBy: { createdAt: 'desc' }, take: 50 });
  res.json(notifications);
});

router.put('/:id/read', async (req: AuthRequest, res) => {
  const notification = await prisma.notification.findUnique({ where: { id: req.params.id } });
  if (!notification || notification.userId !== req.user!.userId) return res.status(403).json({ error: 'Not authorized' });
  const updated = await prisma.notification.update({ where: { id: req.params.id }, data: { isRead: true } });
  res.json(updated);
});

router.put('/read-all', async (req: AuthRequest, res) => {
  await prisma.notification.updateMany({ where: { userId: req.user!.userId, isRead: false }, data: { isRead: true } });
  res.json({ success: true });
});

router.get('/unread-count', async (req: AuthRequest, res) => {
  const count = await prisma.notification.count({ where: { userId: req.user!.userId, isRead: false } });
  res.json({ count });
});

export default router;

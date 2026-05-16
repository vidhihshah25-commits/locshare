import express from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth';
import { logAudit } from '../middleware/auth';

const router = express.Router();

router.get('/me', async (req: AuthRequest, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.userId },
    select: { id: true, email: true, displayName: true, phoneNumber: true, avatarUrl: true, createdAt: true, lastSeen: true },
  });
  res.json(user);
});

router.put('/me', async (req: AuthRequest, res) => {
  const { displayName, phoneNumber, avatarUrl } = req.body;
  const user = await prisma.user.update({
    where: { id: req.user!.userId },
    data: { displayName, phoneNumber, avatarUrl },
    select: { id: true, email: true, displayName: true, phoneNumber: true, avatarUrl: true },
  });
  await logAudit(req.user!.userId, null, 'USER_UPDATED', 'User', user.id, { displayName, phoneNumber });
  res.json(user);
});

router.post('/push-subscription', async (req: AuthRequest, res) => {
  const { subscription } = req.body;
  const user = await prisma.user.findUnique({ where: { id: req.user!.userId } });
  const subscriptions = (user?.pushSubscriptions as any[]) || [];
  subscriptions.push(subscription);
  await prisma.user.update({ where: { id: req.user!.userId }, data: { pushSubscriptions: subscriptions as any } });
  res.json({ success: true });
});

router.get('/search', async (req: AuthRequest, res) => {
  const { q } = req.query;
  if (!q || typeof q !== 'string') return res.json([]);
  const users = await prisma.user.findMany({
    where: { OR: [{ email: { contains: q, mode: 'insensitive' } }, { displayName: { contains: q, mode: 'insensitive' } }], NOT: { id: req.user!.userId } },
    select: { id: true, displayName: true, email: true, avatarUrl: true },
    take: 10,
  });
  res.json(users);
});

router.get('/:id', async (req: AuthRequest, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id },
    select: { id: true, displayName: true, email: true, avatarUrl: true },
  });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

export default router;

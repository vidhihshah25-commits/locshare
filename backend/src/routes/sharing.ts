import express from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth';
import { logAudit, requireConsent } from '../middleware/auth';
import { checkSharingPermission, applyBlur } from '../middleware/privacy';

const router = express.Router();

router.post('/', async (req: AuthRequest, res) => {
  const { recipientId, startsAt, endsAt, label, blurRadius, placeAlerts } = req.body;
  const senderId = req.user!.userId;
  if (!recipientId || !endsAt) return res.status(400).json({ error: 'Missing required fields' });
  const starts = startsAt ? new Date(startsAt) : new Date();
  const ends = new Date(endsAt);
  if (ends <= starts) return res.status(400).json({ error: 'End time must be after start time' });
  const session = await prisma.sharingSession.create({
    data: {
      senderId, recipientId, startsAt: starts, endsAt: ends, label, blurRadius: blurRadius || 0,
      consents: { create: [{ userId: senderId, status: 'APPROVED', grantedAt: new Date() }, { userId: recipientId, status: 'PENDING' }] },
    },
    include: { sender: { select: { id: true, displayName: true, email: true } }, recipient: { select: { id: true, displayName: true, email: true } }, consents: true },
  });
  await logAudit(senderId, session.id, 'SHARING_CREATED', 'SharingSession', session.id, { recipientId, startsAt, endsAt, label });
  res.status(201).json(session);
});

router.post('/:sessionId/consent', async (req: AuthRequest, res) => {
  const { sessionId } = req.params;
  const { status } = req.body;
  const userId = req.user!.userId;
  const consent = await prisma.consent.findUnique({ where: { sharingSessionId_userId: { sharingSessionId: sessionId, userId } } });
  if (!consent) return res.status(404).json({ error: 'Consent record not found' });
  const updated = await prisma.consent.update({
    where: { id: consent.id },
    data: { status, grantedAt: status === 'APPROVED' ? new Date() : null },
  });
  await logAudit(userId, sessionId, `CONSENT_${status}`, 'Consent', consent.id, { sessionId });
  const session = await prisma.sharingSession.findUnique({ where: { id: sessionId }, include: { sender: { select: { id: true, displayName: true } } } });
  if (status === 'APPROVED' && session) {
    await prisma.notification.create({ data: { userId: session.senderId, type: 'SHARING_STARTED', title: 'Sharing Approved', message: `${req.user!.displayName} approved location sharing`, data: { sessionId } } });
  }
  res.json(updated);
});

router.post('/:sessionId/pause', requireConsent('pause'), async (req: AuthRequest, res) => {
  const { sessionId } = req.params;
  const session = await prisma.sharingSession.update({ where: { id: sessionId }, data: { isPaused: true, pausedAt: new Date() } });
  await logAudit(req.user!.userId, sessionId, 'SHARING_PAUSED', 'SharingSession', sessionId, {});
  await prisma.notification.create({ data: { userId: session.senderId, type: 'SHARING_PAUSED', title: 'Sharing Paused', message: 'Location sharing has been paused', data: { sessionId } } });
  res.json(session);
});

router.post('/:sessionId/resume', requireConsent('resume'), async (req: AuthRequest, res) => {
  const { sessionId } = req.params;
  const session = await prisma.sharingSession.update({ where: { id: sessionId }, data: { isPaused: false, pausedAt: null } });
  await logAudit(req.user!.userId, sessionId, 'SHARING_RESUMED', 'SharingSession', sessionId, {});
  await prisma.notification.create({ data: { userId: session.senderId, type: 'SHARING_RESUMED', title: 'Sharing Resumed', message: 'Location sharing has been resumed', data: { sessionId } } });
  res.json(session);
});

router.post('/:sessionId/location', requireConsent('update_location'), async (req: AuthRequest, res) => {
  const { sessionId } = req.params;
  const { latitude, longitude, accuracy, altitude, speed, heading } = req.body;
  const session = await prisma.sharingSession.findUnique({ where: { id: sessionId } });
  if (!session || session.status !== 'ACTIVE' || session.isPaused) return res.status(403).json({ error: 'Sharing not active' });
  let [blurredLat, blurredLng] = [latitude, longitude];
  if (session.blurRadius > 0) [blurredLat, blurredLng] = applyBlur(latitude, longitude, session.blurRadius);
  const update = await prisma.locationUpdate.create({
    data: { sessionId, userId: req.user!.userId, latitude: blurredLat, longitude: blurredLng, accuracy, altitude, speed, heading, isBlurred: session.blurRadius > 0 },
  });
  const io = (await import('../index')).io;
  io?.to(sessionId).emit('location_update', { sessionId, location: update });
  res.json(update);
});

router.get('/:sessionId/locations', checkSharingPermission, async (req: AuthRequest, res) => {
  const { sessionId } = req.params;
  const { since } = req.query;
  const where: any = { sessionId };
  if (since) where.timestamp = { gte: new Date(since as string) };
  const locations = await prisma.locationUpdate.findMany({ where, orderBy: { timestamp: 'asc' }, take: 500 });
  res.json(locations);
});

router.get('/active', async (req: AuthRequest, res) => {
  const userId = req.user!.userId;
  const sessions = await prisma.sharingSession.findMany({
    where: { OR: [{ senderId: userId }, { recipientId: userId }], status: 'ACTIVE', endsAt: { gt: new Date() } },
    include: { sender: { select: { id: true, displayName: true, avatarUrl: true } }, recipient: { select: { id: true, displayName: true, avatarUrl: true } }, consents: true },
  });
  res.json(sessions);
});

router.post('/:sessionId/end', async (req: AuthRequest, res) => {
  const { sessionId } = req.params;
  const session = await prisma.sharingSession.findUnique({ where: { id: sessionId } });
  if (!session || session.senderId !== req.user!.userId) return res.status(403).json({ error: 'Not authorized' });
  const updated = await prisma.sharingSession.update({ where: { id: sessionId }, data: { status: 'ENDED', isPaused: false } });
  await logAudit(req.user!.userId, sessionId, 'SHARING_ENDED', 'SharingSession', sessionId, {});
  const io = (await import('../index')).io;
  io?.to(sessionId).emit('sharing_ended', { sessionId });
  res.json(updated);
});

router.post('/:sessionId/place-alerts', async (req: AuthRequest, res) => {
  const { sessionId } = req.params;
  const { placeId, alertType } = req.body;
  const alert = await prisma.geofenceAlert.create({ data: { sessionId, placeId, userId: req.user!.userId, alertType } });
  res.json(alert);
});

router.post('/temporary-pass', async (req: AuthRequest, res) => {
  const { sessionId, expiresInMinutes, maxUses } = req.body;
  const session = await prisma.sharingSession.findUnique({ where: { id: sessionId } });
  if (!session || session.senderId !== req.user!.userId) return res.status(403).json({ error: 'Not authorized' });
  const { v4: uuidv4 } = require('uuid');
  const pass = await prisma.temporaryPass.create({
    data: { sessionId, token: uuidv4(), expiresAt: new Date(Date.now() + expiresInMinutes * 60000), maxUses: maxUses || 1 },
  });
  await logAudit(req.user!.userId, sessionId, 'TEMP_PASS_CREATED', 'TemporaryPass', pass.id, { expiresInMinutes, maxUses });
  res.json({ passId: pass.id, token: pass.token, expiresAt: pass.expiresAt });
});

export default router;

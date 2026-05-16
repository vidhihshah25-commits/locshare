import { Request, Response, NextFunction } from 'express';
import { prisma } from '../index';
import { AuthRequest } from './auth';

export const checkSharingPermission = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const { sessionId } = req.params;
  const userId = req.user!.userId;

  const session = await prisma.sharingSession.findUnique({
    where: { id: sessionId },
    include: { consents: true },
  });

  if (!session) return res.status(404).json({ error: 'Sharing session not found' });

  const isSender = session.senderId === userId;
  const isRecipient = session.recipientId === userId;
  const hasConsent = session.consents.some(c => c.userId === userId && c.status === 'APPROVED');

  if (!isSender && !isRecipient && !hasConsent) {
    return res.status(403).json({ error: 'No permission for this sharing session' });
  }

  (req as any).session = session;
  (req as any).isSender = isSender;
  next();
};

export const applyBlur = (lat: number, lng: number, blurRadius: number): [number, number] => {
  if (blurRadius <= 0) return [lat, lng];
  const earthRadius = 6371000;
  const randomAngle = Math.random() * 2 * Math.PI;
  const randomDist = Math.random() * blurRadius;
  const latRad = (lat * Math.PI) / 180;
  const lngRad = (lng * Math.PI) / 180;
  const newLatRad = Math.asin(Math.sin(latRad) * Math.cos(randomDist / earthRadius) + Math.cos(latRad) * Math.sin(randomDist / earthRadius) * Math.cos(randomAngle));
  const newLngRad = lngRad + Math.atan2(Math.sin(randomAngle) * Math.sin(randomDist / earthRadius) * Math.cos(latRad), Math.cos(randomDist / earthRadius) - Math.sin(latRad) * Math.sin(newLatRad));
  return [(newLatRad * 180) / Math.PI, (newLngRad * 180) / Math.PI];
};

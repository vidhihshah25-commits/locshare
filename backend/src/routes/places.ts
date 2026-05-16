import express from 'express';
import { prisma } from '../index';
import { AuthRequest } from '../middleware/auth';

const router = express.Router();

router.get('/', async (req: AuthRequest, res) => {
  const places = await prisma.savedPlace.findMany({ where: { userId: req.user!.userId }, orderBy: { createdAt: 'desc' } });
  res.json(places);
});

router.post('/', async (req: AuthRequest, res) => {
  const { name, description, latitude, longitude, radius, placeType } = req.body;
  if (!name || latitude === undefined || longitude === undefined) return res.status(400).json({ error: 'Missing required fields' });
  const place = await prisma.savedPlace.create({
    data: { userId: req.user!.userId, name, description, latitude, longitude, radius: radius || 100, placeType: placeType || 'custom' },
  });
  res.status(201).json(place);
});

router.put('/:id', async (req: AuthRequest, res) => {
  const { id } = req.params;
  const { name, description, latitude, longitude, radius, placeType } = req.body;
  const place = await prisma.savedPlace.findUnique({ where: { id } });
  if (!place || place.userId !== req.user!.userId) return res.status(403).json({ error: 'Not authorized' });
  const updated = await prisma.savedPlace.update({ where: { id }, data: { name, description, latitude, longitude, radius, placeType } });
  res.json(updated);
});

router.delete('/:id', async (req: AuthRequest, res) => {
  const { id } = req.params;
  const place = await prisma.savedPlace.findUnique({ where: { id } });
  if (!place || place.userId !== req.user!.userId) return res.status(403).json({ error: 'Not authorized' });
  await prisma.savedPlace.delete({ where: { id } });
  res.json({ success: true });
});

router.get('/nearby', async (req: AuthRequest, res) => {
  const { latitude, longitude, radius } = req.query;
  if (!latitude || !longitude) return res.status(400).json({ error: 'Latitude and longitude required' });
  const places = await prisma.savedPlace.findMany({ where: { userId: req.user!.userId } });
  const nearby = places.filter(p => {
    const dist = Math.sqrt(Math.pow(p.latitude - parseFloat(latitude as string), 2) + Math.pow(p.longitude - parseFloat(longitude as string), 2)) * 111000;
    return dist <= (radius ? parseFloat(radius as string) : p.radius);
  });
  res.json(nearby);
});

export default router;

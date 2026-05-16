import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../index';
import { logAudit } from '../middleware/auth';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { email, password, displayName, phoneNumber } = req.body;
    if (!email || !password || !displayName) return res.status(400).json({ error: 'Missing required fields' });
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: 'Email already registered' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, passwordHash, displayName, phoneNumber },
      select: { id: true, email: true, displayName: true, phoneNumber: true, createdAt: true },
    });
    await logAudit(user.id, null, 'USER_REGISTERED', 'User', user.id, { email, displayName });
    const token = jwt.sign({ userId: user.id, email: user.email }, process.env.JWT_SECRET!, { expiresIn: '7d' });
    res.status(201).json({ token, user });
  } catch (err: any) {
    res.status(500).json({ error: 'Registration failed', message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      await logAudit(null, null, 'LOGIN_FAILED', 'User', null, { email });
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    await prisma.user.update({ where: { id: user.id }, data: { lastSeen: new Date() } });
    await logAudit(user.id, null, 'USER_LOGGED_IN', 'User', user.id, {});
    const token = jwt.sign({ userId: user.id, email: user.email }, process.env.JWT_SECRET!, { expiresIn: '7d' });
    res.json({ token, user: { id: user.id, email: user.email, displayName: user.displayName, phoneNumber: user.phoneNumber } });
  } catch (err: any) {
    res.status(500).json({ error: 'Login failed', message: err.message });
  }
});

router.post('/refresh', async (req, res) => {
  const { token } = req.body;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) return res.status(401).json({ error: 'User not found' });
    const newToken = jwt.sign({ userId: user.id, email: user.email }, process.env.JWT_SECRET!, { expiresIn: '7d' });
    res.json({ token: newToken });
  } catch {
    res.status(403).json({ error: 'Invalid token' });
  }
});

export default router;

import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import shareRoutes from './routes/sharing';
import placeRoutes from './routes/places';
import notificationRoutes from './routes/notifications';
import auditRoutes from './routes/audit';
import { setupWebSocket } from './websockets/locationSocket';
import { startGeofenceMonitor } from './utils/geofenceMonitor';
import { startCleanupJobs } from './utils/cleanup';
import { authenticateToken } from './middleware/auth';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
  pingTimeout: 60000,
  pingInterval: 25000,
});

export const prisma = new PrismaClient();
export { io };

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https://api.mapbox.com", "https://*.tile.openstreetmap.org"],
      connectSrc: ["'self'", "wss:", "https:"],
    },
  },
}));
app.use(cors({ origin: ['http://141.147.78.208:8080', 'http://10.0.0.120:8080', 'http://localhost:8081', 'http://localhost:8081'], credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} ${res.statusCode} - ${duration}ms`);
  });
  next();
});

app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

app.use('/api/auth', authRoutes);
app.use('/api/users', authenticateToken, userRoutes);
app.use('/api/share', authenticateToken, shareRoutes);
app.use('/api/places', authenticateToken, placeRoutes);
app.use('/api/notifications', authenticateToken, notificationRoutes);
app.use('/api/audit', authenticateToken, auditRoutes);

app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err.message, err.stack);
  res.status(500).json({ error: 'Internal server error', message: process.env.NODE_ENV === 'development' ? err.message : undefined });
});

setupWebSocket(io);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`LocShare backend running on port ${PORT}`);
  startGeofenceMonitor();
  startCleanupJobs();
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  server.close(() => process.exit(0));
});

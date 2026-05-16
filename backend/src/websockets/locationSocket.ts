import { Server as SocketIOServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { prisma } from '../index';

interface AuthSocket extends Socket {
  userId?: string;
  displayName?: string;
}

export function setupWebSocket(io: SocketIOServer) {
  io.use(async (socket: AuthSocket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
    if (!token) return next(new Error('Authentication required'));
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string; email: string };
      const user = await prisma.user.findUnique({ where: { id: payload.userId } });
      if (!user) return next(new Error('User not found'));
      socket.userId = user.id;
      socket.displayName = user.displayName;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: AuthSocket) => {
    console.log(`User connected: ${socket.displayName} (${socket.userId})`);

    socket.on('join_session', async ({ sessionId }) => {
      const session = await prisma.sharingSession.findUnique({ where: { id: sessionId } });
      if (!session) return socket.emit('error', { message: 'Session not found' });
      if (session.senderId !== socket.userId && session.recipientId !== socket.userId) return socket.emit('error', { message: 'Not authorized' });
      socket.join(sessionId);
      socket.to(sessionId).emit('user_joined', { userId: socket.userId, displayName: socket.displayName });
    });

    socket.on('location_update', async ({ sessionId, latitude, longitude, accuracy, altitude, speed, heading }) => {
      const session = await prisma.sharingSession.findUnique({ where: { id: sessionId } });
      if (!session || session.status !== 'ACTIVE' || session.isPaused) return;
      let [blurredLat, blurredLng] = [latitude, longitude];
      if (session.blurRadius > 0) {
        const angle = Math.random() * 2 * Math.PI;
        const dist = Math.random() * session.blurRadius;
        blurredLat += (dist * Math.cos(angle)) / 111111;
        blurredLng += (dist * Math.sin(angle)) / (111111 * Math.cos(latitude * Math.PI / 180));
      }
      const update = await prisma.locationUpdate.create({
        data: { sessionId, userId: socket.userId!, latitude: blurredLat, longitude: blurredLng, accuracy, altitude, speed, heading, isBlurred: session.blurRadius > 0 },
      });
      socket.to(sessionId).emit('location_update', { sessionId, location: update });
      checkGeofences(sessionId, socket.userId!, blurredLat, blurredLng);
    });

    socket.on('pause_sharing', async ({ sessionId }) => {
      await prisma.sharingSession.update({ where: { id: sessionId }, data: { isPaused: true, pausedAt: new Date() } });
      socket.to(sessionId).emit('sharing_paused', { sessionId });
    });

    socket.on('resume_sharing', async ({ sessionId }) => {
      await prisma.sharingSession.update({ where: { id: sessionId }, data: { isPaused: false, pausedAt: null } });
      socket.to(sessionId).emit('sharing_resumed', { sessionId });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.displayName}`);
    });
  });
}

async function checkGeofences(sessionId: string, userId: string, latitude: number, longitude: number) {
  const session = await prisma.sharingSession.findUnique({ where: { id: sessionId }, include: { sender: true } });
  if (!session) return;
  const places = await prisma.savedPlace.findMany({ where: { userId: session.senderId } });
  for (const place of places) {
    const dist = Math.sqrt(Math.pow(place.latitude - latitude, 2) + Math.pow(place.longitude - longitude, 2)) * 111111;
    if (dist <= place.radius) {
      const existing = await prisma.geofenceAlert.findFirst({ where: { sessionId, placeId: place.id, alertType: 'ENTER', triggeredAt: { gte: new Date(Date.now() - 300000) } } });
      if (!existing) {
        const alert = await prisma.geofenceAlert.create({ data: { sessionId, placeId: place.id, userId, alertType: 'ENTER' } });
        const io = (await import('../index')).io;
        io?.to(sessionId).emit('geofence_alert', { type: 'enter', place: place.name, alert });
        await prisma.notification.create({ data: { userId: session.recipientId, type: 'GEOFENCE_ENTER', title: 'Reached Destination', message: `${session.sender.displayName} has reached ${place.name}`, data: { sessionId, placeId: place.id, placeName: place.name } } });
      }
    }
  }
}

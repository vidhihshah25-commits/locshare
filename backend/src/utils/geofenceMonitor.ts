import { prisma } from '../index';
import webPush from 'web-push';

if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webPush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@example.com', process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
}

export function startGeofenceMonitor() {
  setInterval(async () => {
    try {
      const activeSessions = await prisma.sharingSession.findMany({
        where: { status: 'ACTIVE', isPaused: false, endsAt: { gt: new Date() } },
        include: { sender: true, recipient: true, locationUpdates: { orderBy: { timestamp: 'desc' }, take: 1 } },
      });
      for (const session of activeSessions) {
        const latestLocation = session.locationUpdates[0];
        if (!latestLocation) continue;
        const places = await prisma.savedPlace.findMany({ where: { userId: session.senderId } });
        for (const place of places) {
          const dist = Math.sqrt(Math.pow(place.latitude - latestLocation.latitude, 2) + Math.pow(place.longitude - latestLocation.longitude, 2)) * 111111;
          const isInside = dist <= place.radius;
          const recentAlert = await prisma.geofenceAlert.findFirst({
            where: { sessionId: session.id, placeId: place.id, triggeredAt: { gte: new Date(Date.now() - 60000) } },
          });
          if (isInside && !recentAlert) {
            await prisma.geofenceAlert.create({ data: { sessionId: session.id, placeId: place.id, userId: session.senderId, alertType: 'ENTER' } });
            await sendNotification(session.recipientId, 'Reached Destination', `${session.sender.displayName} has reached ${place.name}`, { type: 'geofence_enter', sessionId: session.id, placeName: place.name });
          } else if (!isInside && recentAlert && recentAlert.alertType === 'ENTER') {
            await prisma.geofenceAlert.create({ data: { sessionId: session.id, placeId: place.id, userId: session.senderId, alertType: 'EXIT' } });
            await sendNotification(session.recipientId, 'Left Destination', `${session.sender.displayName} has left ${place.name}`, { type: 'geofence_exit', sessionId: session.id, placeName: place.name });
          }
        }
      }
    } catch (err) {
      console.error('Geofence monitor error:', err);
    }
  }, 30000);
}

export async function sendNotification(userId: string, title: string, message: string, data?: any) {
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return;
    await prisma.notification.create({ data: { userId, type: 'GEOFENCE_ENTER', title, message, data } });
    const subscriptions = (user.pushSubscriptions as any[]) || [];
    for (const sub of subscriptions) {
      try {
        await webPush.sendNotification(sub, JSON.stringify({ title, message, data }));
      } catch (err) {
        console.error('Push notification failed:', err);
      }
    }
  } catch (err) {
    console.error('Send notification error:', err);
  }
}

export function startCleanupJobs() {
  setInterval(async () => {
    try {
      const expiredSessions = await prisma.sharingSession.updateMany({ where: { status: 'ACTIVE', endsAt: { lt: new Date() } }, data: { status: 'EXPIRED' } });
      if (expiredSessions.count > 0) console.log(`Cleaned up ${expiredSessions.count} expired sessions`);
      const oldLogs = await prisma.auditLog.deleteMany({ where: { timestamp: { lt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } } });
      if (oldLogs.count > 0) console.log(`Cleaned up ${oldLogs.count} old audit logs`);
    } catch (err) {
      console.error('Cleanup job error:', err);
    }
  }, 3600000);
}

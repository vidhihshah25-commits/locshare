import { prisma } from '../index';
import cron from 'node-cron';

export function startCleanupJobs() {
  console.log('Starting cleanup jobs...');
  
  // Clean up expired sharing sessions every hour
  cron.schedule('0 * * * *', async () => {
    try {
      const now = new Date();
      const expiredSessions = await prisma.sharingSession.updateMany({
        where: {
          endsAt: { lt: now },
          status: 'ACTIVE'
        },
        data: {
          status: 'EXPIRED'
        }
      });
      if (expiredSessions.count > 0) {
        console.log(`Expired ${expiredSessions.count} sharing sessions`);
      }
    } catch (error) {
      console.error('Error cleaning up expired sessions:', error);
    }
  });

  // Clean up old location updates (older than 30 days) every day
  cron.schedule('0 0 * * *', async () => {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const deleted = await prisma.locationUpdate.deleteMany({
        where: {
          timestamp: { lt: thirtyDaysAgo }
        }
      });
      if (deleted.count > 0) {
        console.log(`Deleted ${deleted.count} old location updates`);
      }
    } catch (error) {
      console.error('Error cleaning up old locations:', error);
    }
  });

  console.log('Cleanup jobs started');
}

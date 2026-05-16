import { prisma } from '../index';

export interface BLEDevice {
  id: string;
  name: string;
  rssi: number;
  distance: number;
}

export function calculateDistance(rssi: number, txPower: number = -59): number {
  if (rssi === 0) return -1;
  const ratio = rssi / txPower;
  if (ratio < 1) return Math.pow(ratio, 10);
  return 0.89976 * Math.pow(ratio, 7.7095) + 0.111;
}

export async function registerBLEDevice(userId: string, deviceId: string, deviceType: string = 'mobile') {
  return await prisma.device.upsert({
    where: { id: deviceId },
    update: { lastSeen: new Date(), deviceType },
    create: { id: deviceId, userId, deviceType, bleId: deviceId },
  });
}

export async function detectProximity(sessionId: string, userId: string, targetUserId: string, maxDistance: number = 50): Promise<boolean> {
  const session = await prisma.sharingSession.findUnique({ where: { id: sessionId } });
  if (!session) return false;
  const senderDevices = await prisma.device.findMany({ where: { userId: session.senderId } });
  const recipientDevices = await prisma.device.findMany({ where: { userId: session.recipientId } });
  return false;
}

export function startBLEScan(sessionId: string) {
  console.log(`BLE scan started for session ${sessionId}`);
}

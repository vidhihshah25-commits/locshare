import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';
import * as SecureStore from 'expo-secure-store';
import axios from 'axios';

const LOCATION_TASK_NAME = 'background-location-task';
const API_URL = 'http://localhost:4000/api';

export async function startBackgroundLocation(sessionId: string, token: string) {
  const { status } = await Location.requestBackgroundPermissionsAsync();
  if (status !== 'granted') throw new Error('Background location permission not granted');
  await Location.startLocationUpdateTaskAsync(LOCATION_TASK_NAME, {
    accuracy: Location.Accuracy.BestForNavigation,
    timeInterval: 10000,
    distanceInterval: 10,
    showsBackgroundLocationIndicator: true,
    foregroundService: {
      notificationTitle: 'LocShare Active',
      notificationBody: 'Sharing your location...',
    },
  });
}

export async function stopBackgroundLocation() {
  await Location.stopLocationUpdateTaskAsync(LOCATION_TASK_NAME);
}

TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }) => {
  if (error) { console.error('Background location error:', error); return; }
  const { locations } = data as any;
  const [location] = locations;
  if (location) {
    const token = await getStoredToken();
    const sessionId = await getActiveSessionId();
    if (token && sessionId) {
      try {
        await axios.post(`${API_URL}/share/${sessionId}/location`, {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          accuracy: location.coords.accuracy,
        }, { headers: { Authorization: `Bearer ${token}` } });
      } catch (err) { console.error('BG location send error:', err); }
    }
  }
});

async function getStoredToken(): Promise<string | null> {
  try { return await SecureStore.getItemAsync('token'); } catch { return null; }
}
async function getActiveSessionId(): Promise<string | null> {
  try { return await SecureStore.getItemAsync('activeSessionId'); } catch { return null; }
}

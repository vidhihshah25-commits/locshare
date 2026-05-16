const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

// Mock data
const mockUser = {
  id: 'user-1',
  email: 'demo@locshare.com',
  displayName: 'Demo User',
  phoneNumber: '+1234567890',
  avatarUrl: null,
  createdAt: new Date(),
  lastSeen: new Date()
};

const mockPlaces = [
  { id: 'place-1', userId: 'user-1', name: 'Home', latitude: 51.5074, longitude: -0.1278, radius: 100, placeType: 'home' },
  { id: 'place-2', userId: 'user-1', name: 'Office', latitude: 51.5155, longitude: -0.1425, radius: 200, placeType: 'work' }
];

const mockSessions = [
  { id: 'session-1', senderId: 'user-1', recipientId: 'user-2', status: 'ACTIVE', startsAt: new Date(), endsAt: new Date(Date.now() + 3600000), isPaused: false }
];

// Auth routes
app.post('/api/auth/register', (req, res) => {
  res.json({ token: 'mock-token', user: mockUser });
});

app.post('/api/auth/login', (req, res) => {
  res.json({ token: 'mock-token', user: mockUser });
});

app.get('/api/users/me', (req, res) => {
  res.json(mockUser);
});

app.get('/api/places', (req, res) => {
  res.json(mockPlaces);
});

app.post('/api/places', (req, res) => {
  const newPlace = { id: 'place-' + Date.now(), ...req.body, userId: 'user-1' };
  mockPlaces.push(newPlace);
  res.json(newPlace);
});

app.get('/api/share/active', (req, res) => {
  res.json(mockSessions);
});

app.post('/api/share', (req, res) => {
  const newSession = { id: 'session-' + Date.now(), ...req.body, status: 'ACTIVE' };
  mockSessions.push(newSession);
  res.json(newSession);
});

app.get('/api/notifications', (req, res) => {
  res.json([]);
});

app.get('/api/audit/my-logs', (req, res) => {
  res.json([]);
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', mock: true });
});

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Mock LocShare backend running on port ${PORT}`);
});

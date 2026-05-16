const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

// Mock API routes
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

app.post('/api/auth/register', (req, res) => res.json({ token: 'mock-token', user: mockUser }));
app.post('/api/auth/login', (req, res) => res.json({ token: 'mock-token', user: mockUser }));
app.get('/api/users/me', (req, res) => res.json(mockUser));
app.get('/api/places', (req, res) => res.json(mockPlaces));
app.post('/api/places', (req, res) => res.json({ id: 'place-' + Date.now(), ...req.body, userId: 'user-1' }));
app.get('/api/share/active', (req, res) => res.json([]));
app.post('/api/share', (req, res) => res.json({ id: 'session-' + Date.now(), ...req.body, status: 'ACTIVE' }));
app.get('/api/notifications', (req, res) => res.json([]));
app.get('/api/audit/my-logs', (req, res) => res.json([]));

// Serve web app static files
app.use(express.static(path.join(__dirname, 'web', 'build')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'web', 'build', 'index.html'));
});

const PORT = 8080;
app.listen(PORT, () => {
  console.log(`LocShare demo running at http://localhost:${PORT}`);
});

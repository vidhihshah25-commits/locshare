const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = 4000;
const JWT_SECRET = 'locshare-demo-secret';

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());

// In-memory database
const db = {
  users: [
    { id: 'user-1', email: 'demo@locshare.com', passwordHash: bcrypt.hashSync('demo123', 10), displayName: 'Demo User', phoneNumber: '+1234567890', createdAt: new Date(), lastSeen: new Date() }
  ],
  places: [
    { id: 'place-1', userId: 'user-1', name: 'Home', description: 'My home', latitude: 51.5074, longitude: -0.1278, radius: 100, placeType: 'home', createdAt: new Date() },
    { id: 'place-2', userId: 'user-1', name: 'Office', description: 'Work office', latitude: 51.5155, longitude: -0.1425, radius: 200, placeType: 'work', createdAt: new Date() },
    { id: 'place-3', userId: 'user-1', name: 'Gym', description: 'Local gym', latitude: 51.5200, longitude: -0.1300, radius: 150, placeType: 'gym', createdAt: new Date() }
  ],
  sessions: [
    { id: 'session-1', senderId: 'user-1', recipientId: 'user-2', status: 'ACTIVE', startsAt: new Date(), endsAt: new Date(Date.now() + 7200000), isPaused: false, blurRadius: 0, createdAt: new Date() },
    { id: 'session-2', senderId: 'user-1', recipientId: 'user-3', status: 'PAUSED', startsAt: new Date(), endsAt: new Date(Date.now() + 18000000), isPaused: true, blurRadius: 100, createdAt: new Date() }
  ],
  notifications: [
    { id: 'notif-1', userId: 'user-1', type: 'GEOFENCE_ENTER', title: 'Geofence Alert', message: 'John entered Home', data: '{}', isRead: false, createdAt: new Date(Date.now() - 120000) },
    { id: 'notif-2', userId: 'user-1', type: 'SHARING_STARTED', title: 'Sharing Started', message: 'Sarah started sharing with you', data: '{}', isRead: false, createdAt: new Date(Date.now() - 900000) },
    { id: 'notif-3', userId: 'user-1', type: 'LOCATION_UPDATE', title: 'Location Update', message: 'Mike is at the Gym', data: '{}', isRead: false, createdAt: new Date(Date.now() - 3600000) }
  ],
  auditLogs: [
    { id: 'audit-1', userId: 'user-1', action: 'LOGIN', resource: 'User Account', resourceId: 'user-1', details: '{"ip": "192.168.1.105"}', timestamp: new Date() }
  ]
};

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Auth routes
app.post('/api/auth/register', (req, res) => {
  const { email, password, displayName } = req.body;
  if (db.users.find(u => u.email === email)) return res.status(400).json({ error: 'User exists' });
  const user = { id: uuidv4(), email, passwordHash: bcrypt.hashSync(password, 10), displayName, createdAt: new Date(), lastSeen: new Date() };
  db.users.push(user);
  const token = jwt.sign({ userId: user.id }, JWT_SECRET);
  res.json({ token, user: { id: user.id, email, displayName } });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.users.find(u => u.email === email);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ userId: user.id }, JWT_SECRET);
  res.json({ token, user: { id: user.id, email: user.email, displayName: user.displayName } });
});

// User routes
app.get('/api/users/me', authenticateToken, (req, res) => {
  const user = db.users.find(u => u.id === req.user.userId);
  if (!user) return res.sendStatus(404);
  res.json({ id: user.id, email: user.email, displayName: user.displayName, phoneNumber: user.phoneNumber });
});

app.get('/api/users/search', authenticateToken, (req, res) => {
  const { q } = req.query;
  const results = db.users.filter(u => u.displayName.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase()));
  res.json(results.map(u => ({ id: u.id, displayName: u.displayName, email: u.email })));
});

// Places routes
app.get('/api/places', authenticateToken, (req, res) => {
  res.json(db.places.filter(p => p.userId === req.user.userId));
});

app.post('/api/places', authenticateToken, (req, res) => {
  const place = { id: uuidv4(), userId: req.user.userId, ...req.body, createdAt: new Date() };
  db.places.push(place);
  res.json(place);
});

app.put('/api/places/:id', authenticateToken, (req, res) => {
  const idx = db.places.findIndex(p => p.id === req.params.id && p.userId === req.user.userId);
  if (idx === -1) return res.sendStatus(404);
  db.places[idx] = { ...db.places[idx], ...req.body };
  res.json(db.places[idx]);
});

app.delete('/api/places/:id', authenticateToken, (req, res) => {
  db.places = db.places.filter(p => p.id !== req.params.id || p.userId !== req.user.userId);
  res.json({ success: true });
});

// Sharing routes
app.post('/api/share', authenticateToken, (req, res) => {
  const session = { id: uuidv4(), senderId: req.user.userId, ...req.body, status: 'PENDING', createdAt: new Date() };
  db.sessions.push(session);
  res.json(session);
});

app.get('/api/share/active', authenticateToken, (req, res) => {
  const sessions = db.sessions.filter(s => (s.senderId === req.user.userId || s.recipientId === req.user.userId) && ['ACTIVE', 'PAUSED'].includes(s.status));
  res.json(sessions);
});

app.post('/api/share/:id/consent', authenticateToken, (req, res) => {
  const { consent } = req.body;
  const session = db.sessions.find(s => s.id === req.params.id);
  if (!session) return res.sendStatus(404);
  session.status = consent ? 'ACTIVE' : 'DENIED';
  res.json(session);
});

app.post('/api/share/:id/pause', authenticateToken, (req, res) => {
  const session = db.sessions.find(s => s.id === req.params.id);
  if (!session) return res.sendStatus(404);
  session.isPaused = true;
  session.status = 'PAUSED';
  res.json(session);
});

app.post('/api/share/:id/resume', authenticateToken, (req, res) => {
  const session = db.sessions.find(s => s.id === req.params.id);
  if (!session) return res.sendStatus(404);
  session.isPaused = false;
  session.status = 'ACTIVE';
  res.json(session);
});

app.post('/api/share/:id/end', authenticateToken, (req, res) => {
  const session = db.sessions.find(s => s.id === req.params.id);
  if (!session) return res.sendStatus(404);
  session.status = 'ENDED';
  res.json({ success: true });
});

// Notifications routes
app.get('/api/notifications', authenticateToken, (req, res) => {
  res.json(db.notifications.filter(n => n.userId === req.user.userId).sort((a, b) => b.createdAt - a.createdAt));
});

app.get('/api/notifications/unread-count', authenticateToken, (req, res) => {
  const count = db.notifications.filter(n => n.userId === req.user.userId && !n.isRead).length;
  res.json({ count });
});

app.put('/api/notifications/:id/read', authenticateToken, (req, res) => {
  const notif = db.notifications.find(n => n.id === req.params.id && n.userId === req.user.userId);
  if (!notif) return res.sendStatus(404);
  notif.isRead = true;
  res.json(notif);
});

app.put('/api/notifications/read-all', authenticateToken, (req, res) => {
  db.notifications.forEach(n => { if (n.userId === req.user.userId) n.isRead = true; });
  res.json({ success: true });
});

// Audit routes
app.get('/api/audit/my-logs', authenticateToken, (req, res) => {
  res.json(db.auditLogs.filter(l => l.userId === req.user.userId).sort((a, b) => b.timestamp - a.timestamp));
});

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// Serve web app in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'web', 'build')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'web', 'build', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`LocShare backend running on http://localhost:${PORT}`);
});

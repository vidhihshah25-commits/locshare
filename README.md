# LocShare - Privacy-First Location Sharing

A privacy-first location sharing app with explicit consent, geofencing, live location sharing, and Bluetooth proximity detection.

## Features

### Core Features
- **Explicit Consent Flow**: Recipients must approve sharing requests before location data is shared
- **Time-Bound Sharing**: Set start/end times for location sharing sessions
- **Place Alerts**: Get notified when someone reaches destinations like "Swindon Station" or "London Paddington"
- **Geofencing**: Automatic detection when entering/exiting saved places
- **Live Location Sharing**: Real-time location updates via WebSocket
- **Bluetooth Proximity Detection**: Optional BLE-assisted proximity detection (where platform allows)

### Privacy Controls
- **Temporary Passes**: Generate time-limited share tokens
- **Blurred Location Zones**: Add random offset to hide exact location
- **Pause/Resume Sharing**: Instant control over active shares
- **Per-Recipient Permissions**: Granular control over who sees what
- **Audit Logs**: Complete history of all sharing activities
- **Background Location Permission Handling**: Proper iOS/Android permission flows

### Platform Support
- Web App (React + Mapbox)
- iOS App (React Native)
- Android App (React Native)
- Backend API (Node.js + Express + PostgreSQL)

## Project Structure

```
locshare/
├── backend/                 # Node.js/Express backend
│   ├── src/
│   │   ├── controllers/    # (optional) Route controllers
│   │   ├── middleware/     # Auth, privacy middleware
│   │   ├── routes/         # API routes
│   │   ├── utils/          # Geofencing, cleanup, BLE
│   │   ├── websockets/     # Socket.io location updates
│   │   └── index.ts        # Entry point
│   ├── prisma/             # Database schema
│   └── package.json
├── web/                     # React web frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # App screens
│   │   ├── contexts/       # Auth context
│   │   └── utils/          # API client
│   └── package.json
├── mobile/                  # React Native mobile app
│   ├── src/
│   │   ├── screens/        # App screens
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # Auth context
│   │   └── utils/          # API client
│   └── package.json
└── docs/                    # Documentation
```

## Setup Instructions

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Mapbox Account (for web maps)
- Expo CLI (for mobile development)

### 1. Database Setup

```bash
# Create PostgreSQL database
createdb locshare

# Copy and configure environment
cp backend/.env.example backend/.env
# Edit backend/.env with your database URL and other settings
```

### 2. Backend Setup

```bash
cd backend
npm install
npx prisma migrate dev --name init
npx prisma generate
npm run dev
```

Backend runs on `http://localhost:4000`

### 3. Web Frontend Setup

```bash
cd web
npm install
# Create .env file with:
# REACT_APP_API_URL=http://localhost:4000/api
# REACT_APP_MAPBOX_TOKEN=your_mapbox_token
npm start
```

Web app runs on `http://localhost:3000`

### 4. Mobile App Setup

```bash
cd mobile
npm install
npx expo start
# Use Expo Go app to scan QR code, or run:
npm run android
npm run ios
```

### 5. Generate VAPID Keys (for push notifications)

```bash
npx web-push generate-vapid-keys
# Add the keys to backend/.env
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh JWT token

### Users
- `GET /api/users/me` - Get current user
- `PUT /api/users/me` - Update user profile
- `GET /api/users/search?q=query` - Search users
- `POST /api/users/push-subscription` - Register push subscription

### Sharing Sessions
- `POST /api/share` - Create sharing session
- `GET /api/share/active` - List active shares
- `POST /api/share/:id/consent` - Approve/deny sharing
- `POST /api/share/:id/pause` - Pause sharing
- `POST /api/share/:id/resume` - Resume sharing
- `POST /api/share/:id/location` - Update location
- `GET /api/share/:id/locations` - Get location history
- `POST /api/share/:id/end` - End sharing session
- `POST /api/share/temporary-pass` - Create temporary pass

### Places
- `GET /api/places` - List saved places
- `POST /api/places` - Add new place
- `PUT /api/places/:id` - Update place
- `DELETE /api/places/:id` - Delete place
- `GET /api/places/nearby` - Find nearby places

### Notifications
- `GET /api/notifications` - List notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
- `GET /api/notifications/unread-count` - Get unread count

### Audit
- `GET /api/audit/my-logs` - Get user's audit logs
- `GET /api/audit/session/:id` - Get session audit logs
- `GET /api/audit/export` - Export audit logs

## WebSocket Events

Connect to `ws://localhost:4000` with JWT token:

```javascript
const socket = io('http://localhost:4000', {
  auth: { token: 'your-jwt-token' }
});

// Join a sharing session
socket.emit('join_session', { sessionId });

// Send location update
socket.emit('location_update', { sessionId, latitude, longitude, accuracy });

// Listen for updates
socket.on('location_update', (data) => { ... });
socket.on('geofence_alert', (data) => { ... });
socket.on('sharing_paused', () => { ... });
socket.on('sharing_resumed', () => { ... });
```

## Consent Flow

1. Sender creates sharing session with recipient
2. Recipient receives consent request (status: PENDING)
3. Recipient approves or denies consent
4. If approved, location sharing begins
5. Recipient can revoke consent at any time

## Privacy Features

- **Blurred Locations**: Add random offset (configurable radius) to hide exact location
- **Temporary Passes**: Time-limited tokens for temporary sharing
- **Audit Logs**: All actions logged with timestamp, IP, and user agent
- **Session Expiry**: Automatic cleanup of expired sessions
- **Per-Recipient Control**: Each recipient has independent consent status

## Background Location (Mobile)

### iOS
- Requires `NSLocationWhenInUseUsageDescription`
- Optional `NSLocationAlwaysAndUseUsageDescription` for background
- Add `location` to `UIBackgroundModes` in Info.plist

### Android
- Requires `ACCESS_FINE_LOCATION` permission
- Requires `ACCESS_BACKGROUND_LOCATION` for Android 10+
- Use foreground service for continuous tracking

## Environment Variables

### Backend (.env)
```
DATABASE_URL="postgresql://user:pass@localhost:5432/locshare"
JWT_SECRET="your-secret-key"
PORT=4000
CLIENT_URL="http://localhost:3000"
MAPBOX_ACCESS_TOKEN="your-mapbox-token"
GOOGLE_MAPS_API_KEY="your-google-maps-key"
VAPID_PUBLIC_KEY="your-vapid-public"
VAPID_PRIVATE_KEY="your-vapid-private"
VAPID_SUBJECT="mailto:your-email@example.com"
```

### Web (.env)
```
REACT_APP_API_URL=http://localhost:4000/api
REACT_APP_MAPBOX_TOKEN=your-mapbox-token
```

## License

MIT License

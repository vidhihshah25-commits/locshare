# Privacy Design Document

## Privacy-First Principles

LocShare is built with privacy as the core principle. Every feature is designed to give users complete control over their location data.

## Consent Architecture

### Explicit Consent Flow
1. **No Default Sharing**: Location is never shared without explicit user consent
2. **Granular Consent**: Each sharing session requires separate consent
3. **Revocable**: Consent can be revoked at any time
4. **Time-Bound**: All sharing sessions have explicit start/end times
5. **Audit Trail**: All consent decisions are logged

### Consent States
- `PENDING` - Waiting for recipient decision
- `APPROVED` - Recipient approved sharing
- `DENIED` - Recipient denied sharing
- `REVOKED` - Previously approved, now revoked
- `EXPIRED` - Consent expired with session

## Data Minimization

### Blurred Location
- Users can set a blur radius (0-10000 meters)
- Location is randomly offset within the blur radius
- Uses Haversine formula for accurate geospatial blurring
- Blur is applied server-side before storing/transmitting

### Temporary Data
- Location updates are stored only while session is active
- Expired sessions are automatically cleaned up
- Audit logs can be exported and deleted after 1 year

## User Controls

### Per-Session Controls
- Pause/Resume sharing instantly
- End session early
- Set exact time boundaries
- Choose specific recipients

### Per-Recipient Controls
- Each recipient has independent consent
- Recipients can revoke access anytime
- No recipient can see other recipients

### Temporary Passes
- Generate time-limited access tokens
- Set maximum number of uses
- Automatic expiration
- Separate from main sharing session

## Data Storage

### What We Store
- User account (email, name, hashed password)
- Sharing sessions (with consent records)
- Location updates (only during active sessions)
- Saved places (user's personal places)
- Audit logs (all actions with timestamps)

### What We Don't Store
- Location history beyond session expiry
- Location data without consent
- Third-party tracking data
- Unnecessary personal information

## Security Measures

### Authentication
- JWT tokens with 7-day expiry
- Password hashing with bcrypt (10 rounds)
- Secure token storage (SecureStore on mobile)

### Network Security
- HTTPS enforcement in production
- CORS configured for known origins
- Helmet.js for security headers
- Rate limiting on API endpoints

### Data Protection
- No location data in transit without TLS
- Database credentials in environment variables
- No sensitive data in logs
- Regular security audits

## Transparency

### Audit Logs
Every user action is logged:
- Login/logout events
- Sharing session creation/modification
- Consent decisions
- Location updates
- Privacy setting changes

### User Rights
- Export all personal data (audit logs)
- Delete account and all associated data
- View all active sharing sessions
- See who has access to their location

## Compliance Considerations

### GDPR
- Explicit consent before processing
- Right to access (export logs)
- Right to erasure (delete account)
- Data minimization
- Purpose limitation

### Mobile Privacy
- iOS: Clear location usage descriptions
- Android: Runtime permission requests
- Background location: Separate consent
- Bluetooth: User-controlled

## Geofencing Privacy

### How It Works
- Server checks location updates against saved places
- Notifications sent on enter/exit
- All geofence events are logged
- Users can disable place alerts per session

### Data Used
- Only during active sharing sessions
- Only for saved places
- Only notifies authorized recipients
- No historical tracking

## Bluetooth Proximity

### Optional Feature
- Requires separate Bluetooth permission
- Only used when explicitly enabled
- No persistent Bluetooth tracking
- Can be disabled at any time

### Privacy Safeguards
- BLE only, no classic Bluetooth pairing
- Random device identifiers
- No Bluetooth data stored permanently
- User must approve each session

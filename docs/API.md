# LocShare API Documentation

## Base URL
- Development: `http://localhost:4000/api`
- Production: `https://your-domain.com/api`

## Authentication
All API endpoints (except auth) require JWT token in header:
```
Authorization: Bearer <your-jwt-token>
```

## Data Models

### User
```json
{
  "id": "uuid",
  "email": "string",
  "displayName": "string",
  "phoneNumber": "string?",
  "avatarUrl": "string?",
  "createdAt": "datetime",
  "lastSeen": "datetime"
}
```

### SharingSession
```json
{
  "id": "uuid",
  "senderId": "uuid",
  "recipientId": "uuid",
  "status": "ACTIVE|PAUSED|ENDED|EXPIRED",
  "startsAt": "datetime",
  "endsAt": "datetime",
  "isPaused": "boolean",
  "blurRadius": "number",
  "label": "string?",
  "consents": [Consent]
}
```

### SavedPlace
```json
{
  "id": "uuid",
  "name": "string",
  "description": "string?",
  "latitude": "number",
  "longitude": "number",
  "radius": "number",
  "placeType": "custom|home|work|station|airport"
}
```

## Endpoints

### POST /auth/register
Register a new user.
```json
{
  "email": "user@example.com",
  "password": "securepassword",
  "displayName": "John Doe",
  "phoneNumber": "+1234567890"
}
```
Response: `{ token, user }`

### POST /auth/login
Login existing user.
```json
{ "email": "user@example.com", "password": "securepassword" }
```
Response: `{ token, user }`

### POST /share
Create a new location sharing session.
```json
{
  "recipientId": "uuid",
  "startsAt": "2024-01-01T10:00:00Z",
  "endsAt": "2024-01-01T18:00:00Z",
  "label": "Trip to London",
  "blurRadius": 100,
  "placeAlerts": [{ "placeId": "uuid", "alertType": "ENTER" }]
}
```

### POST /share/:sessionId/consent
Approve or deny sharing consent.
```json
{ "status": "APPROVED|DENIED|REVOKED" }
```

### POST /share/:sessionId/location
Update sender's location (requires consent).
```json
{
  "latitude": 51.5074,
  "longitude": -0.1278,
  "accuracy": 10,
  "altitude": 50,
  "speed": 5,
  "heading": 180
}
```

### GET /share/:sessionId/locations?since=<datetime>
Get location history for a session.

### POST /share/:sessionId/pause
Pause an active sharing session.

### POST /share/:sessionId/resume
Resume a paused sharing session.

### POST /share/:sessionId/end
End a sharing session (sender only).

### GET /places
List user's saved places.

### POST /places
Save a new place.
```json
{
  "name": "London Paddington",
  "description": "Main train station",
  "latitude": 51.5154,
  "longitude": -0.1754,
  "radius": 100,
  "placeType": "station"
}
```

### POST /share/temporary-pass
Create a temporary access pass.
```json
{
  "sessionId": "uuid",
  "expiresInMinutes": 60,
  "maxUses": 1
}
```
Response: `{ passId, token, expiresAt }`

### GET /notifications?unreadOnly=true
List notifications.

### GET /audit/my-logs?limit=100&action=CONSENT_APPROVED
Get user's audit logs.

### GET /audit/export
Export all audit logs as JSON file.

## WebSocket Events

### Client to Server
- `join_session` - Join a sharing session room
- `location_update` - Send location update
- `pause_sharing` - Pause sharing
- `resume_sharing` - Resume sharing

### Server to Client
- `location_update` - Receive location update
- `geofence_alert` - Place enter/exit alert
- `sharing_paused` - Sharing was paused
- `sharing_resumed` - Sharing was resumed
- `sharing_ended` - Sharing session ended
- `user_joined` - User joined the session

## Error Responses
```json
{ "error": "Error message", "message": "Detailed message" }
```

HTTP Status Codes:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden (no consent)
- 404: Not Found
- 409: Conflict (duplicate)
- 500: Internal Server Error

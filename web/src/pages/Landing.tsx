import React from 'react';
import { Link } from 'react-router-dom';

const Landing: React.FC = () => {
  const features = [
    { icon: '🔒', title: 'Explicit Consent', desc: 'Recipients must approve sharing requests before location data is shared. Every session requires clear, explicit consent.' },
    { icon: '⏱️', title: 'Time-Bound Sharing', desc: 'Set precise start and end times for each location sharing session. No permanent tracking.' },
    { icon: '📍', title: 'Place Alerts', desc: 'Get notified when reaching destinations like "Swindon Station" or "London Paddington" with custom geofencing.' },
    { icon: '📡', title: 'Geofencing', desc: 'Automatic detection when entering or exiting saved places. Server-side monitoring with real-time notifications.' },
    { icon: '📱', title: 'Live Location', desc: 'Real-time location updates via WebSocket connections. Smooth, low-latency location sharing.' },
    { icon: '🔐', title: 'Privacy Controls', desc: 'Blurred location zones, pause/resume sharing, temporary passes, and per-recipient permissions.' },
    { icon: '📝', title: 'Audit Logs', desc: 'Complete history of all sharing activities with export functionality. Full transparency.' },
    { icon: '📱', title: 'Multi-Platform', desc: 'Use web app, iOS app, Android app, or backend-only server approach. Your choice.' },
    { icon: '📶', title: 'BLE Proximity', desc: 'Optional Bluetooth Low Energy proximity detection where the platform allows. Enhanced privacy.' },
    { icon: '🔔', title: 'Smart Notifications', desc: 'Push notifications for geofence events, sharing status changes, and proximity alerts.' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%)', color: '#fff' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '20px' }}>
        <header style={{ textAlign: 'center', padding: '60px 20px 40px' }}>
          <h1 style={{ fontSize: 48, fontWeight: 700, color: '#1976d2', marginBottom: 16 }}>LocShare</h1>
          <p style={{ fontSize: 20, color: '#999', marginBottom: 40 }}>Privacy-First Location Sharing Platform</p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
            <Link to="/register" style={{ textDecoration: 'none' }}>
              <button className="btn-primary" style={{ padding: '14px 32px', fontSize: 16 }}>Get Started</button>
            </Link>
            <Link to="/login" style={{ textDecoration: 'none' }}>
              <button className="btn-secondary" style={{ padding: '14px 32px', fontSize: 16 }}>Login</button>
            </Link>
          </div>
        </header>

        <div style={{ padding: '40px 0' }}>
          <h2 style={{ fontSize: 32, fontWeight: 600, textAlign: 'center', marginBottom: 16 }}>Project Characteristics</h2>
          <p style={{ textAlign: 'center', color: '#999', marginBottom: 40, maxWidth: 800, margin: '0 auto 40px' }}>
            Built with privacy as the core principle. Every feature is designed to give users complete control over their location data.
          </p>

          <div className="feature-grid">
            {features.map(f => (
              <div key={f.title} className="feature-card">
                <div className="feature-icon">{f.icon}</div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ padding: '60px 0', textAlign: 'center' }}>
          <h2 style={{ fontSize: 28, fontWeight: 600, marginBottom: 24 }}>Technology Stack</h2>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 32, flexWrap: 'wrap', marginBottom: 40 }}>
            {['React + TypeScript', 'Node.js + Express', 'PostgreSQL + Prisma', 'React Native', 'WebSockets', 'Mapbox GL', 'Docker + Portainer', 'Nginx Proxy'].map(tech => (
              <div key={tech} style={{ background: '#1a1a1a', padding: '12px 24px', borderRadius: 8, border: '1px solid #333', fontSize: 14, color: '#ccc' }}>{tech}</div>
            ))}
          </div>
        </div>

        <footer style={{ textAlign: 'center', padding: '40px 0', borderTop: '1px solid #333', color: '#666', fontSize: 14 }}>
          <p>LocShare - Privacy-First Location Sharing</p>
          <p style={{ marginTop: 8 }}>Built with explicit consent flows, audit logs, and granular privacy controls.</p>
        </footer>
      </div>
    </div>
  );
};

export default Landing;

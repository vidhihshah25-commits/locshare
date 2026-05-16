import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';

const API_URL = process.env.REACT_APP_API_URL || 'http://141.147.78.208:8080/api';

const Dashboard: React.FC = () => {
  const { user, token } = useAuth();
  const [activeShares, setActiveShares] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
    Promise.all([
      api.get(`${API_URL}/share/active`),
      api.get(`${API_URL}/notifications`, { params: { unreadOnly: true } }),
    ]).then(([sharesRes, notifRes]: any) => {
      setActiveShares(sharesRes.data);
      setNotifications(notifRes.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [token]);

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="container">
      <h2 style={{ margin: '20px 0 8px', fontSize: 28, fontWeight: 700 }}>Welcome, {user?.displayName}!</h2>
      <p style={{ color: '#999', marginBottom: 24, fontSize: 14 }}>Privacy-First Location Sharing Platform</p>
      
      <div className="feature-grid">
        {[
          { icon: '🔒', title: 'Explicit Consent', desc: 'Recipients must approve sharing requests before location data is shared' },
          { icon: '⏱️', title: 'Time-Bound Sharing', desc: 'Set start/end times for location sharing sessions' },
          { icon: '📍', title: 'Place Alerts', desc: 'Get notified when reaching destinations like Swindon Station or London Paddington' },
          { icon: '📡', title: 'Geofencing', desc: 'Automatic detection when entering/exiting saved places' },
          { icon: '📱', title: 'Live Location', desc: 'Real-time location updates via WebSocket connection' },
          { icon: '🔐', title: 'Privacy Controls', desc: 'Blurred zones, pause/resume, temporary passes, per-recipient permissions' },
          { icon: '📝', title: 'Audit Logs', desc: 'Complete history of all sharing activities with export' },
          { icon: '📱', title: 'Multi-Platform', desc: 'Web app, iOS app, Android app, or backend-only server approach' },
          { icon: '📶', title: 'BLE Proximity', desc: 'Optional Bluetooth-assisted proximity detection where the platform allows' },
          { icon: '🔔', title: 'Notifications', desc: 'Push notifications for geofence events and sharing status changes' },
        ].map((f: any) => (
          <div key={f.title} className="feature-card">
            <div className="feature-icon">{f.icon}</div>
            <div className="feature-title">{f.title}</div>
            <div className="feature-desc">{f.desc}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20, marginTop: 24 }}>
        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: 18 }}>Quick Actions</h3>
          <Link to="/share" style={{ textDecoration: 'none' }}><button className="btn-primary" style={{ width: '100%', marginBottom: 8 }}>Share My Location</button></Link>
          <Link to="/places" style={{ textDecoration: 'none' }}><button className="btn-secondary" style={{ width: '100%', marginBottom: 8 }}>Manage Places</button></Link>
          <Link to="/shares" style={{ textDecoration: 'none' }}><button className="btn-secondary" style={{ width: '100%' }}>View Active Shares</button></Link>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: 18 }}>Active Shares ({activeShares.length})</h3>
          {activeShares.length === 0 ? <p style={{ color: '#999', fontSize: 14 }}>No active location shares</p> :
            <div style={{ maxHeight: 300, overflowY: 'auto' }}>
              {activeShares.map((share: any) => (
                <div key={share.id} style={{ padding: 12, borderBottom: '1px solid #333', fontSize: 14 }}>
                  <div style={{ fontWeight: 500, color: '#fff' }}>{share.recipient.displayName}</div>
                  <div style={{ color: '#999', fontSize: 12 }}>Expires: {format(new Date(share.endsAt), 'PPp')}</div>
                  <span className={`badge ${share.isPaused ? 'badge-paused' : 'badge-active'}`}>{share.isPaused ? 'Paused' : 'Active'}</span>
                </div>
              ))}
            </div>}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: 18 }}>Recent Notifications ({notifications.length})</h3>
          {notifications.length === 0 ? <p style={{ color: '#999', fontSize: 14 }}>No new notifications</p> :
            <div style={{ maxHeight: 300, overflowY: 'auto' }}>
              {notifications.slice(0, 5).map((n: any) => (
                <div key={n.id} style={{ padding: 12, borderBottom: '1px solid #333', fontSize: 14 }}>
                  <div style={{ fontWeight: 500, color: '#fff' }}>{n.title}</div>
                  <div style={{ color: '#999', fontSize: 12 }}>{n.message}</div>
                </div>
              ))}
            </div>}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

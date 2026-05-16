import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';

const Notifications: React.FC = () => {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadOnly, setUnreadOnly] = useState(false);

  useEffect(() => { if (token) loadNotifications(); }, [token, unreadOnly]);

  const loadNotifications = async () => {
    const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
    const res = await api.get(`${API_URL}/notifications`, { params: { unreadOnly } });
    setNotifications(res.data);
  };

  const markRead = async (id: string) => {
    const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
    await api.put(`${API_URL}/notifications/${id}/read`);
    loadNotifications();
  };

  const markAllRead = async () => {
    const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
    await api.put(`${API_URL}/notifications/read-all`);
    loadNotifications();
  };

  const typeColors: Record<string, string> = { GEOFENCE_ENTER: '#c8e6c9', GEOFENCE_EXIT: '#fff9c4', SHARING_STARTED: '#e3f2fd', SHARING_ENDED: '#ffcdd2', SHARING_PAUSED: '#fff9c4', SHARING_RESUMED: '#c8e6c9', PROXIMITY_DETECTED: '#e1bee7', EMERGENCY_ALERT: '#ffcdd2' };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '20px 0' }}>
        <h2>Notifications</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <label style={{ fontSize: 14, display: 'flex', alignItems: 'center', gap: 4 }}><input type="checkbox" checked={unreadOnly} onChange={e => setUnreadOnly(e.target.checked)} /> Unread only</label>
          <button className="btn-secondary" onClick={markAllRead}>Mark All Read</button>
        </div>
      </div>
      <div>
        {notifications.map((n: any) => <div key={n.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: n.isRead ? 'white' : '#f0f7ff' }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: typeColors[n.type] || '#e0e0e0' }} />
            <div>
              <h4 style={{ fontSize: 16, marginBottom: 4 }}>{n.title}</h4>
              <p style={{ fontSize: 14, color: '#666' }}>{n.message}</p>
              <p style={{ fontSize: 12, color: '#999' }}>{format(new Date(n.createdAt), 'PPp')}</p>
            </div>
          </div>
          {!n.isRead && <button className="btn-secondary" onClick={() => markRead(n.id)} style={{ padding: '6px 12px', fontSize: 12 }}>Mark Read</button>}
        </div>)}
        {notifications.length === 0 && <div className="card" style={{ textAlign: 'center', color: '#666' }}>No notifications</div>}
      </div>
    </div>
  );
};

export default Notifications;

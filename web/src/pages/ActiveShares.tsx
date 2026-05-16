import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';

const API_URL = process.env.REACT_APP_API_URL || 'http://141.147.78.208:8080/api';

const ActiveShares: React.FC = () => {
  const { token } = useAuth();
  const [shares, setShares] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
    api.get(`${API_URL}/share/active`).then(res => { setShares(res.data); setLoading(false); });
  }, [token]);

  const handlePause = async (sessionId: string, isPaused: boolean) => {
    const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
    await api.post(`${API_URL}/share/${sessionId}/${isPaused ? 'resume' : 'pause'}`);
    setShares(shares.map((s: any) => s.id === sessionId ? { ...s, isPaused: !isPaused } : s) as any);
  };

  const handleEnd = async (sessionId: string) => {
// eslint-disable-next-line no-restricted-globals
    if (!window.confirm('End this sharing session?')) return;
    const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
    await api.post(`${API_URL}/share/${sessionId}/end`);
    setShares(shares.filter((s: any) => s.id !== sessionId));
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="container">
      <h2 style={{ margin: '20px 0' }}>Active Shares</h2>
      {shares.length === 0 ? <div className="card"><p style={{ color: '#666' }}>No active location shares. <Link to="/share">Start sharing</Link></p></div> :
        shares.map((share: any) => (
          <div key={share.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3>{share.label || 'Location Share'}</h3>
                <p style={{ fontSize: 14, color: '#666' }}>With: {share.recipient.displayName}</p>
                <p style={{ fontSize: 12, color: '#999' }}>Expires: {format(new Date(share.endsAt), 'PPp')}</p>
                <div style={{ marginTop: 8 }}>
                  <span className={`badge ${share.isPaused ? 'badge-paused' : 'badge-active'}`}>{share.isPaused ? 'Paused' : 'Active'}</span>
                  {share.blurRadius > 0 && <span className="badge" style={{ background: '#e1bee7', color: '#7b1fa2', marginLeft: 4 }}>Blurred ({share.blurRadius}m)</span>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexDirection: 'column' }}>
                <Link to={`/map/${share.id}`}><button className="btn-primary" style={{ width: '100%' }}>View Map</button></Link>
                <button className="btn-secondary" onClick={() => handlePause(share.id, share.isPaused)}>{share.isPaused ? 'Resume' : 'Pause'}</button>
                <button className="btn-danger" onClick={() => handleEnd(share.id)}>End</button>
              </div>
            </div>
          </div>
        ))}
    </div>
  );
};

export default ActiveShares;

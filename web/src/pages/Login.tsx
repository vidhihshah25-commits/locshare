import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try { await login(email, password); navigate('/dashboard'); }
    catch (err: any) { setError(err.response?.data?.error || 'Login failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">LocShare</h1>
          <p className="auth-subtitle">Privacy-First Location Sharing</p>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
          {[
            { icon: '🔒', title: 'Explicit Consent', desc: 'Users must approve sharing' },
            { icon: '📍', title: 'Live Tracking', desc: 'Real-time location updates' },
            { icon: '⏱️', title: 'Time-Bound', desc: 'Set start/end times' },
            { icon: '🔔', title: 'Place Alerts', desc: 'Get notified at destinations' },
            { icon: '📡', title: 'Geofencing', desc: 'Automatic enter/exit detection' },
            { icon: '📱', title: 'Multi-Platform', desc: 'Web, iOS, Android support' },
          ].map(f => (
            <div key={f.title} style={{ background: '#0a0a0a', padding: '12px', borderRadius: 8, border: '1px solid #333' }}>
              <div style={{ fontSize: 20, marginBottom: 4 }}>{f.icon}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#fff', marginBottom: 2 }}>{f.title}</div>
              <div style={{ fontSize: 11, color: '#999' }}>{f.desc}</div>
            </div>
          ))}
        </div>

        {error && <div className="error" style={{ marginBottom: 16, padding: 12, background: '#b71c1c22', borderRadius: 8 }}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="Enter your email" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Enter your password" />
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px', fontSize: 16 }} disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        
        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: '#999' }}>
          Don't have an account? <Link to="/register" style={{ color: '#1976d2', textDecoration: 'none', fontWeight: 600 }}>Register</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;

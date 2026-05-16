import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Register: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try { await register(email, password, displayName); navigate('/dashboard'); }
    catch (err: any) { setError(err.response?.data?.error || 'Registration failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">LocShare</h1>
          <p className="auth-subtitle">Create Your Account</p>
        </div>

        <div style={{ background: '#0a0a0a', padding: 16, borderRadius: 8, marginBottom: 24, border: '1px solid #333' }}>
          <h4 style={{ color: '#1976d2', marginBottom: 8, fontSize: 14 }}>Privacy Features</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {[
              '🔐 Explicit consent required for all sharing',
              '📍 Blurred location zones available',
              '⏱️ Temporary passes with time limits',
              '📝 Complete audit logs for transparency',
              '⏸️ Pause/resume sharing anytime',
            ].map(item => (
              <li key={item} style={{ fontSize: 13, color: '#999', marginBottom: 6 }}>{item}</li>
            ))}
          </ul>
        </div>

        {error && <div className="error" style={{ marginBottom: 16, padding: 12, background: '#b71c1c22', borderRadius: 8 }}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label>Display Name</label><input value={displayName} onChange={e => setDisplayName(e.target.value)} required placeholder="Your name" /></div>
          <div className="form-group"><label>Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="Email" /></div>
          <div className="form-group"><label>Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Min 6 characters" minLength={6} /></div>
          <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px', fontSize: 16 }} disabled={loading}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
        
        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: '#999' }}>
          Already have an account? <Link to="/login" style={{ color: '#1976d2', textDecoration: 'none', fontWeight: 600 }}>Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

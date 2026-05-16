import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';

  const API_URL = process.env.REACT_APP_API_URL || 'http://141.147.78.208:8080/api';

const ShareLocation: React.FC = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedRecipient, setSelectedRecipient] = useState<any>(null);
  const [startsAt, setStartsAt] = useState(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
  const [endsAt, setEndsAt] = useState(format(new Date(Date.now() + 3600000), "yyyy-MM-dd'T'HH:mm"));
  const [label, setLabel] = useState('');
  const [blurRadius, setBlurRadius] = useState(0);
  const [placeAlerts, setPlaceAlerts] = useState<any[]>([]);
  const [savedPlaces, setSavedPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (token) {
      axios.get(`${API_URL}/places`, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => setSavedPlaces(res.data));
    }
  }, [token]);

  const searchUsers = async (q: string) => {
    if (!q || !token) return;
    const res = await axios.get(`${API_URL}/users/search?q=${q}`, { headers: { Authorization: `Bearer ${token}` } });
    setSearchResults(res.data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecipient) return setError('Please select a recipient');
    setError(''); setLoading(true);
    try {
      const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
      const res = await api.post(`${API_URL}/share`, {
        recipientId: selectedRecipient.id, startsAt, endsAt, label, blurRadius: Number(blurRadius),
        placeAlerts: placeAlerts.map(p => ({ placeId: p.id, alertType: 'ENTER' })),
      });
      navigate('/map/' + res.data.id);
    } catch (err: any) { setError(err.response?.data?.error || 'Failed to create share'); }
    finally { setLoading(false); }
  };

  return (
    <div className="container">
      <h2 style={{ margin: '20px 0' }}>Share My Location</h2>
      <div className="card" style={{ maxWidth: 600, margin: '0 auto' }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {[1, 2, 3].map(s => <div key={s} style={{ flex: 1, height: 4, background: step >= s ? '#1976d2' : '#e0e0e0', borderRadius: 2 }} />)}
        </div>
        {step === 1 && (
          <div>
            <h3>1. Choose Recipient</h3>
            <div className="form-group"><label>Search by email or name</label><input value={searchQuery} onChange={e => { setSearchQuery(e.target.value); searchUsers(e.target.value); }} placeholder="Search users..." /></div>
            {searchResults.length > 0 && <div style={{ maxHeight: 200, overflowY: 'auto', border: '1px solid #eee', borderRadius: 8 }}>
              {searchResults.map((u: any) => <div key={u.id} onClick={() => { setSelectedRecipient(u); setSearchResults([]); setSearchQuery(u.displayName); }} style={{ padding: 10, cursor: 'pointer', borderBottom: '1px solid #eee', background: selectedRecipient?.id === u.id ? '#e3f2fd' : 'white' }}>{u.displayName} ({u.email})</div>)}
            </div>}
            {selectedRecipient && <div style={{ padding: 10, background: '#e8f5e9', borderRadius: 8, marginTop: 10 }}>Selected: {selectedRecipient.displayName}</div>}
            <button className="btn-primary" style={{ marginTop: 16, width: '100%' }} onClick={() => selectedRecipient && setStep(2)} disabled={!selectedRecipient}>Next</button>
          </div>
        )}
        {step === 2 && (
          <div>
            <h3>2. Set Time & Privacy</h3>
            <div className="form-group"><label>Start Time</label><input type="datetime-local" value={startsAt} onChange={e => setStartsAt(e.target.value)} /></div>
            <div className="form-group"><label>End Time</label><input type="datetime-local" value={endsAt} onChange={e => setEndsAt(e.target.value)} /></div>
            <div className="form-group"><label>Label (optional)</label><input value={label} onChange={e => setLabel(e.target.value)} placeholder="e.g., Trip to London" /></div>
            <div className="form-group"><label>Blur Radius (meters) - 0 for exact location</label><input type="number" value={blurRadius} onChange={e => setBlurRadius(Number(e.target.value))} min={0} max={10000} /></div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn-secondary" onClick={() => setStep(1)}>Back</button>
              <button className="btn-primary" onClick={() => setStep(3)}>Next</button>
            </div>
          </div>
        )}
        {step === 3 && (
          <div>
            <h3>3. Place Alerts</h3>
            <p style={{ fontSize: 14, color: '#666', marginBottom: 16 }}>Get notified when you reach these places:</p>
            <div style={{ maxHeight: 200, overflowY: 'auto' }}>
              {savedPlaces.map((p: any) => <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8, borderBottom: '1px solid #eee' }}>
                <input type="checkbox" checked={placeAlerts.some(a => a.id === p.id)} onChange={e => { e.target.checked ? setPlaceAlerts([...placeAlerts, p]) : setPlaceAlerts(placeAlerts.filter(a => a.id !== p.id)); }} />
                <span>{p.name}</span>
              </div>)}
            </div>
            {error && <div className="error" style={{ marginTop: 8 }}>{error}</div>}
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button className="btn-secondary" onClick={() => setStep(2)}>Back</button>
              <button className="btn-primary" onClick={handleSubmit} disabled={loading}>{loading ? 'Creating...' : 'Start Sharing'}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShareLocation;

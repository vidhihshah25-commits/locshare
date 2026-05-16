import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://141.147.78.208:8080/api';

const Places: React.FC = () => {
  const { token } = useAuth();
  const [places, setPlaces] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: '', description: '', latitude: '', longitude: '', radius: '100', placeType: 'custom' });

  useEffect(() => { if (token) loadPlaces(); }, [token]);

  const loadPlaces = async () => {
    const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
    const res = await api.get(`${API_URL}/places`);
    setPlaces(res.data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
    if (editing) {
      await api.put(`${API_URL}/places/${editing.id}`, form);
    } else {
      await api.post(`${API_URL}/places`, form);
    }
    setShowForm(false); setEditing(null); setForm({ name: '', description: '', latitude: '', longitude: '', radius: '100', placeType: 'custom' });
    loadPlaces();
  };

  const handleDelete = async (id: string) => {
// eslint-disable-next-line no-restricted-globals
    if (!window.confirm('Delete this place?')) return;
    const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
    await api.delete(`${API_URL}/places/${id}`);
    loadPlaces();
  };

  const getCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition(pos => setForm({ ...form, latitude: pos.coords.latitude.toString(), longitude: pos.coords.longitude.toString() }));
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '20px 0' }}>
        <h2>Saved Places</h2>
        <button className="btn-primary" onClick={() => { setShowForm(!showForm); setEditing(null); }}>{showForm ? 'Cancel' : 'Add Place'}</button>
      </div>
      {showForm && <div className="card">
        <h3>{editing ? 'Edit Place' : 'Add New Place'}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label>Name</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required placeholder="e.g., Home, Work, Swindon Station" /></div>
          <div className="form-group"><label>Description</label><input value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Optional description" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group"><label>Latitude</label><input value={form.latitude} onChange={e => setForm({...form, latitude: e.target.value})} required placeholder="51.5074" /></div>
            <div className="form-group"><label>Longitude</label><input value={form.longitude} onChange={e => setForm({...form, longitude: e.target.value})} required placeholder="-0.1278" /></div>
          </div>
          <button type="button" className="btn-secondary" onClick={getCurrentLocation} style={{ marginBottom: 12, width: '100%' }}>Use Current Location</button>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group"><label>Radius (meters)</label><input type="number" value={form.radius} onChange={e => setForm({...form, radius: e.target.value})} min={10} max={10000} /></div>
            <div className="form-group"><label>Type</label><select value={form.placeType} onChange={e => setForm({...form, placeType: e.target.value})}>
              <option value="custom">Custom</option><option value="home">Home</option><option value="work">Work</option><option value="station">Station</option><option value="airport">Airport</option>
            </select></div>
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%' }}>{editing ? 'Update' : 'Add Place'}</button>
        </form>
      </div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {places.map((p: any) => <div key={p.id} className="card">
          <h4>{p.name}</h4>
          {p.description && <p style={{ fontSize: 14, color: '#666' }}>{p.description}</p>}
          <p style={{ fontSize: 12, color: '#999', marginTop: 8 }}>Lat: {p.latitude.toFixed(4)}, Lng: {p.longitude.toFixed(4)}</p>
          <p style={{ fontSize: 12, color: '#999' }}>Radius: {p.radius}m | Type: {p.placeType}</p>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button className="btn-secondary" onClick={() => { setEditing(p); setForm({ name: p.name, description: p.description||'', latitude: p.latitude.toString(), longitude: p.longitude.toString(), radius: p.radius.toString(), placeType: p.placeType }); setShowForm(true); }}>Edit</button>
            <button className="btn-danger" onClick={() => handleDelete(p.id)}>Delete</button>
          </div>
        </div>)}
      </div>
    </div>
  );
};

export default Places;

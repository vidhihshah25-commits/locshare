import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import Map, { Marker, Source, Layer } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://141.147.78.208:8080/api';
const MAPBOX_TOKEN = process.env.REACT_APP_MAPBOX_TOKEN || '';

const MapView: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { token } = useAuth();
  const [session, setSession] = useState<any>(null);
  const [locations, setLocations] = useState([]);
  const [currentLocation, setCurrentLocation] = useState<[number, number] | null>(null);
  const [watchId, setWatchId] = useState<number | null>(null);
  const mapRef = useRef<any>(null);

  useEffect(() => {
    if (!token || !sessionId) return;
    const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
    api.get(`${API_URL}/share/active`).then(res => {
      const s = res.data.find((sh: any) => sh.id === sessionId);
      if (s) setSession(s);
    });
    api.get(`${API_URL}/share/${sessionId}/locations`).then(res => setLocations(res.data));
  }, [token, sessionId]);

  useEffect(() => {
    if (!session || !session.isPaused) {
      const id = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setCurrentLocation([longitude, latitude]);
          if (session && !session.isPaused) {
            axios.post(`${API_URL}/share/${sessionId}/location`, { latitude, longitude, accuracy: pos.coords.accuracy }, { headers: { Authorization: `Bearer ${token}` } });
          }
        },
        (err) => console.error('Geolocation error:', err),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
      );
      setWatchId(id as any);
    }
    return () => { if (watchId) navigator.geolocation.clearWatch(watchId); };
  }, [session, sessionId]);

  const handlePause = async () => {
    const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
    await api.post(`${API_URL}/share/${sessionId}/${session.isPaused ? 'resume' : 'pause'}`);
    setSession({ ...session, isPaused: !session.isPaused });
  };

  const handleEnd = async () => {
// eslint-disable-next-line no-restricted-globals
    if (!window.confirm('End this sharing session?')) return;
    const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
    await api.post(`${API_URL}/share/${sessionId}/end`);
    window.location.href = '/shares';
  };

  const geojson = { type: 'FeatureCollection', features: locations.map((loc: any) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [loc.longitude, loc.latitude] }, properties: { timestamp: loc.timestamp } })) };

  return (
    <div className="container" style={{ height: 'calc(100vh - 80px)', padding: 0 }}>
      <div style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/shares" style={{ textDecoration: 'none', color: '#1976d2' }}>← Back</Link>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-secondary" onClick={handlePause}>{session?.isPaused ? 'Resume' : 'Pause'}</button>
          <button className="btn-danger" onClick={handleEnd}>End Sharing</button>
        </div>
      </div>
      <div style={{ height: 'calc(100% - 60px)' }}>
        <Map mapboxAccessToken={MAPBOX_TOKEN} initialViewState={{ longitude: currentLocation?.[0] || -0.1276, latitude: currentLocation?.[1] || 51.5074, zoom: 13 }} style={{ width: '100%', height: '100%' }} mapStyle="mapbox://styles/mapbox/streets-v12" ref={mapRef}>
          {currentLocation && <Marker longitude={currentLocation[0]} latitude={currentLocation[1]} color="blue" />}
          {locations.length > 0 && <Source type="geojson" data={geojson}><Layer type="line" layout={{ 'line-join': 'round', 'line-cap': 'round' }} paint={{ 'line-color': '#1976d2', 'line-width': 3 }} /></Source>}
        </Map>
      </div>
    </div>
  );
};

export default MapView;

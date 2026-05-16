import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const API_URL = 'http://localhost:4000/api';

type MapScreenProps = { route: any; navigation: any };

const MapScreen: React.FC<MapScreenProps> = ({ route, navigation }) => {
  const { sessionId } = route.params;
  const { token } = useAuth();
  const [location, setLocation] = useState<any>(null);
  const [locations, setLocations] = useState([]);
  const mapRef = useRef(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
      const loc = await Location.getCurrentPositionAsync({});
      setLocation({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
    })();
    loadLocations();
    const interval = setInterval(() => { sendLocation(); loadLocations(); }, 10000);
    return () => clearInterval(interval);
  }, []);

  const sendLocation = async () => {
    if (!token || !location) return;
    try {
      const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
      await api.post(`${API_URL}/share/${sessionId}/location`, { latitude: location.latitude, longitude: location.longitude });
    } catch (err) { console.error('Send location error:', err); }
  };

  const loadLocations = async () => {
    if (!token) return;
    try {
      const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
      const res = await api.get(`${API_URL}/share/${sessionId}/locations`);
      setLocations(res.data);
    } catch (err) { console.error('Load locations error:', err); }
  };

  return (
    <View style={styles.container}>
      {location && <MapView ref={mapRef} style={styles.map} initialRegion={{ latitude: location.latitude, longitude: location.longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 }}>
        <Marker coordinate={location} title="You" />
        {locations.length > 0 && <Polyline coordinates={locations.map((l: any) => ({ latitude: l.latitude, longitude: l.longitude }))} strokeColor="#1976d2" strokeWidth={3} />}
      </MapView>}
      <TouchableOpacity style={styles.btnBack} onPress={() => navigation.goBack()}><Text style={styles.btnBackText}>← Back</Text></TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  btnBack: { position: 'absolute', top: 50, left: 16, background: 'white', padding: 12, borderRadius: 8, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 4 },
  btnBackText: { color: '#1976d2', fontWeight: '500' },
});

export default MapScreen;

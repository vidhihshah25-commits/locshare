import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const API_URL = 'http://localhost:4000/api';

type PlacesScreenProps = { navigation: any };

const PlacesScreen: React.FC<PlacesScreenProps> = ({ navigation }) => {
  const { token } = useAuth();
  const [places, setPlaces] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', latitude: '', longitude: '', radius: '100' });

  useEffect(() => { loadPlaces(); }, []);

  const loadPlaces = async () => {
    if (!token) return;
    try {
      const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
      const res = await api.get(`${API_URL}/places`);
      setPlaces(res.data);
    } catch (err) { console.error('Load places error:', err); }
  };

  const addPlace = async () => {
    if (!token) return;
    try {
      const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
      await api.post(`${API_URL}/places`, form);
      setShowForm(false); setForm({ name: '', latitude: '', longitude: '', radius: '100' });
      loadPlaces();
    } catch (err: any) { Alert.alert('Error', err.response?.data?.error || 'Failed to add place'); }
  };

  const getCurrentLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    const loc = await Location.getCurrentPositionAsync({});
    setForm({ ...form, latitude: loc.coords.latitude.toString(), longitude: loc.coords.longitude.toString() });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}><Text style={styles.title}>Saved Places</Text>
        <TouchableOpacity style={styles.btnAdd} onPress={() => setShowForm(!showForm)}><Text style={styles.btnAddText}>{showForm ? 'Cancel' : 'Add'}</Text></TouchableOpacity>
      </View>
      {showForm && <View style={styles.form}>
        <TextInput style={styles.input} placeholder="Place Name" value={form.name} onChangeText={v => setForm({...form, name: v})} />
        <View style={styles.row}><TextInput style={[styles.input, { flex: 1 }]} placeholder="Latitude" value={form.latitude} onChangeText={v => setForm({...form, latitude: v})} />
          <TextInput style={[styles.input, { flex: 1 }]} placeholder="Longitude" value={form.longitude} onChangeText={v => setForm({...form, longitude: v})} /></View>
        <TouchableOpacity style={styles.btnLoc} onPress={getCurrentLocation}><Text style={styles.btnLocText}>Use Current Location</Text></TouchableOpacity>
        <TouchableOpacity style={styles.btnSave} onPress={addPlace}><Text style={styles.btnSaveText}>Save Place</Text></TouchableOpacity>
      </View>}
      <FlatList data={places} keyExtractor={(item: any) => item.id} renderItem={({ item }: any) => (
        <View style={styles.placeCard}><Text style={styles.placeName}>{item.name}</Text>
          <Text style={styles.placeDetail}>Lat: {item.latitude.toFixed(4)}, Lng: {item.longitude.toFixed(4)}</Text>
          <Text style={styles.placeDetail}>Radius: {item.radius}m | Type: {item.placeType}</Text>
        </View>
      )} ListEmptyComponent={<Text style={styles.empty}>No saved places yet</Text>} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, background: '#f5f5f5' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, background: 'white' },
  title: { fontSize: 20, fontWeight: 'bold' },
  btnAdd: { background: '#1976d2', padding: 8, borderRadius: 6, paddingHorizontal: 16 },
  btnAddText: { color: 'white', fontWeight: '500' },
  form: { background: 'white', padding: 16, margin: 16, borderRadius: 12 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 8 },
  btnLoc: { background: '#e3f2fd', padding: 10, borderRadius: 8, alignItems: 'center', marginBottom: 8 },
  btnLocText: { color: '#1976d2' },
  btnSave: { background: '#1976d2', padding: 12, borderRadius: 8, alignItems: 'center' },
  btnSaveText: { color: 'white', fontWeight: '500' },
  placeCard: { background: 'white', margin: 16, marginTop: 0, padding: 16, borderRadius: 12 },
  placeName: { fontSize: 16, fontWeight: '500' },
  placeDetail: { fontSize: 12, color: '#666', marginTop: 4 },
  empty: { textAlign: 'center', color: '#666', padding: 20 },
});

export default PlacesScreen;

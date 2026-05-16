import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, FlatList } from 'react-native';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import DateTimePicker from '@react-native-community/datetimepicker';

const API_URL = 'http://localhost:4000/api';

type ShareLocationScreenProps = { navigation: any };

const ShareLocationScreen: React.FC<ShareLocationScreenProps> = ({ navigation }) => {
  const { token } = useAuth();
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState<any>(null);
  const [startsAt, setStartsAt] = useState(new Date());
  const [endsAt, setEndsAt] = useState(new Date(Date.now() + 3600000));
  const [blurRadius, setBlurRadius] = useState('0');
  const [loading, setLoading] = useState(false);

  const searchUsers = async (q: string) => {
    if (!q || !token) return;
    try {
      const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
      const res = await api.get(`${API_URL}/users/search?q=${q}`);
      setResults(res.data);
    } catch (err) { console.error('Search error:', err); }
  };

  const handleShare = async () => {
    if (!selected) return Alert.alert('Error', 'Please select a recipient');
    setLoading(true);
    try {
      const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
      const res = await api.post(`${API_URL}/share`, { recipientId: selected.id, startsAt, endsAt, blurRadius: Number(blurRadius) });
      navigation.navigate('Map', { sessionId: res.data.id });
    } catch (err: any) { Alert.alert('Error', err.response?.data?.error || 'Failed to share'); }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.section}><Text style={styles.label}>Search Recipient</Text>
        <TextInput style={styles.input} value={search} onChangeText={text => { setSearch(text); searchUsers(text); }} placeholder="Search by name or email" />
        <FlatList data={results} keyExtractor={(item: any) => item.id} renderItem={({ item }) => (
          <TouchableOpacity style={[styles.userItem, selected?.id === item.id && styles.userItemSelected]} onPress={() => { setSelected(item); setResults([]); setSearch(item.displayName); }}>
            <Text style={styles.userName}>{item.displayName}</Text><Text style={styles.userEmail}>{item.email}</Text>
          </TouchableOpacity>
        )} />
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>End Time</Text>
        <DateTimePicker value={endsAt} onChange={(e, d) => d && setEndsAt(d)} mode="datetime" />
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>Blur Radius (meters, 0 = exact)</Text>
        <TextInput style={styles.input} value={blurRadius} onChangeText={setBlurRadius} keyboardType="numeric" placeholder="0" />
      </View>
      <TouchableOpacity style={styles.btnShare} onPress={handleShare} disabled={loading}>
        <Text style={styles.btnText}>{loading ? 'Starting...' : 'Start Sharing'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, background: '#f5f5f5', padding: 16 },
  section: { background: 'white', padding: 16, borderRadius: 12, marginBottom: 12 },
  label: { fontSize: 14, fontWeight: '500', marginBottom: 8, color: '#666' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, fontSize: 16 },
  userItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  userItemSelected: { background: '#e3f2fd' },
  userName: { fontSize: 16, fontWeight: '500' }, userEmail: { fontSize: 12, color: '#666' },
  btnShare: { background: '#1976d2', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  btnText: { color: 'white', fontSize: 16, fontWeight: '500' },
});

export default ShareLocationScreen;

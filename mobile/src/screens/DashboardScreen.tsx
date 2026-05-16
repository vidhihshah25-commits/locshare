import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, RefreshControl } from 'react-native';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const API_URL = 'http://localhost:4000/api';

type DashboardScreenProps = { navigation: any };

const DashboardScreen: React.FC<DashboardScreenProps> = ({ navigation }) => {
  const { token, user } = useAuth();
  const [activeShares, setActiveShares] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    if (!token) return;
    setRefreshing(true);
    try {
      const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
      const res = await api.get(`${API_URL}/share/active`);
      setActiveShares(res.data);
    } catch (err) { console.error('Load error:', err); }
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}><Text style={styles.greeting}>Welcome, {user?.displayName}!</Text></View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.btnAction} onPress={() => navigation.navigate('ShareLocation')}>
          <Text style={styles.btnActionText}>Share Location</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btnAction, styles.btnSecondary]} onPress={() => navigation.navigate('Places')}>
          <Text style={styles.btnSecondaryText}>Saved Places</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btnAction, styles.btnSecondary]} onPress={() => navigation.navigate('Notifications')}>
          <Text style={styles.btnSecondaryText}>Notifications</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.sectionTitle}>Active Shares ({activeShares.length})</Text>
      <FlatList data={activeShares} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadData} />}
        renderItem={({ item }: any) => (
          <TouchableOpacity style={styles.shareCard} onPress={() => navigation.navigate('Map', { sessionId: item.id })}>
            <Text style={styles.shareName}>{item.recipient.displayName}</Text>
            <Text style={styles.shareDetail}>{item.isPaused ? 'Paused' : 'Active'} • Expires: {new Date(item.endsAt).toLocaleDateString()}</Text>
          </TouchableOpacity>
        )}
        keyExtractor={(item: any) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>No active shares. Tap "Share Location" to start.</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, background: '#f5f5f5' },
  header: { background: 'white', padding: 20, paddingTop: 40 },
  greeting: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  actions: { flexDirection: 'row', padding: 16, gap: 8 },
  btnAction: { flex: 1, background: '#1976d2', padding: 12, borderRadius: 8, alignItems: 'center' },
  btnActionText: { color: 'white', fontWeight: '500' },
  btnSecondary: { background: 'white', borderWidth: 1, borderColor: '#1976d2' },
  btnSecondaryText: { color: '#1976d2', fontWeight: '500' },
  sectionTitle: { fontSize: 18, fontWeight: '600', padding: 16, paddingBottom: 8 },
  shareCard: { background: 'white', margin: 16, marginTop: 0, padding: 16, borderRadius: 12, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4 },
  shareName: { fontSize: 16, fontWeight: '500' },
  shareDetail: { fontSize: 12, color: '#666', marginTop: 4 },
  empty: { textAlign: 'center', color: '#666', padding: 20 },
});

export default DashboardScreen;

import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const API_URL = 'http://localhost:4000/api';

type NotificationsScreenProps = { navigation: any };

const NotificationsScreen: React.FC<NotificationsScreenProps> = ({ navigation }) => {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { loadNotifications(); }, []);

  const loadNotifications = async () => {
    if (!token) return;
    setRefreshing(true);
    try {
      const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
      const res = await api.get(`${API_URL}/notifications`);
      setNotifications(res.data);
    } catch (err) { console.error('Load notifications error:', err); }
    setRefreshing(false);
  };

  const markRead = async (id: string) => {
    if (!token) return;
    try {
      const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
      await api.put(`${API_URL}/notifications/${id}/read`);
      loadNotifications();
    } catch (err) { console.error('Mark read error:', err); }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}><Text style={styles.title}>Notifications</Text></View>
      <FlatList data={notifications} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadNotifications} />}
        keyExtractor={(item: any) => item.id}
        renderItem={({ item }: any) => (
          <TouchableOpacity style={[styles.notifCard, !item.isRead && styles.notifUnread]} onPress={() => markRead(item.id)}>
            <Text style={styles.notifTitle}>{item.title}</Text>
            <Text style={styles.notifMessage}>{item.message}</Text>
            <Text style={styles.notifTime}>{new Date(item.createdAt).toLocaleString()}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No notifications</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, background: '#f5f5f5' },
  header: { background: 'white', padding: 16, paddingTop: 50 },
  title: { fontSize: 20, fontWeight: 'bold' },
  notifCard: { background: 'white', margin: 16, marginTop: 0, padding: 16, borderRadius: 12 },
  notifUnread: { background: '#f0f7ff' },
  notifTitle: { fontSize: 16, fontWeight: '500', marginBottom: 4 },
  notifMessage: { fontSize: 14, color: '#666' },
  notifTime: { fontSize: 12, color: '#999', marginTop: 8 },
  empty: { textAlign: 'center', color: '#666', padding: 20 },
});

export default NotificationsScreen;

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

type RegisterScreenProps = { navigation: any };

const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleRegister = async () => {
    setLoading(true);
    try { await register(email, password, displayName); }
    catch (err: any) { Alert.alert('Registration Failed', err.response?.data?.error || 'Registration failed'); }
    finally { setLoading(false); }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>LocShare</Text>
        <Text style={styles.subtitle}>Create Account</Text>
        <TextInput style={styles.input} placeholder="Display Name" value={displayName} onChangeText={setDisplayName} />
        <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
        <TouchableOpacity style={styles.btnPrimary} onPress={handleRegister} disabled={loading}>
          <Text style={styles.btnText}>{loading ? 'Creating...' : 'Create Account'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Login')}><Text style={styles.link}>Already have an account? Login</Text></TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex:1, justifyContent: 'center', padding: 20, background: 'linear-gradient(135deg, #1976d2, #7b1fa2)' },
  card: { background: 'white', borderRadius: 16, padding: 30, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#1976d2', textAlign: 'center', marginBottom: 4 },
  subtitle: { fontSize: 18, color: '#666', textAlign: 'center', marginBottom: 24 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 16 },
  btnPrimary: { background: '#1976d2', padding: 14, borderRadius: 8, alignItems: 'center', marginBottom: 12 },
  btnText: { color: 'white', fontSize: 16, fontWeight: '500' },
  link: { color: '#1976d2', textAlign: 'center', marginTop: 8 },
});

export default RegisterScreen;

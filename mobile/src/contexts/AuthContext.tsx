import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

interface User { id: string; email: string; displayName: string; phoneNumber?: string; }
interface AuthContextType { user: User | null; token: string | null; loading: boolean; login: (email: string, password: string) => Promise<void>; register: (email: string, password: string, displayName: string) => Promise<void>; logout: () => void; }

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const API_URL = 'http://localhost:4000/api';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    SecureStore.getItemAsync('token').then(t => { if (t) { setToken(t); loadUser(t); } else setLoading(false); });
  }, []);

  const loadUser = async (tok: string) => {
    try {
      const res = await axios.get(`${API_URL}/users/me`, { headers: { Authorization: `Bearer ${tok}` } });
      setUser(res.data); setToken(tok); setLoading(false);
    } catch { logout(); }
  };

  const login = async (email: string, password: string) => {
    const res = await axios.post(`${API_URL}/auth/login`, { email, password });
    await SecureStore.setItemAsync('token', res.data.token);
    setToken(res.data.token); setUser(res.data.user);
  };

  const register = async (email: string, password: string, displayName: string) => {
    const res = await axios.post(`${API_URL}/auth/register`, { email, password, displayName });
    await SecureStore.setItemAsync('token', res.data.token);
    setToken(res.data.token); setUser(res.data.user);
  };

  const logout = async () => { await SecureStore.deleteItemAsync('token'); setToken(null); setUser(null); };

  return <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => { const ctx = useContext(AuthContext); if (!ctx) throw new Error('useAuth must be used within AuthProvider'); return ctx; };

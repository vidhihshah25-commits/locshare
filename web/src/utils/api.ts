import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://141.147.78.208:8080/api';

export const createApi = (token: string | null) => {
  const instance = axios.create({ baseURL: API_URL, headers: token ? { Authorization: `Bearer ${token}` } : {} });
  instance.interceptors.response.use(res => res, err => {
    if (err.response?.status === 401) localStorage.removeItem('token');
    return Promise.reject(err);
  });
  return instance;
};

export const useApi = () => {
  const { token } = useAuth();
  return createApi(token);
};

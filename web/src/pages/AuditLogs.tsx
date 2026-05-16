import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';

const AuditLogs: React.FC = () => {
  const { token } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (token) loadLogs(); }, [token]);

  const loadLogs = async () => {
    setLoading(true);
    const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
    const res = await api.get(`${API_URL}/audit/my-logs`);
    setLogs(res.data); setLoading(false);
  };

  const handleExport = async () => {
    const api = axios.create({ headers: { Authorization: `Bearer ${token}` } });
    const res = await api.get(`${API_URL}/audit/export`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url; link.download = `audit-logs-${Date.now()}.json`; link.click();
  };

  if (loading) return <div className="loading">Loading audit logs...</div>;

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '20px 0' }}>
        <h2>Audit Logs</h2>
        <button className="btn-secondary" onClick={handleExport}>Export Logs</button>
      </div>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead><tr style={{ background: '#f5f5f5' }}>
              <th style={{ padding: 12, textAlign: 'left' }}>Time</th><th style={{ padding: 12, textAlign: 'left' }}>Action</th>
              <th style={{ padding: 12, textAlign: 'left' }}>Resource</th><th style={{ padding: 12, textAlign: 'left' }}>Details</th>
            </tr></thead>
            <tbody>
              {logs.map((log: any) => <tr key={log.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: 12 }}>{format(new Date(log.timestamp), 'PPp')}</td>
                <td style={{ padding: 12 }}><span className="badge badge-active">{log.action}</span></td>
                <td style={{ padding: 12 }}>{log.resource}</td>
                <td style={{ padding: 12, fontSize: 12, color: '#666' }}>{log.details ? JSON.stringify(log.details) : '-'}</td>
              </tr>)}
            </tbody>
          </table>
          {logs.length === 0 && <p style={{ padding: 20, textAlign: 'center', color: '#666' }}>No audit logs found</p>}
        </div>
      </div>
    </div>
  );
};

export default AuditLogs;

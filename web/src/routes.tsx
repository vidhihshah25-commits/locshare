import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ShareLocation from './pages/ShareLocation';
import ActiveShares from './pages/ActiveShares';
import MapView from './pages/MapView';
import Places from './pages/Places';
import Notifications from './pages/Notifications';
import AuditLogs from './pages/AuditLogs';
import Header from './components/Header';
import Landing from './pages/Landing';

const AppRoutes: React.FC = () => {
  const { user, loading } = useAuth();
  
  if (loading) return <div className="loading">Loading...</div>;

  return (
    <>
      {user && <Header />}
      <Routes>
        <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Landing />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <Register />} />
        <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/share" element={user ? <ShareLocation /> : <Navigate to="/login" />} />
        <Route path="/shares" element={user ? <ActiveShares /> : <Navigate to="/login" />} />
        <Route path="/map/:sessionId" element={user ? <MapView /> : <Navigate to="/login" />} />
        <Route path="/places" element={user ? <Places /> : <Navigate to="/login" />} />
        <Route path="/notifications" element={user ? <Notifications /> : <Navigate to="/login" />} />
        <Route path="/audit" element={user ? <AuditLogs /> : <Navigate to="/login" />} />
      </Routes>
    </>
  );
};

export default AppRoutes;

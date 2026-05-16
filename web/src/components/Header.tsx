import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="header">
      <h1><Link to="/dashboard" style={{ textDecoration: 'none', color: 'inherit' }}>LocShare</Link></h1>
      <nav className="nav-links">
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/share">Share Location</Link>
        <Link to="/shares">Active Shares</Link>
        <Link to="/places">Places</Link>
        <Link to="/notifications">Notifications</Link>
        <Link to="/audit">Audit</Link>
      </nav>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 14, color: '#666' }}>{user?.displayName}</span>
        <button className="btn-secondary" onClick={() => { logout(); navigate('/login'); }}>Logout</button>
      </div>
    </header>
  );
};

export default Header;

import React, { useState, useEffect } from 'react';
import './App.css';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import HRDashboard from './components/HRDashboard';

export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    
    if (storedToken && storedUser) {
      setToken(storedToken);
      // Fetch latest profile status
      fetchProfile(storedToken);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchProfile = async (authToken) => {
    try {
      // We can hit a status or query endpoints depending on stored credentials.
      // For simplicity, let's parse the user info from localStorage and set state first
      const stored = JSON.parse(localStorage.getItem('user'));
      setUser(stored);
      
      // Verification ping to backend
      const res = await fetch(`${API_BASE}/status`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      if (res.status === 401) {
        logout();
      }
    } catch (err) {
      console.error('Error fetching server status:', err);
    } finally {
      setLoading(false);
    }
  };

  const login = (userData, userToken) => {
    localStorage.setItem('token', userToken);
    localStorage.setItem('user', JSON.stringify(userData));
    setToken(userToken);
    setUser(userData);
  };

  const logout = async () => {
    if (user && user.role === 'hr' && token) {
      try {
        // Log logout event on backend
        await fetch(`${API_BASE}/attendance/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
      } catch (err) {
        console.error('Error logging out from backend:', err);
      }
    }
    
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
  };

  const updateUserInfo = (updatedUser) => {
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        fontFamily: 'Outfit, sans-serif'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div className="logo-box" style={{ margin: '0 auto 16px', animation: 'pulse-ring 2s infinite' }}>F</div>
          <p style={{ color: '#64748B', fontWeight: 600 }}>Loading Forge India Portal...</p>
        </div>
      </div>
    );
  }

  if (!token || !user) {
    return <Login onLogin={login} />;
  }

  return (
    <div className="App fade-in">
      {user.role === 'admin' ? (
        <AdminDashboard token={token} user={user} onLogout={logout} />
      ) : (
        <HRDashboard token={token} user={user} onLogout={logout} onUserUpdate={updateUserInfo} />
      )}
    </div>
  );
}

export default App;

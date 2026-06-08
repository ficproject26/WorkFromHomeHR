import React, { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';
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

  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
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
          <p style={{ color: 'var(--text-light)', fontWeight: 600 }}>Loading Forge India Portal...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-3d"></div>
      
      {/* Global Theme Toggle */}
      <button 
        onClick={toggleTheme}
        style={{
          position: 'fixed',
          bottom: 24,
          left: 24,
          zIndex: 9999,
          background: 'var(--card-bg)',
          color: 'var(--text-dark)',
          border: 'var(--card-border)',
          borderRadius: '50%',
          width: 48,
          height: 48,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-md)',
          cursor: 'pointer',
          fontSize: 20
        }}
        title="Toggle Theme"
      >
        {theme === 'light' ? <Moon size={22} fill="currentColor" /> : <Sun size={22} fill="currentColor" />}
      </button>

      <div className="App fade-in">
        {!token || !user ? (
          <Login onLogin={login} />
        ) : user.role === 'admin' ? (
          <AdminDashboard token={token} user={user} onLogout={logout} />
        ) : (
          <HRDashboard token={token} user={user} onLogout={logout} onUserUpdate={updateUserInfo} />
        )}
      </div>
    </>
  );
}

export default App;

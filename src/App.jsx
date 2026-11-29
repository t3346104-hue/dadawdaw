import React, { useState, useEffect } from 'react';
import './App.css';
import { useLocationPath } from './lib/router';
import { apiRequest, getToken, setToken } from './lib/api';
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import AdminPage from './pages/AdminPage';
import BioPage from './pages/BioPage';

function App() {
  const { pathname } = useLocationPath();
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setAuthChecked(true);
      return;
    }
    apiRequest('/api/me')
      .then((res) => setUser(res.user))
      .catch(() => setToken(null))
      .finally(() => setAuthChecked(true));
  }, []);

  const handleLogout = () => {
    setToken(null);
    setUser(null);
  };

  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const isMainRoute =
    cleanPath === '/' ||
    cleanPath === '/login' ||
    cleanPath === '/register' ||
    cleanPath === '/dashboard' ||
    cleanPath === '/admin';

  useEffect(() => {
    if (isMainRoute) {
      document.title = 'SexBio — sexbio.netlify.app';
    }
  }, [isMainRoute]);

  if (!authChecked) {
    return (
      <div className="bio-loading">
        <span>SexBio</span>
      </div>
    );
  }

  if (cleanPath === '/') {
    return <LandingPage user={user} onLogout={handleLogout} />;
  }
  if (cleanPath === '/login') {
    return (
      <AuthPage
        mode="login"
        user={user}
        onAuthSuccess={setUser}
        onLogout={handleLogout}
      />
    );
  }
  if (cleanPath === '/register') {
    return (
      <AuthPage
        mode="register"
        user={user}
        onAuthSuccess={setUser}
        onLogout={handleLogout}
      />
    );
  }
  if (cleanPath === '/dashboard') {
    return (
      <DashboardPage
        user={user}
        onUserUpdate={setUser}
        onLogout={handleLogout}
      />
    );
  }
  if (cleanPath === '/admin') {
    return (
      <AdminPage
        user={user}
        onUserUpdate={setUser}
        onLogout={handleLogout}
      />
    );
  }

  const username = cleanPath.slice(1).toLowerCase();
  return <BioPage username={username} currentUser={user} />;
}

export default App;

import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { Link, navigate } from '../lib/router';
import { apiRequest, setToken } from '../lib/api';

export default function AuthPage({ mode = 'login', user, onAuthSuccess, onLogout }) {
  const params = new URLSearchParams(window.location.search);
  const prefill = params.get('username') || '';

  const [username, setUsername] = useState(prefill);
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [availability, setAvailability] = useState(null);
  const [emailStatus, setEmailStatus] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user]);

  useEffect(() => {
    if (mode !== 'register') return;
    const clean = username.trim().toLowerCase();
    if (!clean) {
      setAvailability(null);
      return;
    }
    const timer = setTimeout(() => {
      apiRequest(`/api/check-username/${encodeURIComponent(clean)}`)
        .then((res) => setAvailability(res))
        .catch(() => setAvailability(null));
    }, 250);
    return () => clearTimeout(timer);
  }, [username, mode]);

  useEffect(() => {
    if (mode !== 'register') return;
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setEmailStatus(null);
      return;
    }
    const timer = setTimeout(() => {
      apiRequest(`/api/check-email/${encodeURIComponent(cleanEmail)}`)
        .then((res) => setEmailStatus(res))
        .catch(() => setEmailStatus(null));
    }, 250);
    return () => clearTimeout(timer);
  }, [email, mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await apiRequest('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ username, email, password }),
        });
        setToken(res.token);
        onAuthSuccess(res.user);
        navigate('/dashboard');
      } else {
        const res = await apiRequest('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ identifier, password }),
        });
        setToken(res.token);
        onAuthSuccess(res.user);
        navigate(res.user.role === 'admin' ? '/admin' : '/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="site-shell">
      <div className="arch-grid" aria-hidden="true" />
      <Navbar user={user} onLogout={onLogout} />

      <main className="auth-main">
        <div className="auth-card pro-enter">
          <div className="auth-tabs">
            <Link to="/login" className={`auth-tab ${mode === 'login' ? 'active' : ''}`}>
              Login
            </Link>
            <Link to="/register" className={`auth-tab ${mode === 'register' ? 'active' : ''}`}>
              Claim Handle
            </Link>
          </div>

          <h1 className="auth-title">
            {mode === 'register' ? 'Claim your SexBio handle' : 'Sign in to SexBio'}
          </h1>
          <p className="auth-sub">
            {mode === 'register'
              ? 'Her hesap ve e-posta ile yalnızca 1 kullanıcı adı alınabilir.'
              : 'Kullanıcı adın veya kayıtlı e-postan ile giriş yap.'}
          </p>

          {error && <div className="form-alert error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            {mode === 'register' ? (
              <>
                <label className="field-group">
                  <span>Username (1 hak · kalıcı)</span>
                  <div className="prefix-input">
                    <span>sexbio.netlify.app/</span>
                    <input
                      type="text"
                      required
                      placeholder="kullaniciadi"
                      value={username}
                      onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''))}
                      maxLength={20}
                    />
                  </div>
                  {availability && (
                    <small className={availability.available ? 'text-ok' : 'text-bad'}>
                      {availability.available
                        ? '✓ Kullanıcı adı müsait'
                        : `✕ ${availability.reason}`}
                    </small>
                  )}
                </label>

                <label className="field-group">
                  <span>Email</span>
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  {emailStatus && (
                    <small className={emailStatus.available ? 'text-ok' : 'text-bad'}>
                      {emailStatus.available
                        ? '✓ E-posta kayıt için uygun'
                        : `✕ ${emailStatus.reason}`}
                    </small>
                  )}
                </label>
              </>
            ) : (
              <label className="field-group">
                <span>Username or Email</span>
                <input
                  type="text"
                  required
                  placeholder="kullaniciadi veya email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </label>
            )}

            <label className="field-group">
              <span>Password</span>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading || (mode === 'register' && (availability?.available === false || emailStatus?.available === false))}
            >
              {loading
                ? 'Please wait...'
                : mode === 'register'
                  ? 'Claim Handle & Continue'
                  : 'Sign In'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

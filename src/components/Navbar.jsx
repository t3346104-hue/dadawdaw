import React from 'react';
import { Link, navigate } from '../lib/router';

export default function Navbar({ user, onLogout }) {
  return (
    <header className="site-nav">
      <div className="nav-inner">
        <Link to="/" className="nav-brand">
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-word">SexBio</span>
          <span className="brand-host">sexbio.netlify.app</span>
        </Link>

        <nav className="nav-actions">
          {user ? (
            <>
              <Link to={`/${user.username}`} className="nav-link">
                /{user.username}
              </Link>
              <Link to="/dashboard" className="nav-btn secondary">
                Dashboard
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="nav-btn admin-pill">
                  Admin
                </Link>
              )}
              <button
                type="button"
                className="nav-btn ghost"
                onClick={() => {
                  onLogout();
                  navigate('/');
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">
                Login
              </Link>
              <Link to="/register" className="nav-btn primary">
                Claim Handle
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { Link, navigate } from '../lib/router';
import { apiRequest, resolveMediaUrl } from '../lib/api';
import { SPECIAL_BADGES } from '../data/badges';

export default function AdminPage({ user, onUserUpdate, onLogout }) {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'admin') {
      navigate('/dashboard');
      return;
    }

    apiRequest('/api/admin/users')
      .then((res) => setUsers(res.users))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user || user.role !== 'admin') return null;

  const toggleBadge = async (targetUser, badgeId) => {
    const hasBadge = targetUser.badges.includes(badgeId);
    const nextBadges = hasBadge
      ? targetUser.badges.filter((id) => id !== badgeId)
      : [...targetUser.badges, badgeId];

    setError('');
    try {
      const res = await apiRequest(`/api/admin/users/${targetUser.id}/badges`, {
        method: 'PUT',
        body: JSON.stringify({ badges: nextBadges }),
      });

      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, badges: res.user.badges } : u))
      );

      if (targetUser.id === user.id) {
        onUserUpdate({ ...user, badges: res.user.badges });
      }

      setStatusMsg(`✓ @${targetUser.username} rozetleri güncellendi`);
      setTimeout(() => setStatusMsg(''), 2200);
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleRole = async (targetUser) => {
    const nextRole = targetUser.role === 'admin' ? 'user' : 'admin';
    setError('');
    try {
      const res = await apiRequest(`/api/admin/users/${targetUser.id}/role`, {
        method: 'PUT',
        body: JSON.stringify({ role: nextRole }),
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, role: res.role } : u))
      );
      setStatusMsg(`✓ @${targetUser.username} rolü: ${res.role}`);
      setTimeout(() => setStatusMsg(''), 2200);
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteUser = async (targetUser) => {
    if (!window.confirm(`@${targetUser.username} hesabını kalıcı olarak silmek istediğine emin misin?`)) {
      return;
    }
    setError('');
    try {
      await apiRequest(`/api/admin/users/${targetUser.id}`, {
        method: 'DELETE',
      });
      setUsers((prev) => prev.filter((u) => u.id !== targetUser.id));
      setStatusMsg(`✓ @${targetUser.username} hesabı silindi`);
      setTimeout(() => setStatusMsg(''), 2400);
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.username.includes(q) ||
      u.email.toLowerCase().includes(q) ||
      String(u.uid) === q
    );
  });

  return (
    <div className="site-shell">
      <div className="arch-grid" aria-hidden="true" />
      <Navbar user={user} onLogout={onLogout} />

      <main className="dash-main">
        <div className="dash-header">
          <div>
            <h1>SexBio Admin · Badge Authority</h1>
            <p className="dash-sub">
              Yetki ve Premium rozetleri yalnızca admin tarafından verilir. Toplam kullanıcı:{' '}
              <strong>{users.length}</strong>
            </p>
          </div>
          <input
            type="search"
            className="admin-search"
            placeholder="Search username, email, or UID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {statusMsg && <div className="form-alert success">{statusMsg}</div>}
        {error && <div className="form-alert error">{error}</div>}

        {loading ? (
          <p className="muted-text">Loading users...</p>
        ) : (
          <div className="admin-user-list">
            {filtered.map((u) => (
              <div key={u.id} className="admin-user-card">
                <div className="admin-user-top">
                  <div className="admin-user-id">
                    {u.avatar ? (
                      <img src={resolveMediaUrl(u.avatar)} alt={u.username} className="admin-avatar" />
                    ) : (
                      <div className="admin-avatar pfp-placeholder">{(u.username || '?')[0].toUpperCase()}</div>
                    )}
                    <div>
                      <div className="admin-name-row">
                        <Link to={`/${u.username}`} className="inline-link">
                          @{u.username}
                        </Link>
                        <span className="uid-inline">UID #{u.uid}</span>
                        <span className={`role-pill ${u.role}`}>{u.role}</span>
                      </div>
                      <small className="muted-text">
                        {u.email} · {u.views} views
                      </small>
                    </div>
                  </div>

                  {u.id !== user.id && (
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="nav-btn ghost"
                        onClick={() => toggleRole(u)}
                      >
                        {u.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                      </button>
                      <button
                        type="button"
                        className="del-btn"
                        onClick={() => deleteUser(u)}
                      >
                        Delete Account
                      </button>
                    </div>
                  )}
                </div>

                <div className="badge-toggles">
                  {SPECIAL_BADGES.map((badge) => {
                    const active = u.badges.includes(badge.id);
                    return (
                      <button
                        key={badge.id}
                        type="button"
                        className={`badge-toggle-chip ${active ? 'active' : ''}`}
                        onClick={() => toggleBadge(u, badge.id)}
                        style={{ color: active ? badge.color : '#7c8294' }}
                        title={badge.description}
                      >
                        <span className="chip-svg">{badge.icon}</span>
                        <span>{badge.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

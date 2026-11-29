import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { Link, navigate } from '../lib/router';
import { apiRequest, resolveMediaUrl } from '../lib/api';
import { ALL_BADGES, SPECIAL_BADGES, renderBadgeIcon } from '../data/badges';

export default function LandingPage({ user, onLogout }) {
  const [claimInput, setClaimInput] = useState('');
  const [availability, setAvailability] = useState(null);
  const [explore, setExplore] = useState({ totalUsers: 0, profiles: [] });
  const [cardTilt, setCardTilt] = useState({ rx: 4, ry: -8 });
  const [spot, setSpot] = useState({ x: 50, y: 30 });

  useEffect(() => {
    apiRequest('/api/explore')
      .then((data) => setExplore(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const clean = claimInput.trim().toLowerCase();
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
  }, [claimInput]);

  const handleClaimSubmit = (e) => {
    e.preventDefault();
    const clean = claimInput.trim().toLowerCase();
    if (!clean) {
      navigate(user ? '/dashboard' : '/register');
      return;
    }
    navigate(`/register?username=${encodeURIComponent(clean)}`);
  };

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setSpot({ x: nx * 100, y: ny * 100 });
    setCardTilt({
      rx: (0.5 - ny) * 16,
      ry: (nx - 0.5) * 20,
    });
  };

  const handleHeroMouseLeave = () => {
    setCardTilt({ rx: 4, ry: -8 });
  };

  const previewBadges = SPECIAL_BADGES.slice(0, 5);

  return (
    <div
      className="site-shell"
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
      style={{ '--spot-x': `${spot.x}%`, '--spot-y': `${spot.y}%` }}
    >
      <div className="arch-grid" aria-hidden="true" />
      <div className="cursor-spotlight" aria-hidden="true" />
      <Navbar user={user} onLogout={onLogout} />

      <main className="landing-main">
        {/* Split 3D Hero */}
        <section className="pro-hero">
          <div className="pro-hero-left pro-enter">
            <div className="hero-tag">
              <span className="tag-dot" />
              <span>sexbio.netlify.app</span>
            </div>

            <h1 className="pro-title">
              One sharp link.
              <br />
              <span>Built to stand out.</span>
            </h1>

            <p className="pro-sub">
              Video ve GIF arka planları, özel fare imleçleri, müzik çalar ve
              kişiselleştirilebilir bio kartları. Her hesap için tek benzersiz kullanıcı adı.
            </p>

            <form onSubmit={handleClaimSubmit} className="claim-box">
              <span className="claim-prefix">sexbio.netlify.app/</span>
              <input
                type="text"
                placeholder="kullaniciadi"
                value={claimInput}
                onChange={(e) => setClaimInput(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''))}
                maxLength={20}
              />
              <button type="submit" className="claim-submit">
                {user ? 'Dashboard' : 'Claim'}
              </button>
            </form>

            {availability && (
              <div className={`availability-msg ${availability.available ? 'ok' : 'bad'}`}>
                {availability.available
                  ? `✓ sexbio.netlify.app/${claimInput.trim().toLowerCase()} müsait`
                  : `✕ ${availability.reason}`}
              </div>
            )}

            <div className="pro-metrics">
              <div className="metric-item">
                <strong>{explore.totalUsers || 2}</strong>
                <span>Active Handles</span>
              </div>
              <div className="metric-sep" />
              <div className="metric-item">
                <strong>60+</strong>
                <span>Custom Badges</span>
              </div>
              <div className="metric-sep" />
              <div className="metric-item">
                <strong>1 : 1</strong>
                <span>Handle Per Account</span>
              </div>
            </div>
          </div>

          {/* Interactive 3D Layered Card Preview */}
          <div className="pro-hero-right pro-enter-delay">
            <div
              className="stage-3d"
              style={{
                transform: `perspective(1200px) rotateX(${cardTilt.rx}deg) rotateY(${cardTilt.ry}deg)`,
              }}
            >
              <div className="card-3d-shell">
                <div className="card-3d-banner">
                  <img src="/defaults/kisakay/banner.jpg" alt="" />
                </div>

                <div className="card-3d-layer-avatar">
                  <img src="/defaults/pfp1.gif" alt="Preview avatar" />
                  <span className="card-3d-status" />
                </div>

                <div className="card-3d-layer-meta">
                  <div className="card-3d-name">sexbio</div>
                  <div className="card-3d-handle">sexbio.netlify.app/sexbio</div>
                  <div className="card-3d-badges">
                    {previewBadges.map((b) => (
                      <span key={b.id} style={{ color: b.color }} title={b.name}>
                        {b.icon}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="card-3d-layer-player">
                  <img src="/defaults/cover.png" alt="" />
                  <div className="card-3d-track">
                    <strong>Custom Audio</strong>
                    <span>MP3 · Vinyl · Progress</span>
                    <div className="card-3d-bar"><div /></div>
                  </div>
                </div>

                <div className="card-3d-layer-footer">
                  <Link to="/sexbio" className="card-3d-cta">
                    Open Live Profile ↗
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Clean Capabilities Row (Minimal SVG, no emojis) */}
        <section className="cap-grid">
          <div className="cap-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <rect x="2" y="4" width="20" height="16" rx="3" />
              <path d="M10 9l5 3-5 3V9z" fill="currentColor" stroke="none" />
            </svg>
            <h3>Video &amp; GIF Media</h3>
            <p>MP4, WebM veya hareketli GIF arka planları, banner ve özel avatar desteği.</p>
          </div>
          <div className="cap-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M4 4l7.5 16 2.5-6.5L20.5 11 4 4z" />
            </svg>
            <h3>Custom Cursors</h3>
            <p>Glow dot, sparkle trail, crosshair veya kendi yüklediğin imleç görseli.</p>
          </div>
          <div className="cap-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 16.8 5.9 20.4l1.5-6.8L2.2 9l6.9-.7L12 2z" />
            </svg>
            <h3>Premium Badges</h3>
            <p>Admin onaylı yetki rozetleri ve Premium üyelere özel 60+ rozet koleksiyonu.</p>
          </div>
          <div className="cap-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <rect x="3" y="3" width="8" height="8" rx="2" />
              <rect x="13" y="3" width="8" height="8" rx="2" />
              <rect x="3" y="13" width="8" height="8" rx="2" />
              <rect x="13" y="13" width="8" height="8" rx="2" />
            </svg>
            <h3>Community Templates</h3>
            <p>Kullanıcıların oluşturduğu şablonları ve GitHub kaynaklı tasarımları tek tıkla uygula.</p>
          </div>
        </section>

        {/* Live Profiles Directory */}
        <section className="explore-section">
          <div className="section-head">
            <h2>Live Profiles</h2>
            <span className="section-sub">sexbio.netlify.app üzerindeki aktif sayfalar</span>
          </div>

          <div className="explore-grid">
            {explore.profiles.map((p) => (
              <Link
                key={p.username}
                to={`/${p.username}`}
                className="explore-card"
                style={{ '--card-accent': p.accent || '#ffffff' }}
              >
                {p.avatar ? (
                  <img src={resolveMediaUrl(p.avatar)} alt={p.username} className="explore-avatar" />
                ) : (
                  <div className="explore-avatar pfp-placeholder">{(p.username || '?')[0].toUpperCase()}</div>
                )}
                <div className="explore-info">
                  <div className="explore-top">
                    <span className="explore-name">{p.displayName}</span>
                    <span className="explore-uid">#{p.uid}</span>
                  </div>
                  <div className="explore-handle">/{p.username}</div>
                  <div className="explore-meta">
                    <div className="explore-badges">
                      {p.badges.map((bid) => {
                        const badge = ALL_BADGES.find((b) => b.id === bid);
                        if (!badge) return null;
                        return (
                          <span
                            key={bid}
                            className="mini-badge"
                            style={{ color: badge.color }}
                            title={badge.name}
                          >
                            {renderBadgeIcon(badge)}
                          </span>
                        );
                      })}
                    </div>
                    <span className="explore-views">{p.views} views</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

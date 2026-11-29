import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from '../lib/router';
import { apiRequest, resolveMediaUrl } from '../lib/api';
import {
  SPECIAL_BADGES,
  PREMIUM_COSMETIC_BADGES,
  renderBadgeIcon,
} from '../data/badges';
import { getPlatformMeta } from '../data/platforms';
import EffectOverlay from '../components/EffectOverlay';
import CustomCursor from '../components/CustomCursor';
import viewIcon from '../images/viewW.svg';

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function isVideoMedia(url, fallbackType) {
  if (!url) return false;
  if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url)) return true;
  if (/\.(gif|png|jpe?g|webp|svg|avif)(\?.*)?$/i.test(url)) return false;
  return fallbackType === 'video';
}

export default function BioPage({ username, currentUser }) {
  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [views, setViews] = useState(0);

  const [showOverlay, setShowOverlay] = useState(true);
  const [entered, setEntered] = useState(false);

  // Audio player
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.75);

  // Typewriter
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [bioText, setBioText] = useState('');

  // Interaction
  const [copiedId, setCopiedId] = useState('');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  // Make body transparent so media background shows through
  useEffect(() => {
    const prevBody = document.body.style.background;
    const prevBodyColor = document.body.style.backgroundColor;
    const prevRoot = document.documentElement.style.backgroundColor;
    document.body.style.background = 'transparent';
    document.body.style.backgroundColor = 'transparent';
    document.documentElement.style.backgroundColor = 'transparent';
    return () => {
      document.body.style.background = prevBody;
      document.body.style.backgroundColor = prevBodyColor;
      document.documentElement.style.backgroundColor = prevRoot;
    };
  }, []);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    setShowOverlay(true);
    setEntered(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setBioText('');
    setCharIndex(0);
    setPhraseIndex(0);
    setIsDeleting(false);

    apiRequest(`/api/u/${encodeURIComponent(username)}`)
      .then((res) => {
        setData(res.profile);
        setViews(res.profile.views);
        return apiRequest(`/api/u/${encodeURIComponent(username)}/view`, {
          method: 'POST',
        });
      })
      .then((viewRes) => {
        if (viewRes && typeof viewRes.views === 'number') {
          setViews(viewRes.views);
        }
      })
      .catch(() => {
        setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [username]);

  // Dynamic browser tab title showing the profile owner's name
  useEffect(() => {
    if (notFound) {
      document.title = `@${username} | SexBio`;
      return;
    }
    if (!data) return;
    const ownerName = `@${data.username}`;
    const displayLabel = data.profile?.displayName || data.username;
    let step = 0;

    document.title = `${displayLabel} | SexBio`;
    const timer = setInterval(() => {
      step = (step + 1) % (ownerName.length + 3);
      if (step === 0) {
        document.title = `${displayLabel} | SexBio`;
      } else if (step <= ownerName.length) {
        document.title = `${ownerName.slice(0, step)} | SexBio`;
      } else {
        document.title = `${ownerName} | SexBio`;
      }
    }, 340);

    return () => {
      clearInterval(timer);
      document.title = 'SexBio';
    };
  }, [data, notFound, username]);

  // Empty bio phrases stay empty until the user writes their own
  const phrases = useMemo(() => {
    if (Array.isArray(data?.profile?.bioPhrases) && data.profile.bioPhrases.length > 0) {
      return data.profile.bioPhrases;
    }
    return [];
  }, [data?.profile?.bioPhrases]);

  useEffect(() => {
    if (!data || phrases.length === 0) {
      setBioText('');
      return;
    }
    const currentPhrase = phrases[phraseIndex % phrases.length] || '';
    const speed = isDeleting ? 35 : 68;

    let pauseTimer;
    const timer = setTimeout(() => {
      if (!isDeleting) {
        if (charIndex < currentPhrase.length) {
          setBioText(currentPhrase.slice(0, charIndex + 1));
          setCharIndex((c) => c + 1);
        } else {
          pauseTimer = setTimeout(() => setIsDeleting(true), 1400);
        }
      } else {
        if (charIndex > 0) {
          setBioText(currentPhrase.slice(0, charIndex - 1));
          setCharIndex((c) => c - 1);
        } else {
          setIsDeleting(false);
          setPhraseIndex((p) => (p + 1) % phrases.length);
        }
      }
    }, speed);

    return () => {
      clearTimeout(timer);
      if (pauseTimer) clearTimeout(pauseTimer);
    };
  }, [charIndex, isDeleting, phraseIndex, data, phrases]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const handleOverlayClick = () => {
    setShowOverlay(false);
    setEntered(true);
    const audio = audioRef.current;
    if (audio && data?.profile?.audio?.enabled) {
      audio.volume = volume;
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handlePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    }
  };

  const handleSeek = (e) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    audio.currentTime = ratio * duration;
    setCurrentTime(audio.currentTime);
  };

  const handleCopyWallet = (id, address) => {
    navigator.clipboard
      .writeText(address)
      .then(() => {
        setCopiedId(id);
        setTimeout(() => setCopiedId(''), 1800);
      })
      .catch(() => {});
  };

  if (loading) {
    return (
      <div className="bio-loading">
        <span>Loading @{username}...</span>
      </div>
    );
  }

  if (notFound || !data) {
    return (
      <div className="site-shell">
        <div className="arch-grid" aria-hidden="true" />
        <main className="notfound-main">
          <div className="notfound-card">
            <span className="notfound-badge">404 · UNCLAIMED</span>
            <h1>@{username} is available</h1>
            <p>Bu kullanıcı adı henüz kimse tarafından alınmamış.</p>
            <div className="notfound-actions">
              <Link to={`/register?username=${encodeURIComponent(username)}`} className="claim-submit">
                Claim sexbio.netlify.app/{username}
              </Link>
              <Link to="/" className="nav-btn ghost">
                Back Home
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const p = data.profile;
  const isOwner = currentUser && currentUser.username === data.username;
  const bgUrl = resolveMediaUrl(p.bgSrc);
  const avatarUrl = resolveMediaUrl(p.avatar);
  const bannerUrl = resolveMediaUrl(p.banner);
  const cursorUrl = resolveMediaUrl(p.customCursorUrl);
  const audioSrc = resolveMediaUrl(p.audio?.src);
  const audioCover = resolveMediaUrl(p.audio?.cover || '/defaults/cover.png');
  const bgIsVideo = isVideoMedia(bgUrl, p.bgType);

  const grantedIds = Array.isArray(data.badges) ? data.badges : [];
  const activeAuthorityIds =
    data.isPremium && Array.isArray(p.visibleBadges)
      ? grantedIds.filter((id) => p.visibleBadges.includes(id))
      : grantedIds;

  const authorityBadges = SPECIAL_BADGES.filter((b) => activeAuthorityIds.includes(b.id));
  const cosmeticBadges = data.isPremium
    ? PREMIUM_COSMETIC_BADGES.filter((b) => (p.cosmeticBadges || []).includes(b.id))
    : [];
  const displayedBadges = [...authorityBadges, ...cosmeticBadges];

  const statusColorMap = {
    online: '#22c55e',
    dnd: '#ef4444',
    idle: '#f59e0b',
    offline: '#6b7280',
  };

  const cardStyle = {
    '--accent': p.accent || '#ffffff',
    '--accent-glow': p.glow || 'rgba(255,255,255,0.35)',
    '--card-blur': `${p.cardBlur ?? 14}px`,
    '--card-width': `${p.cardWidth ?? 470}px`,
    '--card-bg': `rgba(12, 12, 18, ${p.cardOpacity ?? 0.58})`,
    borderRadius: `${p.borderRadius ?? 22}px`,
    fontFamily: `'${p.font || 'Poppins'}', sans-serif`,
    transform: p.tiltEnabled
      ? `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
      : 'none',
  };

  const playerStyle = p.playerStyle || 'classic';

  return (
    <div
      className="app-container"
      style={{ '--accent': p.accent || '#ffffff', '--accent-glow': p.glow || 'rgba(255,255,255,0.35)' }}
    >
      <CustomCursor
        cursorType={p.cursorType || 'default'}
        accentColor={p.accent || '#ffffff'}
        customUrl={cursorUrl}
        cursorSize={p.cursorSize || 32}
      />

      {bgUrl && bgIsVideo ? (
        <video key={bgUrl} autoPlay loop muted playsInline className="media-background">
          <source src={bgUrl} />
        </video>
      ) : bgUrl ? (
        <img key={bgUrl} src={bgUrl} alt="" className="media-background" />
      ) : null}

      <div className="bg-vignette" aria-hidden="true" />
      <EffectOverlay effect={p.effect || 'none'} accentColor={p.accent || '#ffffff'} />

      {showOverlay && (
        <div className="overlay" onClick={handleOverlayClick} role="button" tabIndex={0}>
          <div className="overlay-content">
            <span className="overlay-brand">{p.displayName || data.username}</span>
            <p className="click">{p.splashText || 'click to enter...'}</p>
          </div>
        </div>
      )}

      <main
        className={`main-container ${entered ? 'entered' : ''} ${bannerUrl ? 'has-banner' : ''}`}
        style={cardStyle}
        onMouseMove={(e) => {
          if (!p.tiltEnabled) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          setTilt({ rx: -y * 8, ry: x * 8 });
        }}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      >
        {bannerUrl && (
          <div className="card-banner-wrap">
            <img src={bannerUrl} alt="" className="card-banner" />
          </div>
        )}

        {(p.showUid || p.showViews) && (
          <div className="card-top-bar">
            {p.showUid ? (
              <div className="uid-pill" title={`User ID #${data.uid}`}>
                <span className="uid-dot" />
                <span>UID #{data.uid}</span>
              </div>
            ) : (
              <span />
            )}
            {p.showViews && (
              <div className="view-pill" title="Profile Views">
                <img src={viewIcon} className="view-icon" alt="Views" />
                <span>{views.toLocaleString()}</span>
              </div>
            )}
          </div>
        )}

        <div className={`avatar-wrapper ${bannerUrl ? 'avatar-over-banner' : ''}`}>
          {avatarUrl ? (
            <img src={avatarUrl} className="pfp" alt={data.username} />
          ) : (
            <div className="pfp pfp-placeholder" aria-label={data.username}>
              {(data.username || '?')[0].toUpperCase()}
            </div>
          )}
          <span
            className="presence-dot"
            style={{
              background: statusColorMap[p.status] || '#22c55e',
              boxShadow: `0 0 10px ${statusColorMap[p.status] || '#22c55e'}`,
            }}
            title={p.status}
          />
        </div>

        <div className="identity-block">
          <h1 className="name">{p.displayName || data.username}</h1>
          <span className="handle-sub">@{data.username}</span>

          {displayedBadges.length > 0 && (
            <div
              className={`badges-bar ${data.isPremium && p.monochromeBadges ? 'monochrome' : ''}`}
              aria-label="Badges"
            >
              {displayedBadges.map((badge) => {
                const customColor = data.isPremium && p.badgeColor ? p.badgeColor : badge.color;
                return (
                  <div
                    key={badge.id}
                    className="badge-item"
                    style={{
                      color: customColor,
                      '--badge-glow': badge.glow || `${customColor}99`,
                    }}
                    data-tooltip={`${badge.name} — ${badge.description}`}
                  >
                    {renderBadgeIcon(badge)}
                  </div>
                );
              })}
            </div>
          )}

          {phrases.length > 0 && (
            <p className="bio">
              {bioText}
              <span className="bio-cursor">|</span>
            </p>
          )}

          {p.location && (
            <div className="location-pill">
              <span>📍</span>
              <span>{p.location}</span>
            </div>
          )}
        </div>

        {p.links && p.links.length > 0 && (
          <div className="links">
            {p.links.map((link) => {
              const meta = getPlatformMeta(link.platform);
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="social-btn social-svg-btn"
                  title={link.label || meta.name}
                  style={{ color: meta.color }}
                >
                  {meta.icon}
                </a>
              );
            })}
          </div>
        )}

        {p.audio?.enabled && audioSrc && (
          <>
            <div className="divider" />
            <div className={`song-card player-${playerStyle}`}>
              <img
                src={audioCover}
                className={`songcover ${isPlaying ? 'spinning-glow' : ''} ${
                  playerStyle === 'vinyl' && isPlaying ? 'vinyl-spin' : ''
                }`}
                alt={p.audio.title}
              />
              <div className="song-details">
                <div className="song-header">
                  <div style={{ minWidth: 0 }}>
                    <div className="songtitle">{p.audio.title || 'Untitled'}</div>
                    <div className="artist">{p.audio.artist || 'Unknown'}</div>
                  </div>
                  <div className="player-controls">
                    <button
                      type="button"
                      className="ctrl-btn play-btn"
                      onClick={handlePlayPause}
                      title={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying ? '❚❚' : '▶'}
                    </button>
                  </div>
                </div>

                {playerStyle !== 'minimal' && (
                  <>
                    <div className="progress-bar-container" onClick={handleSeek}>
                      <div
                        className="progress-bar"
                        style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                      />
                    </div>

                    <div className="song-footer">
                      <span className="time-label">
                        {formatTime(currentTime)} / {formatTime(duration)}
                      </span>
                      <div className="volume-wrap">
                        <span className="vol-icon">🔊</span>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={volume}
                          onChange={(e) => setVolume(parseFloat(e.target.value))}
                          className="volume-slider"
                          aria-label="Volume"
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
              <audio
                key={audioSrc}
                ref={audioRef}
                src={audioSrc}
                loop
                onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              />
            </div>
          </>
        )}

        {p.wallets && p.wallets.length > 0 && (
          <>
            <div className="divider" />
            <div className="wallet-row">
              {p.wallets.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  className="wallet-btn"
                  onClick={() => handleCopyWallet(w.id, w.address)}
                >
                  <span className="wallet-tag">{w.currency}</span>
                  <span className="wallet-status">
                    {copiedId === w.id ? 'Copied!' : `Copy ${w.currency}`}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
      </main>

      <div className="bio-floating-actions">
        {isOwner ? (
          <Link to="/dashboard" className="studio-toggle">
            ✎ Edit My Bio
          </Link>
        ) : (
          <Link to="/" className="studio-toggle">
            Create yours on SexBio
          </Link>
        )}
      </div>
    </div>
  );
}

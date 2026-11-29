import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { Link, navigate } from '../lib/router';
import { apiRequest, uploadMediaFile, resolveMediaUrl } from '../lib/api';
import {
  SPECIAL_BADGES,
  PREMIUM_COSMETIC_BADGES,
  renderBadgeIcon,
} from '../data/badges';
import {
  GITHUB_TEMPLATES,
  TRACKS,
  EFFECTS,
  CURSOR_STYLES,
  PLAYER_STYLES,
  FONTS,
} from '../data/templates';
import { SOCIAL_PLATFORMS } from '../data/platforms';

function detectTypeFromUrl(url, fallback = 'video') {
  if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url)) return 'video';
  if (/\.(gif|png|jpe?g|webp|svg|avif)(\?.*)?$/i.test(url)) return 'gif';
  return fallback;
}

function cleanSongTitle(filename) {
  return filename
    .replace(/\.[^/.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .trim()
    .slice(0, 60);
}

export default function DashboardPage({ user, onUserUpdate, onLogout }) {
  const [tab, setTab] = useState('profile');
  const [profile, setProfile] = useState(user?.profile || null);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState('');
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const [newBioLine, setNewBioLine] = useState('');
  const [badgeSearch, setBadgeSearch] = useState('');

  // Community templates
  const [communityTemplates, setCommunityTemplates] = useState([]);
  const [tplName, setTplName] = useState('');
  const [tplDesc, setTplDesc] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    setProfile(user.profile);
  }, [user]);

  useEffect(() => {
    apiRequest('/api/templates')
      .then((res) => setCommunityTemplates(res.templates || []))
      .catch(() => {});
  }, []);

  if (!user || !profile) return null;

  const isPremium = Boolean(user.isPremium || user.role === 'admin' || (user.badges || []).includes('premium'));

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const persistProfile = async (nextProfile, successMsg = '✓ Değişiklikler kaydedildi!') => {
    setSaving(true);
    setError('');
    try {
      const res = await apiRequest('/api/profile', {
        method: 'PUT',
        body: JSON.stringify(nextProfile),
      });
      onUserUpdate(res.user);
      setProfile(res.user.profile);
      notify(successMsg);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSave = () => persistProfile(profile);

  const handleUpload = async (file, target) => {
    if (!file) return;
    setUploadingField(target);
    setError('');
    try {
      const url = await uploadMediaFile(file);
      let updated = profile;
      if (target === 'bg') {
        const isVideo = /\.(mp4|webm|mov|m4v)$/i.test(file.name) || file.type.startsWith('video/');
        updated = { ...profile, bgType: isVideo ? 'video' : 'gif', bgSrc: url };
      } else if (target === 'banner') {
        updated = { ...profile, banner: url };
      } else if (target === 'avatar') {
        updated = { ...profile, avatar: url };
      } else if (target === 'cursor') {
        updated = { ...profile, cursorType: 'custom', customCursorUrl: url };
      } else if (target === 'audio') {
        const autoTitle = cleanSongTitle(file.name) || 'Custom Track';
        updated = {
          ...profile,
          audio: {
            ...profile.audio,
            enabled: true,
            title: autoTitle,
            artist: profile.displayName || user.username,
            src: url,
          },
        };
      } else if (target === 'cover') {
        updated = {
          ...profile,
          audio: { ...profile.audio, cover: url },
        };
      }
      setProfile(updated);
      await persistProfile(updated, '✓ Yüklendi ve profile kaydedildi!');
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingField('');
    }
  };

  const applyTemplateStyle = async (styleObj, label, templateIdForStats = null) => {
    const merged = {
      ...profile,
      ...styleObj,
      audio: styleObj.audio ? { ...profile.audio, ...styleObj.audio } : profile.audio,
    };
    setProfile(merged);
    await persistProfile(merged, `✓ "${label}" şablonu uygulandı!`);
    if (templateIdForStats) {
      apiRequest(`/api/templates/${templateIdForStats}/use`, { method: 'POST' }).catch(() => {});
    }
  };

  const handlePublishTemplate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiRequest('/api/templates', {
        method: 'POST',
        body: JSON.stringify({ name: tplName, description: tplDesc }),
      });
      setCommunityTemplates((prev) => [res.template, ...prev]);
      if (res.templateQuota) {
        onUserUpdate({ ...user, templateQuota: res.templateQuota });
      }
      setTplName('');
      setTplDesc('');
      notify('✓ Şablonun topluluk galerisinde paylaşıldı!');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteTemplate = async (id) => {
    try {
      await apiRequest(`/api/templates/${id}`, { method: 'DELETE' });
      setCommunityTemplates((prev) => prev.filter((t) => t.id !== id));
      notify('✓ Şablon silindi.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateMyBadges = async (patch) => {
    setError('');
    try {
      const res = await apiRequest('/api/my-badges', {
        method: 'PUT',
        body: JSON.stringify(patch),
      });
      onUserUpdate(res.user);
      setProfile(res.user.profile);
      notify('✓ Rozet ayarların güncellendi!');
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleAuthorityBadgeVisibility = (badgeId) => {
    const granted = user.badges || [];
    const currentVisible = Array.isArray(profile.visibleBadges) ? profile.visibleBadges : granted;
    const nextVisible = currentVisible.includes(badgeId)
      ? currentVisible.filter((id) => id !== badgeId)
      : [...currentVisible, badgeId];
    handleUpdateMyBadges({ visibleBadges: nextVisible });
  };

  const toggleCosmeticBadge = (badgeId) => {
    const current = profile.cosmeticBadges || [];
    const next = current.includes(badgeId)
      ? current.filter((id) => id !== badgeId)
      : [...current, badgeId];
    handleUpdateMyBadges({ cosmeticBadges: next });
  };

  const addBioPhrase = () => {
    const trimmed = newBioLine.trim();
    if (!trimmed) return;
    setProfile((prev) => ({
      ...prev,
      bioPhrases: [...(prev.bioPhrases || []), trimmed].slice(0, 5),
    }));
    setNewBioLine('');
  };

  const removeBioPhrase = (idx) => {
    setProfile((prev) => ({
      ...prev,
      bioPhrases: prev.bioPhrases.filter((_, i) => i !== idx),
    }));
  };

  const addLink = () => {
    setProfile((prev) => ({
      ...prev,
      links: [
        ...(prev.links || []),
        { id: `l-${Date.now()}`, platform: 'discord', label: 'Discord', url: 'https://discord.com/' },
      ],
    }));
  };

  const updateLink = (id, patch) => {
    setProfile((prev) => ({
      ...prev,
      links: prev.links.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    }));
  };

  const removeLink = (id) => {
    setProfile((prev) => ({
      ...prev,
      links: prev.links.filter((l) => l.id !== id),
    }));
  };

  const addWallet = () => {
    setProfile((prev) => ({
      ...prev,
      wallets: [
        ...(prev.wallets || []),
        { id: `w-${Date.now()}`, currency: 'BTC', address: '' },
      ],
    }));
  };

  const updateWallet = (id, patch) => {
    setProfile((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) => (w.id === id ? { ...w, ...patch } : w)),
    }));
  };

  const removeWallet = (id) => {
    setProfile((prev) => ({
      ...prev,
      wallets: prev.wallets.filter((w) => w.id !== id),
    }));
  };

  const myAuthorityBadges = SPECIAL_BADGES.filter((b) => (user.badges || []).includes(b.id));
  const filteredCosmeticBadges = PREMIUM_COSMETIC_BADGES.filter((b) => {
    const q = badgeSearch.trim().toLowerCase();
    if (!q) return true;
    return b.name.toLowerCase().includes(q) || b.description.toLowerCase().includes(q);
  });

  const publicUrl = `${window.location.origin}/${user.username}`;

  return (
    <div className="site-shell">
      <div className="arch-grid" aria-hidden="true" />
      <Navbar user={user} onLogout={onLogout} />

      <main className="dash-main">
        <div className="dash-header">
          <div>
            <h1>Dashboard · @{user.username}</h1>
            <p className="dash-sub">
              Link:{' '}
              <Link to={`/${user.username}`} className="inline-link">
                sexbio.netlify.app/{user.username}
              </Link>
              <span className="uid-inline"> · UID #{user.uid} · {user.views} views</span>
            </p>
          </div>

          <div className="dash-header-actions">
            <button
              type="button"
              className="nav-btn secondary"
              onClick={() => {
                navigator.clipboard.writeText(publicUrl);
                notify('✓ Bio linki kopyalandı!');
              }}
            >
              Copy Link
            </button>
            <Link to={`/${user.username}`} className="nav-btn ghost">
              Open Public Bio ↗
            </Link>
            <button
              type="button"
              className="nav-btn primary"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        {toast && <div className="form-alert success">{toast}</div>}
        {error && <div className="form-alert error">{error}</div>}

        <div className="dash-layout">
          <aside className="dash-sidebar">
            {[
              { id: 'profile', label: 'Profile & Bio' },
              { id: 'templates', label: 'Templates (Community & GitHub)' },
              { id: 'media', label: 'Background, Banner & Music' },
              { id: 'appearance', label: 'Cursor, Effects & Style' },
              { id: 'links', label: 'Links & Wallets' },
              { id: 'badges', label: isPremium ? `Badges (${PREMIUM_COSMETIC_BADGES.length}) ✦` : 'Badges (Premium)' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`dash-tab-btn ${tab === item.id ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </aside>

          <section className="dash-panel">
            {tab === 'profile' && (
              <div className="panel-stack">
                <h2>Profile &amp; Bio</h2>
                <div className="grid-2">
                  <label className="field-group">
                    <span>Display Name (Sekme &amp; Başlıkta görünür)</span>
                    <input
                      type="text"
                      value={profile.displayName}
                      onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                    />
                  </label>
                  <label className="field-group">
                    <span>Location (Opsiyonel)</span>
                    <input
                      type="text"
                      placeholder="Boş bırakılabilir..."
                      value={profile.location || ''}
                      onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                    />
                  </label>
                </div>

                <div className="grid-2">
                  <label className="field-group">
                    <span>Presence Status</span>
                    <select
                      value={profile.status || 'online'}
                      onChange={(e) => setProfile({ ...profile, status: e.target.value })}
                    >
                      <option value="online">Online (Green)</option>
                      <option value="dnd">Do Not Disturb (Red)</option>
                      <option value="idle">Idle (Amber)</option>
                      <option value="offline">Offline (Gray)</option>
                    </select>
                  </label>
                  <label className="field-group">
                    <span>Click-to-Enter Splash Text</span>
                    <input
                      type="text"
                      value={profile.splashText || ''}
                      onChange={(e) => setProfile({ ...profile, splashText: e.target.value })}
                    />
                  </label>
                </div>

                <div className="field-group">
                  <span>Bio Lines (Varsayılan olarak boştur, istediğini yaz · max 5)</span>
                  <div className="phrase-list">
                    {(profile.bioPhrases || []).map((phrase, idx) => (
                      <div key={idx} className="phrase-item">
                        <span>{phrase}</span>
                        <button type="button" onClick={() => removeBioPhrase(idx)}>
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="inline-add">
                    <input
                      type="text"
                      placeholder="Bio satırını buraya yaz..."
                      value={newBioLine}
                      onChange={(e) => setNewBioLine(e.target.value)}
                    />
                    <button type="button" className="nav-btn secondary" onClick={addBioPhrase}>
                      Add
                    </button>
                  </div>
                </div>

                <div className="toggle-grid">
                  <label className="toggle-row">
                    <span>Show UID on card</span>
                    <input
                      type="checkbox"
                      checked={Boolean(profile.showUid)}
                      onChange={(e) => setProfile({ ...profile, showUid: e.target.checked })}
                    />
                  </label>
                  <label className="toggle-row">
                    <span>Show View Counter</span>
                    <input
                      type="checkbox"
                      checked={Boolean(profile.showViews)}
                      onChange={(e) => setProfile({ ...profile, showViews: e.target.checked })}
                    />
                  </label>
                </div>
              </div>
            )}

            {tab === 'templates' && (
              <div className="panel-stack">
                <h2>Community &amp; Open-Source Templates</h2>
                <p className="muted-text">
                  Kullanıcıların paylaştığı şablonları veya GitHub açık kaynak şablonlarını tek tıkla uygula ya da kendi tasarımını yayınla.
                </p>

                <form onSubmit={handlePublishTemplate} className="publish-tpl-box">
                  <div className="row-between" style={{ flexWrap: 'wrap', gap: '8px' }}>
                    <h3>Share Your Own Template</h3>
                    <span className="quota-pill">
                      {user.templateQuota?.isUnlimited
                        ? 'Admin · Sınırsız'
                        : user.templateQuota?.canPublish !== false
                          ? 'Haftalık hak: 1 / 1 Müsait'
                          : `Kalan süre: ${Math.ceil((user.templateQuota?.remainingMs || 0) / (24 * 60 * 60 * 1000))} gün`}
                    </span>
                  </div>
                  <div className="grid-2">
                    <input
                      type="text"
                      required
                      placeholder="Şablon Adı..."
                      value={tplName}
                      onChange={(e) => setTplName(e.target.value)}
                      className="studio-input-plain"
                    />
                    <input
                      type="text"
                      placeholder="Kısa açıklama..."
                      value={tplDesc}
                      onChange={(e) => setTplDesc(e.target.value)}
                      className="studio-input-plain"
                    />
                  </div>
                  <button
                    type="submit"
                    className="nav-btn primary"
                    style={{ alignSelf: 'flex-start' }}
                    disabled={user.templateQuota?.canPublish === false}
                  >
                    + Publish Current Style as Template (Haftada 1 Hak)
                  </button>
                </form>

                <div className="divider-soft" />

                <div>
                  <span className="sub-label">User-Created Community Templates ({communityTemplates.length})</span>
                  <div className="preset-grid">
                    {communityTemplates.map((tpl) => (
                      <div key={tpl.id} className="preset-card" style={{ '--tpl-accent': tpl.style?.accent || '#ffffff' }}>
                        <div className="row-between" style={{ width: '100%' }}>
                          <span className="tpl-badge">@{tpl.authorUsername}</span>
                          <small>{tpl.uses || 0} uses</small>
                        </div>
                        <strong>{tpl.name}</strong>
                        <small>{tpl.description}</small>
                        <div className="tpl-card-actions">
                          <button
                            type="button"
                            className="nav-btn secondary"
                            style={{ padding: '5px 10px', fontSize: '0.75rem' }}
                            onClick={() => applyTemplateStyle(tpl.style, tpl.name, tpl.id)}
                          >
                            Apply
                          </button>
                          {(tpl.authorUsername === user.username || user.role === 'admin') && (
                            <button
                              type="button"
                              className="del-btn"
                              style={{ padding: '4px 8px', fontSize: '0.72rem' }}
                              onClick={() => handleDeleteTemplate(tpl.id)}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="divider-soft" />

                <div>
                  <span className="sub-label">Open-Source GitHub Templates (Real Repos)</span>
                  <div className="preset-grid">
                    {GITHUB_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        className="preset-card"
                        onClick={() => applyTemplateStyle(tpl.profile, tpl.name)}
                        style={{ '--tpl-accent': tpl.profile.accent }}
                      >
                        <span className="tpl-badge">{tpl.badgeText}</span>
                        <strong>{tpl.name}</strong>
                        <small>{tpl.author}</small>
                        <small>{tpl.description}</small>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'media' && (
              <div className="panel-stack">
                <h2>Background, Banner, Avatar &amp; Music</h2>
                <div className="form-alert info">
                  Dosya yüklediğinde otomatik olarak kaydedilir. URL yapıştırdıysan <strong>Save Changes</strong> butonuna bas.
                </div>

                <div className="media-preview-row">
                  <div className="media-preview-box">
                    <span className="sub-label">Active Background ({profile.bgSrc ? profile.bgType : 'none'})</span>
                    {!profile.bgSrc ? (
                      <div className="mini-media-preview pfp-placeholder" style={{ borderRadius: '9px', fontSize: '0.8rem' }}>
                        Arka plan boş
                      </div>
                    ) : detectTypeFromUrl(profile.bgSrc, profile.bgType) === 'video' ? (
                      <video key={profile.bgSrc} src={resolveMediaUrl(profile.bgSrc)} autoPlay loop muted playsInline className="mini-media-preview" />
                    ) : (
                      <img key={profile.bgSrc} src={resolveMediaUrl(profile.bgSrc)} alt="Background preview" className="mini-media-preview" />
                    )}
                  </div>
                  <div className="media-preview-box">
                    <span className="sub-label">Active Avatar &amp; Banner</span>
                    <div className="mini-avatar-preview-wrap">
                      {profile.banner && <img src={resolveMediaUrl(profile.banner)} alt="Banner" className="mini-banner-img" />}
                      {profile.avatar ? (
                        <img src={resolveMediaUrl(profile.avatar)} alt="Avatar" className="mini-avatar-img" />
                      ) : (
                        <div className="mini-avatar-img pfp-placeholder">{(user.username || '?')[0].toUpperCase()}</div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid-2">
                  <label className="field-group">
                    <span>Background Media Type</span>
                    <select
                      value={profile.bgType}
                      onChange={(e) => setProfile({ ...profile, bgType: e.target.value })}
                    >
                      <option value="video">MP4 / WebM Video</option>
                      <option value="gif">GIF / Image</option>
                    </select>
                  </label>
                  <label className="field-group">
                    <span>Background URL (Video or GIF/Image)</span>
                    <input
                      type="text"
                      placeholder="https://... veya /defaults/car.mp4"
                      value={profile.bgSrc || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setProfile({
                          ...profile,
                          bgSrc: val,
                          bgType: detectTypeFromUrl(val, profile.bgType),
                        });
                      }}
                    />
                  </label>
                </div>

                <div className="upload-row">
                  <label className="upload-box">
                    <span>{uploadingField === 'bg' ? 'Uploading...' : '⬆ Upload Background Video / GIF'}</span>
                    <small className="size-hint">Önerilen: 1920×1080 (16:9) · MP4, WebM, GIF · Max 40MB</small>
                    <input
                      type="file"
                      accept=".mp4,.webm,.mov,.gif,.png,.jpg,.jpeg,.webp"
                      onChange={(e) => handleUpload(e.target.files?.[0], 'bg')}
                    />
                  </label>
                  <label className="upload-box">
                    <span>{uploadingField === 'avatar' ? 'Uploading...' : '⬆ Upload Avatar GIF / Image'}</span>
                    <small className="size-hint">Önerilen: 256×256 (1:1) · PNG, JPG, GIF · Max 10MB</small>
                    <input
                      type="file"
                      accept=".gif,.png,.jpg,.jpeg,.webp"
                      onChange={(e) => handleUpload(e.target.files?.[0], 'avatar')}
                    />
                  </label>
                </div>

                <div className="grid-2">
                  <label className="field-group">
                    <span>Avatar URL</span>
                    <input
                      type="text"
                      value={profile.avatar || ''}
                      onChange={(e) => setProfile({ ...profile, avatar: e.target.value })}
                    />
                  </label>
                  <label className="field-group">
                    <span>Banner URL (Önerilen: 600×200 · 3:1)</span>
                    <div className="inline-add">
                      <input
                        type="text"
                        placeholder="Banner .jpg / .gif URL..."
                        value={profile.banner || ''}
                        onChange={(e) => setProfile({ ...profile, banner: e.target.value })}
                      />
                      <label className="nav-btn secondary" style={{ cursor: 'pointer' }}>
                        {uploadingField === 'banner' ? '...' : '⬆'}
                        <input
                          type="file"
                          accept=".gif,.png,.jpg,.jpeg,.webp"
                          style={{ display: 'none' }}
                          onChange={(e) => handleUpload(e.target.files?.[0], 'banner')}
                        />
                      </label>
                    </div>
                  </label>
                </div>

                <div className="divider-soft" />

                <h3>Music Player Settings</h3>
                <label className="toggle-row">
                  <span>Enable Profile Music Player</span>
                  <input
                    type="checkbox"
                    checked={Boolean(profile.audio?.enabled)}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        audio: { ...profile.audio, enabled: e.target.checked },
                      })
                    }
                  />
                </label>

                <div className="grid-2">
                  <label className="field-group">
                    <span>Song Title (Şarkı Adı)</span>
                    <input
                      type="text"
                      value={profile.audio?.title || ''}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          audio: { ...profile.audio, title: e.target.value },
                        })
                      }
                    />
                  </label>
                  <label className="field-group">
                    <span>Artist (Sanatçı)</span>
                    <input
                      type="text"
                      value={profile.audio?.artist || ''}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          audio: { ...profile.audio, artist: e.target.value },
                        })
                      }
                    />
                  </label>
                </div>

                <div className="grid-2">
                  <label className="field-group">
                    <span>Audio URL</span>
                    <input
                      type="text"
                      value={profile.audio?.src || ''}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          audio: { ...profile.audio, src: e.target.value },
                        })
                      }
                    />
                  </label>
                  <label className="field-group">
                    <span>Cover Image URL</span>
                    <input
                      type="text"
                      value={profile.audio?.cover || ''}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          audio: { ...profile.audio, cover: e.target.value },
                        })
                      }
                    />
                  </label>
                </div>

                <div className="upload-row">
                  <label className="upload-box">
                    <span>{uploadingField === 'audio' ? 'Uploading...' : '🎵 Upload MP3 / WAV (Auto-fills title)'}</span>
                    <small className="size-hint">MP3, OGG, WAV · Max 20MB</small>
                    <input
                      type="file"
                      accept=".mp3,.ogg,.wav"
                      onChange={(e) => handleUpload(e.target.files?.[0], 'audio')}
                    />
                  </label>
                  <label className="upload-box">
                    <span>{uploadingField === 'cover' ? 'Uploading...' : '🖼 Upload Song Cover Image'}</span>
                    <small className="size-hint">Önerilen: 300×300 (1:1) · PNG, JPG, GIF · Max 5MB</small>
                    <input
                      type="file"
                      accept=".png,.jpg,.jpeg,.webp,.gif"
                      onChange={(e) => handleUpload(e.target.files?.[0], 'cover')}
                    />
                  </label>
                </div>

                <label className="field-group">
                  <span>Music Player Style</span>
                  <div className="effect-chips">
                    {PLAYER_STYLES.map((ps) => (
                      <button
                        key={ps.id}
                        type="button"
                        className={`pill-choice ${(profile.playerStyle || 'classic') === ps.id ? 'active' : ''}`}
                        onClick={() => setProfile({ ...profile, playerStyle: ps.id })}
                        title={ps.description}
                      >
                        {ps.label}
                      </button>
                    ))}
                  </div>
                </label>

                <div className="quick-tracks">
                  {TRACKS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className="pill-choice"
                      onClick={() =>
                        setProfile({
                          ...profile,
                          audio: { ...profile.audio, enabled: true, title: t.title, artist: t.artist, src: t.src, cover: t.cover },
                        })
                      }
                    >
                      Use "{t.title}"
                    </button>
                  ))}
                </div>
              </div>
            )}

            {tab === 'appearance' && (
              <div className="panel-stack">
                <h2>Mouse Cursor, Effects &amp; Style</h2>

                <div className="field-group">
                  <span>Custom Mouse Cursor (Fare İmleci)</span>
                  <div className="effect-chips">
                    {CURSOR_STYLES.map((cs) => (
                      <button
                        key={cs.id}
                        type="button"
                        className={`pill-choice ${(profile.cursorType || 'default') === cs.id ? 'active' : ''}`}
                        onClick={() => setProfile({ ...profile, cursorType: cs.id })}
                        title={cs.description}
                      >
                        {cs.label}
                      </button>
                    ))}
                  </div>
                </div>

                {profile.cursorType === 'custom' && (
                  <div className="panel-stack" style={{ padding: '12px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)' }}>
                    <label className="field-group">
                      <span>Custom Cursor Image URL (.png / .gif / .cur)</span>
                      <div className="inline-add">
                        <input
                          type="text"
                          placeholder="/defaults/kisakay/lionheart-cursor.png"
                          value={profile.customCursorUrl || ''}
                          onChange={(e) => setProfile({ ...profile, customCursorUrl: e.target.value })}
                        />
                        <button
                          type="button"
                          className="nav-btn secondary"
                          onClick={() =>
                            setProfile({
                              ...profile,
                              customCursorUrl: '/defaults/kisakay/lionheart-cursor.png',
                            })
                          }
                        >
                          Lionheart PNG
                        </button>
                      </div>
                    </label>
                    <label className="upload-box">
                      <span>{uploadingField === 'cursor' ? 'Uploading...' : '⬆ Upload Custom Cursor (.png / .gif / .webp)'}</span>
                      <small className="size-hint">Önerilen: 32×32 veya 64×64 (1:1) · Max 2MB</small>
                      <input
                        type="file"
                        accept=".png,.gif,.cur,.ico,.webp"
                        onChange={(e) => handleUpload(e.target.files?.[0], 'cursor')}
                      />
                    </label>
                    <label className="slider-row">
                      <span>Cursor Size ({profile.cursorSize ?? 32}px)</span>
                      <input
                        type="range"
                        min="16"
                        max="56"
                        value={profile.cursorSize ?? 32}
                        onChange={(e) => setProfile({ ...profile, cursorSize: Number(e.target.value) })}
                      />
                    </label>
                  </div>
                )}

                <div className="divider-soft" />

                <div className="grid-2">
                  <label className="field-group">
                    <span>Accent &amp; Glow Color</span>
                    <div className="color-picker-row">
                      <input
                        type="color"
                        value={profile.accent || '#ffffff'}
                        onChange={(e) => setProfile({ ...profile, accent: e.target.value })}
                      />
                      <code>{profile.accent}</code>
                    </div>
                  </label>

                  <label className="field-group">
                    <span>Typography</span>
                    <select
                      value={profile.font || 'Poppins'}
                      onChange={(e) => setProfile({ ...profile, font: e.target.value })}
                    >
                      {FONTS.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="field-group">
                  <span>Background Effect</span>
                  <div className="effect-chips">
                    {EFFECTS.map((ef) => (
                      <button
                        key={ef.id}
                        type="button"
                        className={`pill-choice ${profile.effect === ef.id ? 'active' : ''}`}
                        onClick={() => setProfile({ ...profile, effect: ef.id })}
                      >
                        {ef.label}
                      </button>
                    ))}
                  </div>
                </label>

                <label className="slider-row">
                  <span>Card Width ({profile.cardWidth ?? 470}px)</span>
                  <input
                    type="range"
                    min="340"
                    max="600"
                    step="10"
                    value={profile.cardWidth ?? 470}
                    onChange={(e) => setProfile({ ...profile, cardWidth: Number(e.target.value) })}
                  />
                </label>

                <label className="slider-row">
                  <span>Card Blur ({profile.cardBlur}px)</span>
                  <input
                    type="range"
                    min="0"
                    max="32"
                    value={profile.cardBlur ?? 14}
                    onChange={(e) => setProfile({ ...profile, cardBlur: Number(e.target.value) })}
                  />
                </label>

                <label className="slider-row">
                  <span>Card Opacity ({Math.round((profile.cardOpacity ?? 0.58) * 100)}%)</span>
                  <input
                    type="range"
                    min="0.15"
                    max="0.95"
                    step="0.05"
                    value={profile.cardOpacity ?? 0.58}
                    onChange={(e) =>
                      setProfile({ ...profile, cardOpacity: Number(e.target.value) })
                    }
                  />
                </label>

                <label className="slider-row">
                  <span>Border Radius ({profile.borderRadius ?? 22}px)</span>
                  <input
                    type="range"
                    min="0"
                    max="36"
                    value={profile.borderRadius ?? 22}
                    onChange={(e) =>
                      setProfile({ ...profile, borderRadius: Number(e.target.value) })
                    }
                  />
                </label>

                <label className="toggle-row">
                  <span>3D Mouse Hover Tilt</span>
                  <input
                    type="checkbox"
                    checked={Boolean(profile.tiltEnabled)}
                    onChange={(e) => setProfile({ ...profile, tiltEnabled: e.target.checked })}
                  />
                </label>
              </div>
            )}

            {tab === 'links' && (
              <div className="panel-stack">
                <div className="row-between">
                  <h2>Social Links</h2>
                  <button type="button" className="nav-btn secondary" onClick={addLink}>
                    + Add Link
                  </button>
                </div>

                <div className="items-list">
                  {(profile.links || []).map((link) => (
                    <div key={link.id} className="item-row">
                      <select
                        value={link.platform}
                        onChange={(e) => updateLink(link.id, { platform: e.target.value })}
                      >
                        {SOCIAL_PLATFORMS.map((sp) => (
                          <option key={sp.id} value={sp.id}>
                            {sp.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Label"
                        value={link.label}
                        onChange={(e) => updateLink(link.id, { label: e.target.value })}
                      />
                      <input
                        type="url"
                        placeholder="https://..."
                        value={link.url}
                        onChange={(e) => updateLink(link.id, { url: e.target.value })}
                      />
                      <button type="button" className="del-btn" onClick={() => removeLink(link.id)}>
                        ✕
                      </button>
                    </div>
                  ))}
                </div>

                <div className="divider-soft" />

                <div className="row-between">
                  <h2>Crypto Wallets</h2>
                  <button type="button" className="nav-btn secondary" onClick={addWallet}>
                    + Add Wallet
                  </button>
                </div>

                <div className="items-list">
                  {(profile.wallets || []).map((w) => (
                    <div key={w.id} className="item-row">
                      <input
                        type="text"
                        placeholder="BTC / LTC / ETH"
                        value={w.currency}
                        onChange={(e) => updateWallet(w.id, { currency: e.target.value.toUpperCase() })}
                        style={{ maxWidth: '100px' }}
                      />
                      <input
                        type="text"
                        placeholder="Wallet address..."
                        value={w.address}
                        onChange={(e) => updateWallet(w.id, { address: e.target.value })}
                      />
                      <button type="button" className="del-btn" onClick={() => removeWallet(w.id)}>
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'badges' && (
              <div className="panel-stack">
                <h2>Badges &amp; Premium Collection ({PREMIUM_COSMETIC_BADGES.length})</h2>

                {!isPremium ? (
                  <div className="form-alert info">
                    🔒 Rozetleri değiştirme ve {PREMIUM_COSMETIC_BADGES.length} özel rozetten istediğini seçme özelliği{' '}
                    <strong>sadece Premium üyelere</strong> özeldir. Adminlerden <strong>Premium</strong> rozeti alınca açılır.
                  </div>
                ) : (
                  <div className="form-alert success">
                    ✦ Premium aktif! Aşağıdaki 50+ SexBio rozetinden ve Discord rozetlerinden istediklerini seçip rengini özelleştirebilirsin.
                  </div>
                )}

                <div>
                  <span className="sub-label">Admin-Granted Authority Badges ({myAuthorityBadges.length})</span>
                  {myAuthorityBadges.length === 0 ? (
                    <p className="muted-text" style={{ marginTop: '6px' }}>
                      Henüz admin tarafından verilmiş rozetin yok.
                    </p>
                  ) : (
                    <div className="badge-toggles" style={{ marginTop: '8px' }}>
                      {myAuthorityBadges.map((b) => {
                        const visibleList = Array.isArray(profile.visibleBadges)
                          ? profile.visibleBadges
                          : user.badges;
                        const active = visibleList.includes(b.id);
                        return (
                          <button
                            key={b.id}
                            type="button"
                            disabled={!isPremium}
                            className={`badge-toggle-chip ${active ? 'active' : ''}`}
                            onClick={() => toggleAuthorityBadgeVisibility(b.id)}
                            style={{ color: active ? b.color : '#7c8294', opacity: isPremium ? 1 : 0.6 }}
                          >
                            <span className="chip-svg">{b.icon}</span>
                            <span>{b.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="divider-soft" />

                <div className="row-between" style={{ gap: '10px', flexWrap: 'wrap' }}>
                  <span className="sub-label">
                    SexBio &amp; Discord Badges ({PREMIUM_COSMETIC_BADGES.length} Total · {(profile.cosmeticBadges || []).length} Selected)
                  </span>
                  <input
                    type="search"
                    placeholder="Filter badges..."
                    value={badgeSearch}
                    onChange={(e) => setBadgeSearch(e.target.value)}
                    className="studio-input-plain"
                    style={{ maxWidth: '210px', padding: '6px 10px' }}
                  />
                </div>

                <div className="badge-toggles" style={{ maxHeight: '300px', overflowY: 'auto', paddingRight: '4px' }}>
                  {filteredCosmeticBadges.map((b) => {
                    const active = (profile.cosmeticBadges || []).includes(b.id);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        disabled={!isPremium}
                        className={`badge-toggle-chip ${active ? 'active' : ''}`}
                        onClick={() => toggleCosmeticBadge(b.id)}
                        style={{
                          color: active ? b.color : '#9ca3af',
                          opacity: isPremium ? 1 : 0.5,
                        }}
                        title={isPremium ? b.description : 'Premium Only'}
                      >
                        <span className="chip-svg">{renderBadgeIcon(b)}</span>
                        <span>{b.name}</span>
                      </button>
                    );
                  })}
                </div>

                {isPremium && (
                  <>
                    <div className="divider-soft" />
                    <label className="toggle-row">
                      <span>Monochrome Badges (Tek Renk)</span>
                      <input
                        type="checkbox"
                        checked={Boolean(profile.monochromeBadges)}
                        onChange={(e) => handleUpdateMyBadges({ monochromeBadges: e.target.checked })}
                      />
                    </label>
                    <label className="field-group">
                      <span>Custom Badge Color</span>
                      <div className="color-picker-row">
                        <input
                          type="color"
                          value={profile.badgeColor || '#ffffff'}
                          onChange={(e) => handleUpdateMyBadges({ badgeColor: e.target.value })}
                        />
                        <button
                          type="button"
                          className="pill-choice"
                          onClick={() => handleUpdateMyBadges({ badgeColor: '' })}
                        >
                          Reset Colors
                        </button>
                      </div>
                    </label>
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

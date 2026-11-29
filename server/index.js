import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import {
  loadDb,
  saveDb,
  hashPassword,
  verifyPassword,
  createDefaultProfile,
  VALID_BADGE_IDS,
  PREMIUM_COSMETIC_BADGE_IDS,
  RESERVED_USERNAMES,
} from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPLOADS_DIR = path.join(__dirname, 'uploads');
const DIST_DIR = path.join(__dirname, '..', 'dist');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

let db = loadDb();

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', db.secret).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', db.secret).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function isPremiumOrAdmin(user) {
  return user.role === 'admin' || (Array.isArray(user.badges) && user.badges.includes('premium'));
}

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function getTemplateQuota(user) {
  if (user.role === 'admin') {
    return { canPublish: true, remainingMs: 0, nextAvailableAt: null, isUnlimited: true };
  }
  const lastAt = user.lastTemplatePublishedAt ? new Date(user.lastTemplatePublishedAt).getTime() : 0;
  const elapsed = Date.now() - lastAt;
  if (!lastAt || elapsed >= ONE_WEEK_MS) {
    return { canPublish: true, remainingMs: 0, nextAvailableAt: null, isUnlimited: false };
  }
  const remainingMs = ONE_WEEK_MS - elapsed;
  return {
    canPublish: false,
    remainingMs,
    nextAvailableAt: new Date(lastAt + ONE_WEEK_MS).toISOString(),
    isUnlimited: false,
  };
}

function sanitizeUserForSelf(user) {
  return {
    id: user.id,
    uid: user.uid,
    username: user.username,
    email: user.email,
    role: user.role,
    badges: user.badges,
    isPremium: isPremiumOrAdmin(user),
    views: user.views,
    templateQuota: getTemplateQuota(user),
    createdAt: user.createdAt,
    profile: user.profile,
  };
}

function sanitizeUserForPublic(user) {
  return {
    uid: user.uid,
    username: user.username,
    badges: user.badges,
    isPremium: isPremiumOrAdmin(user),
    views: user.views,
    profile: user.profile,
  };
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const user = db.users.find((u) => u.id === payload.userId);
  if (!user) {
    return res.status(401).json({ error: 'User session invalid' });
  }
  req.user = user;
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin privileges required' });
  }
  next();
}

function normalizeUsername(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase();
}

function validateUsername(username) {
  if (!/^[a-z0-9_-]{2,20}$/.test(username)) {
    return 'Username must be 2-20 characters (lowercase letters, numbers, _ or -).';
  }
  if (RESERVED_USERNAMES.has(username)) {
    return 'This username is reserved.';
  }
  return null;
}

function detectMediaType(url, fallback = 'video') {
  if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url)) return 'video';
  if (/\.(gif|png|jpe?g|webp|svg|avif)(\?.*)?$/i.test(url)) return 'gif';
  return fallback;
}

function sanitizeProfileUpdate(input, user) {
  const currentProfile = user.profile;
  const allowedEffects = new Set(['none', 'snow', 'rain', 'sparkles', 'scanlines']);
  const allowedStatus = new Set(['online', 'dnd', 'idle', 'offline']);
  const allowedFonts = new Set(['Poppins', 'Roboto Mono', 'Rubik', 'Noto Sans']);
  const allowedBgTypes = new Set(['video', 'gif']);
  const allowedCursors = new Set(['default', 'dot', 'trail', 'crosshair', 'custom']);
  const allowedPlayerStyles = new Set(['classic', 'vinyl', 'minimal']);

  const next = { ...currentProfile };

  if (typeof input.displayName === 'string') {
    next.displayName = input.displayName.trim().slice(0, 32) || currentProfile.displayName;
  }
  if (Array.isArray(input.bioPhrases)) {
    next.bioPhrases = input.bioPhrases
      .map((p) => String(p).trim().slice(0, 90))
      .filter(Boolean)
      .slice(0, 5);
  }
  if (typeof input.location === 'string') {
    next.location = input.location.trim().slice(0, 40);
  }
  if (allowedStatus.has(input.status)) {
    next.status = input.status;
  }
  if (typeof input.splashText === 'string') {
    next.splashText = input.splashText.trim().slice(0, 40) || 'click to enter...';
  }
  if (typeof input.banner === 'string') {
    next.banner = input.banner.trim().slice(0, 2000);
  }
  if (typeof input.avatar === 'string') {
    next.avatar = input.avatar.trim().slice(0, 2000);
  }
  if (allowedBgTypes.has(input.bgType)) {
    next.bgType = input.bgType;
  }
  if (typeof input.bgSrc === 'string') {
    next.bgSrc = input.bgSrc.trim().slice(0, 2000);
    if (next.bgSrc) {
      next.bgType = detectMediaType(next.bgSrc, next.bgType);
    }
  }
  if (allowedEffects.has(input.effect)) {
    next.effect = input.effect;
  }
  if (allowedCursors.has(input.cursorType)) {
    next.cursorType = input.cursorType;
  }
  if (typeof input.customCursorUrl === 'string') {
    next.customCursorUrl = input.customCursorUrl.trim().slice(0, 2000);
  }
  if (typeof input.cursorSize === 'number') {
    next.cursorSize = Math.min(56, Math.max(16, Math.round(input.cursorSize)));
  }
  if (allowedPlayerStyles.has(input.playerStyle)) {
    next.playerStyle = input.playerStyle;
  }
  if (typeof input.cardWidth === 'number') {
    next.cardWidth = Math.min(600, Math.max(340, Math.round(input.cardWidth)));
  }
  if (typeof input.accent === 'string' && /^#[0-9a-fA-F]{6}$/.test(input.accent)) {
    next.accent = input.accent;
    const r = parseInt(input.accent.slice(1, 3), 16);
    const g = parseInt(input.accent.slice(3, 5), 16);
    const b = parseInt(input.accent.slice(5, 7), 16);
    next.glow = `rgba(${r}, ${g}, ${b}, 0.45)`;
  }
  if (typeof input.cardOpacity === 'number') {
    next.cardOpacity = Math.min(0.95, Math.max(0.15, input.cardOpacity));
  }
  if (typeof input.cardBlur === 'number') {
    next.cardBlur = Math.min(32, Math.max(0, Math.round(input.cardBlur)));
  }
  if (typeof input.borderRadius === 'number') {
    next.borderRadius = Math.min(36, Math.max(0, Math.round(input.borderRadius)));
  }
  if (allowedFonts.has(input.font)) {
    next.font = input.font;
  }
  if (typeof input.tiltEnabled === 'boolean') {
    next.tiltEnabled = input.tiltEnabled;
  }
  if (typeof input.showViews === 'boolean') {
    next.showViews = input.showViews;
  }
  if (typeof input.showUid === 'boolean') {
    next.showUid = input.showUid;
  }

  // Only Premium or Admin users can customize badge display/cosmetic badges!
  if (isPremiumOrAdmin(user)) {
    if (typeof input.monochromeBadges === 'boolean') {
      next.monochromeBadges = input.monochromeBadges;
    }
    if (typeof input.badgeColor === 'string') {
      next.badgeColor = /^#[0-9a-fA-F]{6}$/.test(input.badgeColor) ? input.badgeColor : '';
    }
    if (input.visibleBadges === null) {
      next.visibleBadges = null;
    } else if (Array.isArray(input.visibleBadges)) {
      const granted = new Set(user.badges || []);
      next.visibleBadges = input.visibleBadges.filter((id) => granted.has(id));
    }
    if (Array.isArray(input.cosmeticBadges)) {
      const cosmeticSet = new Set(PREMIUM_COSMETIC_BADGE_IDS);
      next.cosmeticBadges = [...new Set(input.cosmeticBadges.filter((id) => cosmeticSet.has(id)))];
    }
  }

  if (input.audio && typeof input.audio === 'object') {
    next.audio = {
      enabled: Boolean(input.audio.enabled),
      title: String(input.audio.title || '').trim().slice(0, 60),
      artist: String(input.audio.artist || '').trim().slice(0, 60),
      src: String(input.audio.src ?? currentProfile.audio?.src ?? '').trim().slice(0, 2000),
      cover: String(input.audio.cover ?? currentProfile.audio?.cover ?? '').trim().slice(0, 2000),
    };
  }

  if (Array.isArray(input.links)) {
    next.links = input.links
      .filter((l) => l && typeof l.url === 'string' && l.url.trim())
      .slice(0, 12)
      .map((l, idx) => ({
        id: String(l.id || `link-${idx}`),
        platform: String(l.platform || 'website').toLowerCase().slice(0, 24),
        label: String(l.label || l.platform || 'Link').trim().slice(0, 32),
        url: l.url.trim().slice(0, 500),
      }));
  }

  if (Array.isArray(input.wallets)) {
    next.wallets = input.wallets
      .filter((w) => w && typeof w.address === 'string' && w.address.trim())
      .slice(0, 6)
      .map((w, idx) => ({
        id: String(w.id || `wallet-${idx}`),
        currency: String(w.currency || 'BTC').trim().toUpperCase().slice(0, 10),
        address: w.address.trim().slice(0, 140),
      }));
  }

  return next;
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '60mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

// Check username availability
app.get('/api/check-username/:username', (req, res) => {
  const username = normalizeUsername(req.params.username);
  const invalid = validateUsername(username);
  if (invalid) {
    return res.json({ available: false, reason: invalid });
  }
  const taken = db.users.some((u) => u.username === username);
  return res.json({
    available: !taken,
    reason: taken ? 'This username is already claimed.' : null,
  });
});

// Check email availability (prevent duplicate email registrations)
app.get('/api/check-email/:email', (req, res) => {
  const email = String(req.params.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    return res.json({ available: false, reason: 'Please enter a valid email address.' });
  }
  const taken = db.users.some((u) => u.email === email);
  return res.json({
    available: !taken,
    reason: taken ? 'This email is already registered (1 account per email).' : null,
  });
});

// Register: strictly 1 username per account
app.post('/api/auth/register', (req, res) => {
  const username = normalizeUsername(req.body?.username);
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  const usernameError = validateUsername(username);
  if (usernameError) {
    return res.status(400).json({ error: usernameError });
  }
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid email is required.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  if (db.users.some((u) => u.username === username)) {
    return res.status(409).json({ error: 'Username is already claimed.' });
  }
  if (db.users.some((u) => u.email === email)) {
    return res.status(409).json({ error: 'An account with this email already exists (1 username per user).' });
  }

  const newUser = {
    id: crypto.randomUUID(),
    uid: db.nextUid++,
    username,
    email,
    passwordHash: hashPassword(password),
    role: 'user',
    badges: [],
    views: 1,
    createdAt: new Date().toISOString(),
    profile: createDefaultProfile(username),
  };

  db.users.push(newUser);
  saveDb(db);

  const token = signToken({ userId: newUser.id, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 });
  return res.status(201).json({ token, user: sanitizeUserForSelf(newUser) });
});

// Login via username or email
app.post('/api/auth/login', (req, res) => {
  const identifier = String(req.body?.identifier || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  const user = db.users.find((u) => u.username === identifier || u.email === identifier);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }

  const token = signToken({ userId: user.id, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 });
  return res.json({ token, user: sanitizeUserForSelf(user) });
});

// Current authenticated user
app.get('/api/me', requireAuth, (req, res) => {
  return res.json({ user: sanitizeUserForSelf(req.user) });
});

// Update ONLY own bio/profile
app.put('/api/profile', requireAuth, (req, res) => {
  req.user.profile = sanitizeProfileUpdate(req.body || {}, req.user);
  saveDb(db);
  return res.json({ user: sanitizeUserForSelf(req.user) });
});

// PREMIUM ONLY: Update badge visibility / cosmetic badges / badge color
app.put('/api/my-badges', requireAuth, (req, res) => {
  if (!isPremiumOrAdmin(req.user)) {
    return res.status(403).json({
      error: 'Sadece Premium üyeler rozetleri özelleştirebilir. Adminlerden Premium rozeti isteyin.',
    });
  }
  const grantedSet = new Set(req.user.badges || []);
  const cosmeticSet = new Set(PREMIUM_COSMETIC_BADGE_IDS);

  if (req.body?.visibleBadges === null) {
    req.user.profile.visibleBadges = null;
  } else if (Array.isArray(req.body?.visibleBadges)) {
    req.user.profile.visibleBadges = req.body.visibleBadges.filter((id) => grantedSet.has(id));
  }
  if (Array.isArray(req.body?.cosmeticBadges)) {
    req.user.profile.cosmeticBadges = [...new Set(req.body.cosmeticBadges.filter((id) => cosmeticSet.has(id)))];
  }
  if (typeof req.body?.monochromeBadges === 'boolean') {
    req.user.profile.monochromeBadges = req.body.monochromeBadges;
  }
  if (typeof req.body?.badgeColor === 'string') {
    req.user.profile.badgeColor = /^#[0-9a-fA-F]{6}$/.test(req.body.badgeColor) ? req.body.badgeColor : '';
  }

  saveDb(db);
  return res.json({ user: sanitizeUserForSelf(req.user) });
});

// Community Templates: list user-created templates
app.get('/api/templates', (_req, res) => {
  const templates = (db.templates || [])
    .slice()
    .sort((a, b) => (b.uses || 0) - (a.uses || 0));
  return res.json({ templates });
});

// Publish own style as a Community Template (1 per week per user)
app.post('/api/templates', requireAuth, (req, res) => {
  const quota = getTemplateQuota(req.user);
  if (!quota.canPublish) {
    const days = Math.floor(quota.remainingMs / (24 * 60 * 60 * 1000));
    const hours = Math.ceil((quota.remainingMs % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    return res.status(429).json({
      error: `Haftada yalnızca 1 şablon paylaşabilirsin. Kalan süre: ${days} gün ${hours} saat.`,
      quota,
    });
  }

  const name = String(req.body?.name || '').trim().slice(0, 36);
  const description = String(req.body?.description || '').trim().slice(0, 100);
  if (name.length < 2) {
    return res.status(400).json({ error: 'Template name must be at least 2 characters.' });
  }

  const p = req.user.profile;
  const tpl = {
    id: `tpl-${crypto.randomUUID().slice(0, 8)}`,
    name,
    description: description || `Created by @${req.user.username}`,
    authorUsername: req.user.username,
    authorUid: req.user.uid,
    uses: 0,
    createdAt: new Date().toISOString(),
    style: {
      bgType: p.bgType,
      bgSrc: p.bgSrc,
      banner: p.banner || '',
      avatar: p.avatar,
      accent: p.accent,
      glow: p.glow,
      cardOpacity: p.cardOpacity,
      cardBlur: p.cardBlur,
      cardWidth: p.cardWidth || 470,
      borderRadius: p.borderRadius,
      font: p.font,
      effect: p.effect,
      cursorType: p.cursorType || 'default',
      customCursorUrl: p.customCursorUrl || '',
      cursorSize: p.cursorSize || 32,
      playerStyle: p.playerStyle || 'classic',
      tiltEnabled: p.tiltEnabled,
      audio: p.audio,
    },
  };

  req.user.lastTemplatePublishedAt = new Date().toISOString();
  db.templates.unshift(tpl);
  saveDb(db);
  return res.status(201).json({ template: tpl, templateQuota: getTemplateQuota(req.user) });
});

app.post('/api/templates/:id/use', requireAuth, (req, res) => {
  const tpl = (db.templates || []).find((t) => t.id === req.params.id);
  if (!tpl) return res.status(404).json({ error: 'Template not found' });
  tpl.uses = (tpl.uses || 0) + 1;
  saveDb(db);
  return res.json({ uses: tpl.uses });
});

app.delete('/api/templates/:id', requireAuth, (req, res) => {
  const idx = (db.templates || []).findIndex((t) => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Template not found' });
  const tpl = db.templates[idx];
  if (tpl.authorUsername !== req.user.username && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Only the author or admin can delete this template.' });
  }
  db.templates.splice(idx, 1);
  saveDb(db);
  return res.json({ ok: true });
});

// Upload custom video / GIF / image / audio / cursor
const ALLOWED_UPLOAD_EXT = new Set([
  '.mp4',
  '.webm',
  '.mov',
  '.gif',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.cur',
  '.ico',
  '.mp3',
  '.ogg',
  '.wav',
]);

app.post('/api/upload', requireAuth, (req, res) => {
  const filename = String(req.body?.filename || '');
  const dataBase64 = String(req.body?.dataBase64 || '');
  const ext = path.extname(filename).toLowerCase();

  if (!ALLOWED_UPLOAD_EXT.has(ext)) {
    return res.status(400).json({ error: 'Unsupported file format.' });
  }
  if (!dataBase64) {
    return res.status(400).json({ error: 'File content is missing.' });
  }

  const cleanBase64 = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
  const buffer = Buffer.from(cleanBase64, 'base64');
  if (buffer.length > 40 * 1024 * 1024) {
    return res.status(413).json({ error: 'File exceeds 40MB limit.' });
  }

  const outName = `${req.user.username}-${crypto.randomUUID().slice(0, 8)}${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, outName), buffer);
  return res.status(201).json({ url: `/uploads/${outName}` });
});

// Public Explore directory
app.get('/api/explore', (_req, res) => {
  const profiles = db.users
    .slice()
    .sort((a, b) => b.views - a.views)
    .slice(0, 24)
    .map((u) => ({
      uid: u.uid,
      username: u.username,
      displayName: u.profile.displayName,
      avatar: u.profile.avatar,
      bgType: u.profile.bgType,
      accent: u.profile.accent,
      badges: u.badges,
      views: u.views,
    }));
  return res.json({ totalUsers: db.users.length, profiles });
});

// Public bio fetch
app.get('/api/u/:username', (req, res) => {
  const username = normalizeUsername(req.params.username);
  const user = db.users.find((u) => u.username === username);
  if (!user) {
    return res.status(404).json({ error: 'Profile not found' });
  }
  return res.json({ profile: sanitizeUserForPublic(user) });
});

// Increment public bio view count
app.post('/api/u/:username/view', (req, res) => {
  const username = normalizeUsername(req.params.username);
  const user = db.users.find((u) => u.username === username);
  if (!user) {
    return res.status(404).json({ error: 'Profile not found' });
  }
  user.views += 1;
  saveDb(db);
  return res.json({ views: user.views });
});

// ADMIN ONLY: List all users & their badges
app.get('/api/admin/users', requireAuth, requireAdmin, (_req, res) => {
  const users = db.users
    .slice()
    .sort((a, b) => a.uid - b.uid)
    .map((u) => ({
      id: u.id,
      uid: u.uid,
      username: u.username,
      email: u.email,
      role: u.role,
      badges: u.badges,
      views: u.views,
      avatar: u.profile.avatar,
      createdAt: u.createdAt,
    }));
  return res.json({ users });
});

// ADMIN ONLY: Assign or revoke badges for a user
app.put('/api/admin/users/:id/badges', requireAuth, requireAdmin, (req, res) => {
  const target = db.users.find((u) => u.id === req.params.id);
  if (!target) {
    return res.status(404).json({ error: 'Target user not found.' });
  }
  const incoming = Array.isArray(req.body?.badges) ? req.body.badges : [];
  const validSet = new Set(VALID_BADGE_IDS);
  target.badges = [...new Set(incoming.filter((id) => validSet.has(id)))];
  saveDb(db);
  return res.json({
    user: {
      id: target.id,
      uid: target.uid,
      username: target.username,
      badges: target.badges,
      role: target.role,
    },
  });
});

// ADMIN ONLY: Promote/demote admin role
app.put('/api/admin/users/:id/role', requireAuth, requireAdmin, (req, res) => {
  const target = db.users.find((u) => u.id === req.params.id);
  if (!target) {
    return res.status(404).json({ error: 'Target user not found.' });
  }
  const role = req.body?.role === 'admin' ? 'admin' : 'user';
  if (target.id === req.user.id && role !== 'admin') {
    return res.status(400).json({ error: 'You cannot demote yourself.' });
  }
  target.role = role;
  saveDb(db);
  return res.json({ id: target.id, username: target.username, role: target.role });
});

// ADMIN ONLY: Delete user account
app.delete('/api/admin/users/:id', requireAuth, requireAdmin, (req, res) => {
  const idx = db.users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Target user not found.' });
  }
  const target = db.users[idx];
  if (target.id === req.user.id) {
    return res.status(400).json({ error: 'You cannot delete your own admin account.' });
  }
  db.users.splice(idx, 1);
  saveDb(db);
  return res.json({ ok: true, deletedId: target.id, username: target.username });
});

// Production static serve + SPA fallback
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`[sexbio-server] running on http://localhost:${PORT}`);
});

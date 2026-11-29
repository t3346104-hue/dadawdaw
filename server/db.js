import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

export const VALID_BADGE_IDS = [
  'owner',
  'verified',
  'staff',
  'og',
  'premium',
  'developer',
  'booster',
  'bughunter',
  'donor',
];

export const PREMIUM_COSMETIC_BADGE_IDS = [
  'png_crown', 'png_fire', 'png_gem', 'png_sparkles', 'png_volt',
  'png_skull', 'png_ghost', 'png_alien', 'png_robot', 'png_dragon',
  'png_unicorn', 'png_butterfly', 'png_rose', 'png_sakura', 'png_hibiscus',
  'png_moon', 'png_star', 'png_glowstar', 'png_comet', 'png_planet',
  'png_rocket', 'png_trophy', 'png_medal1', 'png_medal', 'png_game',
  'png_joystick', 'png_bullseye', 'png_swords', 'png_dagger', 'png_shield',
  'png_trident', 'png_wand', 'png_crystal', 'png_nazar', 'png_headphone',
  'png_music', 'png_mic', 'png_camera', 'png_clapper', 'png_palette',
  'png_laptop', 'png_gear', 'png_key', 'png_lock', 'png_moneybag',
  'png_coin', 'png_heart', 'png_blackheart', 'png_snow', 'png_check',
  'dc_nitro', 'dc_active_dev', 'dc_early_dev', 'dc_early_supporter', 'dc_boost_24m',
  'dc_bug_2', 'dc_hypesquad_bravery', 'dc_hypesquad_brilliance', 'dc_hypesquad_balance', 'dc_partner',
];

export const RESERVED_USERNAMES = new Set([
  'login', 'register', 'dashboard', 'admin', 'api', 'uploads',
  'defaults', 'assets', 'badges', 'explore', 'auth', 'me',
  'settings', 'signup', 'signin', 'logout', 'u', 'templates',
]);

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash || '').split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function createDefaultProfile(username, preset = 'blank') {
  if (preset === 'kisakay') {
    return {
      displayName: username,
      bioPhrases: ['developer, internet enjoyer.'],
      location: 'Brittany',
      status: 'dnd',
      splashText: 'click here',
      banner: '/defaults/kisakay/banner.jpg',
      avatar: '/defaults/kisakay/pfp.png',
      bgType: 'video',
      bgSrc: '/defaults/kisakay/background.mp4',
      effect: 'none',
      cursorType: 'custom',
      customCursorUrl: '/defaults/kisakay/lionheart-cursor.png',
      cursorSize: 32,
      playerStyle: 'classic',
      accent: '#5f4bff',
      glow: 'rgba(95, 75, 255, 0.45)',
      cardOpacity: 0.62,
      cardBlur: 16,
      cardWidth: 470,
      borderRadius: 20,
      font: 'Poppins',
      tiltEnabled: true,
      showViews: true,
      showUid: true,
      monochromeBadges: false,
      badgeColor: '',
      visibleBadges: null,
      cosmeticBadges: ['dc_nitro', 'dc_early_dev', 'png_crown'],
      audio: {
        enabled: true,
        title: 'Kisakay Theme',
        artist: 'Kisakay/Bio',
        src: '/defaults/kisakay/song.mp3',
        cover: '/defaults/kisakay/pfp.png',
      },
      links: [
        { id: 'l1', platform: 'discord', label: 'Discord', url: 'https://discord.com/' },
        { id: 'l2', platform: 'github', label: 'GitHub', url: 'https://github.com/' },
      ],
      wallets: [],
    };
  }

  return {
    displayName: username,
    bioPhrases: [],
    location: '',
    status: 'online',
    splashText: 'click to enter...',
    banner: '',
    avatar: '',
    bgType: 'gif',
    bgSrc: '',
    effect: 'none',
    cursorType: 'default',
    customCursorUrl: '',
    cursorSize: 32,
    playerStyle: 'classic',
    accent: '#ffffff',
    glow: 'rgba(255, 255, 255, 0.35)',
    cardOpacity: 0.58,
    cardBlur: 14,
    cardWidth: 470,
    borderRadius: 22,
    font: 'Poppins',
    tiltEnabled: true,
    showViews: true,
    showUid: true,
    monochromeBadges: false,
    badgeColor: '',
    visibleBadges: null,
    cosmeticBadges: [],
    audio: {
      enabled: false,
      title: '',
      artist: '',
      src: '',
      cover: '',
    },
    links: [],
    wallets: [],
  };
}

/**
 * 10 curated guns.lol-inspired community templates.
 */
export const SEEDED_TEMPLATES = [
  {
    id: 'tpl-kisakay-halo',
    name: 'Kisakay Discord Halo',
    description: 'Banner + Lionheart custom cursor + indigo glow card (Kisakay/Bio)',
    authorUsername: 'kisakay',
    authorUid: 1,
    uses: 148,
    createdAt: '2026-11-20T12:00:00.000Z',
    style: {
      bgType: 'video',
      bgSrc: '/defaults/kisakay/background.mp4',
      banner: '/defaults/kisakay/banner.jpg',
      avatar: '/defaults/kisakay/pfp.png',
      accent: '#5f4bff',
      glow: 'rgba(95, 75, 255, 0.45)',
      cardOpacity: 0.62,
      cardBlur: 16,
      cardWidth: 470,
      borderRadius: 20,
      font: 'Poppins',
      effect: 'none',
      cursorType: 'custom',
      customCursorUrl: '/defaults/kisakay/lionheart-cursor.png',
      cursorSize: 32,
      playerStyle: 'classic',
      tiltEnabled: true,
      audio: { enabled: true, title: 'Kisakay Theme', artist: 'Kisakay/Bio', src: '/defaults/kisakay/song.mp3', cover: '/defaults/kisakay/pfp.png' },
    },
  },
  {
    id: 'tpl-jaqliv-motion',
    name: 'JAQLIV Motion Terminal',
    description: 'guns.lol cyan terminal vibe with sparkle cursor trail & rain overlay',
    authorUsername: 'sexbio',
    authorUid: 0,
    uses: 129,
    createdAt: '2026-11-21T12:00:00.000Z',
    style: {
      bgType: 'video',
      bgSrc: '/defaults/bg.mp4',
      banner: '',
      avatar: '/defaults/pfp1.gif',
      accent: '#00CED1',
      glow: 'rgba(0, 206, 209, 0.48)',
      cardOpacity: 0.64,
      cardBlur: 12,
      cardWidth: 460,
      borderRadius: 16,
      font: 'Roboto Mono',
      effect: 'rain',
      cursorType: 'trail',
      customCursorUrl: '',
      cursorSize: 32,
      playerStyle: 'minimal',
      tiltEnabled: true,
      audio: { enabled: true, title: 'Wokeup', artist: 'Kankan', src: '/defaults/wokeup.mp3', cover: '/defaults/cover1.png' },
    },
  },
  {
    id: 'tpl-ripswift-car',
    name: 'ripswift Car Drift',
    description: 'Classic ezbio/guns.lol night drift video + snowfall + frosted glass',
    authorUsername: 'sexbio',
    authorUid: 0,
    uses: 114,
    createdAt: '2026-11-22T12:00:00.000Z',
    style: {
      bgType: 'video',
      bgSrc: '/defaults/car.mp4',
      banner: '',
      avatar: '/defaults/pfp1.gif',
      accent: '#ffffff',
      glow: 'rgba(255, 255, 255, 0.35)',
      cardOpacity: 0.56,
      cardBlur: 14,
      cardWidth: 470,
      borderRadius: 22,
      font: 'Poppins',
      effect: 'snow',
      cursorType: 'dot',
      customCursorUrl: '',
      cursorSize: 32,
      playerStyle: 'classic',
      tiltEnabled: true,
      audio: { enabled: true, title: 'Stop Playin', artist: 'Glokk40Spaz & Lul Ki', src: '/defaults/stopplayin.mp3', cover: '/defaults/cover.png' },
    },
  },
  {
    id: 'tpl-gojo-void',
    name: 'Gojo Infinite Void',
    description: 'Full-screen animated Gojo GIF background + violet glow + vinyl disc',
    authorUsername: 'sexbio',
    authorUid: 0,
    uses: 96,
    createdAt: '2026-11-23T12:00:00.000Z',
    style: {
      bgType: 'gif',
      bgSrc: '/defaults/gojo1.gif',
      banner: '',
      avatar: '/defaults/gojo1.gif',
      accent: '#c084fc',
      glow: 'rgba(192, 132, 252, 0.5)',
      cardOpacity: 0.58,
      cardBlur: 14,
      cardWidth: 450,
      borderRadius: 24,
      font: 'Rubik',
      effect: 'sparkles',
      cursorType: 'trail',
      customCursorUrl: '',
      cursorSize: 32,
      playerStyle: 'vinyl',
      tiltEnabled: true,
      audio: { enabled: true, title: 'Wokeup', artist: 'Kankan', src: '/defaults/wokeup.mp3', cover: '/defaults/cover1.png' },
    },
  },
  {
    id: 'tpl-gunslol-transparent',
    name: 'guns.lol Pure Glass',
    description: 'Ultra-transparent borderless card + crisp white glow + 0px blur overlay',
    authorUsername: 'sexbio',
    authorUid: 0,
    uses: 88,
    createdAt: '2026-11-24T12:00:00.000Z',
    style: {
      bgType: 'video',
      bgSrc: '/defaults/kisakay/background.mp4',
      banner: '',
      avatar: '/defaults/pfp.jpg',
      accent: '#f8fafc',
      glow: 'rgba(248, 250, 252, 0.35)',
      cardOpacity: 0.25,
      cardBlur: 8,
      cardWidth: 430,
      borderRadius: 28,
      font: 'Poppins',
      effect: 'none',
      cursorType: 'dot',
      customCursorUrl: '',
      cursorSize: 32,
      playerStyle: 'minimal',
      tiltEnabled: true,
      audio: { enabled: true, title: 'Stop Playin', artist: 'Glokk40Spaz & Lul Ki', src: '/defaults/stopplayin.mp3', cover: '/defaults/cover.png' },
    },
  },
  {
    id: 'tpl-opium-crimson',
    name: 'Opium Crimson CRT',
    description: 'Red neon rage aesthetic with CRT scanlines & crosshair cursor',
    authorUsername: 'sexbio',
    authorUid: 0,
    uses: 79,
    createdAt: '2026-11-25T12:00:00.000Z',
    style: {
      bgType: 'video',
      bgSrc: '/defaults/car.mp4',
      banner: '',
      avatar: '/defaults/pfp1.gif',
      accent: '#e11d48',
      glow: 'rgba(225, 29, 72, 0.5)',
      cardOpacity: 0.68,
      cardBlur: 10,
      cardWidth: 460,
      borderRadius: 12,
      font: 'Roboto Mono',
      effect: 'scanlines',
      cursorType: 'crosshair',
      customCursorUrl: '',
      cursorSize: 32,
      playerStyle: 'vinyl',
      tiltEnabled: true,
      audio: { enabled: true, title: 'Stop Playin', artist: 'Glokk40Spaz & Lul Ki', src: '/defaults/stopplayin.mp3', cover: '/defaults/cover.png' },
    },
  },
  {
    id: 'tpl-matrix-zero',
    name: 'Matrix Hacker 0x0',
    description: 'Terminal green accent + rain overlay + compact pill music bar',
    authorUsername: 'sexbio',
    authorUid: 0,
    uses: 71,
    createdAt: '2026-11-26T12:00:00.000Z',
    style: {
      bgType: 'video',
      bgSrc: '/defaults/bg.mp4',
      banner: '',
      avatar: '/defaults/pfp.jpg',
      accent: '#22c55e',
      glow: 'rgba(34, 197, 94, 0.48)',
      cardOpacity: 0.72,
      cardBlur: 6,
      cardWidth: 480,
      borderRadius: 10,
      font: 'Roboto Mono',
      effect: 'scanlines',
      cursorType: 'crosshair',
      customCursorUrl: '',
      cursorSize: 32,
      playerStyle: 'minimal',
      tiltEnabled: false,
      audio: { enabled: true, title: 'Wokeup', artist: 'Kankan', src: '/defaults/wokeup.mp3', cover: '/defaults/cover1.png' },
    },
  },
  {
    id: 'tpl-gold-vip',
    name: 'Gold Luxury VIP',
    description: 'Warm gold glow + banner header + vinyl spinning player',
    authorUsername: 'sexbio',
    authorUid: 0,
    uses: 64,
    createdAt: '2026-11-27T12:00:00.000Z',
    style: {
      bgType: 'video',
      bgSrc: '/defaults/car.mp4',
      banner: '/defaults/kisakay/banner.jpg',
      avatar: '/defaults/pfp.jpg',
      accent: '#facc15',
      glow: 'rgba(250, 204, 21, 0.45)',
      cardOpacity: 0.62,
      cardBlur: 14,
      cardWidth: 470,
      borderRadius: 20,
      font: 'Poppins',
      effect: 'sparkles',
      cursorType: 'dot',
      customCursorUrl: '',
      cursorSize: 32,
      playerStyle: 'vinyl',
      tiltEnabled: true,
      audio: { enabled: true, title: 'Kisakay Theme', artist: 'Kisakay/Bio', src: '/defaults/kisakay/song.mp3', cover: '/defaults/kisakay/pfp.png' },
    },
  },
  {
    id: 'tpl-frost-sky',
    name: 'Arctic Frost',
    description: 'Ice blue theme + heavy snow particles + soft blurred glass',
    authorUsername: 'sexbio',
    authorUid: 0,
    uses: 53,
    createdAt: '2026-11-28T12:00:00.000Z',
    style: {
      bgType: 'video',
      bgSrc: '/defaults/bg.mp4',
      banner: '',
      avatar: '/defaults/kisakay/pfp.png',
      accent: '#38bdf8',
      glow: 'rgba(56, 189, 248, 0.45)',
      cardOpacity: 0.52,
      cardBlur: 20,
      cardWidth: 455,
      borderRadius: 26,
      font: 'Noto Sans',
      effect: 'snow',
      cursorType: 'trail',
      customCursorUrl: '',
      cursorSize: 32,
      playerStyle: 'classic',
      tiltEnabled: true,
      audio: { enabled: true, title: 'Kisakay Theme', artist: 'Kisakay/Bio', src: '/defaults/kisakay/song.mp3', cover: '/defaults/kisakay/pfp.png' },
    },
  },
  {
    id: 'tpl-rose-sakura',
    name: 'Sakura Rose',
    description: 'Soft rose-pink aesthetic + animated GIF pfp + sparkle overlay',
    authorUsername: 'sexbio',
    authorUid: 0,
    uses: 47,
    createdAt: '2026-11-29T12:00:00.000Z',
    style: {
      bgType: 'video',
      bgSrc: '/defaults/kisakay/background.mp4',
      banner: '',
      avatar: '/defaults/gojo1.gif',
      accent: '#f472b6',
      glow: 'rgba(244, 114, 182, 0.48)',
      cardOpacity: 0.58,
      cardBlur: 16,
      cardWidth: 460,
      borderRadius: 24,
      font: 'Rubik',
      effect: 'sparkles',
      cursorType: 'custom',
      customCursorUrl: '/defaults/kisakay/lionheart-cursor.png',
      cursorSize: 32,
      playerStyle: 'vinyl',
      tiltEnabled: true,
      audio: { enabled: true, title: 'Wokeup', artist: 'Kankan', src: '/defaults/wokeup.mp3', cover: '/defaults/cover1.png' },
    },
  },
];

function seedDatabase() {
  const adminProfile = createDefaultProfile('sexbio', 'blank');
  adminProfile.bioPhrases = ['SexBio Official · sexbio.netlify.app'];
  adminProfile.audio = {
    enabled: true,
    title: 'Stop Playin',
    artist: 'Glokk40Spaz & Lul Ki',
    src: '/defaults/stopplayin.mp3',
    cover: '/defaults/cover.png',
  };
  adminProfile.cosmeticBadges = ['png_crown', 'png_gem', 'png_fire', 'dc_nitro'];
  adminProfile.links = [
    { id: 'l1', platform: 'discord', label: 'Discord', url: 'https://discord.com/' },
    { id: 'l2', platform: 'github', label: 'GitHub', url: 'https://github.com/' },
  ];

  return {
    secret: crypto.randomBytes(32).toString('hex'),
    nextUid: 1,
    users: [
      {
        id: crypto.randomUUID(),
        uid: 0,
        username: 'sexbio',
        email: 'admin@sexbio.netlify.app',
        passwordHash: hashPassword('sexbioadmin'),
        role: 'admin',
        badges: ['owner', 'verified', 'staff', 'og', 'premium', 'developer'],
        views: 3242,
        lastTemplatePublishedAt: null,
        createdAt: new Date().toISOString(),
        profile: adminProfile,
      },
    ],
    templates: [...SEEDED_TEMPLATES],
  };
}

export function loadDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    const initial = seedDatabase();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }

  const raw = fs.readFileSync(DB_PATH, 'utf8');
  const parsed = JSON.parse(raw);
  let dirty = false;

  if (!Array.isArray(parsed.templates)) {
    parsed.templates = [];
    dirty = true;
  }

  // Ensure all 10 curated templates exist without wiping user accounts
  const existingIds = new Set(parsed.templates.map((t) => t.id));
  for (const tpl of SEEDED_TEMPLATES) {
    if (!existingIds.has(tpl.id)) {
      parsed.templates.push(tpl);
      dirty = true;
    }
  }

  // Ensure sexbio admin exists if migrating from older tombil db
  if (!parsed.users.some((u) => u.username === 'sexbio' && u.role === 'admin')) {
    const oldAdmin = parsed.users.find((u) => u.username === 'tombil' && u.role === 'admin');
    if (oldAdmin) {
      oldAdmin.username = 'sexbio';
      oldAdmin.email = 'admin@sexbio.netlify.app';
      oldAdmin.passwordHash = hashPassword('sexbioadmin');
      if (!oldAdmin.badges.includes('premium')) oldAdmin.badges.push('premium');
      dirty = true;
    }
  }

  // Clean up old boilerplate bio phrases from legacy tombil registrations
  for (const u of parsed.users) {
    if (Array.isArray(u.profile?.bioPhrases)) {
      const cleaned = u.profile.bioPhrases.filter(
        (line) =>
          line !== `@${u.username} on tombil.lol` &&
          line !== 'guns.lol style bio & media'
      );
      if (cleaned.length !== u.profile.bioPhrases.length) {
        u.profile.bioPhrases = cleaned;
        dirty = true;
      }
    }
  }

  if (dirty) {
    saveDb(parsed);
  }
  return parsed;
}

export function saveDb(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

/**
 * Open-source GitHub templates (Kisakay/Bio, JAQLIV/gunslol-open-source, ripswift/ezbio-clone)
 * plus shared controls for Cursors, Music Players, Effects, and Typography.
 */

export const GITHUB_TEMPLATES = [
  {
    id: 'kisakay-bio',
    name: 'Kisakay / Bio',
    author: 'github.com/Kisakay/Bio',
    badgeText: 'GITHUB · VIDEO',
    description: 'Banner + Discord halo cursor + indigo glow card + 3D tilt',
    profile: {
      bgType: 'video',
      bgSrc: '/defaults/kisakay/background.mp4',
      banner: '/defaults/kisakay/banner.jpg',
      avatar: '/defaults/kisakay/pfp.png',
      accent: '#5f4bff',
      glow: 'rgba(95, 75, 255, 0.45)',
      cardOpacity: 0.62,
      cardBlur: 16,
      borderRadius: 20,
      effect: 'none',
      cursorType: 'custom',
      customCursorUrl: '/defaults/kisakay/lionheart-cursor.png',
      playerStyle: 'classic',
      font: 'Poppins',
      tiltEnabled: true,
      audio: {
        enabled: true,
        title: 'Kisakay Theme',
        artist: 'Kisakay/Bio',
        src: '/defaults/kisakay/song.mp3',
        cover: '/defaults/kisakay/pfp.png',
      },
    },
  },
  {
    id: 'jaqliv-gunslol',
    name: 'JAQLIV / gunslol-open-source',
    author: 'github.com/JAQLIV/gunslol-open-source',
    badgeText: 'GITHUB · VIDEO',
    description: 'Cyan terminal glow, sparkle cursor trail, monospace typewriter',
    profile: {
      bgType: 'video',
      bgSrc: '/defaults/bg.mp4',
      banner: '',
      avatar: '/defaults/pfp1.gif',
      accent: '#00CED1',
      glow: 'rgba(0, 206, 209, 0.48)',
      cardOpacity: 0.64,
      cardBlur: 12,
      borderRadius: 16,
      effect: 'rain',
      cursorType: 'trail',
      customCursorUrl: '',
      playerStyle: 'minimal',
      font: 'Roboto Mono',
      tiltEnabled: true,
      audio: {
        enabled: true,
        title: 'Wokeup',
        artist: 'Kankan',
        src: '/defaults/wokeup.mp3',
        cover: '/defaults/cover1.png',
      },
    },
  },
  {
    id: 'ripswift-ezbio',
    name: 'ripswift / ezbio-clone',
    author: 'github.com/ripswift/ezbio-clone',
    badgeText: 'GITHUB · VIDEO',
    description: 'Original car drift background, animated GIF pfp, classic glass card',
    profile: {
      bgType: 'video',
      bgSrc: '/defaults/car.mp4',
      banner: '',
      avatar: '/defaults/pfp1.gif',
      accent: '#ffffff',
      glow: 'rgba(255, 255, 255, 0.35)',
      cardOpacity: 0.58,
      cardBlur: 14,
      borderRadius: 22,
      effect: 'snow',
      cursorType: 'dot',
      customCursorUrl: '',
      playerStyle: 'classic',
      font: 'Poppins',
      tiltEnabled: true,
      audio: {
        enabled: true,
        title: 'Stop Playin',
        artist: 'Glokk40Spaz & Lul Ki',
        src: '/defaults/stopplayin.mp3',
        cover: '/defaults/cover.png',
      },
    },
  },
];

export const TRACKS = [
  {
    id: 'stopplayin',
    title: 'Stop Playin',
    artist: 'Glokk40Spaz & Lul Ki',
    src: '/defaults/stopplayin.mp3',
    cover: '/defaults/cover.png',
  },
  {
    id: 'wokeup',
    title: 'Wokeup',
    artist: 'Kankan',
    src: '/defaults/wokeup.mp3',
    cover: '/defaults/cover1.png',
  },
  {
    id: 'kisakay',
    title: 'Kisakay Theme',
    artist: 'Kisakay/Bio',
    src: '/defaults/kisakay/song.mp3',
    cover: '/defaults/kisakay/pfp.png',
  },
];

export const EFFECTS = [
  { id: 'none', label: 'None' },
  { id: 'snow', label: 'Snow' },
  { id: 'rain', label: 'Rain' },
  { id: 'sparkles', label: 'Sparkles' },
  { id: 'scanlines', label: 'CRT Scanlines' },
];

export const CURSOR_STYLES = [
  { id: 'default', label: 'Default System', description: 'Normal browser cursor' },
  { id: 'dot', label: 'Glow Dot + Ring', description: 'Glowing dot with smooth trailing ring' },
  { id: 'trail', label: 'Sparkle Trail', description: 'Particles follow your cursor' },
  { id: 'crosshair', label: 'Neon Crosshair', description: 'Precision hacker crosshair' },
  { id: 'custom', label: 'Custom Image / GIF', description: 'Use Lionheart or upload .png/.gif/.cur' },
];

export const PLAYER_STYLES = [
  { id: 'classic', label: 'Classic Card', description: 'Cover art + seek bar + volume' },
  { id: 'vinyl', label: 'Vinyl Spin', description: 'Spinning disc cover art' },
  { id: 'minimal', label: 'Compact Pill', description: 'Slim inline music bar' },
];

export const FONTS = ['Poppins', 'Roboto Mono', 'Rubik', 'Noto Sans'];

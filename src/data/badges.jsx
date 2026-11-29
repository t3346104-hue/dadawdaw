import React from 'react';

/**
 * Authority badges: granted exclusively by SexBio Admins via /admin.
 */
export const SPECIAL_BADGES = [
  {
    id: 'owner',
    name: 'Owner',
    description: 'SexBio Founder & Owner',
    color: '#ffd700',
    glow: 'rgba(255, 215, 0, 0.7)',
    tier: 'admin',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z" />
      </svg>
    ),
  },
  {
    id: 'verified',
    name: 'Verified',
    description: 'Verified Profile',
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.7)',
    tier: 'admin',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2l2.4 2.1 3.1-.3.8 3 2.7 1.7-1.1 3 1.1 3-2.7 1.7-.8 3-3.1-.3L12 22l-2.4-2.1-3.1.3-.8-3L3 15.5l1.1-3L3 9.5l2.7-1.7.8-3 3.1.3L12 2zm-1.2 13.2l5.4-5.4-1.4-1.4-4 4-2-2-1.4 1.4 3.4 3.4z" />
      </svg>
    ),
  },
  {
    id: 'staff',
    name: 'Staff',
    description: 'SexBio Staff & Admin',
    color: '#a855f7',
    glow: 'rgba(168, 85, 247, 0.7)',
    tier: 'admin',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm0 10.99h6c-.53 3.74-2.85 7.02-6 8.21V13H6V6.3l6-2.25v8.94z" />
      </svg>
    ),
  },
  {
    id: 'og',
    name: 'OG',
    description: 'Original Member',
    color: '#34d399',
    glow: 'rgba(52, 211, 153, 0.7)',
    tier: 'admin',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M16 2H8L2 8l10 14L22 8l-6-6zm-4 15.5L5.2 8.8 9 4.5h6l3.8 4.3L12 17.5z" />
      </svg>
    ),
  },
  {
    id: 'premium',
    name: 'Premium',
    description: 'SexBio Premium — Unlocks 60 PNG/SVG Badges',
    color: '#f472b6',
    glow: 'rgba(244, 114, 182, 0.7)',
    tier: 'admin',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z" />
      </svg>
    ),
  },
  {
    id: 'developer',
    name: 'Developer',
    description: 'Verified Developer',
    color: '#60a5fa',
    glow: 'rgba(96, 165, 250, 0.7)',
    tier: 'admin',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M8.7 15.9L4.8 12l3.9-3.9L7.3 6.7 2 12l5.3 5.3 1.4-1.4zm6.6 0l3.9-3.9-3.9-3.9 1.4-1.4L22 12l-5.3 5.3-1.4-1.4zm-4.5 2.5l4-12-1.9-.6-4 12 1.9.6z" />
      </svg>
    ),
  },
  {
    id: 'booster',
    name: 'Booster',
    description: 'Community Booster',
    color: '#ec4899',
    glow: 'rgba(236, 72, 153, 0.7)',
    tier: 'admin',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2l3.5 7 7.5 1-5.5 5.3 1.3 7.7L12 19.3 5.2 23l1.3-7.7L1 10l7.5-1L12 2z" />
      </svg>
    ),
  },
  {
    id: 'bughunter',
    name: 'Bug Hunter',
    description: 'Security & Bug Hunter',
    color: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.7)',
    tier: 'admin',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20 8h-2.81c-.45-.78-1.07-1.45-1.82-1.96L17 4.41 15.59 3l-2.17 2.17C12.96 5.06 12.49 5 12 5s-.96.06-1.41.17L8.41 3 7 4.41l1.62 1.63C7.88 6.55 7.26 7.22 6.81 8H4v2h2.09c-.05.33-.09.66-.09 1v1H4v2h2v1c0 .34.04.67.09 1H4v2h2.81c1.04 1.79 2.97 3 5.19 3s4.15-1.21 5.19-3H20v-2h-2.09c.05-.33.09-.66.09-1v-1h2v-2h-2v-1c0-.34-.04-.67-.09-1H20V8zm-6 8h-4v-2h4v2zm0-4h-4v-2h4v2z" />
      </svg>
    ),
  },
  {
    id: 'donor',
    name: 'Donor',
    description: 'Supporter & Donor',
    color: '#f43f5e',
    glow: 'rgba(244, 63, 94, 0.7)',
    tier: 'admin',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
    ),
  },
];

const pngBadge = (id, slug, name, description, color = '#ffffff') => ({
  id,
  name,
  description,
  color,
  glow: `${color}66`,
  src: `/badges/png/${slug}.png`,
});

/**
 * 50 High-Detail 3D PNG Badges (Microsoft Fluent 3D) + 10 Discord SVG Badges.
 * Only Premium members (or Admins) can toggle & customize these!
 */
export const PREMIUM_COSMETIC_BADGES = [
  pngBadge('png_crown', 'crown', 'Royal Crown', 'King / Queen Status', '#facc15'),
  pngBadge('png_fire', 'fire', 'Fire', 'Trending Profile', '#f97316'),
  pngBadge('png_gem', 'gem_stone', 'Diamond', 'Rare Gem', '#38bdf8'),
  pngBadge('png_sparkles', 'sparkles', 'Sparkles', 'Shining Aura', '#fde047'),
  pngBadge('png_volt', 'high_voltage', 'Lightning', 'High Voltage', '#facc15'),
  pngBadge('png_skull', 'skull', 'Skull', 'Dark Aesthetic', '#e2e8f0'),
  pngBadge('png_ghost', 'ghost', 'Ghost', 'Phantom Mode', '#cbd5e1'),
  pngBadge('png_alien', 'alien', 'Alien', 'Out of This World', '#4ade80'),
  pngBadge('png_robot', 'robot', 'Cyber Bot', 'Tech / AI Vibe', '#60a5fa'),
  pngBadge('png_dragon', 'dragon', 'Dragon', 'Mythic Power', '#22c55e'),
  pngBadge('png_unicorn', 'unicorn', 'Unicorn', 'Rare Fantasy', '#f472b6'),
  pngBadge('png_butterfly', 'butterfly', 'Butterfly', 'Aesthetic Glow', '#38bdf8'),
  pngBadge('png_rose', 'rose', 'Rose', 'Crimson Bloom', '#f43f5e'),
  pngBadge('png_sakura', 'cherry_blossom', 'Sakura', 'Cherry Blossom', '#f9a8d4'),
  pngBadge('png_hibiscus', 'hibiscus', 'Hibiscus', 'Tropical Bloom', '#fb7185'),
  pngBadge('png_moon', 'crescent_moon', 'Moonlight', 'Night Owl', '#fde047'),
  pngBadge('png_star', 'star', 'Star', 'Featured Star', '#facc15'),
  pngBadge('png_glowstar', 'glowing_star', 'Superstar', 'Glowing Star', '#fde047'),
  pngBadge('png_comet', 'comet', 'Comet', 'Cosmic Streak', '#38bdf8'),
  pngBadge('png_planet', 'ringed_planet', 'Saturn', 'Space Minded', '#c084fc'),
  pngBadge('png_rocket', 'rocket', 'Rocket', 'Fast Rising', '#fb7185'),
  pngBadge('png_trophy', 'trophy', 'Trophy', 'Champion', '#facc15'),
  pngBadge('png_medal1', '1st_place_medal', '1st Place', 'Gold Medalist', '#fbbf24'),
  pngBadge('png_medal', 'military_medal', 'Honor', 'Honor Medal', '#f59e0b'),
  pngBadge('png_game', 'video_game', 'Gamer', 'Console / PC Gamer', '#a855f7'),
  pngBadge('png_joystick', 'joystick', 'Arcade', 'Retro Arcade', '#ef4444'),
  pngBadge('png_bullseye', 'bullseye', 'Sniper', 'Precision Aim', '#ef4444'),
  pngBadge('png_swords', 'crossed_swords', 'Duelist', 'Crossed Swords', '#cbd5e1'),
  pngBadge('png_dagger', 'dagger', 'Dagger', 'Sharp Edge', '#94a3b8'),
  pngBadge('png_shield', 'shield', 'Guardian', 'Protected', '#38bdf8'),
  pngBadge('png_trident', 'trident_emblem', 'Trident', 'Trident Emblem', '#f59e0b'),
  pngBadge('png_wand', 'magic_wand', 'Magic', 'Illusionist', '#c084fc'),
  pngBadge('png_crystal', 'crystal_ball', 'Mystic', 'Crystal Ball', '#a855f7'),
  pngBadge('png_nazar', 'nazar_amulet', 'Nazar', 'Evil Eye Charm', '#38bdf8'),
  pngBadge('png_headphone', 'headphone', 'Audiophile', 'Music Lover', '#60a5fa'),
  pngBadge('png_music', 'musical_note', 'Melody', 'Sound & Beats', '#ec4899'),
  pngBadge('png_mic', 'studio_microphone', 'Creator', 'Studio Mic', '#94a3b8'),
  pngBadge('png_camera', 'camera_with_flash', 'Paparazzi', 'Photography', '#cbd5e1'),
  pngBadge('png_clapper', 'clapper_board', 'Director', 'Video Editor', '#e2e8f0'),
  pngBadge('png_palette', 'artist_palette', 'Artist', 'Visual Designer', '#fb7185'),
  pngBadge('png_laptop', 'laptop', 'Coder', 'Developer Setup', '#60a5fa'),
  pngBadge('png_gear', 'gear', 'Engineer', 'System Builder', '#94a3b8'),
  pngBadge('png_key', 'key', 'VIP Key', 'Exclusive Access', '#fbbf24'),
  pngBadge('png_lock', 'locked', 'Private', 'Locked Vault', '#f59e0b'),
  pngBadge('png_moneybag', 'money_bag', 'Bag', 'High Roller', '#4ade80'),
  pngBadge('png_coin', 'coin', 'Gold Coin', 'Collector', '#facc15'),
  pngBadge('png_heart', 'red_heart', 'Love', 'Red Heart', '#ef4444'),
  pngBadge('png_blackheart', 'black_heart', 'Dark Heart', 'Black Heart', '#94a3b8'),
  pngBadge('png_snow', 'snowflake', 'Frost', 'Ice Cold', '#bae6fd'),
  pngBadge('png_check', 'check_mark_button', 'Trusted', 'Verified Check', '#22c55e'),

  // 10 Discord SVG Badges (from Kisakay/Bio)
  { id: 'dc_nitro', name: 'Nitro', description: 'Discord Nitro', src: '/badges/nitro.svg', color: '#f472b6' },
  { id: 'dc_active_dev', name: 'Active Dev', description: 'Active Developer', src: '/badges/active_developer.svg', color: '#22c55e' },
  { id: 'dc_early_dev', name: 'Early Dev', description: 'Early Verified Bot Developer', src: '/badges/early_verified_developer.svg', color: '#60a5fa' },
  { id: 'dc_early_supporter', name: 'Early Supporter', description: 'Early Supporter', src: '/badges/early_supporter.svg', color: '#a855f7' },
  { id: 'dc_boost_24m', name: 'Booster 24M', description: 'Server Boosting 24 Months', src: '/badges/boosting_24_months.svg', color: '#ec4899' },
  { id: 'dc_bug_2', name: 'Bug Hunter Gold', description: 'Bug Hunter Level 2', src: '/badges/bug_hunter_level_2.svg', color: '#fbbf24' },
  { id: 'dc_hypesquad_bravery', name: 'Bravery', description: 'HypeSquad Bravery', src: '/badges/hypesquad_bravery.svg', color: '#a855f7' },
  { id: 'dc_hypesquad_brilliance', name: 'Brilliance', description: 'HypeSquad Brilliance', src: '/badges/hypesquad_brilliance.svg', color: '#f43f5e' },
  { id: 'dc_hypesquad_balance', name: 'Balance', description: 'HypeSquad Balance', src: '/badges/hypesquad_balance.svg', color: '#2dd4bf' },
  { id: 'dc_partner', name: 'Partner', description: 'Partnered Server Owner', src: '/badges/partnered_server_owner.svg', color: '#5865F2' },
];

export const ALL_BADGES = [...SPECIAL_BADGES, ...PREMIUM_COSMETIC_BADGES];

export function renderBadgeIcon(badge) {
  if (badge.icon) return badge.icon;
  return <img src={badge.src} alt={badge.name} className="badge-img-svg" />;
}

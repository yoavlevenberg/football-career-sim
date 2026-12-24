import React from 'react';

// Appearance presets — exported so the create screen can render pickers.
export const SKIN_TONES = [
  { id: 'light', label: 'בהיר', color: '#FCE4C8' },
  { id: 'fair', label: 'בינוני', color: '#F0C8A0' },
  { id: 'tan', label: 'שזוף', color: '#D9A074' },
  { id: 'brown', label: 'כהה', color: '#A06A3E' },
  { id: 'dark', label: 'שחום', color: '#6B4423' },
];

export const HAIR_STYLES = [
  { id: 'short', label: 'קצר' },
  { id: 'buzz', label: 'קצוץ' },
  { id: 'curly', label: 'מתולתל' },
  { id: 'long', label: 'ארוך' },
  { id: 'mohawk', label: 'מוהיקן' },
  { id: 'bald', label: 'קרח' },
];

export const HAIR_COLORS = [
  { id: 'black', label: 'שחור', color: '#1a1a1a' },
  { id: 'brown', label: 'חום', color: '#4a2c14' },
  { id: 'auburn', label: 'אדמדם', color: '#7a3a1e' },
  { id: 'blonde', label: 'בלונד', color: '#c9a04e' },
  { id: 'gray', label: 'שיבה', color: '#9c9c9c' },
];

export const BEARD_STYLES = [
  { id: 'none', label: 'נקי' },
  { id: 'stubble', label: 'זקן קצר' },
  { id: 'full', label: 'זקן מלא' },
];

const DEFAULTS = { skin: 'fair', hair: 'short', hairColor: 'black', beard: 'none' };

function resolve(appearance) {
  const a = { ...DEFAULTS, ...(appearance || {}) };
  const skin = SKIN_TONES.find((s) => s.id === a.skin) || SKIN_TONES[1];
  const hairColor = HAIR_COLORS.find((h) => h.id === a.hairColor) || HAIR_COLORS[0];
  return { ...a, skinColor: skin.color, hairColor: hairColor.color };
}

function shade(hex, percent) {
  const num = parseInt(hex.replace('#', ''), 16);
  let r = (num >> 16) & 0xff;
  let g = (num >> 8) & 0xff;
  let b = num & 0xff;
  r = Math.max(0, Math.min(255, Math.round(r * (1 + percent))));
  g = Math.max(0, Math.min(255, Math.round(g * (1 + percent))));
  b = Math.max(0, Math.min(255, Math.round(b * (1 + percent))));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

// Flat vector head: skin-tone face, customizable hair, eyes, brows, nose, mouth
// and optional beard. Matches the jersey's flat-icon style.
export default function PlayerFace({ appearance, size = 64, className = '' }) {
  const a = resolve(appearance);
  const skin = a.skinColor;
  const skinShadow = shade(skin, -0.18);
  const hair = a.hairColor;
  const hairShadow = shade(hair, -0.25);
  const outline = '#3a3a3a';

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className}>
      {/* Neck */}
      <path d="M42 78 L42 92 Q50 96 58 92 L58 78 Z" fill={skin} stroke={outline} strokeWidth="2" strokeLinejoin="round" />
      <path d="M42 84 L58 84" stroke={skinShadow} strokeWidth="1.5" opacity="0.5" />

      {/* Ears */}
      <ellipse cx="27" cy="56" rx="4" ry="6" fill={skin} stroke={outline} strokeWidth="1.8" />
      <ellipse cx="73" cy="56" rx="4" ry="6" fill={skin} stroke={outline} strokeWidth="1.8" />

      {/* Head */}
      <ellipse cx="50" cy="52" rx="23" ry="27" fill={skin} stroke={outline} strokeWidth="2.2" />
      {/* Face shadow on right */}
      <path d="M50 25 Q73 28 73 52 Q73 74 50 79 L50 79 Q62 70 62 52 Q62 32 50 28 Z" fill={skinShadow} opacity="0.25" />

      {/* Hair */}
      {a.hair !== 'bald' && (
        <HairShape style={a.hair} hair={hair} hairShadow={hairShadow} outline={outline} />
      )}

      {/* Eyebrows */}
      <path d="M36 45 Q41 43 45 45" stroke={hair} strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M55 45 Q59 43 64 45" stroke={hair} strokeWidth="2" fill="none" strokeLinecap="round" />

      {/* Eyes */}
      <ellipse cx="40" cy="51" rx="3" ry="3.6" fill="#ffffff" stroke={outline} strokeWidth="1.2" />
      <ellipse cx="60" cy="51" rx="3" ry="3.6" fill="#ffffff" stroke={outline} strokeWidth="1.2" />
      <circle cx="40.5" cy="51.5" r="1.6" fill={outline} />
      <circle cx="60.5" cy="51.5" r="1.6" fill={outline} />

      {/* Nose */}
      <path d="M50 54 L47 63 Q50 65 53 63" stroke={skinShadow} strokeWidth="1.6" fill="none" strokeLinecap="round" />

      {/* Mouth */}
      {a.beard === 'none' && (
        <path d="M44 69 Q50 72 56 69" stroke={outline} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      )}

      {/* Beard */}
      {a.beard !== 'none' && (
        <BeardShape style={a.beard} hair={hair} hairShadow={hairShadow} outline={outline} />
      )}
    </svg>
  );
}

function HairShape({ style, hair, hairShadow, outline }) {
  const stroke = { stroke: outline, strokeWidth: '2', strokeLinejoin: 'round', fill: hair };
  switch (style) {
    case 'short':
      return <path d="M27 42 Q26 24 50 22 Q74 24 73 42 Q70 33 50 32 Q30 33 27 42 Z" {...stroke} />;
    case 'buzz':
      return <path d="M28 40 Q28 26 50 24 Q72 26 72 40 Q70 34 50 34 Q30 34 28 40 Z" {...stroke} fill={hairShadow} />;
    case 'curly':
      return (
        <g {...stroke}>
          <circle cx="34" cy="34" r="7" />
          <circle cx="44" cy="28" r="7" />
          <circle cx="56" cy="28" r="7" />
          <circle cx="66" cy="34" r="7" />
          <circle cx="40" cy="40" r="6" />
          <circle cx="60" cy="40" r="6" />
        </g>
      );
    case 'long':
      return <path d="M25 44 Q24 22 50 21 Q76 22 75 44 L75 62 Q72 60 70 56 Q70 34 50 32 Q30 34 30 56 Q28 60 25 62 Z" {...stroke} />;
    case 'mohawk':
      return <path d="M47 20 L53 20 L54 42 L46 42 Z" {...stroke} />;
    default:
      return null;
  }
}

function BeardShape({ style, hair, hairShadow, outline }) {
  const stroke = { stroke: outline, strokeWidth: '1.6', strokeLinejoin: 'round', fill: hair };
  if (style === 'stubble') {
    return <path d="M38 66 Q50 74 62 66 Q60 72 50 74 Q40 72 38 66 Z" {...stroke} fill={hairShadow} opacity="0.7" />;
  }
  // full
  return <path d="M36 64 Q50 80 64 64 Q62 76 50 78 Q38 76 36 64 Z" {...stroke} />;
}
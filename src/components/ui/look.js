// What can be chosen for the player's appearance. Appearance never changes the game itself.
export const SKIN_TONES = [
  { id: 'light', label: 'בהיר מאוד', color: '#fce4c8' },
  { id: 'fair', label: 'בהיר', color: '#f0c8a0' },
  { id: 'tan', label: 'שזוף', color: '#d9a074' },
  { id: 'olive', label: 'זית', color: '#bd8455' },
  { id: 'brown', label: 'חום', color: '#a06a3e' },
  { id: 'dark', label: 'כהה', color: '#6b4423' },
  { id: 'deep', label: 'כהה מאוד', color: '#452a18' },
];

export const HAIR_STYLES = [
  { id: 'short', label: 'קצר' },
  { id: 'side', label: 'שביל בצד' },
  { id: 'buzz', label: 'קצוץ' },
  { id: 'curly', label: 'מתולתל' },
  { id: 'afro', label: 'אפרו' },
  { id: 'long', label: 'ארוך' },
  { id: 'bun', label: 'אסוף' },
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
  { id: 'stubble', label: 'זיפים' },
  { id: 'mustache', label: 'שפם' },
  { id: 'goatee', label: 'זקנקן' },
  { id: 'full', label: 'זקן מלא' },
];

export const HEIGHT = [160, 205];
// Only weights that make sense for the height.
export const weightRange = (cm) => [18.5, 29].map((bmi) => Math.round(bmi * (cm / 100) ** 2));
export const fitWeight = (cm, kg) => { const [a, b] = weightRange(cm); return Math.max(a, Math.min(b, kg)); };

const colorOf = (list, id) => (list.find((c) => c.id === id) || list[0]).color;
export const skinColor = (avatar) => colorOf(SKIN_TONES, avatar.skin);
export const hairColor = (avatar) => colorOf(HAIR_COLORS, avatar.hairColor);

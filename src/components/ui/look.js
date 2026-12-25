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

export const HAIR_COLORS = [
  { id: 'black', label: 'שחור', color: '#1a1a1a' },
  { id: 'brown', label: 'חום', color: '#4a2c14' },
  { id: 'auburn', label: 'אדמדם', color: '#7a3a1e' },
  { id: 'blonde', label: 'בלונד', color: '#c9a04e' },
  { id: 'gray', label: 'שיבה', color: '#9c9c9c' },
];

// The players to choose from. `face` is the picture in public/players; the rest describes
// the same man for the small figure on the match pitch.
export const PLAYERS = [
  { face: 1, label: 'שיער קצר חום', skin: 'fair', hair: 'short', hairColor: 'brown', beard: 'none' },
  { face: 2, label: 'אפרו', skin: 'dark', hair: 'afro', hairColor: 'black', beard: 'none' },
  { face: 3, label: 'בלונדיני', skin: 'light', hair: 'side', hairColor: 'blonde', beard: 'none' },
  { face: 4, label: 'תלתלים', skin: 'olive', hair: 'curly', hairColor: 'black', beard: 'stubble' },
  { face: 5, label: 'קצוץ וזקנקן', skin: 'deep', hair: 'buzz', hairColor: 'black', beard: 'goatee' },
  { face: 6, label: 'שיער אסוף וזקן', skin: 'fair', hair: 'bun', hairColor: 'brown', beard: 'full' },
  { face: 7, label: 'מוהיקן', skin: 'olive', hair: 'mohawk', hairColor: 'black', beard: 'none' },
  { face: 8, label: 'ג׳ינג׳י', skin: 'light', hair: 'short', hairColor: 'auburn', beard: 'stubble' },
  { face: 9, label: 'קרח וזקן', skin: 'tan', hair: 'bald', hairColor: 'black', beard: 'full' },
  { face: 10, label: 'שיער ארוך', skin: 'olive', hair: 'long', hairColor: 'black', beard: 'none' },
  { face: 11, label: 'שיער חלק', skin: 'fair', hair: 'side', hairColor: 'black', beard: 'none' },
  { face: 12, label: 'צמות ושפם', skin: 'dark', hair: 'short', hairColor: 'black', beard: 'mustache' },
];
export const wear = (avatar, { label: _, ...player }) => ({ ...avatar, ...player });

export const HEIGHT = [160, 205];
// Only weights that make sense for the height.
export const weightRange = (cm) => [18.5, 29].map((bmi) => Math.round(bmi * (cm / 100) ** 2));
export const fitWeight = (cm, kg) => { const [a, b] = weightRange(cm); return Math.max(a, Math.min(b, kg)); };

const colorOf = (list, id) => (list.find((c) => c.id === id) || list[0]).color;
export const skinColor = (avatar) => colorOf(SKIN_TONES, avatar.skin);
export const hairColor = (avatar) => colorOf(HAIR_COLORS, avatar.hairColor);

import { useId } from 'react';

// The three trophies of the game: the league cup in gold, the domestic cup in silver,
// and the big-eared European one.
const METAL = {
  gold: ['#7a4a05', '#f6c945', '#fff6c9', '#e2a11b', '#8a5608'],
  silver: ['#56616e', '#cdd7e2', '#ffffff', '#a4b1c0', '#5f6b79'],
};
const SHAPE = {
  league: { metal: 'gold', bowl: 'M52 20H148C148 84 136 124 108 134V160H92V134C64 124 52 84 52 20Z', ears: 'M54 34C18 30 16 88 70 102M146 34C182 30 184 88 130 102', ear: 9, star: true },
  cup: { metal: 'silver', bowl: 'M60 24H140V70C140 108 126 128 108 134V160H92V134C74 128 60 108 60 70Z', ears: 'M61 42C32 42 34 84 66 88M139 42C168 42 166 84 134 88', ear: 7 },
  europe: { metal: 'silver', bowl: 'M70 14H130C126 40 142 58 138 92C135 118 118 130 108 138V160H92V138C82 130 65 118 62 92C58 58 74 40 70 14Z', ears: 'M71 20C8 14 16 96 72 112M129 20C192 14 184 96 128 112', ear: 11 },
};

export default function Trophy({ kind }) {
  const id = useId().replace(/:/g, ''), s = SHAPE[kind], fill = `url(#${id})`;
  return (
    <svg className="trophy" viewBox="0 0 200 212" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="1">{METAL[s.metal].map((c, i) => <stop key={c} offset={[0, 0.24, 0.42, 0.72, 1][i]} stopColor={c} />)}</linearGradient>
        <clipPath id={`${id}c`}><path d={s.bowl} /></clipPath>
      </defs>
      <path d={s.ears} fill="none" stroke={fill} strokeWidth={s.ear} strokeLinecap="round" />
      <path d={s.bowl} fill={fill} />
      <g clipPath={`url(#${id}c)`}><rect className="shine" x="-60" y="0" width="34" height="170" fill="#fff" opacity=".55" transform="skewX(-14)" /></g>
      {s.star && <path d="M100 48l8.500 17.500 19.200 2.700-13.900 13.500 3.300 19.100L100 91.700l-17.100 9.100 3.300-19.100-13.900-13.500 19.200-2.700z" fill="#fff3b8" opacity=".9" />}
      <ellipse cx="100" cy="161" rx="26" ry="6" fill={fill} />
      <path d="M78 164H122L132 184H68Z" fill={fill} />
      <rect x="60" y="184" width="80" height="22" rx="4" fill="#141b26" /><rect x="78" y="190" width="44" height="10" rx="2" fill={fill} />
    </svg>
  );
}

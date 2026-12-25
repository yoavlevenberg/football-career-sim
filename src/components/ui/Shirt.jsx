const BODY = 'M88 16C70 24 52 28 40 38 24 58 12 86 6 112c14 10 30 17 46 20l12-22c4 46 2 92-2 138 44 12 92 12 136 0-4-46-6-92-2-138l12 22c16-3 32-10 46-20-6-26-18-54-34-74-12-10-30-14-48-22-22 20-62 20-84 0z';

// A plain shirt, small enough to stand on a pitch.
export const MiniShirt = ({ color, number }) => (
  <svg className="mini" viewBox="0 0 260 270" aria-hidden="true">
    <path d={BODY} fill={color} stroke="#0b1522" strokeOpacity=".35" strokeWidth="6" />
    <path d="M88 16c22 20 62 20 84 0" fill="none" stroke={number ? '#fff' : '#9fb0c2'} strokeWidth="12" strokeLinecap="round" />
    {number && <text x="130" y="190" fontSize="110" fontWeight="800" textAnchor="middle" fill="#fff">{number}</text>}
  </svg>
);

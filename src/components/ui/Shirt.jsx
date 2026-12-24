import { useId, useRef } from 'react';
import { kitOf } from './kit';
import { calm } from './bits';

const BODY = 'M88 16C70 24 52 28 40 38 24 58 12 86 6 112c14 10 30 17 46 20l12-22c4 46 2 92-2 138 44 12 92 12 136 0-4-46-6-92-2-138l12 22c16-3 32-10 46-20-6-26-18-54-34-74-12-10-30-14-48-22-22 20-62 20-84 0z';

// The player's shirt in the club's colours. Leans towards the pointer.
export default function Shirt({ club, name, number, size = 216 }) {
  const id = useId().replace(/:/g, '');
  const svg = useRef(null);
  const kit = kitOf(club.color);
  const [base, stripe] = club.kitPattern ? club.kitPattern.colors : [kit.shirt, kit.shirt2];
  const lean = (e) => {
    if (calm()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    svg.current.style.transform = `rotateY(${x * 34}deg) rotateX(${-y * 22}deg)`;
  };
  const text = { fill: kit.trim, stroke: club.kitPattern ? '#0b1522' : 'none', strokeWidth: 5, paintOrder: 'stroke', strokeLinejoin: 'round' };
  return (
    <div className="shirtbox" onPointerMove={lean} onPointerLeave={() => { svg.current.style.transform = ''; }}>
      <svg ref={svg} className="shirt" viewBox="0 0 260 270" style={{ width: size }} role="img" aria-label={`החולצה של ${name}, מספר ${number}`}>
        <defs>
          <clipPath id={`${id}c`}><path d={BODY} /></clipPath>
          <linearGradient id={`${id}l`} x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".45" /><stop offset=".28" stopColor="#fff" stopOpacity=".2" /><stop offset=".55" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".5" /></linearGradient>
          <linearGradient id={`${id}d`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".22" /><stop offset=".4" stopOpacity="0" /><stop offset="1" stopOpacity=".4" /></linearGradient>
          <filter id={`${id}b`}><feGaussianBlur stdDeviation="5" /></filter>
        </defs>
        <g clipPath={`url(#${id}c)`}>
          <rect width="260" height="270" fill={base} />
          <path d="M78 0h26v270H78zM156 0h26v270h-26zM0 0h30v270H0zM230 0h30v270h-30z" fill={stripe} opacity={club.kitPattern ? 1 : 0.5} />
          <g filter={`url(#${id}b)`} fill="none" strokeWidth="9">
            <path d="M66 112c16 40 6 90 20 150M194 112c-14 44-6 92-22 150M96 60c-10 26-26 40-34 52M164 60c12 26 26 40 34 52" stroke="#000" strokeOpacity=".4" />
            <path d="M84 120c12 40 4 80 14 140M178 130c-10 40-4 80-14 130" stroke="#fff" strokeOpacity=".22" />
          </g>
          <rect width="260" height="270" fill={`url(#${id}l)`} /><rect width="260" height="270" fill={`url(#${id}d)`} />
        </g>
        <path d="M88 16c22 20 62 20 84 0" fill="none" stroke={kit.trim} strokeWidth="8" strokeLinecap="round" />
        <path d="M8 106c14 10 30 16 46 20M252 106c-14 10-30 16-46 20" fill="none" stroke={kit.trim} strokeWidth="5" />
        <g textAnchor="middle" fontWeight="800" style={text}>
          <text x="130" y="82" fontSize={name.length > 9 ? 17 : 24}>{name.slice(0, 14)}</text>
          <text x="130" y="182" fontSize="92">{number}</text>
        </g>
      </svg>
    </div>
  );
}

// The same shirt, small enough to stand on a pitch.
export const MiniShirt = ({ color, number }) => (
  <svg className="mini" viewBox="0 0 260 270" aria-hidden="true">
    <path d={BODY} fill={color} stroke="#0b1522" strokeOpacity=".35" strokeWidth="6" />
    <path d="M88 16c22 20 62 20 84 0" fill="none" stroke={number ? '#fff' : '#9fb0c2'} strokeWidth="12" strokeLinecap="round" />
    {number && <text x="130" y="190" fontSize="110" fontWeight="800" textAnchor="middle" fill="#fff">{number}</text>}
  </svg>
);

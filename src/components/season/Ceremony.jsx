import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import Lifter from '@/components/player/Lifter';
import { homeShirt } from '@/components/ui/kit';
import Trophy from '@/components/ui/Trophy';
import { Signed, calm } from '@/components/ui/bits';
import { cheer, hush } from '@/sound';
import Film from './Film';

const KIND = { 'אליפות הליגה': 'league', 'ליגת האלופות': 'europe' };
const RANK = ['europe', 'league', 'cup'];
const titleOf = (won) => {
  if (won.length > 2) return 'טרבל!';
  if (won.length === 2) return 'דאבל!';
  return KIND[won[0]] === 'league' ? 'אלופים!' : 'הגביע שלכם!';
};

// The trophies of the season, lifted before the summary opens: first the short film, then him.
export default function Ceremony({ player, club, trophies, honours = [], onDone }) {
  const box = useRef(null), paper = useRef(null);
  const [lift, setLift] = useState(calm);
  useEffect(() => {
    const dialog = box.current;
    dialog.showModal();
    cheer(6);
    return () => { hush(); dialog.close(); };
  }, []);
  useEffect(() => {
    if (!lift || calm()) return undefined;
    // Its own canvas: a dialog is drawn above everything else on the page.
    const fire = confetti.create(paper.current, { resize: true });
    const colors = [club.color, '#ffd25a', '#ffffff'];
    const timers = [700, 1100, 1500, 2100, 2800, 3600].map((ms, i) => setTimeout(() => {
      fire({ particleCount: 70, spread: 75, startVelocity: 48, colors, angle: i % 2 ? 120 : 60, origin: { x: i % 2 ? 1 : 0, y: 0.75 } });
    }, ms));
    // Gold paper drifting down in front of everything.
    const rain = setInterval(() => {
      fire({ particleCount: 2, startVelocity: 4, spread: 160, angle: 270, ticks: 320, gravity: 0.55, drift: Math.random() - 0.5, scalar: 1.1 + Math.random() * 0.9, shapes: ['square'], colors: ['#ffd25a', '#e2a11b', '#fff1b5'], origin: { x: Math.random(), y: -0.05 } });
    }, 130);
    return () => { clearInterval(rain); timers.forEach(clearTimeout); fire.reset(); };
  }, [lift]);
  const title = titleOf(trophies);
  const gain = honours.filter((h) => trophies.includes(h.name)).reduce((s, h) => s + h.gain, 0);
  // He lifts the biggest one; the others wait beside the title.
  const [best, ...rest] = trophies.map((t) => KIND[t] || 'cup').sort((a, b) => RANK.indexOf(a) - RANK.indexOf(b));
  return (
    <dialog ref={box} className="fest" aria-label={title} onCancel={(e) => { e.preventDefault(); onDone(); }}>
      <img className="ground" src={`${import.meta.env.BASE_URL}scenes/stadium.webp`} alt="" />
      {lift && <>
      <div className="hero-shot"><Lifter avatar={player.avatar} {...homeShirt(club)} kind={best} /></div>
      <div className="fest-text">
        {rest.length > 0 && <div className="others">{rest.map((kind, i) => <Trophy key={i} kind={kind} />)}</div>}
        <h2>{title}</h2>
        <p>{club.name}: {trophies.join(', ')}</p>
        {gain >= 0.05 && <p className="lift y"><b><Signed v={gain} /></b> רמה</p>}
        <button type="button" className="go" autoFocus onClick={onDone}>לסיכום העונה</button>
      </div>
      </>}
      {!calm() && <Film avatar={player.avatar} gone={lift} onEnd={() => setLift(true)} />}
      {!lift && <button type="button" className="ghost pass" onClick={() => setLift(true)}>דלג</button>}
      <canvas ref={paper} />
    </dialog>
  );
}

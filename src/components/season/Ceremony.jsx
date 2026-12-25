import { useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import Lifter from '@/components/player/Lifter';
import { homeShirt } from '@/components/ui/kit';
import Trophy from '@/components/ui/Trophy';
import { calm } from '@/components/ui/bits';

const KIND = { 'אליפות הליגה': 'league', 'ליגת האלופות': 'europe' };
const RANK = ['europe', 'league', 'cup'];
const titleOf = (won) => {
  if (won.length > 2) return 'טרבל!';
  if (won.length === 2) return 'דאבל!';
  return KIND[won[0]] === 'league' ? 'אלופים!' : 'הגביע שלכם!';
};

// The trophies of the season, lifted before the summary opens.
export default function Ceremony({ player, club, trophies, onDone }) {
  const box = useRef(null), paper = useRef(null);
  useEffect(() => {
    const dialog = box.current;
    dialog.showModal();
    if (calm()) return () => dialog.close();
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
    return () => { clearInterval(rain); timers.forEach(clearTimeout); fire.reset(); dialog.close(); };
  }, []);
  const title = titleOf(trophies);
  // He lifts the biggest one; the others wait beside the title.
  const [best, ...rest] = trophies.map((t) => KIND[t] || 'cup').sort((a, b) => RANK.indexOf(a) - RANK.indexOf(b));
  return (
    <dialog ref={box} className="fest" aria-label={title} onCancel={(e) => { e.preventDefault(); onDone(); }}>
      <img className="ground" src={`${import.meta.env.BASE_URL}scenes/stadium.webp`} alt="" />
      <div className="hero-shot"><Lifter avatar={player.avatar} {...homeShirt(club)} kind={best} /></div>
      <div className="fest-text">
        {rest.length > 0 && <div className="others">{rest.map((kind, i) => <Trophy key={i} kind={kind} />)}</div>}
        <h2>{title}</h2>
        <p>{club.name}: {trophies.join(', ')}</p>
        <button type="button" className="go" onClick={onDone}>לסיכום העונה</button>
      </div>
      <canvas ref={paper} />
    </dialog>
  );
}

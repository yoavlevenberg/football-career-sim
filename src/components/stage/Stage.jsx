import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { PENALTY_SPOTS } from '@/game/moments';
import { calm } from '@/components/ui/bits';
import Player from '@/components/player/Player';

// The pitch. It stays mounted for the whole season so the 3D scene loads once.
//   setup    who plays, in which colours; a new setup.key re-dresses the scene
//   penalty  { seen, aim, covered, pay } while the player is choosing a corner
//   banner   { text, sub, ours, pose } over the picture; a pose brings the player close up
//   children what covers the pitch between matches
// Without WebGL a flat pitch is shown and every ref method does nothing, so the
// game plays on.
const Stage = forwardRef(function Stage({ setup, tall, penalty, onAim, banner, children }, ref) {
  const canvas = useRef(null), scene = useRef(null), aims = useRef(null), cutter = useRef(null), pending = useRef(0);
  const [state, setState] = useState('loading');
  const latest = useRef({});
  latest.current = { setup, penalty };

  const dress = () => {
    clearTimeout(pending.current); // a late cut from the last moment must not undo this one
    const s = scene.current;
    if (!s) return;
    s.teams(latest.current.setup);
    if (latest.current.penalty) s.pen(); else s.kickoff(true);
  };

  useEffect(() => {
    let gone = false;
    import('./scene.js').then(async ({ createScene }) => {
      await document.fonts?.ready;
      if (gone) return;
      scene.current = createScene(canvas.current);
      scene.current.onFrame(() => {
        if (!aims.current) return;
        [...aims.current.children].forEach((b, i) => {
          const [x, y] = scene.current.aim(i);
          b.style.left = `${x}%`; b.style.top = `${y}%`;
        });
      });
      dress();
      setState('ready');
    }).catch(() => { if (!gone) setState('flat'); });
    return () => { gone = true; scene.current?.dispose(); scene.current = null; };
  }, []);

  const penaltyOn = !!penalty;
  useEffect(dress, [setup.key, penaltyOn]);

  useImperativeHandle(ref, () => ({
    attack: (...a) => scene.current?.attack(...a),
    goal: (...a) => scene.current?.goal(...a),
    shoot: (...a) => scene.current?.shoot(...a),
    kickoff: (run) => scene.current?.kickoff(run),
    clock: () => scene.current?.clock(),
    // A sweep in the club's colours, with f() run while it covers the picture.
    cut(f) {
      if (calm()) { f(); return; }
      const e = cutter.current;
      e.classList.remove('go1'); void e.offsetWidth; e.classList.add('go1');
      clearTimeout(pending.current);
      pending.current = setTimeout(f, 350);
    },
  }), []);

  return (
    <div className={`stage ${tall ? 'tall' : ''} ${state}`}>
      <canvas ref={canvas} role="img" aria-label="המגרש" />
      {children}
      {penalty && (
        <div ref={aims} className={`aims ${penalty.hide ? 'hide' : ''}`}>
          {PENALTY_SPOTS.map((name, i) => {
            const pay = penalty.pay[i];
            const style = { left: `${26 + (i % 3) * 24}%`, top: i < 3 ? '66%' : '34%' };
            if (penalty.covered) {
              const shut = penalty.covered.includes(i);
              return <span key={i} style={style} className={`aim ${shut ? 'shut' : 'open'} ${penalty.aim === i ? 'pick' : ''}`}>{shut ? '✕' : '✓'}</span>;
            }
            if (i === penalty.seen) return <button key={i} type="button" style={style} className="aim shut" disabled aria-label={`${name}, השוער מכסה`}>✕</button>;
            return (
              <button key={i} type="button" style={style} className={`aim ${i > 2 ? 'hi' : ''}`} aria-pressed={penalty.aim === i} onClick={() => onAim(i)} aria-label={`${name}, ${penalty.chance[i]} אחוז, שווה ${pay} אמון`}>
                <bdi dir="ltr">+{pay}</bdi>
              </button>
            );
          })}
        </div>
      )}
      {banner && (
        <>
        {banner.pose && <div className={`close-up ${banner.pose}`} key={banner.pose}><Player avatar={setup.avatar} {...setup.shirt} pose={banner.pose} /></div>}
        <div className={`goalb ${banner.ours ? '' : 'them'}`} key={banner.text}>
          <strong aria-label={banner.text}>{[...banner.text].map((c, i) => <span key={i} style={{ '--n': i }}>{c === ' ' ? ' ' : c}</span>)}</strong>
          <em>{banner.sub}</em>
        </div>
        </>
      )}
      <div className="cut" ref={cutter} />
    </div>
  );
});
export default Stage;

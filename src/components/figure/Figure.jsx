import { useEffect, useRef, useState } from 'react';
import PlayerFace from '@/components/ui/PlayerFace';
import Shirt from '@/components/ui/Shirt';

// The whole player, turned by dragging or with the arrow keys. `zoom` is 'body' or 'face'.
export default function Figure({ avatar, club, name, zoom }) {
  const canvas = useRef(null), figure = useRef(null), drag = useRef(null), latest = useRef({});
  const [state, setState] = useState('loading');
  latest.current = { avatar, color: club.color, pattern: club.kitPattern?.colors, name };

  useEffect(() => {
    let gone = false;
    import('./studio').then(async ({ createFigure }) => {
      await document.fonts?.load('800 40px "Rubik Variable"');
      if (gone) return;
      figure.current = createFigure(canvas.current, () => setState('ready'));
      figure.current.wear(latest.current);
    }).catch(() => { if (!gone) setState('flat'); });
    return () => { gone = true; figure.current?.dispose(); figure.current = null; };
  }, []);
  useEffect(() => { figure.current?.wear(latest.current); }, [avatar, club, name]);
  useEffect(() => { figure.current?.look(zoom); }, [zoom, state]);

  const move = (e) => { if (drag.current === null) return; figure.current?.spin((e.clientX - drag.current) * 0.012); drag.current = e.clientX; };
  const keys = (e) => { const by = { ArrowLeft: -0.5, ArrowRight: 0.5 }[e.key]; if (by) { e.preventDefault(); figure.current?.spin(by); } };
  if (state === 'flat') return <div className="flatman"><PlayerFace appearance={avatar} size={150} /><Shirt club={club} name={name} number={avatar.number} size={216} /></div>;
  return (
    <div className={`man ${state}`} tabIndex={0} role="img" aria-label={`השחקן שלך, ${avatar.height} סנטימטר, ${avatar.weight} קילו. חצים ימינה ושמאלה מסובבים אותו`}
      onKeyDown={keys} onPointerDown={(e) => { drag.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
      <canvas ref={canvas} />
    </div>
  );
}

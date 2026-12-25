import { useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { POSITIONS, POSITION_LABELS, POSITION_DESC } from '@/game/constants';
import { pastCareers, savedCareer } from '@/game/save';
import { bodyEffects, bodyOdds, computeOVR, rollStartingAbilities, withBody, DEFAULT_AVATAR } from '@/game/engine';
import { HEIGHT, PLAYERS, fitWeight, wear, weightRange } from '@/components/ui/look';
import Player from '@/components/player/Player';
import Radar from '@/components/ui/Radar';
import { Effects, Matters, Seg, Signed } from '@/components/ui/bits';
import { Resume, PastCareers } from './Saved';
import PositionPitch from './PositionPitch';

const CLUB = { name: '', color: '#0e8a4c' };
const between = ([a, b]) => Math.round(a + Math.random() * (b - a));
const randomBody = () => { const height = between([168, 198]); return { height, weight: between(weightRange(height).map((kg, i) => kg + (i ? -9 : 4))) }; };

const Slider = ({ label, unit, value, range: [min, max], onChange }) => (
  <label className="field slide"><span>{label}</span><b>{value} <small>{unit}</small></b>
    <input type="range" min={min} max={max} value={value} style={{ '--v': (value - min) / (max - min) }} aria-valuetext={`${value} ${unit}`} onChange={(e) => onChange(Number(e.target.value))} />
  </label>
);

export default function CreateScreen({ dispatch, onResume, onShow }) {
  const [saved] = useState(savedCareer), [past] = useState(pastCareers);
  const [name, setName] = useState('');
  const [missing, setMissing] = useState(false);
  const [position, setPosition] = useState('ST');
  const [avatar, setAvatar] = useState({ ...DEFAULT_AVATAR });
  const [seasonJump, setSeasonJump] = useState(1);
  const [tab, setTab] = useState('place');
  const input = useRef(null);
  // Rolled once per position, so flipping between them can't fish for a better start.
  const abilities = useMemo(() => Object.fromEntries(POSITIONS.map((p) => [p, rollStartingAbilities(p)])), []);
  const shown = withBody(abilities[position], avatar), effects = bodyEffects(avatar);
  const odds = bodyOdds(avatar).filter((m) => m.value && !m.keeper === (position !== 'GK' || m.cards.includes('gk_cross')));
  const level = computeOVR(shown, position), change = level - computeOVR(abilities[position], position);
  const set = (k) => (v) => setAvatar((a) => ({ ...a, [k]: v }));
  const body = (part) => setAvatar((a) => { const b = { ...a, ...part }; return { ...b, weight: fitWeight(b.height, b.weight) }; });
  const shuffle = () => setAvatar((a) => {
    const others = PLAYERS.filter((p) => p.face !== a.face);
    return { ...wear(a, others[Math.floor(Math.random() * others.length)]), ...randomBody() };
  });
  const start = (e) => {
    e.preventDefault();
    if (name.trim()) dispatch({ type: 'CREATE_PLAYER', name: name.trim(), position, abilities: abilities[position], avatar, seasonJump });
    else {
      flushSync(() => { setMissing(true); setTab('place'); }); // on a phone the name is hidden next to the look
      input.current.focus(); input.current.scrollIntoView({ block: 'center' });
    }
  };

  return (
    <form className="app create" data-tab={tab} onSubmit={start}>
      <header className="intro"><h1>השחקן שלך</h1><p>גיל 17, ליגה לאומית, חוזה ראשון. כמה רחוק תגיע?</p></header>
      {saved && <Resume saved={saved} onResume={onResume} />}
      <div className="side">
        <section className="pane id">
          <div className="figure">
            <Player avatar={avatar} color={CLUB.color} label={`השחקן שלך: ${PLAYERS.find((p) => p.face === avatar.face).label}, ${avatar.height} סנטימטר, ${avatar.weight} קילו`} />
          </div>
          <div className="who">
            <p className="pos">{POSITION_LABELS[position]}, רמה <b>{level}</b></p>
            <label className="field"><span>שם</span>
              <input ref={input} value={name} maxLength={14} onChange={(e) => { setName(e.target.value); setMissing(false); }} placeholder="איך קוראים לך?" aria-invalid={missing} aria-describedby={missing ? 'need-name' : undefined} />
              {missing && <em id="need-name">כתוב שם כדי להמשיך</em>}
            </label>
            <div className="field"><span>מספר חולצה</span>
              <div className="row num">
                <button type="button" aria-label="מספר נמוך יותר" onClick={() => set('number')(Math.max(1, avatar.number - 1))}>−</button>
                <b>{avatar.number}</b>
                <button type="button" aria-label="מספר גבוה יותר" onClick={() => set('number')(Math.min(99, avatar.number + 1))}>+</button>
              </div>
            </div>
          </div>
        </section>
        <div className="acts"><button className="go">לבחור קבוצה</button></div>
      </div>
      <div className="main">
        <div className="tabs"><Seg label="מה לבחור" value={tab} onChange={setTab} options={[['place', 'עמדה'], ['look', 'מראה']]} /></div>
        <section className="pane place">
          <h2>איפה אתה משחק?</h2>
          <PositionPitch value={position} onChange={setPosition} avatar={avatar} club={CLUB} />
          <div className="about">
            <div><h3>{POSITION_LABELS[position]} <bdi className="code">{position}</bdi></h3><p>{POSITION_DESC[position]}</p>
              <div className="field"><span>קצב הקריירה</span><Seg label="קצב הקריירה" value={seasonJump} onChange={setSeasonJump} options={[[1, 'כל עונה'], [2, 'כל עונה שנייה']]} /></div>
            </div>
            <div><Radar abilities={shown} /><Matters position={position} /></div>
          </div>
        </section>
        <section className="pane look">
          <div className="lookhd"><h2>איך אתה נראה?</h2><button type="button" className="ghost" onClick={shuffle}>מראה אקראי</button></div>
          <div className="build">
            <Slider label="גובה" unit="ס״מ" value={avatar.height} range={HEIGHT} onChange={(height) => body({ height })} />
            <Slider label="משקל" unit="ק״ג" value={avatar.weight} range={weightRange(avatar.height)} onChange={(weight) => body({ weight })} />
          </div>
          <div className="bodyfx" aria-live="polite">
            {Object.keys(effects).length ? <Effects effects={effects} /> : <span>מבנה גוף מאוזן, בלי יתרון ובלי חיסרון.</span>}
            {odds.length > 0 && <small>סיכוי במשחק: {odds.map((m, i) => <span key={m.label}>{i > 0 && ', '}{m.label} <Signed v={m.value} />%</span>)}</small>}
            <small>{change ? `בעמדה שלך (${POSITION_LABELS[position]}) זה ${change > 0 ? 'מעלה' : 'מוריד'} את הרמה ב־${Math.abs(change)}.` : `בעמדה שלך (${POSITION_LABELS[position]}) הרמה הכללית לא משתנה.`}</small>
          </div>
          <div className="field"><span>השחקן</span>
            <div className="faces">{PLAYERS.map((p) => (
              <button key={p.face} type="button" className="fc" aria-pressed={avatar.face === p.face} onClick={() => setAvatar((a) => wear(a, p))}><Player avatar={p} color={CLUB.color} crop="bust" />{p.label}</button>
            ))}</div>
          </div>
          <p className="note">הגובה והמשקל משפיעים על היכולות בהתחלה ועל קצב ההתקדמות. הפנים והשיער לא.</p>
        </section>
      </div>
      {past.length > 0 && <PastCareers list={past} onShow={onShow} />}
    </form>
  );
}

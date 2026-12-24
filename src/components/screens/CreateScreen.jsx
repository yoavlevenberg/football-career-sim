import { useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { POSITIONS, POSITION_LABELS, POSITION_DESC } from '@/game/constants';
import { computeOVR, rollStartingAbilities, DEFAULT_AVATAR } from '@/game/engine';
import { SKIN_TONES, HAIR_STYLES, HAIR_COLORS, BEARD_STYLES, HEIGHT, fitWeight, weightRange } from '@/components/ui/look';
import Figure from '@/components/figure/Figure';
import Portrait from '@/components/figure/Portrait';
import Radar from '@/components/ui/Radar';
import { Seg } from '@/components/ui/bits';
import PositionPitch from './PositionPitch';

const CLUB = { name: '', color: '#0e8a4c' };
const between = ([a, b]) => Math.round(a + Math.random() * (b - a));
const randomBody = () => { const height = between([168, 198]); return { height, weight: between(weightRange(height).map((kg, i) => kg + (i ? -9 : 4))) }; };
const any = (list) => list[Math.floor(Math.random() * list.length)].id;

const Swatches = ({ list, value, onChange, label }) => (
  <div className="field"><span>{label}</span>
    <div className="row">{list.map((c) => <button key={c.id} type="button" className="sw" style={{ background: c.color }} aria-label={c.label} aria-pressed={value === c.id} onClick={() => onChange(c.id)} />)}</div>
  </div>
);

// Each choice is shown on the player himself.
const Faces = ({ list, part, avatar, onChange, label }) => (
  <div className="field"><span>{label}</span>
    <div className="faces">{list.map((o) => (
      <button key={o.id} type="button" className="fc" aria-pressed={avatar[part] === o.id} onClick={() => onChange(o.id)}><Option avatar={avatar} part={part} id={o.id} />{o.label}</button>
    ))}</div>
  </div>
);
function Option({ avatar, part, id }) {
  // The body doesn't show in these pictures, so sliding it must not redraw them.
  const { skin, hair, hairColor, beard } = avatar;
  const look = useMemo(() => ({ ...DEFAULT_AVATAR, skin, hair, hairColor, beard, [part]: id }), [skin, hair, hairColor, beard, part, id]);
  return <Portrait avatar={look} color={CLUB.color} size={78} />;
}

const Slider = ({ label, unit, value, range: [min, max], onChange }) => (
  <label className="field slide"><span>{label}</span><b>{value} <small>{unit}</small></b>
    <input type="range" min={min} max={max} value={value} style={{ '--v': (value - min) / (max - min) }} aria-valuetext={`${value} ${unit}`} onChange={(e) => onChange(Number(e.target.value))} />
  </label>
);

export default function CreateScreen({ dispatch }) {
  const [name, setName] = useState('');
  const [missing, setMissing] = useState(false);
  const [position, setPosition] = useState('ST');
  const [avatar, setAvatar] = useState({ ...DEFAULT_AVATAR });
  const [seasonJump, setSeasonJump] = useState(1);
  const [tab, setTab] = useState('place');
  const [zoom, setZoom] = useState('body');
  const input = useRef(null);
  // Rolled once per position, so flipping between them can't fish for a better start.
  const abilities = useMemo(() => Object.fromEntries(POSITIONS.map((p) => [p, rollStartingAbilities(p)])), []);
  const set = (k) => (v) => setAvatar((a) => ({ ...a, [k]: v }));
  // Looking at what is being changed: the face for hair and beard, all of him for the body.
  const face = (k) => (v) => { setZoom('face'); set(k)(v); };
  const body = (part) => { setZoom('body'); setAvatar((a) => { const b = { ...a, ...part }; return { ...b, weight: fitWeight(b.height, b.weight) }; }); };
  const shuffle = () => setAvatar((a) => ({ ...a, skin: any(SKIN_TONES), hair: any(HAIR_STYLES), hairColor: any(HAIR_COLORS), beard: any(BEARD_STYLES), ...randomBody() }));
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
      <div className="side">
        <section className="pane id">
          <div className="figure">
            <Figure avatar={avatar} club={CLUB} name={name.trim() || 'השם שלך'} zoom={zoom} />
            <Seg label="מה רואים" value={zoom} onChange={setZoom} options={[['body', 'כל הגוף'], ['face', 'פנים']]} />
          </div>
          <div className="who">
            <p className="pos">{POSITION_LABELS[position]}, רמה <b>{Math.round(computeOVR(abilities[position], position))}</b></p>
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
            <Radar abilities={abilities[position]} />
          </div>
        </section>
        <section className="pane look">
          <div className="lookhd"><h2>איך אתה נראה?</h2><button type="button" className="ghost" onClick={shuffle}>מראה אקראי</button></div>
          <div className="build">
            <Slider label="גובה" unit="ס״מ" value={avatar.height} range={HEIGHT} onChange={(height) => body({ height })} />
            <Slider label="משקל" unit="ק״ג" value={avatar.weight} range={weightRange(avatar.height)} onChange={(weight) => body({ weight })} />
            <Swatches label="צבע עור" list={SKIN_TONES} value={avatar.skin} onChange={set('skin')} />
            <Swatches label="צבע שיער" list={HAIR_COLORS} value={avatar.hairColor} onChange={face('hairColor')} />
          </div>
          <Faces label="תספורת" list={HAIR_STYLES} part="hair" avatar={avatar} onChange={face('hair')} />
          <Faces label="זקן" list={BEARD_STYLES} part="beard" avatar={avatar} onChange={face('beard')} />
          <p className="note">המראה לא משפיע על היכולות.</p>
        </section>
      </div>
    </form>
  );
}

import { useMemo, useRef, useState } from 'react';
import { POSITIONS, POSITION_LABELS, POSITION_DESC } from '@/game/constants';
import { computeOVR, rollStartingAbilities, DEFAULT_AVATAR } from '@/game/engine';
import PlayerFace, { SKIN_TONES, HAIR_STYLES, HAIR_COLORS, BEARD_STYLES } from '@/components/ui/PlayerFace';
import Shirt from '@/components/ui/Shirt';
import Radar from '@/components/ui/Radar';
import { Seg } from '@/components/ui/bits';
import PositionPitch from './PositionPitch';

const CLUB = { name: '', color: '#0e8a4c' };
const any = (list) => list[Math.floor(Math.random() * list.length)].id;

const Swatches = ({ list, value, onChange, label }) => (
  <div className="field"><span>{label}</span>
    <div className="row">{list.map((c) => <button key={c.id} type="button" className="sw" style={{ background: c.color }} aria-label={c.label} aria-pressed={value === c.id} onClick={() => onChange(c.id)} />)}</div>
  </div>
);

// Each choice is shown on the player's own face.
const Faces = ({ list, part, avatar, onChange, label }) => (
  <div className="field"><span>{label}</span>
    <div className="row">{list.map((o) => (
      <button key={o.id} type="button" className="fc" aria-pressed={avatar[part] === o.id} onClick={() => onChange(o.id)}><PlayerFace appearance={{ ...avatar, [part]: o.id }} size={56} />{o.label}</button>
    ))}</div>
  </div>
);

export default function CreateScreen({ dispatch }) {
  const [name, setName] = useState('');
  const [missing, setMissing] = useState(false);
  const [position, setPosition] = useState('ST');
  const [avatar, setAvatar] = useState({ ...DEFAULT_AVATAR });
  const [seasonJump, setSeasonJump] = useState(1);
  const [tab, setTab] = useState('place');
  const input = useRef(null);
  // Rolled once per position, so flipping between them can't fish for a better start.
  const abilities = useMemo(() => Object.fromEntries(POSITIONS.map((p) => [p, rollStartingAbilities(p)])), []);
  const set = (k) => (v) => setAvatar((a) => ({ ...a, [k]: v }));
  const shuffle = () => setAvatar((a) => ({ ...a, skin: any(SKIN_TONES), hair: any(HAIR_STYLES), hairColor: any(HAIR_COLORS), beard: any(BEARD_STYLES) }));
  const start = (e) => {
    e.preventDefault();
    if (name.trim()) dispatch({ type: 'CREATE_PLAYER', name: name.trim(), position, abilities: abilities[position], avatar, seasonJump });
    else { setMissing(true); input.current.focus(); input.current.scrollIntoView({ block: 'center' }); }
  };

  return (
    <form className="app create" data-tab={tab} onSubmit={start}>
      <header className="intro"><h1>השחקן שלך</h1><p>גיל 17, ליגה לאומית, חוזה ראשון. כמה רחוק תגיע?</p></header>
      <div className="side">
        <section className="pane id">
          <div className="figure"><PlayerFace appearance={avatar} size={150} /><Shirt club={CLUB} name={name.trim() || 'השם שלך'} number={avatar.number} size={216} /></div>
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
            <div><h3>{POSITION_LABELS[position]}</h3><p>{POSITION_DESC[position]}</p>
              <div className="field"><span>קצב הקריירה</span><Seg label="קצב הקריירה" value={seasonJump} onChange={setSeasonJump} options={[[1, 'כל עונה'], [2, 'כל עונה שנייה']]} /></div>
            </div>
            <Radar abilities={abilities[position]} />
          </div>
        </section>
        <section className="pane look">
          <div className="lookhd"><h2>איך אתה נראה?</h2><button type="button" className="ghost" onClick={shuffle}>מראה אקראי</button></div>
          <Faces label="תספורת" list={HAIR_STYLES} part="hair" avatar={avatar} onChange={set('hair')} />
          <div className="pair">
            <Faces label="זקן" list={BEARD_STYLES} part="beard" avatar={avatar} onChange={set('beard')} />
            <div>
              <Swatches label="צבע שיער" list={HAIR_COLORS} value={avatar.hairColor} onChange={set('hairColor')} />
              <Swatches label="צבע עור" list={SKIN_TONES} value={avatar.skin} onChange={set('skin')} />
            </div>
          </div>
        </section>
      </div>
    </form>
  );
}

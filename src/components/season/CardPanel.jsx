import { useEffect, useRef, useState } from 'react';
import { ABILITY_LABELS } from '@/game/constants';
import { bodyEdge, clutchChance, momentGrowth, riskOf, READS_KEEPER_AT } from '@/game/engine';
import { inThe } from '@/game/league';
import { MOMENTS, PENALTY_SPOTS } from '@/game/moments';
import { Changes, Effects } from '@/components/ui/bits';
import { meaningOf, meaningOfEffects, scoreAfter } from './meaning';

const WIN = { goal: 'שער שלך', assist: 'בישול שלך', stop: 'השער ניצל', keep: 'שומרים על התוצאה' };
const LOSE = { goal: 'בלי שער', assist: 'בלי שער', stop: 'ספיגה', keep: 'התוצאה לא משתנה' };

const Meaning = ({ list }) => list.map((m) => <span key={m.text} className={`mean ${m.good ? 'y' : 'n'}`}>{m.text}</span>);

const seasons = ([a, b]) => (b === 1 ? 'בעונה הבאה' : a === b ? `בעוד ${a} עונות` : `בעוד ${a} עד ${b} עונות`);

// What an option gives if it works, growth in the ability included.
function gains(card, option, i, player, edge) {
  const gives = MOMENTS[card.id].gives[i];
  const chance = clutchChance(card, option, player, edge);
  const growth = momentGrowth(chance, player.abilities[card.relevantAbility], gives, player.age);
  const win = { ...option.reward };
  if (growth) win[card.relevantAbility] = (win[card.relevantAbility] || 0) + growth;
  return { gives, chance, win };
}

const Risk = ({ chance }) => { const r = riskOf(chance); return <span className={`tag ${r.id}`}>{r.label}</span>; };

// Why the odds are a little better or worse than usual today.
const Edge = ({ edge }) => (
  <p className="edge"><b>{edge.label}</b>{edge.value !== 0 && <span className={edge.value > 0 ? 'y' : 'n'}>{Math.abs(edge.value)}% {edge.value > 0 ? 'יותר' : 'פחות'} סיכוי</span>}</p>
);

const count = (n, one, many) => (n === 1 ? one : `${n} ${many}`);

// What happened on the way here.
export function Stretch({ stretch, delayed }) {
  if (!stretch) return null;
  const { results, from, to, before, after, news } = stretch;
  const hasDelayed = delayed && Object.keys(delayed).length > 0 && from === 0;
  if (!results.length && !news.length && !hasDelayed) return null;
  const n = (f) => results.filter(f).length, sum = (k) => results.reduce((s, r) => s + r[k], 0);
  const w = n((r) => r.us > r.them), d = n((r) => r.us === r.them), l = n((r) => r.us < r.them);
  const record = [w && count(w, 'ניצחון', 'ניצחונות'), d && count(d, 'תיקו', 'תיקו'), l && count(l, 'הפסד', 'הפסדים')].filter(Boolean).join(', ');
  const goals = sum('goals'), assists = sum('assists'), missed = n((r) => !r.plays);
  return (
    <div className="stretch">
      {results.length > 0 && (
        <p>
          <b>{from + 1 === to ? `מחזור ${to}` : `מחזורים ${from + 1} עד ${to}`}:</b> {record}.
          {goals + assists > 0 && ` ${[goals && count(goals, 'שער אחד שלך', 'שערים שלך'), assists && count(assists, 'בישול אחד', 'בישולים')].filter(Boolean).join(' ו־').replace('ו־ב', 'וב')}.`}
          {missed > 0 && ` ${missed === results.length ? 'לא שיחקת.' : `ב־${missed} מהם לא שיחקת.`}`}
          {from > 0 && before !== after && ` ${after < before ? 'עליתם' : 'ירדתם'} ממקום ${before} למקום ${after}.`}
          {(from === 0 || before === after) && ` אתם במקום ${after}.`}
        </p>
      )}
      {news.map((t) => <p key={t}>{t}</p>)}
      {hasDelayed && <p>החלטה מהעונה שעברה השפיעה עכשיו: <Effects effects={delayed} /></p>}
    </div>
  );
}

const TYPE = { tradeoff: 'אימונים ושגרה', dilemma: 'מחוץ למגרש', consequence: 'החלטה ישנה חוזרת אליך' };

export function CardChoice({ card, player, match, onChoose, aim }) {
  const clutch = card.type === 'clutch';
  const edge = match?.edge, own = clutch && bodyEdge(card, player.avatar);
  const title = card._title || card.title, text = card._text || card.text;
  const head = (
    <>
      {!clutch && <p className={`kind ${card.type}`}>{TYPE[card.type]}</p>}
      <h2 className="big">{title}</h2>
      <p className="say">{text}</p>
      {clutch && <div className="why">
        <p className="skill">קובעת כאן: <b>{ABILITY_LABELS[card.relevantAbility]} {Math.round(player.abilities[card.relevantAbility])}</b></p>
        <Edge edge={edge} />
        {own?.value ? <Edge edge={{ label: `מבנה הגוף שלך: ${own.label}`, value: own.value }} /> : null}
      </div>}
    </>
  );
  if (card.type === 'consequence') {
    return (
      <>{head}<div className="center"><Effects effects={card._effects || card.effects} big /></div>
        <p className="means"><Meaning list={meaningOfEffects(player, card._effects || card.effects)} /></p>
        <div className="acts"><button type="button" className="go" onClick={() => onChoose(0)}>המשך</button></div></>
    );
  }
  if (card.pen) {
    const option = card.options[aim], g = gains(card, option, aim, player, edge.value);
    const seen = card.pen.seen;
    return (
      <>
        {head}
        <div className="acts kick"><p className="say strong">{PENALTY_SPOTS[aim]}: {Math.round(g.chance)}% שתכבוש <Risk chance={g.chance} /></p><button type="button" className="go" onClick={() => onChoose(aim)}>לבעוט</button></div>
        <div className="what">
          <div><b className="y">אם נכנס</b>{scoreAfter(match, 'goal', true)}<Effects effects={g.win} /></div>
          <div><b className="n">אם לא</b>{scoreAfter(match, 'goal', false)}<Effects effects={option.failPenalty} /></div>
        </div>
        <p className="note mid">השוער מכסה פינה אחת למטה ושתיים למעלה. למעלה מסוכן יותר ומשתלם יותר.
          {seen >= 0 ? ' הבעיטה שלך חזקה, ולכן כבר זיהית פינה אחת שהוא מכסה.' : ` מבעיטה ${READS_KEEPER_AT} תזהה מראש פינה אחת שהוא מכסה.`}</p>
      </>
    );
  }
  return (
    <>
      {head}
      <div className="opts">
        {card.options.map((o, i) => {
          const g = clutch ? gains(card, o, i, player, edge.value) : null;
          return (
            <button key={i} type="button" className={`opt${clutch ? ' odd' : ''}`} onClick={() => onChoose(i)}>
              {o.emoji && <span className="em" aria-hidden="true">{o.emoji}</span>}
              <span className="ot"><b>{o.label}</b>
                {clutch ? (
                  <>
                    <span className="out"><i className="y">הצלחה</i> <b>{WIN[g.gives]}{g.gives !== 'keep' && `: ${scoreAfter(match, g.gives, true)}`}</b> <Effects effects={g.win} /></span>
                    <span className="out"><i className="n">כישלון</i> <b>{LOSE[g.gives]}{g.gives !== 'keep' && `: ${scoreAfter(match, g.gives, false)}`}</b> <Effects effects={o.failPenalty} /></span>
                  </>
                ) : <><Effects effects={o.effects} /><Meaning list={meaningOfEffects(player, o.effects)} /></>}
                {o.setsCaptain && <small>תקבל את סרט הקפטן</small>}
                {(o.forcesTransfer || o.triggersLoan) && <small>תעזוב את הקבוצה בסוף העונה</small>}
                {o.queueConsequence && <small className="risk">תהיה לזה תוצאה {seasons(o.delay)}</small>}
                {o.effectsDelayed && <small>בעונה הבאה: <Effects effects={o.effectsDelayed} /></small>}
              </span>
              {clutch && <span className="chance"><span className="odds" style={{ '--v': g.chance }}><b>{Math.round(g.chance)}%</b></span><Risk chance={g.chance} /></span>}
            </button>
          );
        })}
      </div>
    </>
  );
}

const ending = (m, cupName) => {
  if (m.comp !== 'league') {
    const won = m.cupWon ? `זכיתם ${inThe(cupName)}!` : `הפסדתם בגמר ${cupName}.`;
    return m.shootout ? `${won} הגמר הוכרע בפנדלים אחרי ${m.us}:${m.them}.` : won;
  }
  const res = m.us > m.them ? 'ניצחון, 3 נקודות.' : m.us < m.them ? 'הפסד.' : 'תיקו, נקודה אחת.';
  const move = m.after < m.before ? `עליתם ממקום ${m.before} למקום ${m.after}.` : m.after > m.before ? `ירדתם ממקום ${m.before} למקום ${m.after}.` : `נשארתם במקום ${m.after}.`;
  return `${res} ${move}`;
};

export function CardResult({ card, result, player, match, cupName, onNext }) {
  const next = useRef(null);
  useEffect(() => { next.current.focus({ preventScroll: true }); }, []);
  const clutch = card.type === 'clutch';
  const later = result.sideEffects.queueConsequence || result.sideEffects.effectsDelayed;
  const means = meaningOf(result.before, player);
  const title = !clutch ? (card._title || card.title)
    : result.gives === 'keep' ? 'בחרת בצד הבטוח'
      : result.success ? { goal: 'כבשת!', assist: 'בישלת!', stop: 'הצלת!' }[result.gives]
        : { goal: 'הפעם זה לא נכנס', assist: 'המסירה לא הגיעה', stop: 'ספגתם' }[result.gives];
  return (
    <>
      <h2 className="big">{title}</h2>
      {result.label && <p className="note mid">בחרת: {result.label}{clutch && result.gives !== 'keep' && `. היה לזה סיכוי של ${Math.round(result.chance)}%`}</p>}
      {match && <p className="say">{ending(match, cupName)}</p>}
      <Changes effects={result.deltas} before={result.before} after={player} />
      {means.length > 0 && <p className="means"><Meaning list={means} /></p>}
      {result.sideEffects.forcesInjury && <p className="news bad">נפצעת. תחזור רק בהמשך העונה.</p>}
      {later && <p className="news">להחלטה הזאת יהיה המשך.</p>}
      <div className="acts"><button type="button" className="go" ref={next} onClick={onNext}>להמשך העונה</button></div>
    </>
  );
}

export function useAim(card) {
  const [state, setState] = useState({ card: null, aim: 0 });
  // A new penalty starts again from the first corner.
  const aim = state.card === card ? state.aim : 0;
  return [aim, (i) => setState({ card, aim: i })];
}

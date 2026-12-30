import { ABILITY_KEYS, ABILITY_LABELS } from '@/game/constants';
import { exactOVR } from '@/game/engine';
import { Count, Effects, FromTo, Signed } from '@/components/ui/bits';
import { Cup } from '@/components/ui/icons';

const INJURY = { minor: 'פציעה קלה. תפספס את תחילת העונה הבאה.', major: 'פציעה קשה. תפספס יותר מחצי מהעונה הבאה, והמהירות והפיזיות ירדו ב־3.', career: 'הפציעה הזאת סיימה את הקריירה.' };

function Growth({ label, from, to }) {
  const d = to - from, still = Math.abs(d) < 0.05;
  return (
    <li className={still ? '' : d > 0 ? 'up' : 'down'}>
      <span>{label}</span>
      <i style={{ '--a': Math.min(from, to), '--b': Math.max(from, to) }} />
      <FromTo from={from} to={to} />
      <em>{still ? 'ללא שינוי' : <Signed v={d} />}</em>
    </li>
  );
}

const outcome = (c) => (!c.clutch ? null : c.gives === 'keep' ? 'בחירה בטוחה' : c.success ? 'הצליח' : 'לא הצליח');

export default function Recap({ state, dispatch }) {
  const { player, lastSeason: s, flags, transferOffers, seasonLog, choices } = state;
  const gk = player.position === 'GK';
  const { before, after } = s;
  // Careers saved before prizes had points have no list of them.
  const honours = s.honours || [], level = [before, after].map((x) => exactOVR(x.abilities, player.position));
  const won = honours.reduce((sum, h) => sum + h.gain, 0), total = level[1] - level[0];
  const sources = [['אימונים', s.trainingGain], ['משחקים והחלטות', total - won - s.ageDecline - s.trainingGain], ['גיל', s.ageDecline]].filter(([, v]) => Math.abs(v) >= 0.05);
  const best = ABILITY_KEYS.map((k) => [k, after.abilities[k] - before.abilities[k]]).sort((a, b) => b[1] - a[1])[0];
  const row = s.leagueTable.find((r) => r.isPlayer);
  const last = seasonLog[seasonLog.length - 2];
  const main = gk ? 'cleanSheets' : 'goals';
  const tries = choices.filter((c) => c.clutch && c.gives !== 'keep');
  const hits = tries.filter((c) => c.success).length;
  const cups = Object.values(s.cups).filter(Boolean);
  const offers = !flags.blocksTransfer && transferOffers.length > 0;
  const part = s.goals + s.assists;
  return (
    <>
      <h2 className="big">{s.position === 1 ? 'אלופים!' : `סיימתם במקום ${s.position}`}</h2>
      {(s.promotionNote || s.relegationNote) && <p className={s.promotionNote ? 'news good' : 'news bad'}>{s.promotionNote || s.relegationNote}</p>}
      {!s.played && <p className="news bad">לא שיחקת אף משחק העונה.</p>}
      <div className="climb">
        <p><span>{Math.round(level[0])}</span> ← <b className={total >= 0 ? 'y' : 'n'}><Count from={Math.round(level[0])} value={Math.round(level[1])} ms={1400} /></b></p>
        <ul>
          {honours.map((h, i) => <li key={h.name} className="prize" style={{ '--n': i }}><Cup /><span>{h.name}</span><b className="y"><Signed v={h.gain} /></b></li>)}
          {sources.map(([l, v], i) => <li key={l} style={{ '--n': honours.length + i }}><span>{l}</span><b className={v > 0 ? 'y' : 'n'}><Signed v={v} /></b></li>)}
        </ul>
      </div>
      <div className="tot four">
        <div><b><Count from={0} value={s.matches} /></b><span>משחקים</span></div>
        <div><b><Count from={0} value={s[main]} /></b><span>{gk ? 'שערים נקיים' : 'שערים'}</span></div>
        <div><b><Count from={0} value={s.assists} /></b><span>בישולים</span></div>
        <div><b>{s.played ? s.seasonRating.toFixed(1) : '-'}</b><span>ציון העונה</span></div>
      </div>
      {s.newInjury && <p className="news bad">{INJURY[s.newInjury.severity]}</p>}

      <details className="more all"><summary>כל המספרים של העונה</summary>
      <section className="sum">
        <h3>במה עלית ובמה ירדת</h3>
        <p className="note">{best[1] >= 0.05 ? `העלייה הגדולה שלך: ${ABILITY_LABELS[best[0]]}.` : 'אף יכולת לא עלתה השנה.'} ההשוואה היא {last ? 'לסוף העונה הקודמת' : 'לתחילת הקריירה'}, כולל אימוני הקיץ.</p>
        <ul className="grow">
          {ABILITY_KEYS.map((k) => <Growth key={k} label={ABILITY_LABELS[k]} from={before.abilities[k]} to={after.abilities[k]} />)}
          <Growth label="אמון המאמן" from={before.trust} to={after.trust} />
        </ul>
      </section>

      <section className="sum">
        <h3>העונה במספרים</h3>
        <ul className="facts">
          <li><span>מאזן בליגה</span><b>{row.won} ניצחונות, {row.drawn} תיקו, {row.lost} הפסדים</b></li>
          <li><span>נקודות</span><b>{row.points}</b></li>
          <li><span>שערי הקבוצה</span><b>{row.gf} הבקיעה, {row.ga} ספגה</b></li>
          {gk ? s[main] > 0 && <li><span>שער נקי</span><b>ב־{Math.round((s.cleanSheets / s.matches) * 100)}% מהמשחקים שלך</b></li>
            : part > 0 && <li><span>שער או בישול שלך</span><b>{part >= s.matches ? `${(part / s.matches).toFixed(1)} בכל משחק` : `פעם ב־${(s.matches / part).toFixed(1)} משחקים`}</b></li>}
          {tries.length > 0 && <li><span>רגעי הכרעה שהצליחו</span><b>{hits} מתוך {tries.length}</b></li>}
          {last && <li><span>{gk ? 'שערים נקיים' : 'שערים'} בעונה הקודמת</span><b>{last[main]}</b>{last[main] !== s[main] && <small><span><Signed v={s[main] - last[main]} /> השנה</span></small>}</li>}
          {s.rival.goals > 0 && !gk && <li><span>מלך השערים בליגה</span><b>{s.goals > s.rival.goals ? `אתה, ${s.goals}` : `שחקן של ${s.rival.name}, ${s.rival.goals}`}</b></li>}
          {cups.map((c) => <li key={c.name}><span>{c.name}</span><b>{c.won ? 'זכייה' : `הודחתם ב${c.outAt}`}</b>{c.outTo && <small>מול {c.outTo}</small>}</li>)}
          {s.inEurope && <li><span>העונה הבאה</span><b>ליגת האלופות</b></li>}
        </ul>
      </section>

      {choices.length > 0 && (
        <section className="sum">
          <h3>מה עשו הבחירות שלך</h3>
          <ul className="did">
            {choices.map((c, i) => (
              <li key={i}>
                <b>{c.title}</b>
                {c.label && <span>{c.label}{outcome(c) && <em className={c.gives === 'keep' ? '' : c.success ? 'y' : 'n'}>{outcome(c)}</em>}</span>}
                <Effects effects={c.deltas} />
              </li>
            ))}
          </ul>
        </section>
      )}
      </details>
      <div className="acts">
        <button type="button" className="go" onClick={() => dispatch({ type: 'FINISH_SEASON' })}>{offers ? 'לחלון ההעברות' : 'לעונה הבאה'}</button>
        {player.age >= 33 && <button type="button" className="ghost" onClick={() => dispatch({ type: 'RETIRE' })}>לפרוש</button>}
      </div>
    </>
  );
}

import * as sound from '@/sound';

// Plays a decided moment on the pitch. The result already exists; this only
// tells it, step by step, through `show` (live score, text, banner, corners).
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const FAIL_SHOT = { save: ['השוער הדף!', 'איזו הצלה של השוער!'], wide: ['החוצה!', 'ליד הקורה!'] };

export async function playMoment({ stage, wait, show, result, before, final, side, isKeeper, name, rival, penalty }) {
  const them = 1 - side;
  const score = { us: before.us, them: before.them };
  const celebrate = async (ours, text, sub, ms) => {
    show({ score: { us: final.us, them: final.them }, say: sub, banner: { text, sub, ours, pose: ours ? 'joy' : 'sad' }, pop: ours ? 'us' : 'them', penalty: penalty ? { ...penalty, hide: true } : null });
    stage.goal(ours ? side : them, ours);
    if (ours) sound.cheer(ms / 1000); else sound.sigh();
    await wait(ms);
    show({ banner: null });
  };

  const regret = async (sub) => {
    sound.sigh();
    show({ say: sub, banner: { text: 'החמצה', sub, ours: false, pose: 'sad' }, penalty: penalty ? { ...penalty, hide: true } : null });
    await wait(2000);
    show({ banner: null });
  };

  sound.murmur();
  if (penalty) {
    show({ score, say: `${name} רץ אל הכדור…`, penalty: { ...penalty, hide: true } });
    sound.whistle(); sound.kick(0.8);
    stage.shoot(result.optionIndex, result.success, penalty.pen.covered);
    await wait(2050);
    const covered = penalty.pen.covered;
    const said = result.success ? 'בפנים!' : covered.includes(result.optionIndex) ? 'השוער הדף!' : 'החוצה!';
    show({ say: said, penalty: { ...penalty, covered }, score: result.success ? { us: final.us, them: final.them } : score, pop: result.success ? 'us' : null });
    await wait(1500);
    if (result.success) await celebrate(true, 'גול!', `${name} כובש מהנקודה`, 3000);
    else await regret(said);
  } else if (result.gives === 'goal') {
    const how = result.success ? 'goal' : pick(['save', 'save', 'wide']);
    show({ score, say: `${name} מול השער…` });
    stage.attack(side, 'me', how); sound.kick(1.15);
    await wait(1700);
    if (result.success) await celebrate(true, 'גול!', `${name} כובש!`, 3000);
    else { const said = pick(FAIL_SHOT[how]); show({ say: said }); await wait(700); await regret(said); }
  } else if (result.gives === 'assist') {
    show({ score, say: `${name} מוסר…` });
    stage.attack(side, 'assist', result.success ? 'goal' : 'save'); sound.kick(1.15);
    await wait(1700);
    if (result.success) await celebrate(true, 'גול!', `בישול של ${name}`, 3000);
    else { show({ say: 'השוער הגיע ראשון.' }); await wait(700); await regret('השוער הגיע ראשון.'); }
  } else if (result.gives === 'stop') {
    show({ score, say: `התקפה של ${rival}…` });
    stage.attack(them, 'rival', result.success ? (isKeeper ? 'save' : 'block') : 'goal'); sound.kick(1.15);
    await wait(1700);
    if (result.success) {
      sound.cheer(1.6);
      show({ say: `${name} מציל!`, banner: { text: 'הצלה!', sub: `${name} שומר על התוצאה`, ours: true, pose: 'joy' } });
      await wait(2400);
      show({ banner: null });
    } else await celebrate(false, 'ספגתם', rival, 2000);
  } else {
    show({ score, say: 'בחרת בצד הבטוח. המשחק ממשיך.' });
    await wait(1400);
  }
  stage.cut(() => stage.kickoff(false));
  await wait(450);
}

import { useEffect, useRef, useState } from 'react';
import { LEAGUE_LABELS } from '@/game/constants';
import { clutchChance } from '@/game/engine';
import { myFixture } from '@/game/league';
import { hairColor, skinColor } from '@/components/ui/look';
import { kitOf, awayShirt, homeShirt, luminance } from '@/components/ui/kit';
import { Crest, Seg, calm } from '@/components/ui/bits';
import SoundButton from '@/components/ui/SoundButton';
import Stage from '@/components/stage/Stage';
import PlayerPane from './PlayerPane';
import LeaguePane from './LeaguePane';
import FixtureStrip from './FixtureStrip';
import RatingBar from './RatingBar';
import Training from './Training';
import { CardChoice, CardResult, Stretch, useAim } from './CardPanel';
import { NationalTeam, Transfer } from './Between';
import Recap from './Recap';
import Ceremony from './Ceremony';
import Scene, { placeOf } from './Scene';
import { playMoment } from './playMoment';
import { fetchFilm } from './Film';
import { hush } from '@/sound';
import { preload } from '@/components/player/paint';

// Shirt numbers 0-10 in the scene's formation, by [home side, away side].
const SLOT = { GK: [0, 0], CB: [2, 2], CDM: [6, 6], CM: [5, 5], CAM: [7, 7], ST: [9, 9], RB: [1, 4], LB: [4, 1], RW: [8, 10], LW: [10, 8] };
const NEUTRAL = { name: '', color: '#8fa1b6' };

function opponentOf({ season, match }) {
  if (match) return { club: match.oppClub || season.rows[match.opp], home: match.home };
  const next = season && myFixture(season, Math.min(season.round, season.fixtures.length - 1));
  return next ? { club: season.rows[next.opp], home: next.home } : { club: NEUTRAL, home: true };
}

function dress({ player, currentClub }, { club: opp, home }) {
  const kit = kitOf(currentClub.color);
  const colors = home ? [currentClub.color, opp.color] : [opp.color, currentClub.color];
  const away = awayShirt(...colors);
  const { avatar } = player, side = home ? 0 : 1;
  const skin = skinColor(avatar);
  return {
    key: [currentClub.name, opp.name, home].join('|'),
    avatar, shirt: home ? homeShirt(currentClub) : { color: away },
    home: colors[0], away, side, slot: SLOT[player.position][side],
    kit: currentClub.color, hi: kit.hi, on: luminance(currentClub.color) > 0.42 ? '#0b1522' : '#ffffff',
    name: player.name, number: avatar.number, skin,
    hair: avatar.hair === 'bald' ? skin : hairColor(avatar), height: avatar.height, weight: avatar.weight,
    boards: [player.name, LEAGUE_LABELS[currentClub.league], currentClub.name],
  };
}

export default function SeasonScreen({ state, dispatch }) {
  // The engine decides at once; the screen keeps showing the moment before until
  // the pitch has finished telling what happened. `view` is what is on screen.
  const [view, setView] = useState(state);
  const [live, setLive] = useState(null);
  const [preview, setPreview] = useState(null);
  const [tab, setTab] = useState('match');
  const [cheered, setCheered] = useState(0); // the season whose trophies were already lifted
  const stage = useRef(null), skip = useRef(false);
  const busy = view !== state;

  const { season, match, cardResult, player } = view;
  const card = view.gamePhase === 'card' ? view.cardsQueue[view.cardIndex] : null;
  const [aim, setAim] = useAim(card);
  const opp = opponentOf(view);
  const setup = dress(view, opp);

  useEffect(() => {
    if (state === view) return undefined;
    const c = state.cardsQueue[state.cardIndex];
    const moment = state.gamePhase === 'card' && view.gamePhase === 'card' && state.cardResult && !view.cardResult && c?.type === 'clutch';
    if (!moment) {
      if (state.gamePhase !== 'training') setPreview(null);
      setView(state);
      return undefined;
    }
    let gone = false;
    skip.current = calm();
    window.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); // on a phone the choice sits below the pitch
    // Follows the scene's own clock so the words match the picture on a slow
    // device, but never waits more than three times as long. "Skip" ends it.
    const wait = (ms) => new Promise((done) => {
      const from = performance.now(), scene = stage.current?.clock();
      const id = setInterval(() => {
        const real = performance.now() - from, shown = scene === undefined ? real : (stage.current?.clock() ?? 0) - scene;
        if (gone || skip.current || shown >= ms || real > ms * 3) { clearInterval(id); done(); }
      }, 20);
    });
    const show = (part) => { if (!gone) setLive((l) => ({ ...l, ...part })); };
    playMoment({
      stage: stage.current, wait, show, result: state.cardResult, before: view.match, final: state.match,
      side: setup.side, isKeeper: state.player.position === 'GK', name: state.player.name, rival: opp.club.name,
      penalty: c.pen ? { ...penalty, pen: c.pen, aim: state.cardResult.optionIndex } : null,
    }).finally(() => { hush(); if (!gone) { setLive(null); setView(state); } });
    return () => { gone = true; };
  }, [state]);

  useEffect(() => {
    preload(player.avatar);
    const id = setTimeout(() => fetchFilm(player.avatar), 8000); // once the match itself has loaded
    return () => clearTimeout(id);
  }, []);

  // Each new situation starts at the top, on the match tab.
  const step = `${view.gamePhase}${view.seasonLog.length}-${view.cardIndex}`;
  useEffect(() => { setTab('match'); window.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }); }, [step]);

  const place = !live && placeOf(view.gamePhase, card);
  const send = (action) => { if (!busy) dispatch(action); };
  // Off the pitch the option already said what it does, so the season moves straight on and the
  // level bar shows the change. Only an injury stops for a word.
  const choose = (i) => {
    send({ type: 'RESOLVE_CARD', optionIndex: i });
    if (card.type !== 'clutch' && !card._forcesInjury && !card.forcesInjury) send({ type: 'ADVANCE_CARD' });
  };
  const score = live?.score || match;
  const penalty = live ? live.penalty : card?.pen && !cardResult
    ? { seen: card.pen.seen, aim, pay: card.options.map((o) => o.reward.managerTrust), chance: card.options.map((o) => Math.round(clutchChance(card, o, player, match.edge.value))) }
    : null;
  const cupName = match && match.comp !== 'league' ? season.cups[match.comp].name : null;

  let panel = null;
  if (live) {
    panel = <><p className="say big" aria-live="polite">{live.say}</p><div className="acts"><button type="button" className="ghost" onClick={() => { skip.current = true; }}>דלג</button></div></>;
  } else if (card) {
    panel = cardResult
      ? <CardResult card={card} result={cardResult} player={player} match={card.type === 'clutch' ? match : null} cupName={cupName} onNext={() => send({ type: 'ADVANCE_CARD' })} />
      : <CardChoice card={card} player={player} match={match} aim={aim} onChoose={choose} />;
  } else if (view.gamePhase === 'training') panel = <Training state={view} dispatch={dispatch} onPreview={setPreview} />;
  else if (view.gamePhase === 'season_recap') panel = <Recap state={view} dispatch={send} />;
  else if (view.gamePhase === 'transfer') panel = <Transfer state={view} dispatch={send} />;
  else panel = <NationalTeam state={view} dispatch={send} />;

  const mine = { club: view.currentClub, goals: score?.us, k: 'us' }, theirs = { club: opp.club, goals: score?.them, k: 'them' };
  const [first, second] = opp.home ? [mine, theirs] : [theirs, mine];

  return (
    <div className="app" data-tab={tab}>
      <RatingBar player={view.gamePhase === 'training' && preview ? { ...player, abilities: preview } : player} club={view.currentClub} choices={view.choices} />
      {season && <FixtureStrip season={season} fresh={cardResult ? null : view.stretch?.from} />}
      <div className="grid">
        <PlayerPane state={view} preview={view.gamePhase === 'training' ? preview : null} onLeave={() => dispatch({ type: 'NEW_RUN' })} />
        <section className="pane match">
          {match ? (
            <div className="top">
              <div className="meta">
                <span>{cupName ? `גמר ${cupName}` : `${LEAGUE_LABELS[season.league]}, מחזור ${(cardResult ? season.round : season.round + 1)} מתוך ${season.fixtures.length}`}</span>
                <span className={cardResult ? '' : 'live'}>{cardResult ? 'סיום' : `דקה ${match.minute}`}</span>
              </div>
              <div className="score">
                <div className="team"><Crest club={first.club} size={72} /><b>{first.club.name}</b></div>
                <div className="res">
                  <span key={`a${first.goals}`} className={live?.pop === first.k ? 'pop' : ''}>{first.goals}</span><small>:</small>
                  <span key={`b${second.goals}`} className={live?.pop === second.k ? 'pop' : ''}>{second.goals}</span>
                </div>
                <div className="team"><Crest club={second.club} size={72} /><b>{second.club.name}</b></div>
              </div>
            </div>
          ) : (
            <div className="top slim">
              <Crest club={view.currentClub} size={46} />
              <div><b>{view.currentClub.name}</b><span>{LEAGUE_LABELS[view.currentClub.league]}{season ? `, אחרי ${season.round} מחזורים` : ''}</span></div>
            </div>
          )}
          <Stage ref={stage} setup={setup} tall={!!live || !!penalty} penalty={penalty} onAim={setAim} banner={live?.banner}>
            <SoundButton />
            {place && <Scene place={place} color={view.currentClub.color} />}
          </Stage>
          <div className="under" key={live ? 'live' : `${step}${cardResult ? 'r' : ''}`}>
            {card && !cardResult && !live && <Stretch stretch={view.stretch} delayed={view.seasonMeta?.delayed} />}
            {panel}
          </div>
        </section>
        <LeaguePane state={view} />
      </div>
      {view.gamePhase === 'season_recap' && view.lastSeason.trophies.length > 0 && cheered !== view.seasonLog.length && (
        <Ceremony player={player} club={view.lastSeason.club} trophies={view.lastSeason.trophies} honours={view.lastSeason.honours} onDone={() => setCheered(view.seasonLog.length)} />
      )}
      <nav className="nav"><Seg label="מסך" value={tab} onChange={setTab} options={[['match', 'משחק'], ['table', 'טבלה'], ['player', 'השחקן']]} /></nav>
    </div>
  );
}

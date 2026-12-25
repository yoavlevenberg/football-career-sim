import { useEffect, useRef, useState } from 'react';
import { sceneIn } from '@/components/player/paint';

// Where each decision away from the match takes place. A card that is not here keeps
// the stadium behind it.
const CARDS_AT = {
  pitch: ['summer_prep', 'preseason_camp', 'altitude_training', 'new_position_offer', 'new_manager_system', 'youth_mentor'],
  physio: ['skip_physio', 'nagging_injury_surgery', 'comeback_timing', 'supplement_choice', 'sleep_science', 'doping_test', 'doping_aftermath', 'chronic_knee'],
  contract: ['contract_holdout', 'holdout_aftermath', 'contract_year', 'agent_pressure', 'agent_switch', 'rival_offer', 'family_pressure', 'gambling_approach', 'gambling_aftermath', 'fa_scandal'],
  press: ['sponsor_shoot', 'media_interview', 'teammate_scandal', 'retirement_whispers', 'charity_event', 'social_media_post', 'social_media_aftermath'],
  bar: ['bar_with_teammates', 'bar_aftermath'],
  locker: ['language_barrier', 'benched', 'captain_offer', 'captaincy_pressure', 'legacy_number', 'locker_room_fight', 'derby_red_card', 'manager_revenge'],
  gym: ['yoga_flexibility', 'martial_arts', 'vr_training'],
  plane: ['midseason_focus', 'international_callup'],
  boots: ['new_boots'],
};
const PHASES = { training: 'pitch', transfer: 'contract', national_team: 'plane' };
const BY_CARD = Object.fromEntries(Object.entries(CARDS_AT).flatMap(([place, ids]) => ids.map((id) => [id, place])));

export const placeOf = (phase, card) => (card ? BY_CARD[card.id] : PHASES[phase]);

// A photo laid over the pitch. The shirts in the dressing room wear the club's colour.
export default function Scene({ place, color }) {
  const canvas = useRef(null), [ready, setReady] = useState(false);
  useEffect(() => {
    let live = true;
    setReady(false);
    sceneIn(place, place === 'locker' ? color : null).then((picture) => {
      if (!live) return;
      canvas.current.getContext('2d').drawImage(picture, 0, 0);
      setReady(true);
    }).catch(() => {}); // the pitch stays in view
    return () => { live = false; };
  }, [place, color]);
  return <canvas ref={canvas} className={`scene${ready ? ' ready' : ''}`} width="840" height="460" aria-hidden="true" />;
}

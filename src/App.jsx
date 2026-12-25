import { useEffect, useReducer, useState } from 'react';
import { gameReducer, initialState } from '@/game/reducer';
import { finishCareer, saveCareer, unpack } from '@/game/save';
import { wake } from '@/sound';
import { kitOf } from '@/components/ui/kit';
import CreateScreen from '@/components/screens/CreateScreen';
import DraftScreen from '@/components/screens/DraftScreen';
import RetireScreen from '@/components/screens/RetireScreen';
import SeasonScreen from '@/components/season/SeasonScreen';

const SCREENS = { create: CreateScreen, draft: DraftScreen, retired: RetireScreen };

// One screen at a time, no sign-in and no routes. The whole page takes the
// colours of the player's club. Every step is saved, so the page can be closed at any point.
export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const [past, setPast] = useState(null); // an earlier career whose summary is open
  const kit = kitOf((past || state).currentClub?.color || '#0e8a4c');
  const Screen = past ? RetireScreen : SCREENS[state.gamePhase] || SeasonScreen;
  useEffect(() => {
    if (state.gamePhase === 'retired') finishCareer(state);
    else if (state.gamePhase !== 'create') saveCareer(state);
  }, [state]);
  useEffect(() => {
    window.addEventListener('click', wake, true);
    return () => window.removeEventListener('click', wake, true);
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [Screen]);
  return (
    <div className="world" style={{ '--kit': kit.shirt, '--glow': kit.glow, '--deep': kit.deep, '--hi': kit.hi, '--hi2': kit.hi2 }}>
      {past ? <RetireScreen state={past} onClose={() => setPast(null)} />
        : <Screen state={state} dispatch={dispatch} onResume={(saved) => dispatch({ type: 'RESUME', state: unpack(saved) })} onShow={setPast} />}
    </div>
  );
}

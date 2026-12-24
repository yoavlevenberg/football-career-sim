import { useEffect, useReducer } from 'react';
import { gameReducer, initialState } from '@/game/reducer';
import { kitOf } from '@/components/ui/kit';
import CreateScreen from '@/components/screens/CreateScreen';
import DraftScreen from '@/components/screens/DraftScreen';
import RetireScreen from '@/components/screens/RetireScreen';
import SeasonScreen from '@/components/season/SeasonScreen';

const SCREENS = { create: CreateScreen, draft: DraftScreen, retired: RetireScreen };

// One screen at a time, no sign-in and no routes. The whole page takes the
// colours of the player's club.
export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const kit = kitOf(state.currentClub?.color || '#0e8a4c');
  const Screen = SCREENS[state.gamePhase] || SeasonScreen;
  useEffect(() => { window.scrollTo(0, 0); }, [Screen]);
  return (
    <div className="world" style={{ '--kit': kit.shirt, '--glow': kit.glow, '--deep': kit.deep, '--hi': kit.hi, '--hi2': kit.hi2 }}>
      <Screen state={state} dispatch={dispatch} />
    </div>
  );
}

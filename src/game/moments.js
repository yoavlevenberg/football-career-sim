// What each match-moment card means on the pitch.
//   at    minute it happens in
//   lead  score situation the text describes: 'draw' | 'behind' | 'any'
//   gives what a successful option produces, in the card's option order:
//         'goal'   you score          'assist' a team-mate scores
//         'stop'   you prevent a goal (failing concedes one)
//         'keep'   the safe choice: nothing happens either way
export const MOMENTS = {
  penalty_91:            { at: 91, lead: 'draw',   gives: ['goal', 'goal', 'goal', 'goal', 'goal', 'goal'] },
  free_kick_derby:       { at: 78, lead: 'behind', gives: ['goal', 'goal', 'keep'] },
  one_on_one_final:      { at: 84, lead: 'any',    gives: ['goal', 'assist'] },
  killer_pass:           { at: 88, lead: 'draw',   gives: ['assist', 'assist', 'keep'] },
  last_minute_tackle:    { at: 89, lead: 'any',    gives: ['stop', 'stop'] },
  aerial_duel:           { at: 90, lead: 'any',    gives: ['goal', 'goal'] },
  sprint_chase:          { at: 64, lead: 'any',    gives: ['assist', 'keep'] },
  teammate_pass:         { at: 58, lead: 'any',    gives: ['goal', 'assist', 'goal'] },
  teammate_through:      { at: 71, lead: 'any',    gives: ['goal', 'goal', 'assist'] },
  teammate_wall:         { at: 66, lead: 'any',    gives: ['assist', 'goal', 'keep'] },
  extra_time_header:     { at: 87, lead: 'any',    gives: ['goal', 'goal'] },
  long_shot_opportunity: { at: 62, lead: 'any',    gives: ['goal', 'goal', 'keep'] },
  goal_line_clearance:   { at: 81, lead: 'any',    gives: ['stop', 'stop'] },
  goalkeeper_1v1:        { at: 90, lead: 'any',    gives: ['stop', 'stop', 'stop'] },
  corner_delivery:       { at: 92, lead: 'behind', gives: ['assist', 'assist', 'assist'] },
  second_yellow:         { at: 75, lead: 'any',    gives: ['stop', 'stop'] },
  comeback_from_injury:  { at: 70, lead: 'behind', gives: ['goal', 'assist', 'keep'] },
  counter_attack:        { at: 85, lead: 'draw',   gives: ['goal', 'assist', 'keep'] },
  wall_free_kick:        { at: 69, lead: 'any',    gives: ['goal', 'goal', 'assist'] },
  penalty_save_gk:       { at: 90, lead: 'any',    gives: ['stop', 'stop', 'stop'] },
  cross_header:          { at: 80, lead: 'any',    gives: ['goal', 'goal', 'keep'] },
  through_ball_run:      { at: 55, lead: 'any',    gives: ['goal', 'goal', 'assist'] },
  tight_angle_shot:      { at: 85, lead: 'any',    gives: ['goal', 'goal', 'assist'] },
  rebound_chance:        { at: 73, lead: 'any',    gives: ['goal', 'goal', 'keep'] },
  defensive_block:       { at: 88, lead: 'any',    gives: ['stop', 'stop', 'stop'] },
  switch_play:           { at: 70, lead: 'any',    gives: ['assist', 'keep', 'goal'] },
  press_intercept:       { at: 75, lead: 'any',    gives: ['goal', 'assist', 'keep'] },
  volley_chance:         { at: 82, lead: 'any',    gives: ['goal', 'goal', 'goal'] },
  gk_cross:              { at: 86, lead: 'any',    gives: ['stop', 'stop'] },
  gk_free_kick:          { at: 77, lead: 'any',    gives: ['stop', 'stop', 'stop'] },
  gk_quick_throw:        { at: 83, lead: 'draw',   gives: ['assist', 'assist', 'keep'] },
  gk_long_shot:          { at: 68, lead: 'any',    gives: ['stop', 'stop'] },
  set_piece_header:      { at: 68, lead: 'any',    gives: ['goal', 'assist', 'keep'] },
  offside_trap:          { at: 79, lead: 'any',    gives: ['stop', 'stop'] },
  build_from_back:       { at: 63, lead: 'any',    gives: ['assist', 'assist', 'keep'] },
  overlap_run:           { at: 72, lead: 'any',    gives: ['assist', 'goal', 'keep'] },
  stop_counter:          { at: 77, lead: 'any',    gives: ['stop', 'stop'] },
};

// Where the body itself helps or gets in the way, beyond the abilities. `tall` is the
// change in odds for every 10 cm above the ordinary height, `heavy` for every 3 BMI points.
export const BODY_MOMENTS = [
  { label: 'נגיחות וכדורי גובה', tall: 4, heavy: 1, cards: ['aerial_duel', 'extra_time_header', 'cross_header', 'set_piece_header', 'gk_cross'] },
  { label: 'ריצות וספרינטים', tall: 0, heavy: -3, cards: ['sprint_chase', 'through_ball_run', 'counter_attack', 'press_intercept', 'overlap_run'] },
  { label: 'דריבל באחד על אחד', tall: -2, heavy: -1.5, cards: ['one_on_one_final', 'teammate_through'] },
  { label: 'בעיטות מרחוק', tall: 0, heavy: 2, cards: ['long_shot_opportunity', 'free_kick_derby', 'wall_free_kick'] },
  { label: 'הצלות של שוער', tall: 3, heavy: -1.5, keeper: true, cards: ['gk_long_shot', 'gk_free_kick', 'penalty_save_gk', 'goalkeeper_1v1'] },
];

// Cards that only make sense for one side of the keeper/outfield split.
export const KEEPER_MOMENTS = new Set(['penalty_save_gk', 'goalkeeper_1v1', 'gk_cross', 'gk_free_kick', 'gk_quick_throw', 'gk_long_shot']);

// Cards tied to a point in the calendar. Everything else can come up any time.
export const PRESEASON_CARDS = new Set(['summer_prep', 'preseason_camp']);

export const PENALTY_SPOTS = [
  'למטה, צד שמאל', 'למטה, באמצע', 'למטה, צד ימין',
  'לחיבור השמאלי', 'למעלה, באמצע', 'לחיבור הימני',
];

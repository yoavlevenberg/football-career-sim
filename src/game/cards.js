// Event cards.
// Only two meters exist in the game: managerTrust (drives playing time) and
// managerTrust is the only meter. Every other effect key is an ability
// or injuryRisk. No card is forced — all are drawn from this pool.
import { PENALTY_SPOTS } from './moments.js';

export const CARDS = [
  // ---------------- TRADE-OFF: training & lifestyle ----------------
  {
    id: 'summer_prep', type: 'tradeoff', minAge: 15, maxAge: 40, icon: '🏋️',
    title: 'הכנה לעונה',
    text: 'שבוע האימונים הראשון. מאמן הכושר נותן לך לבחור מסלול.',
    optionCount: 3,
    optionPool: [
      { emoji: '⚡', label: 'אימוני מהירות אינטנסיביים', effects: { pace: 4, injuryRisk: 18 } },
      { emoji: '💪', label: 'חדר כושר וכוח', effects: { physical: 4, pace: -1 } },
      { emoji: '🩺', label: 'פיזיותרפיה ומניעת פציעות', effects: { injuryRisk: -22 }, note: 'לא משתפר, אבל בריא' },
      { emoji: '🎯', label: 'תרגילי סיום', effects: { shooting: 4, physical: -1 } },
      { emoji: '🤸', label: 'עבודת דריבל', effects: { dribbling: 4, defending: -1 } },
      { emoji: '📐', label: 'תרגילי מסירה', effects: { passing: 4, shooting: -1 } },
      { emoji: '🛡️', label: 'עבודת הגנה', effects: { defending: 4, pace: -1 } },
      { emoji: '🧠', label: 'אימון טקטי אישי עם המאמן', effects: { managerTrust: 10, physical: -1 } },
      { emoji: '🍽️', label: 'תזונאי אישי', effects: { physical: 2, injuryRisk: -8 } },
      { emoji: '🏃', label: 'ריצות ארוכות', effects: { physical: 3, pace: 1, injuryRisk: 4 } },
      { emoji: '⚖️', label: 'אימון מאוזן', effects: { pace: 1, physical: 1, dribbling: 1 } },
      { emoji: '📹', label: 'ניתוח וידאו של יריבים', effects: { managerTrust: 7, defending: 1 } },
      { emoji: '🧊', label: 'אמבטיות קרח ושחזור', effects: { injuryRisk: -10, physical: 1 } },
      { emoji: '🚴', label: 'רכיבה על אופניים', effects: { pace: 2, physical: 1, injuryRisk: -4 } },
      { emoji: '🧠', label: 'אימון מנטלי עם פסיכולוג', effects: { managerTrust: 6 } },
    ],
  },
  {
    id: 'midseason_focus', type: 'tradeoff', minAge: 17, maxAge: 40, icon: '🎯',
    title: 'הפסקת החורף',
    text: 'שבועיים בלי משחקים. איך אתה מנצל אותם?',
    optionCount: 3,
    optionPool: [
      { emoji: '🏖️', label: 'חופשה אמיתית', effects: { injuryRisk: -15, managerTrust: -6 } },
      { emoji: '🎯', label: 'להישאר במגרש ולתרגל לבד', effects: { shooting: 3, managerTrust: 8, injuryRisk: 6 } },
      { emoji: '🤸', label: 'מאמן דריבל פרטי', effects: { dribbling: 3, injuryRisk: 4 } },
      { emoji: '📐', label: 'עבודה על ראיית משחק', effects: { passing: 3 } },
      { emoji: '🛡️', label: 'סרטוני הגנה עד אמצע הלילה', effects: { defending: 3, physical: -1 } },
      { emoji: '💪', label: 'מחזור כוח מרוכז', effects: { physical: 3, pace: -1 } },
      { emoji: '🧘', label: 'מדיטציה ומנוחה מנטלית', effects: { managerTrust: 6, injuryRisk: -8 } },
      { emoji: '🏊', label: 'שחייה לשחזור', effects: { physical: 1, injuryRisk: -10 } },
      { emoji: '🎮', label: 'מנוחה עם משחקי וידאו', effects: { injuryRisk: -6, managerTrust: -3 } },
    ],
  },
  {
    id: 'bar_with_teammates', type: 'tradeoff', minAge: 17, maxAge: 27, icon: '🍻',
    title: 'ערב עם החברים',
    text: 'הקבוצה יוצאת לבר אחרי ניצחון גדול. המאמן ביקש מנוחה.',
    options: [
      { emoji: '🍻', label: 'לצאת עם הקבוצה', effects: { injuryRisk: -6, managerTrust: -12 }, queueConsequence: 'bar_aftermath', delay: [1, 3] },
      { emoji: '🏠', label: 'להישאר בבית', effects: { managerTrust: 8 } },
      { emoji: '📸', label: 'לצאת ולפרסם באינסטגרם', effects: { injuryRisk: -4, managerTrust: -20 }, queueConsequence: 'bar_aftermath', delay: [1, 2] },
    ],
  },
  {
    id: 'skip_physio', type: 'tradeoff', minAge: 18, maxAge: 34, icon: '🦵',
    title: 'הכאב בברך',
    text: 'הברך מציקה. הצוות הרפואי ממליץ על שלושה שבועות מנוחה.',
    options: [
      { emoji: '🛌', label: 'לנוח כפי שהומלץ', effects: { injuryRisk: -25, managerTrust: -8 } },
      { emoji: '💊', label: 'לשחק עם משככי כאבים', effects: { managerTrust: 14, injuryRisk: 30 }, queueConsequence: 'chronic_knee', delay: [1, 2] },
    ],
  },
  {
    id: 'sponsor_shoot', type: 'tradeoff', minAge: 19, maxAge: 33, icon: '📺',
    title: 'צילומי פרסומת',
    text: 'מותג ספורט מציע לך קמפיין. הצילומים נופלים על שבוע אימונים.',
    options: [
      { emoji: '💰', label: 'לצלם', effects: { injuryRisk: -5, managerTrust: -10 } },
      { emoji: '🚫', label: 'לוותר ולהישאר באימונים', effects: { managerTrust: 10 } },
      { emoji: '🌙', label: 'לצלם בלילות אחרי אימון', effects: { physical: 3, injuryRisk: 14 } },
    ],
  },
  {
    id: 'contract_holdout', type: 'tradeoff', minAge: 21, maxAge: 33, icon: '📝',
    title: 'משא ומתן על חוזה',
    text: 'החוזה שלך נגמר בעוד שנה. הסוכן מציע להפעיל לחץ.',
    options: [
      { emoji: '🔥', label: 'לסרב להאריך ולדלוף לתקשורת', effects: { physical: 2, managerTrust: -25 }, queueConsequence: 'holdout_aftermath', delay: [1, 2] },
      { emoji: '🤝', label: 'לחתום על מה שמציעים', effects: { managerTrust: 15 } },
      { emoji: '😐', label: 'לדחות את הדיון לסוף העונה', effects: { managerTrust: -4 } },
    ],
  },
  {
    id: 'language_barrier', type: 'tradeoff', minAge: 18, maxAge: 32, icon: '🗣️',
    title: 'שפה זרה',
    text: 'אתה לא מבין חצי ממה שהמאמן אומר בתדריך.',
    options: [
      { emoji: '📚', label: 'שיעורי שפה כל בוקר', effects: { managerTrust: 16, physical: -1 } },
      { emoji: '🤷', label: 'להסתדר עם מתורגמן', effects: { managerTrust: -8, dribbling: 2 } },
    ],
  },
  {
    id: 'nagging_injury_surgery', type: 'tradeoff', minAge: 26, maxAge: 38, icon: '🏥',
    title: 'ניתוח או לגרור',
    text: 'יש בעיה שגוררת אותך שנתיים. אפשר לנתח עכשיו ולפספס את הפרה-סיזן.',
    options: [
      { emoji: '🔪', label: 'לנתח עכשיו', effects: { injuryRisk: -35, managerTrust: -14, physical: -2 } },
      { emoji: '🦿', label: 'לגרור עוד עונה', effects: { injuryRisk: 20, managerTrust: 6 } },
    ],
  },

  // ---------------- CLUTCH ----------------
  {
    // Six spots; the keeper covers three (see engine.dealPenalty). The odds come
    // from penaltyOdds, not from baseChance.
    id: 'penalty_91', type: 'clutch', minAge: 16, maxAge: 40, render: 'penalty_goal', icon: '⚽',
    title: 'פנדל בדקה 91', relevantAbility: 'shooting',
    text: 'תיקו, פנדל בדקה האחרונה, ואתה לוקח. השוער מכסה חלק מהפינות. לאן בועטים?',
    options: PENALTY_SPOTS.map((label, i) => (i < 3
      ? { label, reward: { managerTrust: 4 }, failPenalty: { managerTrust: -4 } }
      : { label, reward: { managerTrust: 10 }, failPenalty: { managerTrust: -6 } })),
  },
  {
    id: 'free_kick_derby', type: 'clutch', minAge: 18, maxAge: 40, icon: '🎯',
    positions: ['ST', 'RW', 'LW', 'CAM', 'CM', 'CDM', 'RB', 'LB'],
    title: 'עבירה בקצה הרחבה', relevantAbility: 'shooting', baseChance: 38,
    text: 'דקה 78, אתם בפיגור, עבירה במרחק 22 מטר. הקפטן מסתכל עליך.',
    options: [
      { emoji: '🚀', label: 'לבעוט מעל החומה', modifier: -6, reward: { managerTrust: 10 }, failPenalty: { managerTrust: -6 } },
      { emoji: '🧠', label: 'למסור נמוך מתחת לחומה', modifier: 10, reward: { managerTrust: 6 }, failPenalty: { managerTrust: -8 } },
      { emoji: '🤝', label: 'לתת לקפטן לבעוט', modifier: 99, reward: { managerTrust: 3 } },
    ],
  },
  {
    id: 'one_on_one_final', type: 'clutch', minAge: 19, maxAge: 40, icon: '🤸',
    positions: ['ST', 'RW', 'LW', 'CAM', 'CM', 'RB', 'LB'],
    title: 'אחד על אחד', relevantAbility: 'dribbling', baseChance: 46,
    text: 'דקה 84. המגן האחרון מולך והשוער יצא.',
    options: [
      { emoji: '✨', label: 'לעבור אותו בדריבל', modifier: -14, reward: { managerTrust: 12 }, failPenalty: { managerTrust: -12 } },
      { emoji: '📤', label: 'למסור לחבר במרכז', modifier: 18, reward: { managerTrust: 8 }, failPenalty: { managerTrust: -5 } },
    ],
  },
  {
    id: 'killer_pass', type: 'clutch', minAge: 18, maxAge: 40, icon: '📐',
    positions: ['CAM', 'CM', 'CDM', 'RW', 'LW', 'RB', 'LB'],
    title: 'המסירה האחרונה', relevantAbility: 'passing', baseChance: 50,
    text: 'דקה 88, תיקו, החלוץ שלך רץ בין שני בלמים.',
    options: [
      { emoji: '🗡️', label: 'מסירה חותכת בין הבלמים', modifier: -12, reward: { managerTrust: 12 }, failPenalty: { managerTrust: -10 } },
      { emoji: '🌙', label: 'הרמה מעל ההגנה', modifier: 0, reward: { managerTrust: 8 }, failPenalty: { managerTrust: -6 } },
      { emoji: '↩️', label: 'לשמור על הכדור ולחזור אחורה', modifier: 40, reward: { managerTrust: 2 }, failPenalty: { managerTrust: -3 } },
    ],
  },
  {
    id: 'last_minute_tackle', type: 'clutch', minAge: 16, maxAge: 40, icon: '🛡️',
    positions: ['CB', 'CDM', 'RB', 'LB', 'CM'],
    title: 'הרגע האחרון', relevantAbility: 'defending', baseChance: 55,
    text: 'החלוץ שלהם בורח לבד לשער בדקה 89.',
    options: [
      { emoji: '🦵', label: 'להחליק מאחור', modifier: -20, reward: { managerTrust: 14 }, failPenalty: { managerTrust: -18 } },
      { emoji: '🛡️', label: 'להאט ולעכב', modifier: 15, reward: { managerTrust: 6 }, failPenalty: { managerTrust: -8 } },
    ],
  },
  {
    id: 'aerial_duel', type: 'clutch', minAge: 17, maxAge: 40, icon: '🪽',
    positions: ['CB', 'CDM', 'CM', 'ST'],
    title: 'קרן בדקה 90', relevantAbility: 'physical', baseChance: 44,
    text: 'קרן אחרונה, גם אתה עולה לרחבה.',
    options: [
      { emoji: '💥', label: 'להיאבק על הכדור הראשון', modifier: -8, reward: { managerTrust: 10 }, failPenalty: { managerTrust: -6, injuryRisk: 10 } },
      { emoji: '🎣', label: 'להישאר על הקו האחורי', modifier: 8, reward: { managerTrust: 6 }, failPenalty: { managerTrust: -4 } },
    ],
  },
  {
    id: 'sprint_chase', type: 'clutch', minAge: 16, maxAge: 33, icon: '💨',
    positions: ['ST', 'RW', 'LW', 'RB', 'LB'],
    title: 'מרדף על הכדור', relevantAbility: 'pace', baseChance: 50,
    text: 'הכדור מתגלגל לקו והמגן שלהם מקדים אותך בשני מטר.',
    options: [
      { emoji: '🏃', label: 'ללחוץ ולרדוף עד הסוף', modifier: -10, reward: { managerTrust: 12 }, failPenalty: { injuryRisk: 14, managerTrust: -4 } },
      { emoji: '🚶', label: 'לוותר ולחזור למקום', modifier: 60, reward: {}, failPenalty: { managerTrust: -10 } },
    ],
  },

  // ---------------- CLUTCH: defenders and holding midfielders ----------------
  {
    id: 'set_piece_header', type: 'clutch', minAge: 17, maxAge: 40, icon: '🪽', positions: ['CB', 'CDM'],
    title: 'כדור חופשי מהאגף', relevantAbility: 'physical', baseChance: 42,
    text: 'דקה 68. עליתם מההגנה בשביל הכדור הזה, וההרמה בדרך אליך.',
    options: [
      { emoji: '💥', label: 'לנגוח חזק לשער', modifier: -8, reward: { managerTrust: 11 }, failPenalty: { managerTrust: -5 } },
      { emoji: '🎯', label: 'להוריד בראש לחבר', modifier: 8, reward: { managerTrust: 7 }, failPenalty: { managerTrust: -4 } },
      { emoji: '🛡️', label: 'להישאר מאחור ולשמור', modifier: 45, reward: { managerTrust: 2 }, failPenalty: { managerTrust: -3 } },
    ],
  },
  {
    id: 'offside_trap', type: 'clutch', minAge: 17, maxAge: 40, icon: '🚩', positions: ['CB', 'RB', 'LB'],
    title: 'קו ההגנה', relevantAbility: 'defending', baseChance: 50,
    text: 'דקה 79. הקשר שלהם מרים ראש, והחלוץ מתחיל לרוץ מאחוריך.',
    options: [
      { emoji: '🚩', label: 'לעלות קדימה לנבדל', modifier: -12, reward: { managerTrust: 13 }, failPenalty: { managerTrust: -11 } },
      { emoji: '🏃', label: 'לרוץ איתו ולכסות', modifier: 6, reward: { managerTrust: 7 }, failPenalty: { managerTrust: -7 } },
    ],
  },
  {
    id: 'build_from_back', type: 'clutch', minAge: 17, maxAge: 40, icon: '📐', positions: ['CB', 'CDM'],
    title: 'לצאת מהלחץ', relevantAbility: 'passing', baseChance: 46,
    text: 'דקה 63. שני חלוצים לוחצים אותך, ומאחוריהם יש מגרש פתוח.',
    options: [
      { emoji: '🎯', label: 'מסירה ארוכה מעל הלחץ', modifier: -10, reward: { managerTrust: 11 }, failPenalty: { managerTrust: -6 } },
      { emoji: '📐', label: 'לשבור קו במסירה קצרה', modifier: 2, reward: { managerTrust: 8 }, failPenalty: { managerTrust: -6 } },
      { emoji: '🧤', label: 'להחזיר לשוער', modifier: 45, reward: { managerTrust: 2 }, failPenalty: { managerTrust: -4 } },
    ],
  },
  {
    id: 'overlap_run', type: 'clutch', minAge: 17, maxAge: 36, icon: '💨', positions: ['RB', 'LB'],
    title: 'עלייה באגף', relevantAbility: 'pace', baseChance: 48,
    text: 'דקה 72. הכנף משך אליו את המגן, וכל האגף פתוח בשבילך.',
    options: [
      { emoji: '⚡', label: 'לרוץ עד הקו ולהרים', modifier: -6, reward: { managerTrust: 10 }, failPenalty: { managerTrust: -6 } },
      { emoji: '🚀', label: 'לחתוך פנימה ולבעוט', modifier: -16, reward: { managerTrust: 13 }, failPenalty: { managerTrust: -7 } },
      { emoji: '🛡️', label: 'להישאר ולשמור על האגף', modifier: 45, reward: { managerTrust: 2 }, failPenalty: { managerTrust: -3 } },
    ],
  },
  {
    id: 'stop_counter', type: 'clutch', minAge: 17, maxAge: 40, icon: '🛡️', positions: ['CDM', 'CM'],
    title: 'לעצור מתפרצת', relevantAbility: 'defending', baseChance: 50,
    text: 'דקה 77. איבדתם כדור במרכז, ואתה האחרון לפני ההגנה.',
    options: [
      { emoji: '🦵', label: 'להיכנס חזק לכדור', modifier: -12, reward: { managerTrust: 13 }, failPenalty: { managerTrust: -10, injuryRisk: 6 } },
      { emoji: '🧭', label: 'לסגור את נתיב המסירה', modifier: 6, reward: { managerTrust: 8 }, failPenalty: { managerTrust: -7 } },
    ],
  },

  // ---------------- TEAMMATE (real stars) ----------------
  // These reference a real star from the player's current club. {star} is
  // replaced at build time (see engine.buildSeasonCards); if the club has no
  // star listed the card is dropped from the pool.
  {
    id: 'teammate_pass', type: 'clutch', minAge: 17, maxAge: 40, icon: '🅰️', teammate: true,
    title: 'מסירה מ{star}', relevantAbility: 'shooting', baseChance: 52,
    text: '{star} מסר לך את הכדור במרכז המגרש, רגע לפני הרחבה. מה תעשה?',
    options: [
      { emoji: '🚀', label: 'לבעוט מיד', modifier: -10, reward: { managerTrust: 10 }, failPenalty: { managerTrust: -8 } },
      { emoji: '🔁', label: 'למסור חזרה ל{star}', modifier: 18, reward: { managerTrust: 6 }, failPenalty: { managerTrust: -4 } },
      { emoji: '🤸', label: 'לקחת ולדרך', modifier: -4, reward: { managerTrust: 8 }, failPenalty: { managerTrust: -7 } },
    ],
  },
  {
    id: 'teammate_through', type: 'clutch', minAge: 17, maxAge: 40, icon: '🎯', teammate: true,
    positions: ['ST', 'RW', 'LW', 'CAM', 'CM'],
    title: '{star} שם אותך', relevantAbility: 'dribbling', baseChance: 48,
    text: '{star} שלח אותך לבד מול השוער במסירה עמוקה. אתה בדרך לשער.',
    options: [
      { emoji: '✨', label: 'לעבור את השוער בדריבל', modifier: -14, reward: { managerTrust: 12 }, failPenalty: { managerTrust: -12 } },
      { emoji: '💥', label: 'לבעוט במגע ראשון', modifier: 6, reward: { managerTrust: 8 }, failPenalty: { managerTrust: -8 } },
      { emoji: '↩️', label: 'לחכות ולמסור', modifier: 20, reward: { managerTrust: 5 }, failPenalty: { managerTrust: -4 } },
    ],
  },
  {
    id: 'teammate_wall', type: 'clutch', minAge: 17, maxAge: 40, icon: '🧱', teammate: true,
    positions: ['CAM', 'CM', 'CDM', 'RW', 'LW', 'RB', 'LB', 'ST'],
    title: '1-2 עם {star}', relevantAbility: 'passing', baseChance: 54,
    text: 'יצאת למבצע מסירה-והשלמה עם {star} ליד הרחבה. ההגנה מתקרבת.',
    options: [
      { emoji: '📐', label: 'להחזיר ל{star} ולרוץ קדימה', modifier: 12, reward: { managerTrust: 9 }, failPenalty: { managerTrust: -5 } },
      { emoji: '🔥', label: 'לפרוץ לבד', modifier: -10, reward: { managerTrust: 11 }, failPenalty: { managerTrust: -9 } },
      { emoji: '⏳', label: 'להאט ולשמור על הכדור', modifier: 30, reward: { managerTrust: 3 }, failPenalty: { managerTrust: -3 } },
    ],
  },

  // ---------------- DILEMMA ----------------
  {
    id: 'benched', type: 'dilemma', minAge: 17, maxAge: 40, icon: '🪑',
    title: 'הושבת על הספסל',
    text: 'המאמן הוריד אותך מההרכב משיקולים טקטיים.',
    options: [
      { emoji: '📢', label: 'לבקר אותו בתקשורת', effects: { managerTrust: -30, physical: 2 }, queueConsequence: 'manager_revenge', delay: [1, 3] },
      { emoji: '🔇', label: 'לעבוד בשקט', effects: { managerTrust: 18 } },
      { emoji: '📦', label: 'לבקש להשאיל', effects: { managerTrust: -12 }, triggersLoan: true },
    ],
  },
  {
    id: 'captain_offer', type: 'dilemma', minAge: 24, maxAge: 40, requires: { managerTrust: 68 }, icon: '🎖️',
    title: 'סרן הקבוצה', text: 'המאמן מציע לך את הסרט.',
    options: [
      { emoji: '✅', label: 'לקבל', effects: { managerTrust: 12 }, setsCaptain: true },
      { emoji: '🙅', label: 'לסרב בכבוד', effects: { managerTrust: -5, injuryRisk: -10 } },
    ],
  },
  {
    id: 'agent_pressure', type: 'dilemma', minAge: 19, maxAge: 33, icon: '💼',
    title: 'הסוכן שלך', text: 'הסוכן דוחף אותך למועדון גדול יותר באמצע עונה.',
    options: [
      { emoji: '💰', label: 'לדרוש מעבר', effects: { physical: 1, managerTrust: -20 }, forcesTransfer: true },
      { emoji: '💚', label: 'להישאר נאמן', effects: { managerTrust: 14 } },
    ],
  },
  {
    id: 'new_manager_system', type: 'dilemma', minAge: 20, maxAge: 38, icon: '📋',
    title: 'מאמן חדש, שיטה חדשה',
    text: 'המאמן החדש רוצה אותך בתפקיד שאתה לא מכיר.',
    options: [
      { emoji: '🔄', label: 'להסתגל ולעבוד על התפקיד', effects: { managerTrust: 20, passing: 2, pace: -2 } },
      { emoji: '🧱', label: 'להתעקש על התפקיד שלך', effects: { managerTrust: -18, dribbling: 3 } },
    ],
  },
  {
    id: 'teammate_scandal', type: 'dilemma', minAge: 20, maxAge: 37, icon: '📰',
    title: 'חבר לקבוצה בכותרות',
    text: 'שחקן מהקבוצה הסתבך והעיתונאים שואלים אותך בראיון.',
    options: [
      { emoji: '🤝', label: 'לגבות אותו בפומבי', effects: { physical: 2, managerTrust: -10 } },
      { emoji: '🤐', label: 'לא להתייחס', effects: { managerTrust: 8 } },
    ],
  },
  {
    id: 'youth_mentor', type: 'dilemma', minAge: 29, maxAge: 40, icon: '👨‍🏫',
    title: 'הצעיר שמאחוריך',
    text: 'בן 18 מהנוער מתאמן בעמדה שלך ושואל אותך שאלות.',
    options: [
      { emoji: '👨‍🏫', label: 'ללמד אותו הכל', effects: { managerTrust: 8 }, note: 'הוא ייקח לך דקות משחק', effectsDelayed: { managerTrust: -22 } },
      { emoji: '🚶', label: 'לשמור מרחק', effects: { managerTrust: -6 } },
    ],
  },
  {
    id: 'legacy_number', type: 'dilemma', minAge: 31, maxAge: 40, icon: '🔟',
    title: 'המספר',
    text: 'המועדון רוצה להעביר את חולצת ה-10 לכוכב הצעיר.',
    options: [
      { emoji: '🎁', label: 'לוותר בכבוד', effects: { managerTrust: 15 } },
      { emoji: '✊', label: 'לסרב', effects: { managerTrust: -14, physical: 2 } },
    ],
  },

  // ---------------- MORE TRADE-OFFS ----------------
  {
    id: 'preseason_camp', type: 'tradeoff', minAge: 16, maxAge: 38, icon: '⛰️',
    title: 'מחנה אימון',
    text: 'הקבוצה יוצאת למחנה פרה-סיזן. אתה בוחר את המסלול.',
    optionCount: 3,
    optionPool: [
      { emoji: '🏔️', label: 'אימוני גובה בהרים', effects: { physical: 5, pace: 2, injuryRisk: 8 } },
      { emoji: '🏖️', label: 'מחנה קל בחוף הים', effects: { injuryRisk: -15, managerTrust: -4 } },
      { emoji: '🔬', label: 'מעבדת ביצועים', effects: { pace: 3, physical: 2, managerTrust: 5 } },
      { emoji: '🧘', label: 'יוגה וגמישות', effects: { injuryRisk: -18, pace: 1 } },
      { emoji: '⚽', label: 'משחקי אימון אינטנסיביים', effects: { managerTrust: 12, injuryRisk: 10 } },
    ],
  },
  {
    id: 'new_boots', type: 'tradeoff', minAge: 16, maxAge: 35, icon: '👟',
    title: 'נעליים חדשות',
    text: 'ספונסר נעליים מציע לך דגם חדש. אתה לא בטוח לגבי ההרגשה.',
    options: [
      { emoji: '👟', label: 'לנסות את הדגם החדש', effects: { pace: 3, dribbling: -2 } },
      { emoji: '🥿', label: 'להישאר עם הישנות', effects: { dribbling: 2 } },
      { emoji: '🔄', label: 'לשלב בהדרגה', effects: { dribbling: 1, managerTrust: 3 } },
    ],
  },
  {
    id: 'altitude_training', type: 'tradeoff', minAge: 18, maxAge: 32, icon: '🏔️',
    title: 'אימון בגובה',
    text: 'הצוות מציע שבוע אימון בגובה לשיפור סיבולת.',
    options: [
      { emoji: '🏔️', label: 'להצטרף למחנה', effects: { physical: 4, pace: 2, injuryRisk: 6 } },
      { emoji: '🏠', label: 'להישאר ולנוח', effects: { injuryRisk: -10, managerTrust: -5 } },
    ],
  },
  {
    id: 'yoga_flexibility', type: 'tradeoff', minAge: 17, maxAge: 38, icon: '🧘',
    title: 'גמישות מול כוח',
    text: 'המאמן הפיזי מציע לך לבחור תוכנית אישית.',
    options: [
      { emoji: '🧘', label: 'יוגה וגמישות', effects: { injuryRisk: -16, pace: 1 } },
      { emoji: '💪', label: 'הרמת משקולות', effects: { physical: 4, injuryRisk: 6 } },
      { emoji: '🤸', label: 'פילאטיס', effects: { injuryRisk: -10, dribbling: 1 } },
    ],
  },
  {
    id: 'gaming_late_night', type: 'tradeoff', minAge: 16, maxAge: 26, icon: '🎮',
    title: 'לילה לבן',
    text: 'החברים קוראים לך לשחק אונליין עד 3 לפנות בוקר. מחר אימון.',
    options: [
      { emoji: '🎮', label: 'עוד משחק אחד', effects: { managerTrust: -10, injuryRisk: 8, passing: 3 } },
      { emoji: '😴', label: 'לישון מוקדם', effects: { managerTrust: 6, physical: 1 } },
    ],
  },
  {
    id: 'supplement_choice', type: 'tradeoff', minAge: 18, maxAge: 34, icon: '💊',
    title: 'תוספי תזונה',
    text: 'הצוות הרפואי מציע תוספים. אתה לא בטוח מה מותר.',
    options: [
      { emoji: '🟢', label: 'רק מה שהצוות מאשר', effects: { physical: 2, injuryRisk: -6 } },
      { emoji: '🔴', label: 'תוספים פרטיים מהאינטרנט', effects: { physical: 4, injuryRisk: 4 } },
      { emoji: '🚫', label: 'לוותר לגמרי', effects: { managerTrust: 4 } },
    ],
  },

  // ---------------- MORE CLUTCH ----------------
  {
    id: 'extra_time_header', type: 'clutch', minAge: 17, maxAge: 38, icon: '🪽',
    positions: ['ST', 'RW', 'LW', 'CAM', 'CM'],
    title: 'כדור אחרון לרחבה', relevantAbility: 'physical', baseChance: 42,
    text: 'דקה 87. כדור חופשי נכנס לרחבה ואתה לבד מול השוער.',
    options: [
      { emoji: '💥', label: 'נגיחה חזקה לפינה', modifier: -10, reward: { managerTrust: 10 }, failPenalty: { managerTrust: -6 } },
      { emoji: '🎯', label: 'הסטה רכה לפינה השנייה', modifier: 5, reward: { managerTrust: 7 }, failPenalty: { managerTrust: -4 } },
    ],
  },
  {
    id: 'long_shot_opportunity', type: 'clutch', minAge: 18, maxAge: 35, icon: '🚀',
    positions: ['ST', 'RW', 'LW', 'CAM', 'CM', 'CDM', 'RB', 'LB'],
    title: 'מרחק 25 מטר', relevantAbility: 'shooting', baseChance: 35,
    text: 'אתה לבד מול השוער מ-25 מטר, אבל יש לך מגן שמכסה את הזווית.',
    options: [
      { emoji: '🚀', label: 'בעיטה חזקה לחיבורים', modifier: -15, reward: { managerTrust: 12 }, failPenalty: { managerTrust: -4 } },
      { emoji: '📐', label: 'לסובב לפינה הרחוקה', modifier: -5, reward: { managerTrust: 8 }, failPenalty: { managerTrust: -3 } },
      { emoji: '🤝', label: 'למסור הצידה', modifier: 30, reward: { managerTrust: 4 }, failPenalty: { managerTrust: -2 } },
    ],
  },
  {
    id: 'goal_line_clearance', type: 'clutch', minAge: 16, maxAge: 38, icon: '🛡️',
    positions: ['CB', 'RB', 'LB', 'CDM'],
    title: 'על קו השער', relevantAbility: 'defending', baseChance: 48,
    text: 'כדור עובר את השוער ונכנס. אתה על קו השער.',
    options: [
      { emoji: '🦵', label: 'להרחיק בבעיטה', modifier: -12, reward: { managerTrust: 14 }, failPenalty: { managerTrust: -16 } },
      { emoji: '🧱', label: 'לחסום עם הגוף', modifier: 0, reward: { managerTrust: 8 }, failPenalty: { managerTrust: -10, injuryRisk: 12 } },
    ],
  },
  {
    id: 'goalkeeper_1v1', type: 'clutch', minAge: 16, maxAge: 40, icon: '🧤',
    positions: ['GK'],
    title: 'אחד על אחד מול החלוץ', relevantAbility: 'defending', baseChance: 50,
    text: 'דקה 90, החלוץ פרץ לבד. אתה יוצא מהשער.',
    options: [
      { emoji: '🧤', label: 'לצאת ולצמצם זווית', modifier: -10, reward: { managerTrust: 14 }, failPenalty: { managerTrust: -12 } },
      { emoji: '🧱', label: 'להישאר על הקו', modifier: 10, reward: { managerTrust: 8 }, failPenalty: { managerTrust: -8 } },
      { emoji: '🤸', label: 'לזנק לכדור', modifier: -18, reward: { managerTrust: 16 }, failPenalty: { managerTrust: -14, injuryRisk: 15 } },
    ],
  },
  {
    id: 'corner_delivery', type: 'clutch', minAge: 17, maxAge: 38, icon: '🚩',
    positions: ['CAM', 'CM', 'RW', 'LW'],
    title: 'כדור קרן אחרון', relevantAbility: 'passing', baseChance: 44,
    text: 'דקה 92, אתם בפיגור, קרן אחרונה. גם השוער עולה.',
    options: [
      { emoji: '🎯', label: 'כדור חותך לרחבה', modifier: -8, reward: { managerTrust: 12 }, failPenalty: { managerTrust: -6 } },
      { emoji: '🌙', label: 'הרמה לפינה הרחוקה', modifier: 0, reward: { managerTrust: 8 }, failPenalty: { managerTrust: -4 } },
      { emoji: '⚡', label: 'קרן קצרה ומהירה', modifier: 12, reward: { managerTrust: 6 }, failPenalty: { managerTrust: -3 } },
    ],
  },
  {
    id: 'second_yellow', type: 'clutch', minAge: 18, maxAge: 36, icon: '🟨',
    positions: ['CB', 'CDM', 'RB', 'LB', 'CM'],
    title: 'כרטיס צהוב שני', relevantAbility: 'defending', baseChance: 40,
    text: 'דקה 75, יש לך כרטיס צהוב. החלוץ מנסה לעבור אותך שוב.',
    options: [
      { emoji: '🦵', label: 'להעז ולנסות לעצור', modifier: -15, reward: { managerTrust: 14 }, failPenalty: { managerTrust: -20 }, note: 'סכנת הרחקה' },
      { emoji: '🚶', label: 'לסגת ולתת לו מקום', modifier: 25, reward: { managerTrust: 4 }, failPenalty: { managerTrust: -8 } },
    ],
  },

  // ---------------- KEEPER ----------------
  {
    id: 'gk_cross', type: 'clutch', minAge: 16, maxAge: 40, icon: '🧤', positions: ['GK'],
    title: 'הרמה לתוך הרחבה', relevantAbility: 'physical', baseChance: 50,
    text: 'דקה 86. כדור גבוה באוויר, שני חלוצים עולים עליו.',
    options: [
      { emoji: '✊', label: 'לצאת ולהרחיק באגרוף', modifier: -10, reward: { managerTrust: 13 }, failPenalty: { managerTrust: -11 } },
      { emoji: '🧱', label: 'להישאר על הקו ולהגיב', modifier: 4, reward: { managerTrust: 7 }, failPenalty: { managerTrust: -7 } },
    ],
  },
  {
    id: 'gk_free_kick', type: 'clutch', minAge: 16, maxAge: 40, icon: '🧤', positions: ['GK'],
    title: 'כדור חופשי מולך', relevantAbility: 'defending', baseChance: 48,
    text: 'דקה 77. כדור חופשי מ־20 מטר, והחומה מסתירה לך את הבועט.',
    options: [
      { emoji: '👀', label: 'לנחש את הצד ולזנק מוקדם', modifier: -14, reward: { managerTrust: 15 }, failPenalty: { managerTrust: -9 } },
      { emoji: '🧱', label: 'להוסיף שחקן לחומה', modifier: 2, reward: { managerTrust: 9 }, failPenalty: { managerTrust: -7 } },
      { emoji: '⏳', label: 'לחכות לכדור', modifier: 8, reward: { managerTrust: 7 }, failPenalty: { managerTrust: -7 } },
    ],
  },
  {
    id: 'gk_quick_throw', type: 'clutch', minAge: 17, maxAge: 40, icon: '🧤', positions: ['GK'],
    title: 'לפתוח מתפרצת', relevantAbility: 'passing', baseChance: 40,
    text: 'דקה 83, תיקו. תפסת את הכדור והיריבה כולה למעלה.',
    options: [
      { emoji: '🚀', label: 'בעיטה ארוכה לחלוץ', modifier: -12, reward: { managerTrust: 13 }, failPenalty: { managerTrust: -5 } },
      { emoji: '🤾', label: 'זריקה מהירה לכנף', modifier: 0, reward: { managerTrust: 9 }, failPenalty: { managerTrust: -5 } },
      { emoji: '⏱️', label: 'להרגיע ולשמור על התיקו', modifier: 40, reward: { managerTrust: 3 }, failPenalty: { managerTrust: -3 } },
    ],
  },
  {
    id: 'gk_long_shot', type: 'clutch', minAge: 16, maxAge: 40, icon: '🧤', positions: ['GK'],
    title: 'בעיטה מרחוק', relevantAbility: 'pace', baseChance: 56,
    text: 'דקה 68. בעיטה חזקה מ־25 מטר יורדת לפינה הרחוקה.',
    options: [
      { emoji: '🤸', label: 'לזנק ולתפוס', modifier: -14, reward: { managerTrust: 13 }, failPenalty: { managerTrust: -11 } },
      { emoji: '🖐️', label: 'להדוף לקרן', modifier: 2, reward: { managerTrust: 8 }, failPenalty: { managerTrust: -7 } },
    ],
  },

  // ---------------- MORE DILEMMA ----------------
  {
    id: 'international_callup', type: 'dilemma', minAge: 18, maxAge: 34, icon: '🌍',
    title: 'זימון לנבחרת',
    text: 'זומנת לנבחרת, אבל יש לך פציעה קטנה שמציקה.',
    options: [
      { emoji: '🌍', label: 'להגיע ולשחק', effects: { managerTrust: 8, injuryRisk: 20 } },
      { emoji: '🏠', label: 'לדווח על הפציעה', effects: { managerTrust: 6, injuryRisk: -12 } },
    ],
  },
  {
    id: 'rival_offer', type: 'dilemma', minAge: 20, maxAge: 35, icon: '⚔️',
    title: 'היריבה המושבעת',
    text: 'היריבה הגדולה רוצה לחתום אותך. האוהדים בשוק.',
    options: [
      { emoji: '💰', label: 'לעבור ליריבה', effects: { managerTrust: -10 }, forcesTransfer: true },
      { emoji: '💚', label: 'לסרב בפומבי', effects: { managerTrust: 12 } },
    ],
  },
  {
    id: 'media_interview', type: 'dilemma', minAge: 19, maxAge: 37, icon: '🎤',
    title: 'ראיון טלוויזיה',
    text: 'העיתונאי שואל על המאמן ועל החבר לקבוצה שלא משחק טוב.',
    options: [
      { emoji: '🔥', label: 'לדבר כנות', effects: { physical: 2, managerTrust: -16 } },
      { emoji: '🤐', label: 'תשובות דיפלומטיות', effects: { managerTrust: 8 } },
      { emoji: '🤝', label: 'לגבות את החבר', effects: { managerTrust: 4 } },
    ],
  },
  {
    id: 'locker_room_fight', type: 'dilemma', minAge: 18, maxAge: 36, icon: '🥊',
    title: 'ריב בחדר ההלבשה',
    text: 'חבר לקבוצה מאשים אותך שלא רצת אחרי כדור אבוד.',
    options: [
      { emoji: '🥊', label: 'לענות בצעקות', effects: { managerTrust: -14, physical: 3 } },
      { emoji: '🤝', label: 'להודות ולהתנצל', effects: { managerTrust: 10 } },
      { emoji: '🚶', label: 'לצאת מהחדר', effects: { managerTrust: -6 } },
    ],
  },
  {
    id: 'fan_expectations', type: 'dilemma', minAge: 20, maxAge: 38, icon: '📣',
    title: 'לחץ מהיציע',
    text: 'האוהדים מאוכזבים מהיכולת שלך. הם קוראים לך לעזוב.',
    options: [
      { emoji: '💪', label: 'להתעורר ולהוכיח', effects: { managerTrust: 8, injuryRisk: 8 } },
      { emoji: '🔇', label: 'להתעלם מהלחץ', effects: { managerTrust: -4, injuryRisk: -8 } },
      { emoji: '📦', label: 'לבקש מעבר', effects: { managerTrust: -10 }, forcesTransfer: true },
    ],
  },
  {
    id: 'comeback_timing', type: 'dilemma', minAge: 20, maxAge: 36, icon: '⏱️',
    title: 'חזרה מפציעה',
    text: 'אתה מרגיש מוכן לחזור, אבל הצוות הרפואי אומר עוד שבוע.',
    options: [
      { emoji: '⚡', label: 'לחזור עכשיו', effects: { managerTrust: 10, injuryRisk: 16 } },
      { emoji: '🛌', label: 'להקשיב לצוות', effects: { injuryRisk: -12, managerTrust: 4 } },
    ],
  },
  {
    id: 'retirement_whispers', type: 'dilemma', minAge: 33, maxAge: 40, icon: '📰',
    title: 'לחשי פרישה',
    text: 'העיתונות מתחילה לכתוב שהגיע הזמן לפרוש.',
    options: [
      { emoji: '💪', label: 'להוכיח שהם טועים', effects: { managerTrust: 6, injuryRisk: 6 } },
      { emoji: '🤐', label: 'להתעלם', effects: { managerTrust: -2 } },
      { emoji: '📝', label: 'להודיע על פרישה בסוף העונה', effects: { managerTrust: 8 } },
    ],
  },
  {
    id: 'charity_event', type: 'dilemma', minAge: 19, maxAge: 40, icon: '❤️',
    title: 'אירוע צדקה',
    text: 'מזמינים אותך לאירוע צדקה גדול ביום חופשי.',
    options: [
      { emoji: '❤️', label: 'להגיע ולתרום', effects: { managerTrust: 4 } },
      { emoji: '😴', label: 'לנוח בבית', effects: { injuryRisk: -8 } },
    ],
  },
  {
    id: 'new_position_offer', type: 'dilemma', minAge: 19, maxAge: 33, icon: '🔄',
    title: 'הצעת תפקיד חדשה',
    text: 'המאמן רוצה להציב אותך בעמדה שונה לגמרי ממה שאתה רגיל.',
    options: [
      { emoji: '🔄', label: 'לנסות את העמדה החדשה', effects: { managerTrust: 14, passing: 2, dribbling: -1 } },
      { emoji: '🧱', label: 'לסרב ולהישאר בעמדה שלך', effects: { managerTrust: -10, shooting: 2 } },
    ],
  },
  {
    id: 'family_pressure', type: 'dilemma', minAge: 20, maxAge: 36, icon: '🏠',
    title: 'לחץ מהבית',
    text: 'המשפחה רוצה שתעבור למועדון קרוב לבית, אבל אתה משחק טוב עכשיו.',
    options: [
      { emoji: '🏠', label: 'להקשיב למשפחה', effects: { managerTrust: -8 }, forcesTransfer: true },
      { emoji: '⚽', label: 'להישאר ולהסביר', effects: { managerTrust: 6 } },
    ],
  },

  // ---------------- EXTRA VARIETY ----------------
  {
    id: 'vr_training', type: 'tradeoff', minAge: 17, maxAge: 34, icon: '🥽',
    title: 'אימון VR',
    text: 'סטארט-אפ הביא משקפי VR שמדמה מצבי משחק. המאמן מסתייג.',
    options: [
      { emoji: '🥽', label: 'להתאמן עם המשקפי בלילות', effects: { passing: 3, shooting: 2, injuryRisk: -4, managerTrust: -6 } },
      { emoji: '🚫', label: 'להישאר באימונים הרגילים', effects: { managerTrust: 5 } },
      { emoji: '🤫', label: 'לנסות בחשאי ולספר רק אם יעבוד', effects: { dribbling: 2, passing: 2 }, note: 'סיכון: המאמן עלול לגלות' },
    ],
  },
  {
    id: 'martial_arts', type: 'tradeoff', minAge: 18, maxAge: 32, icon: '🥋',
    title: 'אימון אומנויות לחימה',
    text: 'מאמן אישי מציע קרב מגע לשיפור שיווי משקל ותגובה.',
    options: [
      { emoji: '🥋', label: 'להתאמן פעמיים בשבוע', effects: { physical: 3, defending: 2, injuryRisk: 12 } },
      { emoji: '🧘', label: 'רק תרגילי מודעות גוף', effects: { defending: 1, injuryRisk: -6 } },
      { emoji: '🙅', label: 'לוותר — יותר מדי סיכון', effects: { managerTrust: 4 } },
    ],
  },
  {
    id: 'personal_chef', type: 'tradeoff', minAge: 19, maxAge: 38, icon: '👨‍🍳',
    title: 'שף פרטי',
    text: 'שף פרטי מציע תפריט מותאם. יקר, אבל אתה אוכל מקצועי.',
    options: [
      { emoji: '👨‍🍳', label: 'לשכור אותו לכל העונה', effects: { physical: 4, injuryRisk: -10 }, note: 'עולה הון' },
      { emoji: '🍳', label: 'ללמוד לבשל לבד', effects: { physical: 2, managerTrust: 6 } },
      { emoji: '🍔', label: 'להמשיך כרגיל', effects: {} },
    ],
  },
  {
    id: 'sleep_science', type: 'tradeoff', minAge: 17, maxAge: 36, icon: '😴',
    title: 'מעבדת שינה',
    text: 'המועדון פתח חדר שינה מבוקר. הצוות רוצה שתישן שם לפני משחקים.',
    options: [
      { emoji: '😴', label: 'לישון במעבדה כל לילה לפני משחק', effects: { physical: 3, pace: 1, injuryRisk: -12 } },
      { emoji: '🏠', label: 'לישון בבית עם המשפחה', effects: { managerTrust: 4, injuryRisk: -2 } },
      { emoji: '🛌', label: 'נמלטים מזה — אתה לא ילד', effects: { managerTrust: -8, physical: 2 } },
    ],
  },
  {
    id: 'gambling_approach', type: 'dilemma', minAge: 19, maxAge: 34, icon: '🎰',
    title: 'הצעה מפתה',
    text: 'מישהו מהסביבה מציע לך "טיפ" על משחק. כסף קל, לכאורה לא קשור אליך.',
    options: [
      { emoji: '🚫', label: 'לסרב ולהתרחק', effects: { managerTrust: 4 } },
      { emoji: '🎰', label: 'להמר סכום קטן — רק פעם אחת', effects: { managerTrust: -10 }, queueConsequence: 'gambling_aftermath', delay: [1, 3] },
      { emoji: '🤫', label: 'לא להמר, אבל לא לספר', effects: { managerTrust: -2 } },
    ],
  },
  {
    id: 'social_media_post', type: 'dilemma', minAge: 17, maxAge: 33, icon: '📱',
    title: 'פוסט ויראלי',
    text: 'צילמת סרטון באימון שהמאמן לא יאהה. העוקבים ישתגעו.',
    options: [
      { emoji: '📱', label: 'לפרסם — חשיפה זה כוח', effects: { injuryRisk: -4, managerTrust: -22 }, queueConsequence: 'social_media_aftermath', delay: [1, 2] },
      { emoji: '🗑️', label: 'למחוק ולשכוח', effects: { managerTrust: 10 } },
      { emoji: '🤝', label: 'לשאול את המאמן קודם', effects: { managerTrust: 14 } },
    ],
  },
  {
    id: 'agent_switch', type: 'dilemma', minAge: 21, maxAge: 34, icon: '🔀',
    title: 'סוכן חדש',
    text: 'סוכן כוכב מציע לייצג אותך. הוא מבטיח חוזי ענק אבל דורש 15%.',
    options: [
      { emoji: '🔀', label: 'לעבור לסוכן החדש', effects: { physical: 2, managerTrust: -8 }, forcesTransfer: true },
      { emoji: '🤝', label: 'להישאר עם הסוכן הנוכחי', effects: { managerTrust: 6 } },
      { emoji: '🤷', label: 'לנהל את עצמך לבד', effects: { managerTrust: 4 } },
    ],
  },
  {
    id: 'derby_red_card', type: 'dilemma', minAge: 18, maxAge: 36, icon: '🟥',
    title: 'אחרי הכרטיס',
    text: 'הורחקת בדרבי אחרי ויכוח עם השופט. העיתונות בוערת.',
    options: [
      { emoji: '📢', label: 'לתקוף את השיפוט בפומבי', effects: { physical: 3, managerTrust: -16 }, queueConsequence: 'fa_scandal', delay: [1, 2] },
      { emoji: '🙇', label: 'להתנצל ולקחת אחריות', effects: { managerTrust: 12 } },
      { emoji: '🤐', label: 'לשתוק ולהמתין שיעבור', effects: { managerTrust: -2 } },
    ],
  },
  {
    id: 'captaincy_pressure', type: 'dilemma', minAge: 26, maxAge: 38, requires: { managerTrust: 60 }, icon: '🎖️',
    title: 'משבר סרן',
    text: 'אתה הסרן, אבל הקבוצה במשבר. האוהדים רוצים שתדבר בתקשורת נגד המאמן.',
    options: [
      { emoji: '📢', label: 'לדבר נגד המאמן', effects: { physical: 3, managerTrust: -30 }, queueConsequence: 'manager_revenge', delay: [1, 2] },
      { emoji: '🛡️', label: 'לגבות את המאמן בפומבי', effects: { managerTrust: 20 } },
      { emoji: '🤝', label: 'ליישב את זה בפנים', effects: { managerTrust: 10 } },
    ],
  },
  {
    id: 'comeback_from_injury', type: 'clutch', minAge: 20, maxAge: 36, icon: '🔥',
    title: 'חזרה מהספסל אחרי פציעה', relevantAbility: 'shooting', baseChance: 42,
    text: 'חזרת מפציעה ארוכה. המשחק הראשון, דקה 70, אתם בפיגור, והכדור מגיע אליך ברחבה.',
    options: [
      { emoji: '🔥', label: 'לנסות כל מה שלמדת בהיעדרך', modifier: -10, reward: { managerTrust: 14 }, failPenalty: { managerTrust: -8, injuryRisk: 10 } },
      { emoji: '🤝', label: 'למסור ולתת לאחרים לסיים', modifier: 15, reward: { managerTrust: 8 }, failPenalty: { managerTrust: -4 } },
      { emoji: '🛡️', label: 'לשחק בטוח ולצבור דקות', modifier: 30, reward: { managerTrust: 6 }, failPenalty: { managerTrust: -2 } },
    ],
  },
  {
    id: 'counter_attack', type: 'clutch', minAge: 17, maxAge: 34, icon: '⚡',
    positions: ['RW', 'LW', 'ST', 'CAM', 'CM'],
    title: 'מתפרצת', relevantAbility: 'pace', baseChance: 48,
    text: 'דקה 85, תיקו. כדור חוזר במרכז, שלושה על שניים.',
    options: [
      { emoji: '⚡', label: 'לזרז בעצמך ולסיים', modifier: -14, reward: { managerTrust: 12 }, failPenalty: { managerTrust: -8, injuryRisk: 8 } },
      { emoji: '📐', label: 'למסור לצד השני', modifier: 8, reward: { managerTrust: 10 }, failPenalty: { managerTrust: -6 } },
      { emoji: '⏱️', label: 'להאט ולשמור על התיקו', modifier: 50, reward: { managerTrust: 4 }, failPenalty: { managerTrust: -4 } },
    ],
  },
  {
    id: 'wall_free_kick', type: 'clutch', minAge: 18, maxAge: 38, icon: '🧱',
    positions: ['ST', 'RW', 'LW', 'CAM', 'CM', 'CDM', 'RB', 'LB'],
    title: 'חומה ושוער', relevantAbility: 'shooting', baseChance: 36,
    text: 'כדור חופשי 28 מטר. חומה של 5 שחקנים ושוער שמכסה טוב.',
    options: [
      { emoji: '🚀', label: 'לסובב מעל החומה לחיבורים', modifier: -18, reward: { managerTrust: 14 }, failPenalty: { managerTrust: -4 } },
      { emoji: '🎯', label: 'לבעוט חזק מתחת לקפיצה', modifier: -4, reward: { managerTrust: 8 }, failPenalty: { managerTrust: -6 } },
      { emoji: '🤝', label: 'למסור רוחב למישהו פנוי', modifier: 12, reward: { managerTrust: 6 }, failPenalty: { managerTrust: -3 } },
    ],
  },
  {
    id: 'penalty_save_gk', type: 'clutch', minAge: 16, maxAge: 40, icon: '🧤',
    positions: ['GK'],
    title: 'פנדל נגדך', relevantAbility: 'defending', baseChance: 30,
    text: 'דקה 90, פנדל נגדך. קריאה אחת יכולה להציל את הנקודות.',
    options: [
      { emoji: '🤚', label: 'לזנק שמאלה גבוה', modifier: -10, reward: { managerTrust: 16 }, failPenalty: { managerTrust: -6 } },
      { emoji: '🤚', label: 'לזנק ימינה נמוך', modifier: -10, reward: { managerTrust: 16 }, failPenalty: { managerTrust: -6 } },
      { emoji: '🧱', label: 'להישאר במרכז ולקרוא את הבלאף', modifier: 5, reward: { managerTrust: 18 }, failPenalty: { managerTrust: -10 } },
    ],
  },
  {
    id: 'cross_header', type: 'clutch', minAge: 17, maxAge: 36, icon: '🪽',
    positions: ['ST', 'RW', 'LW', 'CAM', 'CM'],
    title: 'כדור עומק לרחבה', relevantAbility: 'physical', baseChance: 40,
    text: 'דקה 80, המגן עולה בכדור עומק לרחבה. אתה לבד מול הבלם בגובה.',
    options: [
      { emoji: '💥', label: 'נגיחה חזקה לחיבורים', modifier: -12, reward: { managerTrust: 12 }, failPenalty: { managerTrust: -6 } },
      { emoji: '🎯', label: 'הסטה רכה לפינה', modifier: 4, reward: { managerTrust: 9 }, failPenalty: { managerTrust: -4 } },
      { emoji: '↩️', label: 'להרגיע ולמסור הצידה', modifier: 20, reward: { managerTrust: 5 }, failPenalty: { managerTrust: -3 } },
    ],
  },
  {
    id: 'through_ball_run', type: 'clutch', minAge: 17, maxAge: 34, icon: '💨',
    positions: ['ST', 'RW', 'LW', 'CAM'],
    title: 'מסירה לעומק', relevantAbility: 'pace', baseChance: 50,
    text: 'הקשר שולח אותך לבד מאחורי ההגנה. הבלם רודף אחריך.',
    options: [
      { emoji: '⚡', label: 'לזרז ולפרוץ לבד', modifier: -10, reward: { managerTrust: 12 }, failPenalty: { managerTrust: -8 } },
      { emoji: '🤸', label: 'לעצור ולדרך פנימה', modifier: 6, reward: { managerTrust: 8 }, failPenalty: { managerTrust: -5 } },
      { emoji: '📐', label: 'למסור רוחב לחבר', modifier: 14, reward: { managerTrust: 7 }, failPenalty: { managerTrust: -4 } },
    ],
  },
  {
    id: 'tight_angle_shot', type: 'clutch', minAge: 18, maxAge: 36, icon: '🎯',
    positions: ['ST', 'RW', 'LW'],
    title: 'זווית סגורה', relevantAbility: 'shooting', baseChance: 32,
    text: 'דקה 85, יצאת מהזווית הצרה. השוער מכסה את כל השער.',
    options: [
      { emoji: '🚀', label: 'בעיטה חזקה לפינה הקרובה', modifier: -16, reward: { managerTrust: 14 }, failPenalty: { managerTrust: -5 } },
      { emoji: '🎭', label: 'שפריץ מעל השוער', modifier: -8, reward: { managerTrust: 12 }, failPenalty: { managerTrust: -8 } },
      { emoji: '🤝', label: 'מסירה אחורה לקשר', modifier: 25, reward: { managerTrust: 6 }, failPenalty: { managerTrust: -3 } },
    ],
  },
  {
    id: 'rebound_chance', type: 'clutch', minAge: 16, maxAge: 38, icon: '💥',
    positions: ['ST', 'RW', 'LW', 'CAM', 'CM', 'CDM', 'CB'],
    title: 'כדור חוזר', relevantAbility: 'shooting', baseChance: 55,
    text: 'הבעיטה הראשונה נהדפה. הכדור נוחת לידך, השוער על הדשא.',
    options: [
      { emoji: '⚡', label: 'בעיטה מהירה לשער הפתוח', modifier: -6, reward: { managerTrust: 10 }, failPenalty: { managerTrust: -6 } },
      { emoji: '🤸', label: 'דריבל מעל השוער', modifier: -14, reward: { managerTrust: 14 }, failPenalty: { managerTrust: -10 } },
      { emoji: '🛡️', label: 'להרחיק לקרן ולוותר', modifier: 50, reward: {}, failPenalty: { managerTrust: -4 } },
    ],
  },
  {
    id: 'defensive_block', type: 'clutch', minAge: 16, maxAge: 38, icon: '🛡️',
    positions: ['CB', 'CDM', 'RB', 'LB'],
    title: 'חסימה ברחבה', relevantAbility: 'defending', baseChance: 52,
    text: 'דקה 88, בעיטה חזקה לרחבה. אתה על קו השער.',
    options: [
      { emoji: '🦵', label: 'לזנק ולחסום ברגל', modifier: -12, reward: { managerTrust: 14 }, failPenalty: { managerTrust: -10, injuryRisk: 8 } },
      { emoji: '🧱', label: 'לחסום עם הגוף', modifier: 0, reward: { managerTrust: 10 }, failPenalty: { managerTrust: -8, injuryRisk: 12 } },
      { emoji: '🤚', label: 'להרחיק ביד לקרן', modifier: 30, reward: { managerTrust: -2 }, failPenalty: { managerTrust: -4 }, note: 'סכנת פנדל' },
    ],
  },
  {
    id: 'switch_play', type: 'clutch', minAge: 18, maxAge: 38, icon: '🔄',
    positions: ['CM', 'CAM', 'CDM', 'RB', 'LB'],
    title: 'החלפת צד', relevantAbility: 'passing', baseChance: 48,
    text: 'דקה 70, הצד הרחוק פתוח. מסירה ארוכה יכולה לפרוץ את המשחק.',
    options: [
      { emoji: '🌍', label: 'מסירה ארוכה לצד השני', modifier: -10, reward: { managerTrust: 12 }, failPenalty: { managerTrust: -6 } },
      { emoji: '📐', label: 'מסירה קצרה בטוחה', modifier: 20, reward: { managerTrust: 6 }, failPenalty: { managerTrust: -3 } },
      { emoji: '🤸', label: 'לדרך קדימה ולפרוץ', modifier: -4, reward: { managerTrust: 9 }, failPenalty: { managerTrust: -7 } },
    ],
  },
  {
    id: 'press_intercept', type: 'clutch', minAge: 17, maxAge: 32, icon: '⚡',
    positions: ['CM', 'CDM', 'RW', 'LW', 'ST'],
    title: 'לחץ גבוה', relevantAbility: 'pace', baseChance: 42,
    text: 'דקה 75, הבלם שלהם מתחת ללחץ. מסירה קצרה לידך.',
    options: [
      { emoji: '⚡', label: 'לזנק ולחתוך את המסירה', modifier: -14, reward: { managerTrust: 14 }, failPenalty: { managerTrust: -8 } },
      { emoji: '🛡️', label: 'לחכות ולקרוא את המסירה', modifier: 6, reward: { managerTrust: 9 }, failPenalty: { managerTrust: -5 } },
      { emoji: '🚶', label: 'לסגת ולשמור עמדה', modifier: 40, reward: { managerTrust: 3 }, failPenalty: { managerTrust: -3 } },
    ],
  },
  {
    id: 'volley_chance', type: 'clutch', minAge: 18, maxAge: 35, icon: '🚀',
    positions: ['ST', 'RW', 'LW', 'CAM', 'CM'],
    title: 'כדור נשלח לרחבה', relevantAbility: 'shooting', baseChance: 28,
    text: 'דקה 82, הגבהה נכנסת. אתה במרחק נגיחה, הכדור באוויר.',
    options: [
      { emoji: '🚀', label: 'יעף מעל השוער', modifier: -20, reward: { managerTrust: 16 }, failPenalty: { managerTrust: -4 } },
      { emoji: '🎯', label: 'נגיחה מבוקרת לפינה', modifier: -8, reward: { managerTrust: 12 }, failPenalty: { managerTrust: -6 } },
      { emoji: '🤸', label: 'עצירה ובעיטה מהרצפה', modifier: 12, reward: { managerTrust: 7 }, failPenalty: { managerTrust: -4 } },
    ],
  },
  {
    id: 'doping_test', type: 'dilemma', minAge: 19, maxAge: 35, icon: '🧪',
    title: 'בדיקת סמים',
    text: 'בדיקה אקראית אחרי משחק. לקחת תוסף שלא דיווחת.',
    options: [
      { emoji: '🧪', label: 'לשתף פעולה ולקוות שיעבור', effects: { managerTrust: -14 }, queueConsequence: 'doping_aftermath', delay: [1, 2] },
      { emoji: '🏃', label: 'לנסות לדחות את הבדיקה', effects: { managerTrust: -10 }, queueConsequence: 'doping_aftermath', delay: [1, 1] },
      { emoji: '✅', label: 'להודות מראש לרופא הקבוצה', effects: { managerTrust: -6, injuryRisk: -4 } },
    ],
  },
  {
    id: 'fan_idol', type: 'dilemma', minAge: 22, maxAge: 38, requires: {}, icon: '⭐',
    title: 'אליל האוהדים',
    text: 'אוהד צעיר חולה במחלה קשה מבקש לפגוש אותך. המשחק מחר.',
    options: [
      { emoji: '❤️', label: 'להגיע ולהישאר שעה', effects: { managerTrust: -4, injuryRisk: -4 } },
      { emoji: '📹', label: 'לשלח סרטון אישי', effects: { managerTrust: 6 } },
      { emoji: '⚽', label: 'להתרכז במשחק', effects: { managerTrust: 8 } },
    ],
  },
  {
    id: 'contract_year', type: 'dilemma', minAge: 24, maxAge: 36, icon: '📈',
    title: 'שנת חוזה',
    text: 'נגמר החוזה בסוף העונה. הסוכן אומר: "תשחק את עצמך, לא תתחרט".',
    options: [
      { emoji: '🔥', label: 'לדחוף את עצמך חזק בכל משחק', effects: { managerTrust: -8, injuryRisk: 14, shooting: 3 } },
      { emoji: '🤝', label: 'לשחק קבוצתית ולחכות הצעה', effects: { managerTrust: 10 } },
      { emoji: '📝', label: 'לחתום עכשיו על הארכה', effects: { managerTrust: 14 } },
    ],
  },

  // ---------------- CONSEQUENCE (triggered only) ----------------
  {
    id: 'bar_aftermath', type: 'consequence', icon: '📰',
    variants: [
      { weight: 0.55, title: 'התמונה שדלפה', text: 'תמונה מאותו ערב הגיעה לעיתונות.', effects: { managerTrust: -14 } },
      { weight: 0.45, title: 'הערב שבנה קבוצה', text: 'הערב ההוא הפך אתכם לחבורה. המאמן ראה את זה על המגרש.', effects: { managerTrust: 12 } },
    ],
  },
  {
    id: 'chronic_knee', type: 'consequence', icon: '🦴',
    title: 'הברך חוזרת', text: 'הפציעה שהתעלמת ממנה חזרה, והפעם רצינית.',
    effects: { injuryRisk: 20 }, forcesInjury: { severity: 'major' },
  },
  {
    id: 'manager_revenge', type: 'consequence', icon: '😤',
    title: 'פנים מוכרות', text: 'המאמן שביקרת מונה במועדון שרצה לחתום איתך. ההצעה ירדה מהשולחן.',
    effects: {}, blocksTransferThisSeason: true,
  },
  {
    id: 'holdout_aftermath', type: 'consequence', icon: '⚖️',
    variants: [
      { weight: 0.5, title: 'הימור שהשתלם', text: 'הלחץ עבד — קיבלת חוזה חדש ומעמד של כוכב.', effects: { managerTrust: 10 } },
      { weight: 0.5, title: 'הוקפאת', text: 'המועדון הוציא אותך מהסגל עד שתחתום.', effects: { managerTrust: -28 } },
    ],
  },
  {
    id: 'gambling_aftermath', type: 'consequence', icon: '🎰',
    variants: [
      { weight: 0.4, title: 'עבר בשקט', text: 'אף אחד לא ידע. אבל אתה יודע, וזה מכרסם.', effects: { managerTrust: -6 } },
      { weight: 0.6, title: 'הסיפור התפוצץ', text: 'ההימור הגיע לתקשורת. המועדון זועם.', effects: { managerTrust: -20 } },
    ],
  },
  {
    id: 'social_media_aftermath', type: 'consequence', icon: '📱',
    variants: [
      { weight: 0.55, title: 'הפוסט הדהד', text: 'הסרטון הפך ויראלי. המאמן זועם אבל החשיפה עצומה.', effects: { managerTrust: -16 } },
      { weight: 0.45, title: 'הורדת סרטון', text: 'המועדון דרש למחוק. נאלצת להתנצל פומבית.', effects: { managerTrust: -8 } },
    ],
  },
  {
    id: 'fa_scandal', type: 'consequence', icon: '⚖️',
    title: 'הרחקה מההתאחדות', text: 'ההתאחדות פתחה בהליך משמעתי אחרי הדיבורים נגד השיפוט.',
    effects: { managerTrust: -8 }, blocksTransferThisSeason: true,
  },
  {
    id: 'doping_aftermath', type: 'consequence', icon: '🚫',
    variants: [
      { weight: 0.3, title: 'נקי', text: 'הבדיקה יצאה נקייה — התוסף לא היה ברשימה. אבל הסיפור דלף.', effects: {} },
      { weight: 0.7, title: 'הרשעה', text: 'הבדיקה הייתה חיובית. הרחקה ארוכה וקריירה בסכנה.', effects: { managerTrust: -20 }, forcesInjury: { severity: 'major' } },
    ],
  },
];

export const CONSEQUENCE_CARDS = ['bar_aftermath', 'chronic_knee', 'manager_revenge', 'holdout_aftermath', 'gambling_aftermath', 'social_media_aftermath', 'fa_scandal', 'doping_aftermath'];
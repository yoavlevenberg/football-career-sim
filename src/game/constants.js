// Game constants for Football Career Simulator (Stage 1)

export const ABILITY_KEYS = ['shooting', 'dribbling', 'passing', 'defending', 'physical', 'pace'];

export const ABILITY_LABELS = {
  shooting: 'בעיטה',
  dribbling: 'דריבל',
  passing: 'מסירה',
  defending: 'הגנה',
  physical: 'פיזיות',
  pace: 'מהירות',
};

// Position codes used internally
export const POSITIONS = ['GK', 'ST', 'RW', 'LW', 'CAM', 'CM', 'CDM', 'RB', 'LB', 'CB'];

export const POSITION_LABELS = {
  GK: 'שוער',
  ST: 'חלוץ מרכזי',
  RW: 'כנף ימני',
  LW: 'כנף שמאלי',
  CAM: 'קשר התקפי',
  CM: 'קשר מרכזי',
  CDM: 'קשר אחורי',
  RB: 'מגן ימני',
  LB: 'מגן שמאלי',
  CB: 'בלם',
};

export const POSITION_DESC = {
  GK: 'הגנה ופיזיות קובעות. הקריירה הארוכה ביותר במשחק.',
  ST: 'בעיטה היא הכול, והיא מחזיקה עד גיל 31. השיא סביב 29 עד 30.',
  RW: 'מהירות ודריבל, ושניהם יורדים מוקדם. שווה לפתח גם מסירה ובעיטה.',
  LW: 'מהירות ודריבל, ושניהם יורדים מוקדם. שווה לפתח גם מסירה ובעיטה.',
  CAM: 'מסירה היא הכלי העיקרי, והיא יורדת אחרונה. קריירה ארוכה ויציבה.',
  CM: 'קצת מהכול, עם מסירה בראש. קריירה ארוכה.',
  CDM: 'הגנה ומסירה, ששתיהן נשמרות עד גיל מאוחר.',
  RB: 'מהירות חשובה ויורדת ראשונה, אבל ההגנה מפצה.',
  LB: 'מהירות חשובה ויורדת ראשונה, אבל ההגנה מפצה.',
  CB: 'הגנה ופיזיות, שמחזיקות הכי הרבה זמן. הקריירה הארוכה מבין שחקני השדה.',
};

export const POSITION_WEIGHTS = {
  GK:  { shooting: 0.04, dribbling: 0.05, passing: 0.14, defending: 0.42, physical: 0.25, pace: 0.10 },
  ST:  { shooting: 0.38, dribbling: 0.14, passing: 0.07, defending: 0.03, physical: 0.22, pace: 0.16 },
  RW:  { shooting: 0.20, dribbling: 0.30, passing: 0.15, defending: 0.03, physical: 0.06, pace: 0.26 },
  LW:  { shooting: 0.20, dribbling: 0.30, passing: 0.15, defending: 0.03, physical: 0.06, pace: 0.26 },
  CAM: { shooting: 0.19, dribbling: 0.24, passing: 0.34, defending: 0.06, physical: 0.11, pace: 0.06 },
  CM:  { shooting: 0.10, dribbling: 0.14, passing: 0.29, defending: 0.19, physical: 0.18, pace: 0.10 },
  CDM: { shooting: 0.05, dribbling: 0.07, passing: 0.23, defending: 0.32, physical: 0.25, pace: 0.08 },
  RB:  { shooting: 0.04, dribbling: 0.14, passing: 0.16, defending: 0.24, physical: 0.15, pace: 0.27 },
  LB:  { shooting: 0.04, dribbling: 0.14, passing: 0.16, defending: 0.24, physical: 0.15, pace: 0.27 },
  CB:  { shooting: 0.04, dribbling: 0.05, passing: 0.11, defending: 0.37, physical: 0.28, pace: 0.15 },
};

// Positions that can't realistically chase goal/assist titles.
export const DEFENSIVE_POSITIONS = ['CB', 'CDM', 'RB', 'LB'];

// Peak age and annual decline after peak.
// Peaks sit in the late 20s / early 30s so that the significant drop-off lands
// after 32 rather than at 27. The ORDER matters more than the absolute values:
// pace goes first, passing last, which is what makes a winger's career shorter
// than a centre back's.
export const PEAK_AGE = { pace: 29, dribbling: 28, physical: 29, shooting: 31, defending: 32, passing: 33 };
export const ANNUAL_DECLINE = { pace: 2.5, dribbling: 1.5, physical: 1.2, shooting: 0.6, defending: 0.4, passing: 0.2 };

export const BASE_GOALS =   { GK: 0,  ST: 18, RW: 10, LW: 10, CAM: 9, CM: 7, CDM: 3, RB: 2, LB: 2, CB: 3 };
export const BASE_ASSISTS = { GK: 1,  ST: 5,  RW: 11, LW: 11, CAM: 13, CM: 9, CDM: 6, RB: 7, LB: 7, CB: 1 };

export const SEASON_MATCHES = 38;

// Seven tiers, so every league gets its own rung instead of sharing one.
// 1 elite | 2 strong European | 3 solid top-5 league | 4 lower top-5 league
// 5 Championship | 6 Ligat HaAl | 7 Liga Leumit (where the career starts)
export const TIER_MOD = { 1: 1.15, 2: 1.05, 3: 0.95, 4: 0.84, 5: 0.72, 6: 0.60, 7: 0.50 };
export const TIER_NAMES = {
  1: 'עלית אירופאית',
  2: 'צמרת אירופה',
  3: 'ליגה בכירה',
  4: 'אמצע ליגה בכירה',
  5: 'ליגה שנייה אירופאית',
  6: 'ליגה לאומית בכירה',
  7: 'ליגה לאומית משנית',
};

export const CLUBS = [
  // ---- Premier League (England, 1st) ----
  { name: "ליברפול", country: "England", league: "Premier League", tier: 1, prestige: 95, clubAvgOvr: 84, logo: "https://r2.thesportsdb.com/images/media/team/badge/kfaher1737969724.png" },
  { name: "מנצ'סטר סיטי", country: "England", league: "Premier League", tier: 1, prestige: 95, clubAvgOvr: 84, logo: "https://r2.thesportsdb.com/images/media/team/badge/vwpvry1467462651.png" },
  { name: "ארסנל", country: "England", league: "Premier League", tier: 1, prestige: 93, clubAvgOvr: 82, logo: "https://r2.thesportsdb.com/images/media/team/badge/uyhbfe1612467038.png" },
  { name: "צ'לסי", country: "England", league: "Premier League", tier: 2, prestige: 87, clubAvgOvr: 80, logo: "https://r2.thesportsdb.com/images/media/team/badge/pbf4ul1782638263.png" },
  { name: "מנצ'סטר יונייטד", country: "England", league: "Premier League", tier: 2, prestige: 85, clubAvgOvr: 78, logo: "https://r2.thesportsdb.com/images/media/team/badge/xzqdr11517660252.png" },
  { name: "טוטנהאם", country: "England", league: "Premier League", tier: 2, prestige: 81, clubAvgOvr: 76, logo: "https://r2.thesportsdb.com/images/media/team/badge/dfyfhl1604094109.png" },
  { name: "ניוקאסל", country: "England", league: "Premier League", tier: 2, prestige: 79, clubAvgOvr: 76, logo: "https://r2.thesportsdb.com/images/media/team/badge/lhwuiz1621593302.png" },
  { name: "אסטון וילה", country: "England", league: "Premier League", tier: 2, prestige: 76, clubAvgOvr: 74, logo: "https://r2.thesportsdb.com/images/media/team/badge/cgvxt61785930389.png" },
  { name: "ברייטון", country: "England", league: "Premier League", tier: 3, prestige: 71, clubAvgOvr: 72, logo: "https://r2.thesportsdb.com/images/media/team/badge/ywypts1448810904.png" },
  { name: "נוטינגהאם פורסט", country: "England", league: "Premier League", tier: 3, prestige: 69, clubAvgOvr: 70, logo: null },
  { name: "קריסטל פאלאס", country: "England", league: "Premier League", tier: 3, prestige: 68, clubAvgOvr: 70, logo: "https://r2.thesportsdb.com/images/media/team/badge/ia6i3m1656014992.png" },
  { name: "ברנטפורד", country: "England", league: "Premier League", tier: 3, prestige: 66, clubAvgOvr: 69, logo: "https://r2.thesportsdb.com/images/media/team/badge/grv1aw1546453779.png" },
  { name: "בורנמות'", country: "England", league: "Premier League", tier: 3, prestige: 66, clubAvgOvr: 69, logo: "https://r2.thesportsdb.com/images/media/team/badge/y08nak1534071116.png" },
  { name: "פולהאם", country: "England", league: "Premier League", tier: 3, prestige: 66, clubAvgOvr: 69, logo: "https://r2.thesportsdb.com/images/media/team/badge/xwwvyt1448811086.png" },
  { name: "אברטון", country: "England", league: "Premier League", tier: 3, prestige: 69, clubAvgOvr: 70, logo: "https://r2.thesportsdb.com/images/media/team/badge/eqayrf1523184794.png" },
  { name: "וסטהאם", country: "England", league: "Premier League", tier: 3, prestige: 69, clubAvgOvr: 70, logo: "https://r2.thesportsdb.com/images/media/team/badge/yutyxs1467459956.png" },
  { name: "וולבס", country: "England", league: "Premier League", tier: 4, prestige: 64, clubAvgOvr: 68, logo: "https://r2.thesportsdb.com/images/media/team/badge/u9qr031621593327.png" },
  { name: "ברנלי", country: "England", league: "Premier League", tier: 4, prestige: 60, clubAvgOvr: 66, logo: "https://r2.thesportsdb.com/images/media/team/badge/ql7nl31686893820.png" },
  { name: "לידס יונייטד", country: "England", league: "Premier League", tier: 4, prestige: 64, clubAvgOvr: 68, logo: "https://r2.thesportsdb.com/images/media/team/badge/jcgrml1756649030.png" },
  { name: "סנדרלנד", country: "England", league: "Premier League", tier: 4, prestige: 61, clubAvgOvr: 66, logo: "https://r2.thesportsdb.com/images/media/team/badge/tprtus1448813498.png" },
  // ---- Championship (England, 2nd) ----
  { name: "לסטר סיטי", country: "England", league: "Championship", tier: 5, prestige: 55, clubAvgOvr: 64, logo: "https://r2.thesportsdb.com/images/media/team/badge/xtxwtu1448813356.png" },
  { name: "סאות'המפטון", country: "England", league: "Championship", tier: 5, prestige: 54, clubAvgOvr: 63, logo: "https://r2.thesportsdb.com/images/media/team/badge/ggqtd01621593274.png" },
  { name: "איפסוויץ'", country: "England", league: "Championship", tier: 5, prestige: 52, clubAvgOvr: 62, logo: "https://r2.thesportsdb.com/images/media/team/badge/mdj1ey1634670785.png" },
  { name: "שפילד יונייטד", country: "England", league: "Championship", tier: 5, prestige: 51, clubAvgOvr: 62, logo: "https://r2.thesportsdb.com/images/media/team/badge/w7f8pj1672950689.png" },
  { name: "וסט ברום", country: "England", league: "Championship", tier: 5, prestige: 51, clubAvgOvr: 62, logo: "https://r2.thesportsdb.com/images/media/team/badge/rsvuxw1448813527.png" },
  { name: "מידלסברו", country: "England", league: "Championship", tier: 5, prestige: 50, clubAvgOvr: 61, logo: "https://r2.thesportsdb.com/images/media/team/badge/advjg71780068902.png" },
  { name: "נוריץ' סיטי", country: "England", league: "Championship", tier: 5, prestige: 50, clubAvgOvr: 61, logo: "https://r2.thesportsdb.com/images/media/team/badge/pabczm1679951464.png" },
  { name: "קובנטרי", country: "England", league: "Championship", tier: 5, prestige: 49, clubAvgOvr: 60, logo: "https://r2.thesportsdb.com/images/media/team/badge/uxyqys1424033798.png" },
  { name: "ווטפורד", country: "England", league: "Championship", tier: 5, prestige: 49, clubAvgOvr: 60, logo: "https://r2.thesportsdb.com/images/media/team/badge/rsuswy1448813519.png" },
  { name: "בריסטול סיטי", country: "England", league: "Championship", tier: 5, prestige: 48, clubAvgOvr: 60, logo: "https://r2.thesportsdb.com/images/media/team/badge/0ejxwz1601721013.png" },
  { name: "מילוול", country: "England", league: "Championship", tier: 5, prestige: 47, clubAvgOvr: 60, logo: "https://r2.thesportsdb.com/images/media/team/badge/5p1z5k1537208888.png" },
  { name: "סוונסי", country: "England", league: "Championship", tier: 5, prestige: 48, clubAvgOvr: 60, logo: "https://r2.thesportsdb.com/images/media/team/badge/474rco1686920744.png" },
  { name: "בלקברן", country: "England", league: "Championship", tier: 5, prestige: 47, clubAvgOvr: 60, logo: "https://r2.thesportsdb.com/images/media/team/badge/rvryut1448810814.png" },
  { name: "פרסטון", country: "England", league: "Championship", tier: 5, prestige: 46, clubAvgOvr: 59, logo: "https://r2.thesportsdb.com/images/media/team/badge/wqtwvw1448811512.png" },
  { name: "סטוק סיטי", country: "England", league: "Championship", tier: 5, prestige: 48, clubAvgOvr: 60, logo: "https://r2.thesportsdb.com/images/media/team/badge/lz89v21781718914.png" },
  { name: "האל סיטי", country: "England", league: "Championship", tier: 5, prestige: 46, clubAvgOvr: 59, logo: "https://r2.thesportsdb.com/images/media/team/badge/fbqqda1601726113.png" },
  { name: "דרבי קאונטי", country: "England", league: "Championship", tier: 5, prestige: 48, clubAvgOvr: 60, logo: "https://r2.thesportsdb.com/images/media/team/badge/jioo4z1557155744.png" },
  { name: "קווינס פארק ריינג'רס", country: "England", league: "Championship", tier: 5, prestige: 47, clubAvgOvr: 60, logo: "https://r2.thesportsdb.com/images/media/team/badge/l4qscx1601721022.png" },
  { name: "שפילד וונסדיי", country: "England", league: "Championship", tier: 5, prestige: 47, clubAvgOvr: 60, logo: "https://r2.thesportsdb.com/images/media/team/badge/m3km7p1781284189.png" },
  { name: "פורטסמות'", country: "England", league: "Championship", tier: 5, prestige: 46, clubAvgOvr: 59, logo: "https://r2.thesportsdb.com/images/media/team/badge/j13pfe1601726274.png" },
  { name: "אוקספורד", country: "England", league: "Championship", tier: 5, prestige: 44, clubAvgOvr: 58, logo: "https://r2.thesportsdb.com/images/media/team/badge/hgpm6u1781718489.png" },
  { name: "צ'רלטון", country: "England", league: "Championship", tier: 5, prestige: 45, clubAvgOvr: 58, logo: "https://r2.thesportsdb.com/images/media/team/badge/o08wvi1635872307.png" },
  { name: "ברמינגהאם", country: "England", league: "Championship", tier: 5, prestige: 48, clubAvgOvr: 60, logo: "https://r2.thesportsdb.com/images/media/team/badge/wufs551672950865.png" },
  { name: "רקסהאם", country: "England", league: "Championship", tier: 5, prestige: 43, clubAvgOvr: 58, logo: "https://r2.thesportsdb.com/images/media/team/badge/ezpymt1675092551.png" },
  // ---- La Liga (Spain) ----
  { name: "ריאל מדריד", country: "Spain", league: "La Liga", tier: 1, prestige: 97, clubAvgOvr: 84, logo: "https://r2.thesportsdb.com/images/media/team/badge/vwvwrw1473502969.png" },
  { name: "ברצלונה", country: "Spain", league: "La Liga", tier: 1, prestige: 95, clubAvgOvr: 84, logo: "https://r2.thesportsdb.com/images/media/team/badge/wq9sir1639406443.png" },
  { name: "אתלטיקו מדריד", country: "Spain", league: "La Liga", tier: 2, prestige: 86, clubAvgOvr: 79, logo: "https://r2.thesportsdb.com/images/media/team/badge/0ulh3q1719984315.png" },
  { name: "אתלטיק בילבאו", country: "Spain", league: "La Liga", tier: 2, prestige: 76, clubAvgOvr: 74, logo: "https://r2.thesportsdb.com/images/media/team/badge/68w7fe1639408210.png" },
  { name: "ויאריאל", country: "Spain", league: "La Liga", tier: 3, prestige: 74, clubAvgOvr: 73, logo: "https://r2.thesportsdb.com/images/media/team/badge/vrypqy1473503073.png" },
  { name: "ריאל בטיס", country: "Spain", league: "La Liga", tier: 3, prestige: 72, clubAvgOvr: 72, logo: "https://r2.thesportsdb.com/images/media/team/badge/2oqulv1663245386.png" },
  { name: "ריאל סוסיאדד", country: "Spain", league: "La Liga", tier: 3, prestige: 72, clubAvgOvr: 72, logo: "https://r2.thesportsdb.com/images/media/team/badge/vptvpr1473502986.png" },
  { name: "סביליה", country: "Spain", league: "La Liga", tier: 3, prestige: 73, clubAvgOvr: 72, logo: "https://r2.thesportsdb.com/images/media/team/badge/vpsqqx1473502977.png" },
  { name: "ולנסיה", country: "Spain", league: "La Liga", tier: 3, prestige: 72, clubAvgOvr: 72, logo: "https://r2.thesportsdb.com/images/media/team/badge/dm8l6o1655594864.png" },
  { name: "סלטה ויגו", country: "Spain", league: "La Liga", tier: 4, prestige: 64, clubAvgOvr: 68, logo: "https://r2.thesportsdb.com/images/media/team/badge/xfjtku1690436219.png" },
  { name: "ג'ירונה", country: "Spain", league: "La Liga", tier: 4, prestige: 62, clubAvgOvr: 67, logo: "https://r2.thesportsdb.com/images/media/team/badge/kfu7zu1659897499.png" },
  { name: "ראיו ואייקאנו", country: "Spain", league: "La Liga", tier: 4, prestige: 61, clubAvgOvr: 66, logo: "https://r2.thesportsdb.com/images/media/team/badge/nzhu941655595465.png" },
  { name: "אוססונה", country: "Spain", league: "La Liga", tier: 4, prestige: 62, clubAvgOvr: 67, logo: "https://r2.thesportsdb.com/images/media/team/badge/rvspvt1473502960.png" },
  { name: "חטאפה", country: "Spain", league: "La Liga", tier: 4, prestige: 60, clubAvgOvr: 66, logo: "https://r2.thesportsdb.com/images/media/team/badge/eyh2891655594452.png" },
  { name: "אספניול", country: "Spain", league: "La Liga", tier: 4, prestige: 64, clubAvgOvr: 68, logo: "https://r2.thesportsdb.com/images/media/team/badge/867nzz1681703222.png" },
  { name: "מיורקה", country: "Spain", league: "La Liga", tier: 4, prestige: 61, clubAvgOvr: 66, logo: "https://r2.thesportsdb.com/images/media/team/badge/ssptsx1473503730.png" },
  { name: "אלאבס", country: "Spain", league: "La Liga", tier: 4, prestige: 60, clubAvgOvr: 66, logo: "https://r2.thesportsdb.com/images/media/team/badge/mfn99h1734673842.png" },
  { name: "אלצ'ה", country: "Spain", league: "La Liga", tier: 4, prestige: 58, clubAvgOvr: 65, logo: "https://r2.thesportsdb.com/images/media/team/badge/e4vaw51655594332.png" },
  { name: "לבאנטה", country: "Spain", league: "La Liga", tier: 4, prestige: 58, clubAvgOvr: 65, logo: "https://r2.thesportsdb.com/images/media/team/badge/xwtxsx1473503739.png" },
  { name: "אוביידו", country: "Spain", league: "La Liga", tier: 4, prestige: 58, clubAvgOvr: 65, logo: "https://r2.thesportsdb.com/images/media/team/badge/yuwqus1447590681.png" },
  // ---- Serie A (Italy) ----
  { name: "אינטר", country: "Italy", league: "Serie A", tier: 1, prestige: 90, clubAvgOvr: 81, logo: "https://r2.thesportsdb.com/images/media/team/badge/ryhu6d1617113103.png" },
  { name: "נאפולי", country: "Italy", league: "Serie A", tier: 2, prestige: 85, clubAvgOvr: 78, logo: "https://r2.thesportsdb.com/images/media/team/badge/l8qyxv1742982541.png" },
  { name: "מילאן", country: "Italy", league: "Serie A", tier: 2, prestige: 88, clubAvgOvr: 80, logo: "https://r2.thesportsdb.com/images/media/team/badge/wvspur1448806617.png" },
  { name: "יובנטוס", country: "Italy", league: "Serie A", tier: 2, prestige: 89, clubAvgOvr: 80, logo: "https://r2.thesportsdb.com/images/media/team/badge/uxf0gr1742983727.png" },
  { name: "אטאלנטה", country: "Italy", league: "Serie A", tier: 2, prestige: 78, clubAvgOvr: 75, logo: "https://r2.thesportsdb.com/images/media/team/badge/qix5ku1780561327.png" },
  { name: "רומא", country: "Italy", league: "Serie A", tier: 2, prestige: 79, clubAvgOvr: 76, logo: "https://r2.thesportsdb.com/images/media/team/badge/jwro2s1760820674.png" },
  { name: "לאציו", country: "Italy", league: "Serie A", tier: 2, prestige: 76, clubAvgOvr: 74, logo: "https://r2.thesportsdb.com/images/media/team/badge/rwqyvs1448806608.png" },
  { name: "פיורנטינה", country: "Italy", league: "Serie A", tier: 3, prestige: 72, clubAvgOvr: 72, logo: "https://r2.thesportsdb.com/images/media/team/badge/hc8nhu1656098030.png" },
  { name: "בולוניה", country: "Italy", league: "Serie A", tier: 3, prestige: 68, clubAvgOvr: 70, logo: "https://r2.thesportsdb.com/images/media/team/badge/2qi1u31655592366.png" },
  { name: "טורינו", country: "Italy", league: "Serie A", tier: 3, prestige: 66, clubAvgOvr: 69, logo: "https://r2.thesportsdb.com/images/media/team/badge/xxprty1448806802.png" },
  { name: "אודינזה", country: "Italy", league: "Serie A", tier: 4, prestige: 63, clubAvgOvr: 68, logo: "https://r2.thesportsdb.com/images/media/team/badge/vwvstr1448806811.png" },
  { name: "ג'נואה", country: "Italy", league: "Serie A", tier: 4, prestige: 63, clubAvgOvr: 68, logo: "https://r2.thesportsdb.com/images/media/team/badge/52s8dn1655553600.png" },
  { name: "קומו", country: "Italy", league: "Serie A", tier: 4, prestige: 60, clubAvgOvr: 66, logo: "https://r2.thesportsdb.com/images/media/team/badge/02x81t1627405841.png" },
  { name: "קליארי", country: "Italy", league: "Serie A", tier: 4, prestige: 60, clubAvgOvr: 66, logo: "https://r2.thesportsdb.com/images/media/team/badge/wvsvxt1447534471.png" },
  { name: "פארמה", country: "Italy", league: "Serie A", tier: 4, prestige: 62, clubAvgOvr: 67, logo: "https://r2.thesportsdb.com/images/media/team/badge/6yiaxs1627406063.png" },
  { name: "ורונה", country: "Italy", league: "Serie A", tier: 4, prestige: 60, clubAvgOvr: 66, logo: "https://r2.thesportsdb.com/images/media/team/badge/p6camf1593457737.png" },
  { name: "לצ'ה", country: "Italy", league: "Serie A", tier: 4, prestige: 58, clubAvgOvr: 65, logo: "https://r2.thesportsdb.com/images/media/team/badge/j4vznr1567365249.png" },
  { name: "סאסואולו", country: "Italy", league: "Serie A", tier: 4, prestige: 60, clubAvgOvr: 66, logo: "https://r2.thesportsdb.com/images/media/team/badge/xystvp1448806138.png" },
  { name: "קרמונזה", country: "Italy", league: "Serie A", tier: 4, prestige: 57, clubAvgOvr: 64, logo: "https://r2.thesportsdb.com/images/media/team/badge/6ng2vy1579708291.png" },
  { name: "פיזה", country: "Italy", league: "Serie A", tier: 4, prestige: 57, clubAvgOvr: 64, logo: "https://r2.thesportsdb.com/images/media/team/badge/2eso9w1579708309.png" },
  // ---- Bundesliga (Germany) ----
  { name: "באיירן מינכן", country: "Germany", league: "Bundesliga", tier: 1, prestige: 96, clubAvgOvr: 84, logo: "https://r2.thesportsdb.com/images/media/team/badge/01ogkh1716960412.png" },
  { name: "באייר לברקוזן", country: "Germany", league: "Bundesliga", tier: 2, prestige: 83, clubAvgOvr: 78, logo: "https://r2.thesportsdb.com/images/media/team/badge/3x9k851726760113.png" },
  { name: "בורוסיה דורטמונד", country: "Germany", league: "Bundesliga", tier: 2, prestige: 85, clubAvgOvr: 78, logo: "https://r2.thesportsdb.com/images/media/team/badge/tqo8ge1716960353.png" },
  { name: "לייפציג", country: "Germany", league: "Bundesliga", tier: 2, prestige: 79, clubAvgOvr: 76, logo: "https://r2.thesportsdb.com/images/media/team/badge/zjgapo1594244951.png" },
  { name: "איינטרכט פרנקפורט", country: "Germany", league: "Bundesliga", tier: 3, prestige: 74, clubAvgOvr: 73, logo: "https://r2.thesportsdb.com/images/media/team/badge/rurwpy1473453269.png" },
  { name: "שטוטגרט", country: "Germany", league: "Bundesliga", tier: 3, prestige: 72, clubAvgOvr: 72, logo: "https://r2.thesportsdb.com/images/media/team/badge/yppyux1473454085.png" },
  { name: "פרייבורג", country: "Germany", league: "Bundesliga", tier: 3, prestige: 67, clubAvgOvr: 70, logo: "https://r2.thesportsdb.com/images/media/team/badge/urwtup1473453288.png" },
  { name: "ורדר ברמן", country: "Germany", league: "Bundesliga", tier: 3, prestige: 67, clubAvgOvr: 70, logo: "https://r2.thesportsdb.com/images/media/team/badge/tkvqan1716960454.png" },
  { name: "מנשנגלדבאך", country: "Germany", league: "Bundesliga", tier: 3, prestige: 68, clubAvgOvr: 70, logo: "https://r2.thesportsdb.com/images/media/team/badge/sysurw1473453380.png" },
  { name: "וולפסבורג", country: "Germany", league: "Bundesliga", tier: 3, prestige: 66, clubAvgOvr: 69, logo: "https://r2.thesportsdb.com/images/media/team/badge/ci9trv1778399557.png" },
  { name: "הופנהיים", country: "Germany", league: "Bundesliga", tier: 4, prestige: 62, clubAvgOvr: 67, logo: "https://r2.thesportsdb.com/images/media/team/badge/9hwvb21621593919.png" },
  { name: "מיינץ", country: "Germany", league: "Bundesliga", tier: 4, prestige: 61, clubAvgOvr: 66, logo: "https://r2.thesportsdb.com/images/media/team/badge/fhm9v51552134916.png" },
  { name: "אאוגסבורג", country: "Germany", league: "Bundesliga", tier: 4, prestige: 60, clubAvgOvr: 66, logo: "https://r2.thesportsdb.com/images/media/team/badge/xqyyvq1473453233.png" },
  { name: "אוניון ברלין", country: "Germany", league: "Bundesliga", tier: 4, prestige: 61, clubAvgOvr: 66, logo: "https://r2.thesportsdb.com/images/media/team/badge/q0o5001599679795.png" },
  { name: "קלן", country: "Germany", league: "Bundesliga", tier: 3, prestige: 65, clubAvgOvr: 68, logo: "https://r2.thesportsdb.com/images/media/team/badge/2j1sc91566049407.png" },
  { name: "המבורג", country: "Germany", league: "Bundesliga", tier: 3, prestige: 66, clubAvgOvr: 69, logo: "https://r2.thesportsdb.com/images/media/team/badge/tvtppt1473453296.png" },
  { name: "סנקט פאולי", country: "Germany", league: "Bundesliga", tier: 4, prestige: 59, clubAvgOvr: 66, logo: "https://r2.thesportsdb.com/images/media/team/badge/5qupxa1608237013.png" },
  { name: "היידנהיים", country: "Germany", league: "Bundesliga", tier: 4, prestige: 57, clubAvgOvr: 64, logo: "https://r2.thesportsdb.com/images/media/team/badge/lbj7g01608236988.png" },
  // ---- Ligue 1 (France) ----
  { name: "פאריס סן ז'רמן", country: "France", league: "Ligue 1", tier: 1, prestige: 95, clubAvgOvr: 84, logo: "https://r2.thesportsdb.com/images/media/team/badge/rwqrrq1473504808.png" },
  { name: "מארסיי", country: "France", league: "Ligue 1", tier: 2, prestige: 79, clubAvgOvr: 76, logo: "https://r2.thesportsdb.com/images/media/team/badge/c6bazh1779212287.png" },
  { name: "מונאקו", country: "France", league: "Ligue 1", tier: 2, prestige: 77, clubAvgOvr: 74, logo: "https://r2.thesportsdb.com/images/media/team/badge/exjf5l1678808044.png" },
  { name: "ליל", country: "France", league: "Ligue 1", tier: 3, prestige: 72, clubAvgOvr: 72, logo: "https://r2.thesportsdb.com/images/media/team/badge/2giize1534005340.png" },
  { name: "ליון", country: "France", league: "Ligue 1", tier: 3, prestige: 74, clubAvgOvr: 73, logo: "https://r2.thesportsdb.com/images/media/team/badge/blk9771656932845.png" },
  { name: "ניס", country: "France", league: "Ligue 1", tier: 3, prestige: 68, clubAvgOvr: 70, logo: "https://r2.thesportsdb.com/images/media/team/badge/msy7ly1621593859.png" },
  { name: "לאנס", country: "France", league: "Ligue 1", tier: 3, prestige: 66, clubAvgOvr: 69, logo: "https://r2.thesportsdb.com/images/media/team/badge/3pxoum1598797195.png" },
  { name: "רן", country: "France", league: "Ligue 1", tier: 3, prestige: 66, clubAvgOvr: 69, logo: "https://r2.thesportsdb.com/images/media/team/badge/ypturx1473504818.png" },
  { name: "שטרסבורג", country: "France", league: "Ligue 1", tier: 4, prestige: 62, clubAvgOvr: 67, logo: "https://r2.thesportsdb.com/images/media/team/badge/b8k77w1766625501.png" },
  { name: "ברסט", country: "France", league: "Ligue 1", tier: 4, prestige: 60, clubAvgOvr: 66, logo: "https://r2.thesportsdb.com/images/media/team/badge/z69be41598797026.png" },
  { name: "טולוז", country: "France", league: "Ligue 1", tier: 4, prestige: 60, clubAvgOvr: 66, logo: "https://r2.thesportsdb.com/images/media/team/badge/17eqox1688449282.png" },
  { name: "נאנט", country: "France", league: "Ligue 1", tier: 4, prestige: 62, clubAvgOvr: 67, logo: "https://r2.thesportsdb.com/images/media/team/badge/mla9x61678808018.png" },
  { name: "אוקסר", country: "France", league: "Ligue 1", tier: 4, prestige: 58, clubAvgOvr: 65, logo: "https://r2.thesportsdb.com/images/media/team/badge/lzdtbf1658753355.png" },
  { name: "אנז'ה", country: "France", league: "Ligue 1", tier: 4, prestige: 57, clubAvgOvr: 64, logo: "https://r2.thesportsdb.com/images/media/team/badge/ix6q4w1678808069.png" },
  { name: "לה האבר", country: "France", league: "Ligue 1", tier: 4, prestige: 57, clubAvgOvr: 64, logo: "https://r2.thesportsdb.com/images/media/team/badge/aikowk1546475003.png" },
  { name: "לוריאן", country: "France", league: "Ligue 1", tier: 4, prestige: 58, clubAvgOvr: 65, logo: "https://r2.thesportsdb.com/images/media/team/badge/sxsttw1473504748.png" },
  { name: "מץ", country: "France", league: "Ligue 1", tier: 4, prestige: 57, clubAvgOvr: 64, logo: "https://r2.thesportsdb.com/images/media/team/badge/1iuew61688452857.png" },
  { name: "פאריס FC", country: "France", league: "Ligue 1", tier: 4, prestige: 57, clubAvgOvr: 64, logo: "https://r2.thesportsdb.com/images/media/team/badge/yuvtsy1447594254.png" },
  // ---- Ligat HaAl (Israel, 1st) ----
  { name: "מכבי תל אביב", country: "Israel", league: "Ligat HaAl", tier: 6, prestige: 40, clubAvgOvr: 56, logo: "https://r2.thesportsdb.com/images/media/team/badge/oeer261781239315.png" },
  { name: "מכבי חיפה", country: "Israel", league: "Ligat HaAl", tier: 6, prestige: 39, clubAvgOvr: 56, logo: "https://r2.thesportsdb.com/images/media/team/badge/kh3psh1781805608.png" },
  { name: "הפועל באר שבע", country: "Israel", league: "Ligat HaAl", tier: 6, prestige: 38, clubAvgOvr: 55, logo: "https://r2.thesportsdb.com/images/media/team/badge/ar5zft1781239007.png" },
  { name: "בית\"ר ירושלים", country: "Israel", league: "Ligat HaAl", tier: 6, prestige: 36, clubAvgOvr: 54, logo: "https://r2.thesportsdb.com/images/media/team/badge/lsg64h1781239463.png" },
  { name: "הפועל תל אביב", country: "Israel", league: "Ligat HaAl", tier: 6, prestige: 35, clubAvgOvr: 54, logo: "https://r2.thesportsdb.com/images/media/team/badge/19siqf1781239772.png" },
  { name: "מכבי נתניה", country: "Israel", league: "Ligat HaAl", tier: 6, prestige: 32, clubAvgOvr: 52, logo: "https://r2.thesportsdb.com/images/media/team/badge/s51yht1781805956.png" },
  { name: "הפועל חיפה", country: "Israel", league: "Ligat HaAl", tier: 6, prestige: 33, clubAvgOvr: 52, logo: "https://r2.thesportsdb.com/images/media/team/badge/ytmoe71639433126.png" },
  { name: "בני סכנין", country: "Israel", league: "Ligat HaAl", tier: 6, prestige: 31, clubAvgOvr: 52, logo: "https://r2.thesportsdb.com/images/media/team/badge/u65rj91781805478.png" },
  { name: "הפועל פתח תקווה", country: "Israel", league: "Ligat HaAl", tier: 6, prestige: 30, clubAvgOvr: 51, logo: "https://r2.thesportsdb.com/images/media/team/badge/yots411781805526.png" },
  { name: "עירוני קרית שמונה", country: "Israel", league: "Ligat HaAl", tier: 6, prestige: 30, clubAvgOvr: 51, logo: "https://r2.thesportsdb.com/images/media/team/badge/401ntu1579020023.png" },
  { name: "הפועל ירושלים", country: "Israel", league: "Ligat HaAl", tier: 6, prestige: 32, clubAvgOvr: 52, logo: "https://r2.thesportsdb.com/images/media/team/badge/cvh4ec1639431062.png" },
  { name: "מכבי בני ריינה", country: "Israel", league: "Ligat HaAl", tier: 6, prestige: 28, clubAvgOvr: 50, logo: null },
  { name: "עירוני טבריה", country: "Israel", league: "Ligat HaAl", tier: 6, prestige: 27, clubAvgOvr: 50, logo: "https://r2.thesportsdb.com/images/media/team/badge/78q5ez1656067666.png" },
  { name: "מ.ס. אשדוד", country: "Israel", league: "Ligat HaAl", tier: 6, prestige: 29, clubAvgOvr: 50, logo: "https://r2.thesportsdb.com/images/media/team/badge/ccwrfk1715765767.png" },
  // ---- Liga Leumit (Israel, 2nd) — career starts here ----
  { name: "הפועל כפר סבא", country: "Israel", league: "Liga Leumit", tier: 7, prestige: 22, clubAvgOvr: 47, logo: "https://r2.thesportsdb.com/images/media/team/badge/emvu201513885986.png" },
  { name: "מכבי פתח תקווה", country: "Israel", league: "Liga Leumit", tier: 7, prestige: 21, clubAvgOvr: 46, logo: "https://r2.thesportsdb.com/images/media/team/badge/3bvby91720417514.png" },
  { name: "הפועל רמת גן", country: "Israel", league: "Liga Leumit", tier: 7, prestige: 20, clubAvgOvr: 46, logo: "https://r2.thesportsdb.com/images/media/team/badge/p7r2td1781805776.png" },
  { name: "בני יהודה", country: "Israel", league: "Liga Leumit", tier: 7, prestige: 22, clubAvgOvr: 47, logo: "https://r2.thesportsdb.com/images/media/team/badge/axtvuc1579019984.png" },
  { name: "הפועל נוף הגליל", country: "Israel", league: "Liga Leumit", tier: 7, prestige: 18, clubAvgOvr: 45, logo: "https://r2.thesportsdb.com/images/media/team/badge/cfqh2u1639433151.png" },
  { name: "הפועל ראשון לציון", country: "Israel", league: "Liga Leumit", tier: 7, prestige: 17, clubAvgOvr: 44, logo: "https://r2.thesportsdb.com/images/media/team/badge/x1tspx1781827173.png" },
  { name: "הפועל עפולה", country: "Israel", league: "Liga Leumit", tier: 7, prestige: 16, clubAvgOvr: 44, logo: "https://r2.thesportsdb.com/images/media/team/badge/e8v3011664188566.png" },
  { name: "הפועל אשקלון", country: "Israel", league: "Liga Leumit", tier: 7, prestige: 15, clubAvgOvr: 44, logo: "https://r2.thesportsdb.com/images/media/team/badge/jhet2o1513885668.png" },
  { name: "סקציה נס ציונה", country: "Israel", league: "Liga Leumit", tier: 7, prestige: 14, clubAvgOvr: 43, logo: "https://r2.thesportsdb.com/images/media/team/badge/dguujr1579020066.png" },
  { name: "הפועל עכו", country: "Israel", league: "Liga Leumit", tier: 7, prestige: 14, clubAvgOvr: 43, logo: "https://r2.thesportsdb.com/images/media/team/badge/ad7pk61781825935.png" },
  { name: "הפועל רעננה", country: "Israel", league: "Liga Leumit", tier: 7, prestige: 16, clubAvgOvr: 44, logo: null },
  { name: "הפועל כפר שלם", country: "Israel", league: "Liga Leumit", tier: 7, prestige: 13, clubAvgOvr: 42, logo: "https://r2.thesportsdb.com/images/media/team/badge/dknvjt1781826149.png" },
  { name: "עירוני מודיעין", country: "Israel", league: "Liga Leumit", tier: 7, prestige: 14, clubAvgOvr: 43, logo: null },
  { name: "הפועל קרית ים", country: "Israel", league: "Liga Leumit", tier: 7, prestige: 12, clubAvgOvr: 42, logo: "https://r2.thesportsdb.com/images/media/team/badge/vnz6m01751284277.png" },
  { name: "מכבי הרצליה", country: "Israel", league: "Liga Leumit", tier: 7, prestige: 15, clubAvgOvr: 44, logo: "https://r2.thesportsdb.com/images/media/team/badge/1yaiqr1688622486.png" },
  { name: "מכבי אום אל-פחם", country: "Israel", league: "Liga Leumit", tier: 7, prestige: 12, clubAvgOvr: 42, logo: null },
];

// Primary club colors — used for the jersey and the stadium lighting.
const CLUB_COLORS = {
  // ---- Premier League ----
  "ליברפול": '#C8102E', "מנצ'סטר סיטי": '#6CABDD', "ארסנל": '#EF0107', "צ'לסי": '#034694',
  "מנצ'סטר יונייטד": '#DA291C', "טוטנהאם": '#132257', "ניוקאסל": '#241F20', "אסטון וילה": '#670E36',
  "ברייטון": '#0057B8', "נוטינגהאם פורסט": '#DD0000', "קריסטל פאלאס": '#1B458F', "ברנטפורד": '#E4002B',
  "בורנמות'": '#DA291C', "פולהאם": '#E8E8E8', "אברטון": '#003399', "וסטהאם": '#7A263A',
  "וולבס": '#FDB913', "ברנלי": '#6C1D45', "לידס יונייטד": '#1D428A', "סנדרלנד": '#EB172B',
  // ---- Championship ----
  "לסטר סיטי": '#003090', "סאות'המפטון": '#D71920', "איפסוויץ'": '#3D64A3', "שפילד יונייטד": '#EE2737',
  "וסט ברום": '#122F67', "מידלסברו": '#E21C38', "נוריץ' סיטי": '#FFF200', "קובנטרי": '#87D8F7',
  "ווטפורד": '#FFD700', "בריסטול סיטי": '#E21C38', "מילוול": '#001E62', "סוונסי": '#E8E8E8',
  "בלקברן": '#009EE0', "פרסטון": '#E8E8E8', "סטוק סיטי": '#E03A3E', "האל סיטי": '#F18A00',
  "דרבי קאונטי": '#E8E8E8', "קווינס פארק ריינג'רס": '#0053A0', "שפילד וונסדיי": '#0033A0',
  "פורטסמות'": '#002F6C', "אוקספורד": '#FDE100', "צ'רלטון": '#E30613', "ברמינגהאם": '#0000C0',
  "רקסהאם": '#DA291C',
  // ---- La Liga ----
  "ריאל מדריד": '#E8E8E8', "ברצלונה": '#A50044', "אתלטיקו מדריד": '#CB3524', "אתלטיק בילבאו": '#EE2523',
  "ויאריאל": '#FFE667', "ריאל בטיס": '#00954C', "ריאל סוסיאדד": '#0067B1', "סביליה": '#D8001D',
  "ולנסיה": '#FF6600', "סלטה ויגו": '#8AC3EE', "ג'ירונה": '#CD2534', "ראיו ואייקאנו": '#E8E8E8',
  "אוססונה": '#D91A21', "חטאפה": '#005999', "אספניול": '#0099CC', "מיורקה": '#E30613',
  "אלאבס": '#0067B1', "אלצ'ה": '#008000', "לבאנטה": '#003F87', "אוביידו": '#0099CC',
  // ---- Serie A ----
  "אינטר": '#0450B5', "נאפולי": '#12A0D7', "מילאן": '#FB090B', "יובנטוס": '#1A1A1A',
  "אטאלנטה": '#1E1E5A', "רומא": '#9E2339', "לאציו": '#87D8F7', "פיורנטינה": '#592C82',
  "בולוניה": '#A41E22', "טורינו": '#8B1A1A', "אודינזה": '#1A1A1A', "ג'נואה": '#C8102E',
  "קומו": '#0033A0', "קליארי": '#C8102E', "פארמה": '#FCD000', "ורונה": '#FFCC00',
  "לצ'ה": '#FFCC00', "סאסואולו": '#008000', "קרמונזה": '#C8102E', "פיזה": '#1A1A1A',
  // ---- Bundesliga ----
  "באיירן מינכן": '#DC052D', "באייר לברקוזן": '#E32221', "בורוסיה דורטמונד": '#FDE100', "לייפציג": '#DD0741',
  "איינטרכט פרנקפורט": '#E1000F', "שטוטגרט": '#E8E8E8', "פרייבורג": '#E2001A', "ורדר ברמן": '#1D9053',
  "מנשנגלדבאך": '#2A8F4C', "וולפסבורג": '#65B32E', "הופנהיים": '#1C63B7', "מיינץ": '#C3141E',
  "אאוגסבורג": '#BA3733', "אוניון ברלין": '#C8102E', "קלן": '#ED1C24', "המבורג": '#E8E8E8',
  "סנקט פאולי": '#5B1A1A', "היידנהיים": '#E30613',
  // ---- Ligue 1 ----
  "פאריס סן ז'רמן": '#004170', "מארסיי": '#2FAEE0', "מונאקו": '#E20613', "ליל": '#E01E13',
  "ליון": '#E8E8E8', "ניס": '#ED0007', "לאנס": '#E2001A', "רן": '#E2231A',
  "שטרסבורג": '#2C4F8F', "ברסט": '#E30613', "טולוז": '#5B1A8E', "נאנט": '#FFCC00',
  "אוקסר": '#E8E8E8', "אנז'ה": '#1A1A1A', "לה האבר": '#0033A0', "לוריאן": '#FF6600',
  "מץ": '#5B1A8E', "פאריס FC": '#0033A0',
  // ---- Ligat HaAl ----
  "מכבי תל אביב": '#FFD700', "מכבי חיפה": '#1A7A3A', "הפועל באר שבע": '#FF6600', "בית\"ר ירושלים": '#FFD700',
  "הפועל תל אביב": '#E10600', "הפועל חיפה": '#006400', "מכבי נתניה": '#1A1A1A', "בני סכנין": '#0066CC',
  "הפועל פתח תקווה": '#CC0000', "עירוני קרית שמונה": '#006400', "הפועל ירושלים": '#FFD700',
  "מכבי בני ריינה": '#0066CC', "עירוני טבריה": '#0066CC', "מ.ס. אשדוד": '#0066CC',
  // ---- Liga Leumit ----
  "הפועל כפר סבא": '#008000', "מכבי פתח תקווה": '#0066CC', "הפועל רמת גן": '#0044CC', "בני יהודה": '#FF6600',
  "הפועל נוף הגליל": '#CC0000', "הפועל ראשון לציון": '#FF6600', "הפועל עפולה": '#006400',
  "הפועל אשקלון": '#006400', "סקציה נס ציונה": '#0044CC', "הפועל עכו": '#006400',
  "הפועל רעננה": '#0066CC', "הפועל כפר שלם": '#FF6600', "עירוני מודיעין": '#0066CC',
  "הפועל קרית ים": '#0066CC', "מכבי הרצליה": '#0066CC', "מכבי אום אל-פחם": '#0066CC',
};
CLUBS.forEach((c) => { c.color = CLUB_COLORS[c.name] || '#dc2626'; });

// Kit patterns for clubs whose shirt is defined by stripes rather than a flat
// color (Barcelona's blaugrana, Newcastle's black/white, etc.). PlayerAvatar
// reads `kitPattern` off the club and renders the body accordingly.
export const CLUB_KIT_PATTERNS = {
  "ברצלונה": { type: 'stripes-vertical', colors: ['#A50044', '#004D98'] },
  "ניוקאסל": { type: 'stripes-vertical', colors: ['#1A1A1A', '#FFFFFF'] },
  "סנדרלנד": { type: 'stripes-vertical', colors: ['#EB172B', '#FFFFFF'] },
  "שפילד יונייטד": { type: 'stripes-vertical', colors: ['#EE2737', '#FFFFFF'] },
  "ברנטפורד": { type: 'stripes-vertical', colors: ['#E30613', '#FFFFFF'] },
  "ברנלי": { type: 'stripes-vertical', colors: ['#6A1B3A', '#88D3FF'] },
  "שפילד וונסדיי": { type: 'stripes-vertical', colors: ['#0033A0', '#FFFFFF'] },
  "אתלטיק בילבאו": { type: 'stripes-vertical', colors: ['#EE2523', '#FFFFFF'] },
  "קווינס פארק ריינג'רס": { type: 'stripes-vertical', colors: ['#0053A0', '#FFFFFF'] },
};
CLUBS.forEach((c) => { if (CLUB_KIT_PATTERNS[c.name]) c.kitPattern = CLUB_KIT_PATTERNS[c.name]; });

// Hebrew display names for the leagues
export const LEAGUE_LABELS = {
  'Premier League': 'פרמייר ליג',
  'Championship': 'צ׳מפיונשיפ',
  'La Liga': 'לה ליגה',
  'Serie A': 'סרייה A',
  'Bundesliga': 'בונדסליגה',
  'Ligue 1': 'ליג 1',
  'Ligat HaAl': 'ליגת העל',
  'Liga Leumit': 'ליגה לאומית',
};

// Promotion paths: finishing top 2 in a second-tier league promotes the club
// to its parent first-tier league.
export const PROMOTIONS = {
  'Championship': 'Premier League',
  'Liga Leumit': 'Ligat HaAl',
};

export const RELEGATIONS = {
  'Premier League': 'Championship',
  'Ligat HaAl': 'Liga Leumit',
};

export const LEGACY_RANKS = [
  { min: 88, label: 'אגדה עולמית' },
  { min: 78, label: 'כוכב-על' },
  { min: 62, label: 'שחקן מצוין' },
  { min: 45, label: 'מקצוען אמין' },
  { min: 0,  label: 'פוטנציאל מבוזבז' },
];

export function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

// ---------- Seeded RNG ----------
// xorshift32. Same seed => identical career. Used everywhere in the engine;
// never call Math.random() directly in game code.
let _seed = (Date.now() ^ 0x9e3779b9) >>> 0 || 1;

export function setSeed(s) {
  _seed = (s >>> 0) || 1;
}

export function getSeed() {
  return _seed;
}

export function rnd() {
  _seed ^= _seed << 13; _seed >>>= 0;
  _seed ^= _seed >>> 17;
  _seed ^= _seed << 5;  _seed >>>= 0;
  return _seed / 4294967296;
}

export function rand(min, max) { return min + rnd() * (max - min); }
export function randInt(min, max) { return Math.floor(rand(min, max + 1)); }

// Individual awards are NOT trophies. Kept separate so they don't inflate
// club-trophy counts or the legacy score.
export const AWARDS = ['מלך השערים', 'מלך הבישולים', 'כדורגלן העונה'];
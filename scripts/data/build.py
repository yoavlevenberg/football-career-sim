import json,re,os
D=os.path.dirname(os.path.abspath(__file__))
res=json.load(open(D+'/logos.json'))
HEB={"Liverpool":"ליברפול","Manchester City":"מנצ'סטר סיטי","Arsenal":"ארסנל","Chelsea":"צ'לסי",
"Manchester United":"מנצ'סטר יונייטד","Tottenham Hotspur":"טוטנהאם","Newcastle United":"ניוקאסל",
"Aston Villa":"אסטון וילה","Brighton and Hove Albion":"ברייטון","Nottingham Forest":"נוטינגהאם פורסט",
"Crystal Palace":"קריסטל פאלאס","Brentford":"ברנטפורד","Bournemouth":"בורנמות'","Fulham":"פולהאם",
"Everton":"אברטון","West Ham United":"וסטהאם","Wolverhampton Wanderers":"וולבס","Burnley":"ברנלי",
"Leeds United":"לידס יונייטד","Sunderland":"סנדרלנד",
"Leicester City":"לסטר סיטי","Southampton":"סאות'המפטון","Ipswich Town":"איפסוויץ'","Sheffield United":"שפילד יונייטד",
"West Bromwich Albion":"וסט ברום","Middlesbrough":"מידלסברו","Norwich City":"נוריץ' סיטי","Coventry City":"קובנטרי",
"Watford":"ווטפורד","Bristol City":"בריסטול סיטי","Millwall":"מילוול","Swansea City":"סוונסי",
"Blackburn Rovers":"בלקברן","Preston North End":"פרסטון","Stoke City":"סטוק סיטי","Hull City":"האל סיטי",
"Derby County":"דרבי קאונטי","Queens Park Rangers":"קווינס פארק ריינג'רס","Sheffield Wednesday":"שפילד וונסדיי",
"Portsmouth":"פורטסמות'","Oxford United":"אוקספורד","Charlton Athletic":"צ'רלטון","Birmingham City":"ברמינגהאם",
"Wrexham":"רקסהאם",
"Real Madrid":"ריאל מדריד","Barcelona":"ברצלונה","Atletico Madrid":"אתלטיקו מדריד","Athletic Bilbao":"אתלטיק בילבאו",
"Villarreal":"ויאריאל","Real Betis":"ריאל בטיס","Real Sociedad":"ריאל סוסיאדד","Sevilla":"סביליה",
"Valencia":"ולנסיה","Celta Vigo":"סלטה ויגו","Girona":"ג'ירונה","Rayo Vallecano":"ראיו ואייקאנו",
"Osasuna":"אוססונה","Getafe":"חטאפה","Espanyol":"אספניול","Mallorca":"מיורקה","Alaves":"אלאבס",
"Elche":"אלצ'ה","Levante":"לבאנטה","Real Oviedo":"אוביידו",
"Inter Milan":"אינטר","Napoli":"נאפולי","AC Milan":"מילאן","Juventus":"יובנטוס","Atalanta":"אטאלנטה",
"AS Roma":"רומא","Lazio":"לאציו","Fiorentina":"פיורנטינה","Bologna":"בולוניה","Torino":"טורינו",
"Udinese":"אודינזה","Genoa":"ג'נואה","Como":"קומו","Cagliari":"קליארי","Parma":"פארמה",
"Hellas Verona":"ורונה","Lecce":"לצ'ה","Sassuolo":"סאסואולו","Cremonese":"קרמונזה","Pisa":"פיזה",
"Bayern Munich":"באיירן מינכן","Bayer Leverkusen":"באייר לברקוזן","Borussia Dortmund":"בורוסיה דורטמונד",
"RB Leipzig":"לייפציג","Eintracht Frankfurt":"איינטרכט פרנקפורט","VfB Stuttgart":"שטוטגרט","Freiburg":"פרייבורג",
"Werder Bremen":"ורדר ברמן","Borussia Monchengladbach":"מנשנגלדבאך","VfL Wolfsburg":"וולפסבורג",
"TSG Hoffenheim":"הופנהיים","Mainz":"מיינץ","FC Augsburg":"אאוגסבורג","Union Berlin":"אוניון ברלין",
"FC Koln":"קלן","Hamburger SV":"המבורג","St Pauli":"סנקט פאולי","Heidenheim":"היידנהיים",
"Paris SG":"פאריס סן ז'רמן","Olympique Marseille":"מארסיי","Monaco":"מונאקו","Lille":"ליל",
"Olympique Lyonnais":"ליון","OGC Nice":"ניס","RC Lens":"לאנס","Stade Rennais":"רן","RC Strasbourg":"שטרסבורג",
"Stade Brestois":"ברסט","Toulouse":"טולוז","Nantes":"נאנט","Auxerre":"אוקסר","Angers":"אנז'ה",
"Le Havre":"לה האבר","FC Lorient":"לוריאן","FC Metz":"מץ","Paris FC":"פאריס FC",
"Maccabi Tel Aviv":"מכבי תל אביב","Maccabi Haifa":"מכבי חיפה","Hapoel Be'er Sheva":"הפועל באר שבע",
"Beitar Jerusalem":'בית"ר ירושלים',"Hapoel Tel-Aviv":"הפועל תל אביב","Maccabi Netanya":"מכבי נתניה",
"Hapoel Haifa":"הפועל חיפה","Bnei Sakhnin":"בני סכנין","Hapoel Petah Tikva":"הפועל פתח תקווה",
"Hapoel Ironi Kiryat Shmona":"עירוני קרית שמונה","Hapoel Jerusalem":"הפועל ירושלים",
"Maccabi Bnei Raina":"מכבי בני ריינה","Ironi Tiberias":"עירוני טבריה","Ashdod":"מ.ס. אשדוד",
"Hapoel Kfar Saba":"הפועל כפר סבא","Maccabi Petah Tikva":"מכבי פתח תקווה","Hapoel Ramat Gan":"הפועל רמת גן",
"Bnei Yehuda":"בני יהודה","Hapoel Nof HaGalil":"הפועל נוף הגליל","Hapoel Rishon LeZion":"הפועל ראשון לציון",
"Hapoel Afula":"הפועל עפולה","Hapoel Ashkelon":"הפועל אשקלון","Sektzia Nes Tziona":"סקציה נס ציונה",
"Hapoel Akko":"הפועל עכו","Hapoel Ra'anana":"הפועל רעננה","Hapoel Kfar Shalem":"הפועל כפר שלם",
"Ironi Modi'in":"עירוני מודיעין","Hapoel Kiryat Yam":"הפועל קרית ים","Maccabi Herzliya":"מכבי הרצליה",
"Maccabi Umm al-Fahm":"מכבי אום אל-פחם"}
# harvest logos already verified in constants.js (keyed by Hebrew name)
src=open('/app/src/game/constants.js').read()
old={m[0]:m[1] for m in re.findall(r'name: "([^"]+)".*?logo: "([^"]+)"',src)}
LEAGUE={'PL':('Premier League','England'),'CH':('Championship','England'),'LL':('La Liga','Spain'),
 'SA':('Serie A','Italy'),'BL':('Bundesliga','Germany'),'L1':('Ligue 1','France'),
 'IL1':("Ligat HaAl",'Israel'),'IL2':('Liga Leumit','Israel')}
def tier(p): return 1 if p>=88 else 2 if p>=76 else 3 if p>=64 else 4 if p>=50 else 5 if p>=34 else 6
lines=[];recovered=0;nolog=[]
hdr={'PL':'Premier League (England, 1st)','CH':'Championship (England, 2nd)','LL':'La Liga (Spain)',
 'SA':'Serie A (Italy)','BL':'Bundesliga (Germany)','L1':'Ligue 1 (France)',
 'IL1':'Ligat HaAl (Israel, 1st)','IL2':'Liga Leumit (Israel, 2nd) — career starts here'}
for lk in ['PL','CH','LL','SA','BL','L1','IL1','IL2']:
    lines.append('  // ---- %s ----'%hdr[lk])
    for r in res:
        if r['lk']!=lk: continue
        heb=HEB.get(r['name'],r['name']); logo=r['logo']
        if not logo and heb in old: logo=old[heb]; recovered+=1
        if not logo: nolog.append(heb)
        lg,ctry=LEAGUE[lk]; p=r['prestige']
        lines.append('  { name: %s, country: %s, league: %s, tier: %d, prestige: %d, clubAvgOvr: %d, logo: %s },'
          %(json.dumps(heb,ensure_ascii=False),json.dumps(ctry),json.dumps(lg),tier(p),p,round(38+p*0.48),
            json.dumps(logo) if logo else 'null'))
clubs='export const CLUBS = [\n'+'\n'.join(lines)+'\n];'
labels='''export const LEAGUE_LABELS = {
  'Premier League': 'פרמייר ליג',
  'Championship': 'צ׳מפיונשיפ',
  'La Liga': 'לה ליגה',
  'Serie A': 'סרייה A',
  'Bundesliga': 'בונדסליגה',
  'Ligue 1': 'ליג 1',
  'Ligat HaAl': 'ליגת העל',
  'Liga Leumit': 'ליגה לאומית',
};'''
src=re.sub(r'export const CLUBS = \[.*?\n\];', clubs, src, flags=re.S)
src=re.sub(r'export const LEAGUE_LABELS = \{.*?\n\};', labels, src, flags=re.S)
open('/app/src/game/constants.js','w').write(src)
print('clubs written:',sum(1 for r in res)); print('logos recovered from old file:',recovered)
print('still without logo (%d): %s'%(len(nolog),nolog))

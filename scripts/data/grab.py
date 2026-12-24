import json,urllib.request,urllib.parse,time,os,sys,difflib
D=os.path.dirname(os.path.abspath(__file__))
clubs=json.load(open(D+'/clubs.json'))
LG={'PL':'English Premier League','CH':'English League Championship','LL':'Spanish La Liga',
    'SA':'Italian Serie A','BL':'German Bundesliga','L1':'French Ligue 1',
    'IL1':'Israeli Premier League','IL2':'Israeli Liga Leumit'}
res=json.load(open(D+'/logos.json')) if os.path.exists(D+'/logos.json') else []
done={r['name'] for r in res}
def get(u):
    for a in range(3):
        try:
            rq=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'})
            return json.load(urllib.request.urlopen(rq,timeout=12))
        except Exception as e:
            if '429' in str(e): time.sleep(5+a*4)
            else: return {}
    return {}
budget=float(sys.argv[1]); t0=time.time()
for name,lk,pres in clubs:
    if name in done: continue
    if time.time()-t0>budget: break
    d=get('https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t='+urllib.parse.quote(name))
    best=None;bs=-9
    for t in (d.get('teams') or []):
        if t.get('strSport')!='Soccer' or (t.get('strGender') or 'Male')!='Male' or not t.get('strBadge'): continue
        sc=difflib.SequenceMatcher(None,name.lower(),(t.get('strTeam') or '').lower()).ratio()*3
        if (t.get('strLeague') or '')==LG[lk]: sc+=2
        if sc>bs: bs=sc;best=t
    r={'name':name,'lk':lk,'prestige':pres,'logo':None,'matched':None,'ml':None,'score':round(bs,2)}
    if best and bs>=2.0: r.update(logo=best['strBadge'],matched=best.get('strTeam'),ml=best.get('strLeague'))
    res.append(r); json.dump(res,open(D+'/logos.json','w'),ensure_ascii=False)
    time.sleep(0.45)
print(f"{len(res)}/{len(clubs)} missing={sum(1 for r in res if not r['logo'])}")

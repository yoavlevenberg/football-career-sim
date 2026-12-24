import json,urllib.request,urllib.parse,time,os,sys,difflib
D=os.path.dirname(os.path.abspath(__file__))
ALIAS={"Nottingham Forest":["Nottingham Forest"],"Alaves":["Deportivo Alaves","Alaves"],
"Juventus":["Juventus"],"Atalanta":["Atalanta"],"AS Roma":["Roma","AS Roma"],
"Hamburger SV":["Hamburg","Hamburger SV"],"Paris SG":["Paris Saint-Germain","Paris SG"],
"Olympique Marseille":["Marseille","Olympique de Marseille"],"Monaco":["AS Monaco","Monaco"],
"Lille":["Lille","LOSC Lille"],"Olympique Lyonnais":["Lyon","Olympique Lyonnais"],
"Hapoel Be'er Sheva":["Hapoel Beer Sheva","Hapoel Be'er Sheva"],
"Hapoel Tel-Aviv":["Hapoel Tel Aviv","Hapoel Tel-Aviv"],
"Maccabi Bnei Raina":["Bnei Reineh","Maccabi Bnei Raina"],"Bnei Yehuda":["Bnei Yehuda Tel Aviv","Bnei Yehuda"],
"Hapoel Nof HaGalil":["Hapoel Nof HaGalil","Hapoel Nazareth Illit"],
"Hapoel Rishon LeZion":["Hapoel Rishon LeZion"],"Hapoel Afula":["Hapoel Afula"],
"Hapoel Ra'anana":["Hapoel Raanana","Hapoel Ra'anana"],"Ironi Modi'in":["Maccabi Ironi Modi'in","Ironi Modiin"],
"Maccabi Umm al-Fahm":["Maccabi Umm al-Fahm","Umm al-Fahm"]}
res=json.load(open(D+'/logos.json'))
def get(u):
    for a in range(5):
        try:
            rq=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'})
            return json.load(urllib.request.urlopen(rq,timeout=15))
        except Exception as e:
            time.sleep(4+a*3)
    return {}
budget=float(sys.argv[1]); t0=time.time(); fixed=0
for r in res:
    if r['logo'] or time.time()-t0>budget: continue
    for q in ALIAS.get(r['name'],[r['name']]):
        d=get('https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t='+urllib.parse.quote(q))
        best=None;bs=-9
        for t in (d.get('teams') or []):
            if t.get('strSport')!='Soccer' or (t.get('strGender') or 'Male')!='Male' or not t.get('strBadge'): continue
            sc=difflib.SequenceMatcher(None,q.lower(),(t.get('strTeam') or '').lower()).ratio()*3
            if sc>bs: bs=sc;best=t
        if best and bs>=2.2:
            r.update(logo=best['strBadge'],matched=best.get('strTeam'),ml=best.get('strLeague'),score=round(bs,2))
            fixed+=1; break
        time.sleep(1.2)
    json.dump(res,open(D+'/logos.json','w'),ensure_ascii=False)
print(f"fixed={fixed} still missing={sum(1 for x in res if not x['logo'])}")

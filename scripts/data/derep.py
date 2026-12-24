import re
p='src/game/cards.js'; s=open(p).read()
# 1) Options where reputation was the ONLY upside keep a real payoff: the
#    "fame" side becomes a concrete benefit that fits the fiction.
#    label -> replacement for the reputation key
SWAP={
 'לצאת עם הקבוצה':'injuryRisk: -6',            # a break actually rests you
 'לצאת ולפרסם באינסטגרם':'injuryRisk: -4',
 'לצלם':'injuryRisk: -5',
 'לסרב להאריך ולדלוף לתקשורת':'physical: 2',    # you train like a man with a point to prove
 'לבקר אותו בתקשורת':'physical: 2',
 'לדרוש מעבר':'physical: 1',
 'להתעקש על התפקיד שלך':'dribbling: 3',         # you keep playing your way, and sharpen it
 'לגבות אותו בפומבי':'physical: 2',
 'לסרב':'physical: 2',
 'לנסות את הדגם החדש':'pace: 3',
 'לדבר כנות':'physical: 2',
 'לענות בצעקות':'physical: 3',
 'לסרב ולהישאר בעמדה שלך':'shooting: 2',
 'נמלטים מזה — אתה לא ילד':'physical: 2',
 'לפרסם — חשיפה זה כוח':'injuryRisk: -4',
 'לעבור לסוכן החדש':'physical: 2',
 'לתקוף את השיפוט בפומבי':'physical: 3',
 'לדבר נגד המאמן':'physical: 3',
 'להגיע ולהישאר שעה':'injuryRisk: -5',
}
def swap_line(m):
    line=m.group(0)
    lab=re.search(r"label: '([^']+)'",line)
    if lab and lab.group(1) in SWAP:
        return re.sub(r'reputation: -?\d+', SWAP[lab.group(1)], line, count=1)
    return line
s=re.sub(r'\{ emoji:.*?\},\n', lambda m: swap_line(m), s)
# 2) Everything else: drop the reputation key entirely, then tidy separators.
s=re.sub(r'reputation: -?\d+, ', '', s)
s=re.sub(r', reputation: -?\d+', '', s)
s=re.sub(r'\{ reputation: -?\d+ \}', '{}', s)
s=s.replace("requires: { reputation: 50 }, ", "requires: { managerTrust: 55 }, ")
s=s.replace('// reputation (drives transfer interest). Every other effect key is an ability',
            '// managerTrust is the only meter. Every other effect key is an ability')
open(p,'w').write(s)
print('reputation refs left in cards.js:', s.count('reputation'))

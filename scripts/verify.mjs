import { CLUBS, LEAGUE_LABELS, TIER_MOD, TIER_NAMES, setSeed } from '../src/game/constants.js';
import { gameReducer, initialState } from '../src/game/reducer.js';
import { simulateWholeLeague, leagueNames } from '../src/game/league.js';
let fail=0; const bad=m=>{console.log('  FAIL:',m);fail++;};
console.log('total clubs:',CLUBS.length);
const n=CLUBS.map(c=>c.name), dup=[...new Set(n.filter((x,i)=>n.indexOf(x)!==i))];
if(dup.length) bad('duplicate names: '+dup);
const byL={};
for(const c of CLUBS){ (byL[c.league] ||= []).push(c);
  if(!TIER_MOD[c.tier]) bad('bad tier '+c.name);
  if(!LEAGUE_LABELS[c.league]) bad('no Hebrew label for '+c.league); }
const EXPECT={'Premier League':20,'Championship':24,'La Liga':20,'Serie A':20,'Bundesliga':18,'Ligue 1':18,'Ligat HaAl':14,'Liga Leumit':16};
for(const [l,want] of Object.entries(EXPECT)){
  const got=(byL[l]||[]).length;
  const logos=(byL[l]||[]).filter(c=>c.logo).length;
  console.log(`  ${l.padEnd(16)} ${String(got).padStart(2)}/${want} clubs  ${logos}/${got} logos`);
  if(got!==want) bad(`${l} has ${got}, expected ${want}`);
}
for(const l of Object.keys(byL)) if(!EXPECT[l]) bad('unexpected league '+l);
console.log('missing logos:',CLUBS.filter(c=>!c.logo).map(c=>c.name).join(', ')||'none');
setSeed(3);
for(const l of Object.keys(byL)){ const n=byL[l].length, t=simulateWholeLeague(leagueNames(l));
  if(t.length!==n) bad(`${l} table has ${t.length} rows, expected ${n}`);
  if(t.some(r=>r.played!==2*(n-1))) bad(l+' clubs did not all play a full season'); }
let s=gameReducer(initialState,{type:'CREATE_PLAYER',name:'T',position:'ST'});
if(s.draftClubs.length!==4) bad('draft returned '+s.draftClubs.length);
if(s.draftClubs.some(c=>c.league!=='Liga Leumit')) bad('draft not from Liga Leumit');
console.log(fail?`\n${fail} PROBLEM(S)`:'\nALL CHECKS PASSED');

// tier sanity: each league must occupy a coherent band, and the ladder must climb

console.log('\n--- TIER LADDER ---');
const grp={};
for(const c of CLUBS)(grp[c.tier] ||= []).push(c);
for(const t of Object.keys(grp).sort()){
  const g=grp[t];
  console.log(`  tier ${t} (${String(g.length).padStart(2)}) mod ${TIER_MOD[t]}  avgOvr ${Math.min(...g.map(c=>c.clubAvgOvr))}-${Math.max(...g.map(c=>c.clubAvgOvr))}  ${TIER_NAMES[t]}`);
  if(!TIER_MOD[t]) console.log('  FAIL: no TIER_MOD for tier '+t);
}
const leagueTiers={};
for(const c of CLUBS)(leagueTiers[c.league] ||= new Set()).add(c.tier);
for(const [l,s] of Object.entries(leagueTiers)){
  const a=[...s].sort((x,y)=>x-y);
  if(a[a.length-1]-a[0]>3) console.log(`  FAIL: ${l} spans tiers ${a.join(',')}`);
}
const excl={'Championship':5,'Ligat HaAl':6,'Liga Leumit':7};
for(const [l,t] of Object.entries(excl)){
  const s=[...leagueTiers[l]];
  if(s.length!==1||s[0]!==t) console.log(`  FAIL: ${l} should be tier ${t} only, got ${s.join(',')}`);
}

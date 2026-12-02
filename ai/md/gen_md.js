// 番号2・3で打つ試合の行を作る
//   node gen_md.js P2 <範囲k> <範囲の数K> <試合数n> <種>        … 要素ごとに、共通の5体の組2つ（段階1と同じ）に入れて、M-Cの206構築と打つ。要素は必ず選出
//   node gen_md.js P3 <範囲k> <範囲の数K> <試合数n> <種> <計画>  … 計画 [{rank,fid,slots}] の各候補で入れ替えた構築を、M-Cの206構築と打つ。入れた枠は必ず選出
// 出力：1行目にJSON（各試合の key・swap）、2行目以降に pegame の入力行
const C=require('./common'); const {Dex,T,toSet,base,makeRng,gameLine}=C; const fs=require('fs');
const [mode,kS,KS,nS,seedS,planF]=process.argv.slice(2); const k=+kS,K=+KS,n=+nS; const R=makeRng(+seedS);
const EL=JSON.parse(fs.readFileSync(__dirname+'/elements.json')); const FQ=JSON.parse(fs.readFileSync(__dirname+'/freq_elems.json'));
const SH=JSON.parse(fs.readFileSync(__dirname+'/../megascr/shells.json'));
const meta=[], lines=[]; let g=0;
const conflict=(a,b)=>base(a)===base(b)||Dex.items.get(a.item).id===Dex.items.get(b.item).id;
if(mode==='P2'){
  for(const e of EL){ if(e.id%K!==k) continue;
    for(const sh of ['shell1','shell2']){
      const mem=SH[sh].map(toSet); const alt=toSet(SH[sh+'_alt']);
      const team=[e.set]; for(const m of mem){ if(conflict(m,e.set)){ if(!conflict(alt,e.set)&&!team.some(x=>conflict(x,alt))) team.push(alt); } else team.push(m); }
      for(let i=0;i<n;i++){ const x=gameLine(team,0,g++,R); lines.push(x.line); meta.push({key:`${e.id}|${sh}`,swap:x.swap,rank:x.rank,kind:x.kind}); } } }
} else if(mode==='P3'){
  const plan=JSON.parse(fs.readFileSync(planF));
  plan.forEach((p,pi)=>{ if(pi%K!==k) return; const t=T.find(x=>x.rank===p.rank); const f=FQ[p.fid];
    for(const slot of p.slots){ const mons=t.mons.map(toSet);
      mons[slot]=f.kind==='poke'?{...f.set}:{...mons[slot],item:f.name};
      for(let i=0;i<n;i++){ const x=gameLine(mons,slot,g++,R); lines.push(x.line); meta.push({key:`${p.rank}|${p.fid}|${slot}`,swap:x.swap,rank:x.rank,kind:x.kind}); } } });
}
console.log(JSON.stringify(meta)); console.log(lines.join('\n'));

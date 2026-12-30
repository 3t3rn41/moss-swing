'use strict';
// Offline oracle. Unit boundary fixtures are isolated from full, input-only runs.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const T=require('../input/trail.js'),G=require('./leap.js'),R=require('./record.js'),routes=require('./lines.js');
const folder=path.resolve(__dirname,'..'),proof=path.join(folder,'rubric','proof');
const file=p=>fs.readFileSync(p,'utf8');
function userFile(p){
 const input=R.check(file(p));const z=input.end;
 console.log(z.stage,input.origin,z.frame+' frames',z.mode,z.stars+' stars','miss='+z.miss,'chain='+z.airLinks);
}
if(process.argv.length>2){
 for(const p of process.argv.slice(2))userFile(p);
 console.log('REPRODUCED',process.argv.length-2);
}else verify();
function verify(){
 let eqs=0,frames=0,arcs=0,predictions=0;
 const eq=(a,b,n)=>{A.deepEqual(a,b,n);eqs++};
 const events=(q,k)=>q.events.filter(row=>row[1]===k).map(row=>row[0]);
 const approx=(a,b)=>A.ok(Math.abs(a-b)<1e-8);
 const trial=(i,...a)=>R.run(i,a);
 eq(T.hz,60);eq(T.valleys.map(d=>[d.rocks.length,d.spools.length,d.drops.length,d.flags.length,d.limit]),[[4,1,3,1,690],[5,2,3,2,960],[5,3,3,2,1150]]);
 eq(require('../input/portrait.cjs')().trim(),file(path.join(folder,'input','chestnut.svg')).trim().replaceAll('\r\n','\n'));
 eq(require('../input/chestnut.js').length,41);
 const marker=file(path.join(__dirname,'vendor','cocos.js'));
 A.ok(marker.includes('Cocos2d-html5-v2.2.2'));
 for(const name of ['valley.js','wood.js','ranger.js','canopy.js','vendor/cocos.js'])A.ok(file(path.join(__dirname,'index.html')).includes(name));
 console.log('R01 R02 · assets and course data');
 // Compare two different sets of inputs and their independent expected endpoints.
 const ends=[
  ['dew',206,[1271.281,213],1,3,1,0,1,[103,161,203]],
  ['mist',276,[1747.969,190],3,4,2,0,2,[87,145,190,270]],
  ['dusk',322,[2135.987,193],7,4,3,1,2,[53,192,244,319]]
 ];
 for(const [i,cmd] of routes.entries()){
   const q=G.spawn(i),d=G.room(q),seq=R.bitsAt(cmd);
   let bit;
   while((bit=seq())!==null){
     eq(q.mode,'run');G.tick(q,bit);frames++;
     A.ok(Number.isFinite(q.x+q.y+q.vx+q.vy+q.cam)&&q.x>=16&&q.x<=d.end-16&&q.y>=16);
     A.ok(q.cam>=0&&q.cam<=d.end-960);
     if(q.rock>=0)approx(q.y,G.ledge(d.rocks[q.rock],q.t));
     if(q.current){
       arcs++;const c=q.current;
       approx(Math.hypot(q.x-c.x,q.y+T.hand-c.y),c.r);
       A.ok(c.r<=T.leash&&c.r>=65&&Math.abs(c.a)<=1.32&&q.rock===-1);
       if(c.frames===1||c.frames%7===0){
          const copy=JSON.stringify(q),forecast=G.predict(q);
          eq(JSON.stringify(q),copy);A.ok(forecast.dots.length<=18);
          const f=structuredClone(q);let contact=null;
          for(let k=1;k<=72;k++){
            G.tick(f,2+(forecast.transfer&&k>=5?8:0));
            if(f.mode==='lost'||f.rock>=0||f.current){contact=[f.x,f.y,f.rock];break}
          }
          eq(forecast.contact,contact);
          eq(forecast.good,!!(f.mode!=='lost'&&(forecast.transfer?f.current?.id===1:f.rock===d.landing[c.id])));predictions++;
       }
     }
   }
   const z=G.data(q);eq(z.mode,'clear');eq([z.dew,z.stars,z.miss],[7,3,0]);eq(q.trace,cmd);
   eq([z.stage,z.frame,z.foot,z.mask,z.jumps,z.hooks,z.airLinks,z.flags,events(q,'land')],ends[i]);
   eq(R.check(R.pack(q,'tour')).end,z);
   const before=G.data(q);G.tick(q,4);eq(G.data(q),before);eq(G.restore(q,true),false);
   if(i===2){eq(events(q,'transfer'),[123]);eq(events(q,'cast'),[116,163,293]);eq(events(q,'flag'),[68,200])}
 }
 eq(frames,804);console.log('R03–R08 · '+frames+' route frames, '+arcs+' constrained frames, '+predictions+' checked predictions');
 // Timing at either side of the coyote-time and pre-landing buffers.
 eq(trial(0,[2,42],[6,1]).jumps,1);eq(trial(0,[2,43],[6,1]).jumps,0);
 eq(trial(0,[4,1],[0,36],[4,10]).jumps,1);eq(events(trial(0,[4,1],[0,37],[4,10]),'jump'),[1,45]);
 eq(trial(0,[4,90]).jumps,1);eq(trial(0,[3,150]).x,69);eq(trial(0,[1,50]).x,16);
 eq(trial(0,[8,100]).catches,0);eq(trial(0,[2,30],[14,5]).catches,0);eq(trial(0,[2,30],[14,6]).catches,1);
 const window=[];
 for(let wait=28;wait<=66;wait++){
   const a=trial(0,[2,30],[14,wait]);
   const cast=G.predict(a);
   const c=structuredClone(a);
   while(c.mode==='run'&&c.rock===-1&&c.t-a.t<80)G.tick(c,2);
   eq(cast.good,c.rock===1);
   if(c.rock===1)window.push(wait);
 }
 eq(window,Array.from({length:16},(_,i)=>i+40));
 const miss=trial(2,[2,17],[6,1],[2,56],[14,41],[2,42]);eq([miss.mode,miss.linked,miss.fallen],['lost',false,1]);
 const stuck=trial(0,[2,30],[14,44],[2,2],[10,2]);eq([stuck.catches,stuck.previous,stuck.current],[1,0,null]);
 const lift=trial(1,[2,25],[14,42],[2,33],[6,1],[2,44]);
 eq([lift.rock,G.data(lift).foot[1]],[2,177.264]);
 G.tick(lift,0);approx(lift.y,192+41*Math.sin(2*Math.PI*(146+32)/188));
 const windy=trial(1,[2,25],[14,42],[2,33],[6,1],[2,20]);A.ok(windy.x>740&&windy.x<1070);
 approx(windy.vx,5.35-.122);
 const red=trial(2,[2,29]),gap=trial(0,[2,59]);
 eq([red.crash,gap.crash],['碰到了赤棘球','跌入雾谷']);eq([red.fallen,red.flag,red.mode],[1,-1,'lost']);
 A.ok(G.restore(red));eq([red.x,red.rock,red.dew,red.fallen],[59,0,0,1]);eq(G.restore(red),false);
 const cp=trial(2,...routes[2].slice(0,6),[2,42],[6,1],[2,42],[14,14]);
 eq([cp.linked,cp.flag,cp.dew,cp.latched],[true,1,7,7]);
 A.ok(G.restore(cp,true));eq([cp.x,cp.rock,cp.linked,cp.latched,cp.dew,cp.fallen],[1376,2,true,3,3,1]);
 eq(R.check(R.pack(cp,'manual')).end,G.data(cp));
 // Isolated finish trigger fixture. Put a runner on the last landing without a valid handover.
 const gate=G.spawn(2);Object.assign(gate,{rock:4,x:2160,y:193,latched:7});G.tick(gate,0);
 eq([gate.blocked,gate.mode,G.rating(gate)],[true,'run',0]);gate.linked=true;gate.latched=3;G.tick(gate,0);eq(gate.mode,'run');
 gate.latched=7;G.tick(gate,0);eq(gate.mode,'clear');
 eq(G.rating(trial(0,[2,18],[14,54],[2,54],[6,1],[2,39],[6,1],[2,41])),1);
 for(const n of [484,485])eq(G.rating(trial(0,[0,n],...routes[0])),n===484?3:2);
 console.log('R03–R08 · input windows, checkpoint rollback, plate, gust, hazards, scoring and gate');
 const catalog=[['dew',0,204,[1270.685,213],0,3],['mist',1,276,[1749.111,190],0,3],['dusk',2,338,[2198.932,193],0,3],['return',0,243,[1271.35,213],2,2]];
 for(const [key,i,n,xy,r,s] of catalog){
    const replay=R.check(file(path.join(proof,key+'.json')));
    const {q,end}=replay;
    eq([replay.stage,replay.origin,end.frame,end.mode,end.foot,end.miss,end.stars,end.dew],[i,'manual',n,'clear',xy,r,s,7]);
    A.notDeepEqual(routes[i],q.trace);
    if(key==='return')eq(q.trace.filter(a=>a[0]<0),[[-1,1],[-2,1]]);
    if(key==='dusk')eq(events(q,'transfer'),[128]);
 }
 const rows=file(path.join(proof,'samples.csv')).trim().split(/\r?\n/).slice(1);
 eq(rows.length,156);const scenes=new Set();
 for(const row of rows){
    const [key,name,frame,panel,ring,mask,dew,ground,x,y,stars]=row.split(',');
    A.ok(catalog.some(entry=>entry[0]===key));
    const record=JSON.parse(file(path.join(proof,key+'.json')));
    const q=G.spawn(record.stage),next=R.bitsAt(record.commands);scenes.add(key);
    for(let n=0;n<Number(frame);n++){const bit=next();A.ok(bit!==null&&bit>=0);G.tick(q,bit)}
    const z=G.data(q);
    eq([name,+frame,panel,+ring,+mask,+dew,+ground,+x,+y,+stars],[z.stage,z.frame,z.mode,z.hooked,z.mask,z.dew,z.ground,...z.foot,z.stars]);
 }
 eq(scenes.size,4);
 const sample=JSON.parse(file(path.join(proof,'dew.json')));
 const invalid=[
   ()=>R.check('{'),()=>R.check('{}'),()=>R.run(3,[]),()=>R.run(0,[[-1,1]]),()=>R.run(0,[[2,60]]),
   ()=>R.run(0,[[2,59],[-2,1]]),()=>R.run(0,[[0,108001]]),()=>R.run(0,new Array(72001).fill([1,1])),
   ()=>R.check(JSON.stringify({...sample,final:{...sample.final,frame:1}})),
   ()=>R.check(JSON.stringify({...sample,origin:'other'})),()=>R.check(JSON.stringify({...sample,commands:[[0,1]]})),
   ...[[16,1],[-3,1],[1,.1],[1,0],[1,-1],[null,10],[3,4,5],[3],[-1,10],[-2,2]].map(v=>()=>R.run(0,[v]))
 ];
 for(const reject of invalid)A.throws(reject);
 console.log('R09 R10 · '+catalog.length+' browser records, '+invalid.length+' rejected invalid cases');
 const rig=require('./pose.cjs')();eq(rig.length,8);
 console.log('R04 R06 · '+rig.length+' pose streams, rope, limb lengths and support verified');
 console.log('RESULT PASS · '+eqs+' equality checks plus numeric, bounds and rejection assertions');
}

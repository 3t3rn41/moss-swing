'use strict';
// Frame-by-frame checks for the delivered rig. Coordinates here are in the 960×540 world.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const F=require('./leap.js'),R=require('./ranger.js'),D=require('./lines.js'),K=require('../input/trail.js');
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const close=(a,b)=>A.ok(Math.abs(a-b)<1e-6,a+' ≠ '+b);
// Express all grips, supports and heads in screen-facing coordinates.
// Bone lengths use the third coordinate during a turn. The side pose lies at z = 0.
function screen(p){
 if(p.turn)return p.turn;
 const pt=([x,y])=>[p.face*x,y,0];
 return {arms:p.arms.map(v=>v.map(pt)),legs:p.legs.map(v=>v.map(pt)),
         feet:p.feet.map(f=>({toe:pt(f.toe),offset:p.face*f.offset})),head:pt(p.head)};
}
const span=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function measure(key,index,source){
 const q=F.spawn(index);
 let old=null,grips=0,stance=0,drift=0,strides=0,wristChange=0,turns=0,headChange=0;
 for(const [mask,count] of source){
  if(mask<0){A.ok(F.restore(q,mask===-2));old=null;continue}
  for(let j=0;j<count;j++){
   if(q.mode!=='run')break;
   F.tick(q,mask);
   const pose=R.pose(q),view=screen(pose);
   if(pose.turn)turns++;
   // Compare depth-matched paws in the world and relative to each shoulder.
   // Hand preparation for grasping is checked as a separate action.
   if(q.rock>=0&&!q.gait.reach&&Math.abs(q.vx)>0){
     const dx=view.feet[0].toe[0]-view.feet[1].toe[0];
     const palms=view.arms[0][2][0]-view.arms[1][2][0];
     const leads=palms-view.arms[0][0][0]+view.arms[1][0][0];
     if(Math.abs(dx)>1){
       A.ok(dx*leads<0,key+' free stride at '+q.t);
       A.ok(dx*palms<0,key+' paw placement at '+q.t);
       strides++;
     }
   }
   if(old){
     headChange=Math.max(headChange,dist(old.view.head,view.head));
     for(let i=0;i<2;i++)wristChange=Math.max(wristChange,dist(old.view.arms[i][2],view.arms[i][2]));
   }
   if(q.current){
    grips++;
    close(Math.hypot(q.current.x-q.x,q.current.y-q.y-K.hand),q.current.r);
   }
   for(let k=0;k<2;k++){
    const [a,b,c]=pose.arms[k],[d,e,f]=pose.legs[k],{toe,offset}=pose.feet[k];
    close(dist(a,b),10.6);close(dist(b,c),10.6);close(dist(d,e),9.4);close(dist(e,f),13.3);
    close(dist(f,[toe[0]-2.8*Math.cos(offset)+2.7*Math.sin(offset),toe[1]-2.7*Math.cos(offset)-2.8*Math.sin(offset)]),0);
    const [u,v,w]=view.arms[k],[hip,knee,ankle]=view.legs[k];
    close(span(u,v),10.6);close(span(v,w),10.6);
    close(span(hip,knee),9.4);close(span(knee,ankle),13.3);
    A.ok(span(hip,ankle)>6.24&&span(u,w)>5.44,key+' articulation '+q.t);
    if(q.current){
     const {x,y,r}=q.current,u=k*5.2/r;
     close(dist(c,[(x-q.x)*pose.face*u,-K.hand-(y-q.y-K.hand)*u]),0);
     close(dist(w,[(x-q.x)*u,-K.hand-(y-q.y-K.hand)*u]),0);
    }
    if(q.rock>=0){
     const rock=F.room(q).rocks[q.rock];
     close(F.ledge(rock,q.t),q.y);
     A.ok(e[1]+4.05<=0&&d[1]+7.9<=0&&f[1]+2.44<=0);
     A.ok(knee[1]+4.05<=0&&hip[1]+7.9<=0&&ankle[1]+2.44<=0);
     const supported=q.x+view.feet[k].toe[0];
     close(supported,q.x+pose.face*toe[0]);
     if(pose.planted[k]){
       close(view.feet[k].toe[1],0);close(view.feet[k].offset,0);close(toe[1],0);A.ok(supported>=rock[0]&&supported<=rock[1]);
       if(old&&old.rock===q.rock&&old.pose.planted[k]){
        const prev=old.x+old.view.feet[k].toe[0];
        close(prev,supported);drift=Math.max(drift,Math.abs(prev-supported));stance++;
       }
     }
    }
   }
   old={rock:q.rock,pose,view,x:q.x};
  }
 }
 return [key,q.t,grips,stance,drift,strides,wristChange,turns,headChange];
}
function verify(){
 const primary=D.map((cmd,i)=>measure('tour'+(i+1),i,cmd));
 const samples=['dew','mist','dusk','return'].map(key=>{
   const r=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../rubric/proof',key+'.json'),'utf8'));
   return measure(key,r.stage,r.commands);
 });
 const group=[...primary,...samples,measure('edge',1,[[1,24],[0,13],[2,26]])];
 A.equal(primary.reduce((s,r)=>s+r[1],0),804);
 A.equal(primary.reduce((s,r)=>s+r[2],0),239);
 A.equal(primary.reduce((s,r)=>s+r[3],0),126);
 A.equal(primary.reduce((s,r)=>s+r[5],0),149);
 A.ok(primary.every(r=>r[6]<10));
 A.ok(group.every(r=>r[6]<10.6&&r[8]<9));
 A.ok(group[7][7]>=24);
 // Cast from a low, fast arc at the edge of the second ledge in stage 3.
 const run=D[2].flatMap(([code,n])=>Array(n).fill([code,1]));
 for(const start of [61,62]){
   const clip=measure('quick'+start,2,run.slice(0,start).concat([[14,24],[0,13],[2,26]]));
   A.ok(clip[2]>0&&clip[3]>0&&clip[6]<10.6&&clip[8]<9);
 }
 return group;
}
if(require.main===module){console.log('route,frames,grips,adjacent_support,max_world_drift,opposed_steps,largest_wrist_step,turn_ticks,largest_head_step');for(let row of verify())console.log(row.join(','));console.log('POSE PASS')}
module.exports=verify;

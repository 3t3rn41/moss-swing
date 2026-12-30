/* Deterministic 60 Hz controller. Bits L=1 R=2 J=4 cord=8. */
(function(){
'use strict';
const K=typeof module==='object'?require('../input/trail.js'):window.MossSurvey;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),cycle=Math.PI*2;
const room=q=>K.valleys[q.index],low=(n,k)=>Math.max(0,n-k);
const count=bits=>bits.toString(2).split('1').length-1;
const offset=(a,t)=>a[3]?a[3]*Math.sin(cycle*(t+a[5])/a[4]):0;
const ledge=(a,t)=>a[2]+offset(a,t),thorn=(a,t)=>a[1]+offset(a,t);
const all=q=>q.latched===(1<<room(q).spools.length)-1&&(!room(q).pair||q.linked);
const dy=x=>Math.round(x*1000)/1000;
function spawn(index=0){
 if(!Number.isInteger(index)||!K.valleys[index])throw RangeError('unknown valley');
 const d=K.valleys[index];
 return {index,mode:'run',t:0,x:d.start,y:d.rocks[0][2],vx:0,vy:0,rock:0,face:1,pre:0,buffer:0,grace:K.grace,
  current:null,previous:-1,lockout:0,latched:0,linked:false,dew:0,flag:-1,checkpoint:null,
  fallen:0,jumps:0,catches:0,throws:0,chains:0,crash:'',events:[],cam:0,show:0,banner:'',air:0,
  trace:[],trail:[],blocked:false,gait:{origin:d.start,step:0,impact:-80,off:-90,drop:-100,sway:0,facing:1,heading:6,brush:6}};
}
function note(q,kind,msg){
 q.banner=msg;q.show=118;
 q.events.push([q.t,kind,dy(q.x),dy(q.y),q.rock,q.latched,q.dew]);
 if(q.events.length>500)q.events.shift();
}
function encode(q,code){
 const last=q.trace.at(-1);
 if(last&&last[0]===code&&code>=0)last[1]++;else q.trace.push([code,1]);
}
function launchPad(q){
 if(q.flag<0)return [0,room(q).start];
 const p=room(q).flags[q.flag];return [p[0],p[1]];
}
function restore(q,manual=false){
 if(!(q.mode==='lost'||manual&&q.mode==='run'))return false;
 if(manual){q.fallen++;encode(q,-2)}else encode(q,-1);
 const [i,x]=launchPad(q),cp=q.checkpoint;
 Object.assign(q,{mode:'run',x,rock:i,vx:0,vy:0,y:ledge(room(q).rocks[i],q.t),pre:0,grace:K.grace,buffer:0,
     current:null,previous:-1,lockout:0,air:0,crash:'',latched:cp?.latched||0,linked:cp?.linked||false,
     face:1,dew:cp?.dew||0,cam:clamp(x-280,0,room(q).end-960),trail:[],blocked:false});
 q.gait={origin:x,step:0,impact:-80,off:-90,drop:-100,sway:0,facing:1,heading:6,brush:6};
 note(q,'retry',cp?'回到旗点，保留存档时的藤环和露珠':'回到入口');return true;
}
function available(q){
 if(q.current||q.rock!==-1||q.lockout)return -1;
 const d=room(q);
 let tag=-1,best=Infinity;
 for(const [id,[x,y]] of d.spools.entries()){
   const u=x-q.x,v=y-q.y-K.hand,h=Math.hypot(u,v);
   if(id===q.previous||v<K.catchHeight||h>K.leash||h<65||u*q.face< -54)continue;
   if(h<best){best=h;tag=id}
 }
 return tag;
}
function grip(q,id){
 const d=room(q),[x,y]=d.spools[id];
 const dx=q.x-x,space=y-q.y-K.hand,r=Math.hypot(dx,space),a=Math.atan2(dx,space);
 const momentum=q.vx*Math.cos(a)+q.vy*Math.sin(a);
 const v=q.face*Math.max(1.15,q.face*momentum);
 q.current={id,x,y,r,a,v,frames:0};q.latched|=1<<id;q.catches++;
 const chain=q.previous!==-1;
 if(chain){
   q.chains++;
   if(d.pair&&q.previous===d.pair[0]&&id===d.pair[1])q.linked=true;
 }
 note(q,chain?'transfer':'grip',chain?'空中换索成功':'抓稳藤环 · 穿过最低点再放手');
 q.buffer=0;q.grace=0;
}
function leave(q){
 const t=q.current;
 q.vx=Math.cos(t.a)*t.v*0.62;q.vy=Math.min(7.85,Math.sin(t.a)*t.v*0.62+4.3);
 q.previous=t.id;q.current=null;q.lockout=4;q.throws++;q.buffer=0;
 note(q,'cast',room(q).pair&&t.id===0&&!q.linked?'再次按住牵索，接第二枚藤环':'松索飞跃');
}
function arc(q,direction){
 const c=q.current;
 const a=-K.gravity*Math.sin(c.a)+direction*.162*Math.cos(c.a);
 c.v=clamp(c.v*.998+a,-12.2,12.2);
 c.a+=c.v/c.r;c.frames++;
 if(Math.abs(c.a)>1.32){
   c.a=clamp(c.a,-1.32,1.32);c.v=-c.v*.32;
 }
 q.x=c.x+c.r*Math.sin(c.a);q.y=c.y-K.hand-c.r*Math.cos(c.a);
 q.vx=c.v*Math.cos(c.a);q.vy=c.v*Math.sin(c.a);
}
function drift(q,direction){
 const gust=room(q).gusts.reduce((k,[u,v,s])=>k+(q.x>=u&&q.x<=v?s:0),0);
 if(direction){
   const aligned=q.vx*direction;
   if(aligned<K.pace)q.vx=direction*Math.min(K.pace,aligned+.31);
   else q.vx=direction*Math.max(K.pace,aligned-.087);
 }else q.vx*=.951;
 q.vx=clamp(q.vx+gust,-12.5,12.5);q.vy=Math.max(-14.8,q.vy-K.gravity);
 q.x+=q.vx;q.y+=q.vy;
}
function settle(q,lastY){
 if(q.current)return;
 const d=room(q);let best=-1,high=-Infinity;
 for(const [i,a] of d.rocks.entries()){
   if(q.x<a[0]-3||q.x>a[1]+3)continue;
   const h=ledge(a,q.t),before=ledge(a,q.t-1);
   if(lastY>=before-.001&&q.y<=h+.001&&q.vy<=h-before+.001&&h>high){best=i;high=h}
 }
 if(best===-1)return;
 q.y=high;q.vy=0;q.rock=best;q.grace=K.grace;q.previous=-1;q.lockout=0;q.air=0;
 q.vx=clamp(q.vx,-K.pace,K.pace);
 note(q,'land','落在第 '+(best+1)+' 座平台');
 q.show=30;
}
function fall(q,cause){
 q.mode='lost';q.crash=cause;
 q.current=null;q.fallen++;note(q,'lost',cause);
}
function collect(q){
 const d=room(q);
 for(const [i,[x,y]] of d.drops.entries()){
    if(q.dew>>i&1)continue;
    if(Math.hypot(x-q.x,y-q.y-27)<=39){
       q.dew|=1<<i;note(q,'dew','拾到露珠 · '+count(q.dew)+' / '+d.drops.length);
    }
 }
 for(const [i,[rock,where,need]] of d.flags.entries()){
    if(i<=q.flag||q.rock!==rock||q.x<where-20)continue;
    if((q.latched&need)!==need||d.pair&&need>0&&!q.linked)continue;
    q.flag=i;q.checkpoint={latched:q.latched,dew:q.dew,linked:q.linked};note(q,'flag','旗点已存 · 跌落后从这里再来');
 }
 if(q.rock===d.rocks.length-1&&q.x>=d.finish-25){
    if(!all(q)){
       if(!q.blocked)note(q,'incomplete','藤环还没接齐 · 按 R 回上一处旗点');
       q.blocked=true;return;
    }
    q.mode='clear';note(q,'finish',d.name+' · 已把雏鸟送回巢中');
 }
}
function tick(q,code){
 if(q.mode!=='run')return;
 if(!Number.isInteger(code)||code<0||code>15)throw RangeError('invalid input');
 encode(q,code);q.t++;q.show=low(q.show,1);q.lockout=low(q.lockout,1);
 const d=room(q),oldY=q.y,dir=Number(!!(code&2))-Number(!!(code&1)),reach=!!(code&8);
 const previous=q.current,ground=q.rock;
 if(dir)q.face=dir;
 if((code&4)&&!(q.pre&4))q.buffer=K.queue;
 if(q.current&&!reach)leave(q);
 if(!q.current){
   if(q.rock>=0)q.grace=K.grace;
   if(q.buffer&&q.grace){
      q.rock=-1;q.vy=K.launch;q.jumps++;q.grace=0;q.buffer=0;
      note(q,'jump','向金色藤环靠近，空中按住牵索');q.show=38;
   }
   if(q.rock!==-1){
     const a=d.rocks[q.rock];
     q.vx=dir?clamp(q.vx+dir*.99,-K.pace,K.pace):q.vx<0?Math.min(0,q.vx+1.31):Math.max(0,q.vx-1.31);
     q.x+=q.vx;q.y=ledge(a,q.t);
     if(q.x<a[0]-3||q.x>a[1]+3){q.rock=-1;q.vy=0;q.grace=K.grace}
   }else{
     const anchor=reach?available(q):-1;
     if(anchor>=0)grip(q,anchor);
     else {drift(q,dir);settle(q,oldY);q.grace=low(q.grace,1)}
   }
 }
 if(q.current)arc(q,dir);
 q.buffer=low(q.buffer,1);q.pre=code;
 if(q.rock===-1)q.air++;
 if(q.x<16||q.x>d.end-16){q.x=clamp(q.x,16,d.end-16);q.vx=0}
 for(const a of d.hazards)if(Math.hypot(q.x-a[0],q.y+21-thorn(a,q.t))<a[2]+14){fall(q,'碰到了赤棘球');break}
 if(q.y<16&&q.mode==='run')fall(q,'跌入雾谷');
 if(q.mode==='run')collect(q);
 // Presentation clocks have no authority over collisions, impulses or scoring.
 if(q.gait){
   const g=q.gait;
   if(ground!==-1&&q.rock===-1){g.off=q.t;g.from=g.step;g.ledge=[d.rocks[ground][0]+.7-g.origin-g.step,d.rocks[ground][1]-.7-g.origin-g.step]}
   if(ground===-1&&q.rock!==-1){g.brake=g.switchLead?0.158:(q.t-g.drop===3?.083:0);g.impact=q.t;g.origin=q.x-(((g.footLead||g.heading||q.face)<0)!==!!g.switchLead?22:0);g.step=q.x-g.origin}
   if(previous&&!q.current){g.drop=q.t;g.sway=previous.a;g.release=previous.frames}
   if(q.rock!==-1)g.step=q.x-g.origin;
   if(q.current&&!previous)g.facing=q.face;
   // Signed steps around the vertical axis. Input direction always applies immediately.
   // Delay the tail by two ticks. At 60 Hz a complete turn takes one fifth of a second.
   const towards=q.current||(q.rock<0&&q.t-g.drop<5)?g.facing:q.face;
   const aim=towards*6;
   const last=g.heading??6;
   g.heading=clamp(aim,last-1,last+1);
   const previousBrush=g.brush??6;
   const shadowTarget=g.heading===aim?aim:clamp(previousBrush,g.heading-2,g.heading+2);
   g.brush=clamp(shadowTarget,previousBrush-1,previousBrush+1);
   // Let shoulders settle over a few ticks when an edge stops a run.
   g.sweep=clamp(Math.abs(q.vx)/K.pace,Math.max(0,(g.sweep||0)-.235),1);
   g.rest=q.rock>=0&&q.vx===0?Math.min(4,(g.rest||0)+1):0;
   // The palms close on contact. The torso and tail follow over several ticks.
   const near=q.rock<0&&(code&8)&&d.spools.some(([x,y],i)=>i!==q.previous&&
     (x-q.x)*q.face>=-54&&y-q.y-K.hand>=36&&Math.hypot(x-q.x,y-q.y-K.hand)<K.leash+47);
   const edge=q.rock>=0&&d.spools.some(([x,y],i)=>(!(q.latched&(1<<i))||!!(code&8))&&
     (x-q.x)*q.face>=0&&y-q.y-K.hand>=48&&Math.hypot(x-q.x,y-q.y-K.hand)<K.leash+40);
   g.reach=clamp((g.reach||0)+(edge ? .14 : -.15),0,1);
   const approach=!q.current&&q.vy<0&&d.rocks.some(a=>{const dy=q.y-ledge(a,q.t);
     return dy>=0&&dy<=-q.vy*6+10&&q.x+q.vx*4>=a[0]-12&&q.x+q.vx*4<=a[1]+12});
   // A trailing paw prepares for the usable top of a moving ledge.
   // This look-ahead adjusts the drawing only.
   if(approach&&!q.current){
     let first=9;
     for(const slab of d.rocks){
       if(q.y<ledge(slab,q.t))continue;
       for(let eta=1;eta<first;eta++){
         const center=q.x+q.vx*eta;
         if(q.y+eta*q.vy-.5*K.gravity*eta*(eta+1)>ledge(slab,q.t+eta))continue;
         if(center>=slab[0]-12&&center<=slab[1]+12){
           first=eta;
           g.pad=[Math.min(3.7,slab[0]+.7-center),Math.max(-3.7,slab[1]-.7-center)];
         }
         break;
       }
     }
   }else if(q.rock>=0||q.current)g.pad=null;
   g.arrival=q.rock>=0||q.current?0:clamp((g.arrival||0)+(approach?.185:-.174),0,1);
   // Releasing just below a one-way ledge can leave fewer than five ticks for landing.
   // Trace the free arc through its apex and make room for both toes before contact.
   if(q.rock>=0||q.current||q.t-g.drop>8)g.switchLead=false;
   let quick=0;
   if(q.rock<0&&!q.current&&q.t-g.drop<9&&q.vy<=K.gravity*3.75){
      const w={x:q.x,y:q.y,vx:q.vx,vy:q.vy,index:q.index};
      for(let dt=1;dt<7&&!quick;dt++){
        const prev=w.y;drift(w,dir);
        for(const slab of d.rocks){
          const upper=ledge(slab,q.t+dt),before=ledge(slab,q.t+dt-1);
          if(w.x<slab[0]-3||w.x>slab[1]+3||prev<before-.001||w.y>upper+.001||w.vy>upper-before+.001)continue;
          quick=dt;
          g.pad=[Math.min(3.7,slab[0]+.7-w.x),Math.max(-3.7,slab[1]-.7-w.x)];
          break;
        }
      }
      if(quick>0){
          if(quick+q.t-g.drop<=2)g.switchLead=true;
          g.arrival=Math.max(g.arrival,clamp(1-quick/6,0,(q.t-g.drop+1)*(g.switchLead?0.326:.23)));
      }
   }
   // Keep the fore/aft order of the two approaching feet through a turn.
   if(g.arrival>0)g.footLead=g.footLead||Math.sign(g.heading)||Math.sign(last)||q.face;
   else g.footLead=0;
   g.palm=q.rock>=0||q.current?0:clamp((g.palm||0)+((code&8)&&near ? .25 : -.23),0,1);
   const goal=q.current ? 1 : near&&!approach ? .65 : 0;
   const hold=g.load||0;
   g.load=q.rock<0?clamp(goal,hold-.119,hold+.185):0;
   if(quick)g.load=Math.min(g.load,Math.max(1-g.arrival,hold-(g.switchLead?.355:.26)));
 }
 const aim=clamp(q.x-311+.93*q.vx,0,d.end-960);
 q.cam+=clamp((aim-q.cam)*.15,-14,14);
 if(q.t%2===0){
    q.trail.push([q.x,q.y+21]);if(q.trail.length>8)q.trail.shift();
 }
}

function predict(q){
 if(!q.current)return null;
 // A short counterfactual run in a detached state, assuming continued travel.
 const u={...q,gait:null,events:[],trace:[],trail:[],current:{...q.current}};
 const d=room(q),chain=d.pair&&q.current.id===d.pair[0]&&!q.linked;
 const dots=[],dir=q.face===1?2:1;
 const where=d.landing[q.current.id];
 let good=false,contact=null,eta=null,anchor=null;
 for(let frame=1;frame<=72;frame++){
   tick(u,dir+(chain&&frame>=5?8:0));
   if(frame%4===0)dots.push([u.x,u.y+21]);
   if(u.mode==='lost'||u.rock>=0||u.current){
     contact=[u.x,u.y,u.rock];eta=frame;
     if(u.current)anchor=[u.current.x,u.current.y,u.current.id];
     good=u.mode!=='lost'&&(chain?u.current?.id===d.pair[1]:u.rock===where);
     break;
   }
 }
 return {dots,good,contact,transfer:!!chain,eta,anchor};
}
function rating(q){
 if(q.mode!=='clear')return 0;
 const f=count(q.dew)===room(q).drops.length;
 return 1+Number(f)+Number(f&&q.fallen===0&&q.t<=room(q).limit);
}
function data(q){
 return {stage:room(q).id,frame:q.t,mode:q.mode,foot:[dy(q.x),dy(q.y)],velocity:[dy(q.vx),dy(q.vy)],ground:q.rock,
   hooked:q.current?.id??-1,angle:dy(q.current?.a||0),radius:dy(q.current?.r||0),previous:q.previous,
   mask:q.latched,linked:q.linked,flags:q.flag+1,dew:q.dew,jumps:q.jumps,hooks:q.catches,casts:q.throws,
   airLinks:q.chains,miss:q.fallen,reason:q.crash,stars:rating(q)};
}
const api={spawn,tick,room,restore,ledge,thorn,count,available,all,predict,rating,data};
if(typeof module==='object')module.exports=api;else window.MartenPlay=api;
})();

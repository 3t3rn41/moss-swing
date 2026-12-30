/* Chestnut, a ground- and tether-constrained two-dimensional skeleton.
   Positions are in foot space, +y down. Keep anatomy available for offline checks. */
(function(){
'use strict';
const F=typeof module==='object'?require('./leap.js'):window.MartenPlay;
const K=typeof module==='object'?require('../input/trail.js'):window.MossSurvey;
const {sin,cos,atan2,max,min,hypot,sqrt,PI}=Math;
const clamp=(x,l,h)=>min(h,max(x,l)),mix=(a,b,t)=>a+(b-a)*t;
const ease=x=>(x=clamp(x,0,1),x*x*(3-2*x));
const blend=(a,b,f)=>[mix(a[0],b[0],f),mix(a[1],b[1],f)];
function joint(root,end,L,R,sign){
 const x=end[0]-root[0],y=end[1]-root[1],r=hypot(x,y)||.0001;
 const span=clamp(r,Math.abs(L-R)+.001,L+R-.001),u=x/r,v=y/r;
 const m=(span*span+L*L-R*R)/(2*span),h=sign*sqrt(max(0,L*L-m*m));
 return [root,[root[0]+u*m-v*h,root[1]+v*m+u*h],[root[0]+u*span,root[1]+v*span]];
}
function sidePose(q,t=q.t/60){
 const g=q.gait||{impact:-50,step:0,off:-80,drop:-100,sway:0};
 const sc=q.t? q.t/60:t;
 const hooked=q.current,air=q.rock<0,lapse=q.t-g.drop;
 const face=hooked?g.facing:(lapse<5&&air?g.facing:q.face);
 const travel=clamp(Math.abs(q.vx)/K.pace,0,1);
 const weight=(g.load||0)*(air?(.62+.38*ease((q.t-g.off)/4)):1);
 const release=air&&!hooked&&lapse<10?(1-ease(lapse/10))*weight:0;
 const a=(hooked?hooked.a:g.sway)*face;
 const load=hooked?ease((hooked.frames+1)/6):ease(((g.release||0)+1)/6)*release;
 const landing=q.t-g.impact;
 const spring=air||landing>11?0:2.7*Math.sin((landing+1)*.52)*Math.exp(-.23*landing);
 const push=air?ease((q.t-g.off+1)/6):0,fall=clamp(-q.vy/12,-1,1);
 const cycle=(g.step||0)*PI/22,run=air?0:(g.sweep??travel);
 const shift=sin(sc*3.25)*.4*(1-run),bounce=1.27*cos(cycle*2)*run;
 const pelvis=[-5.6+(air?travel*(1-push):run)*2.7,min(-14.25,-16.45+spring+bounce+shift)+push*(1+2*fall)];
 const brace=ease(g.reach||0);
 const settle=air&&!hooked?ease(g.arrival||0)*(1-weight):0;
 const brake=(g.brake||0)*(1-ease(landing/4));
 const spine=air?mix(-.93+.3*travel,-.70+.41*fall,push*(1-settle)):-.93+.3*run+.02*spring;
 const baseAngle=mix(spine,-1.68,brace);
 const pivot=(p,b)=>[p[0]*cos(b)-(p[1]+K.hand)*sin(b),-K.hand+p[0]*sin(b)+(p[1]+K.hand)*cos(b)];
 const tilt=-a*load*.46;
 const suspend=p=>pivot(p,tilt);
 const hip=blend(pelvis,suspend([-16.1,-4.9+.7*sin(sc*9)]),weight);
 const neck=blend([pelvis[0]+18*cos(baseAngle),pelvis[1]+18*sin(baseAngle)],[-12-1.7*sin(a)*load,-18.3+1.2*sin(tilt)],weight);
 if(brake){
    hip[0]-=brake*16;hip[1]+=brake*3;
    neck[0]-=brake*22;neck[1]+=brake*10;
 }
 // On low swings, pivot the pelvis behind the chest and tuck the rear
 // foot forward. Distribute the clearance over both legs and the spine.
 let tuck=0;
 if(air&&weight>.001){
    for(const slab of F.room(q).rocks){
      const gap=q.y-F.ledge(slab,q.t);
      const across=ease(min(q.x-slab[0]+58,slab[1]+58-q.x)/38);
      tuck=max(tuck,across*ease((24-Math.abs(gap))/18));
    }
    tuck*=weight*ease((hip[1]+11)/8);
    hip[0]-=3.96*tuck;hip[1]-=5.36*tuck;
 }
 const lean=atan2(neck[1]-hip[1],neck[0]-hip[0])+.866;
 const head=blend([neck[0]+2,neck[1]+1],[neck[0]-3.58,neck[1]+1.3],weight);
 const aim=clamp(.10*run+fall*.22*push-.26*weight+tilt*.44+.026*sin(sc*4),-.83,.55);
 const tail=clamp(.03*cos(sc*3.4)+.157*sin(cycle-.75)*run+.19*fall*push+tilt*.36+.29*weight+.039*spring,-.8,.64);
 const feet=[],legs=[],arms=[],targets=[],paws=[],planted=[];
 const level=F.room(q),perch=level.rocks[q.rock];
 for(const i of [0,1]){
   // Every 22 units the leading and supporting leg exchange. The stance phase
   // cancels world movement exactly. A toe can only plant on an actual ledge.
   const u=((g.step+i*22)%44+44)%44,part=clamp((u-22)/22,0,1);
   // A brief planted interval at either end keeps the support when a stopped
   // runner accelerates again. Match position and speed at the two joins.
   const walk=clamp((part-.05)/.9,0,1),ramp=0.15;
   const swingAt=z=>(z<ramp?z*z/(2*ramp):z-ramp/2)/(1-ramp);
   const progress=walk<.5?swingAt(walk):1-swingAt(1-walk);
   let x=11-u+44*progress,y=u<=22?0:-sin(part*PI)*4.55;
   if(!air){
     if(q.vx===0&&u>22)y*=1-ease((g.rest||0)/4);
     x=clamp(q.x+x,perch[0]+.7,perch[1]-.7)-q.x;
   }
   if(air&&push<1&&g.ledge){
     const [lo,hi]=g.ledge;
     x=clamp(x,lo,hi);
   }
   const step=[x*face,y];
   const arc=i?[4.5+fall*5,-4.7+fall*3.8]:[-18+fall*6,-5.2-3.1*cos(fall*2.6)];
   const hang=suspend(i?[-3,5.2+2.1*sin(sc*5)]:[-17.48,7.08+1.3*sin(sc*5+.8)]);
   if(!i)hang[0]+=6.75*tuck;
   hang[1]-=(i?5.9:10.97)*tuck;
   const descending=settle;
   const flight=blend(blend(step,arc,push),hang,weight);
   const forward=g.switchLead?1-i:i;
   const stepSign=(g.footLead||face)*face;
   const place=stepSign*(forward?-10.7:10.7);
   const landingX=g.pad?face*clamp(place*face,g.pad[0],g.pad[1]):place;
   const toe=blend(flight,[landingX,forward?-1.8:-.4],descending);
   toe[1]+=Math.sin(descending*PI)*(forward?.15:1.8);
   planted[i]=!air&&Math.abs(toe[1])<.001;
   const offset=(planted[i]?0:clamp(-.18+.24*fall+tilt*.53+(i?-.22:.30),-1,.7))*(air?1:ease(-y/5));
   // On a departure, an approach or a low swing, tuck the toes over a
   // platform. Passing a one-way platform from below remains possible.
   if(air){
     const sock=5.35*Math.abs(sin(offset))+.22;
     for(const slab of level.rocks){
       const floor=q.y-F.ledge(slab,q.t),at=q.x+face*toe[0];
       if(floor< -7||floor>13||at<slab[0]-12||at>slab[1]+12)continue;
       const cover=ease((floor+7)/6)*ease(min(at-slab[0]+12,slab[1]+12-at)/6);
       toe[1]-=max(0,toe[1]-max(0,floor)+sock)*cover;
     }
   }
   const ankle=[toe[0]-2.8*cos(offset)+2.7*sin(offset),toe[1]-2.7*cos(offset)-2.8*sin(offset)];
   const root=[hip[0]+(i?1.4:-1.4),hip[1]+.4];
   // Draw the folded thigh a little higher on the pelvis as the foot tucks.
   if(air&&ankle[1]>=root[1]){
     const legSpan=hypot(ankle[0]-root[0],ankle[1]-root[1]);
     root[1]-=max(0,6.58-legSpan);
   }
   const leg=joint(root,ankle,9.4,13.3,-1);
   feet.push({toe,offset});legs.push(leg);
   const side=i?1:-1;
   // The two toe paths cross at the quarter points of the stride.
   // Drive the opposite shoulder and paw from those same crossings.
   const pushOff=air?(1-push)*travel:run;
   const phase=cos(cycle)*side*face*(air?pushOff:.22+.78*run);
   const shoulder=side*2.15*push+phase*1.34;
   const start=[neck[0]-1.3+shoulder+weight*(i?1.17:4.65),neck[1]+4.55-weight*2-phase*.68];
   const swing=[start[0]+7.1+phase*7.3,start[1]+7-phase*2.26+sin(cycle)*pushOff*side*1.92];
   const reach=i?[start[0]+14,start[1]+.6+fall*6.5]:[start[0]-5.5,start[1]+8+fall*3];
   const next=air&&!hooked&&!release?ease(g.palm||0)*(1-descending):0;
   let end=blend(swing,reach,push);
   if(brace)end=blend(end,i?[4,-K.hand-2]:[1,-K.hand+1],brace);
   const grip=i?[-5.2*sin(a),-K.hand-5.2*cos(a)]:[0,-K.hand];
   if(next)end=blend(end,[2,-K.hand-2-i*2],.58*next);
   if(settle){
     const stride=stepSign*(g.switchLead?-1:1)*(.22+.78*travel);
     end=blend(end,[neck[0]+5.8+side*8.64*stride,neck[1]+11.55-side*stride*2.94],g.switchLead?ease(g.arrival||0):settle);
   }
   end=blend(end,grip,weight);
   if(air&&!hooked){
     // The hand clears the chest as the shoulder rotates into and out of a catch.
     const radius=4*weight*(1-weight);
     end[0]+=radius*(i?4:4.26);
     end[1]+=radius*(i?.74:4.52);
   }
   if(hooked)end=grip;
   const reachX=end[0]-start[0],reachY=end[1]-start[1],nearSide=5.64;
   if(hypot(reachX,reachY)<nearSide){
      if(hooked){
        start[0]=end[0]-sqrt(nearSide*nearSide-reachY*reachY);
      }else{
        const tension=(!i&&air&&!brace)?ease((weight-.1)/.45):1;
        const angle=mix(1.57,.04,tension);
        const ax=cos(angle),ay=sin(angle);
        const tangent=reachX*ax+reachY*ay;
        const move=sqrt(max(0,tangent*tangent+nearSide*nearSide-reachX*reachX-reachY*reachY))-tangent;
        end[0]+=ax*move;end[1]+=ay*move;
      }
   }

   const arm=joint(start,end,10.6,10.6,1);
   arms.push(arm);targets.push(end);
   paws.push([arm[2][0],arm[2][1],mix(atan2(arm[2][1]-arm[1][1],arm[2][0]-arm[1][0])*.38,-a,weight)]);
 }
 return {hip,neck,arms,targets,paws,legs,feet,planted,head,face,aim,tail,lean,weight,air,hooked:!!hooked,sc,run};
}
// In a turn the side rigs describe the two endpoint poses. The foot contacts stay
// in world coordinates. The knee and elbow travel on the 3D circle of each hinge.
function hinge(a,b,L,R,t,sign,depthOffset){
 const dx=b[0]-a[0],dy=b[1]-a[1],front=sqrt(max(0,1-t*t));
 const span=dx*dx+dy*dy;
 const minLength=L===R?5.45:6.25;
 const dz=min(sqrt(max(0,(L+R-.001)**2-span)),max(front*depthOffset,sqrt(max(0,minLength*minLength-span))));
 const sep=hypot(dx,dy,dz),nx=dx/sep,ny=dy/sep,nz=dz/sep;
 const x=(sep*sep+L*L-R*R)/(2*sep);
 const h=sqrt(max(0,L*L-x*x));
 const vx=-dy*t*sign,vy=(dx*t+dz*front)*sign,vz=-dy*front*sign;
 const k=h/(hypot(vx,vy,vz)||1);
 return [[...a,-dz],[a[0]+nx*x+vx*k,a[1]+ny*x+vy*k,-dz+nz*x+vz*k],[...b,0]];
}
function turnRig(q,t,r){
 const g=q.gait,theta=g.heading*PI/12;
 const yz=sin(theta),depth=max(0,cos(theta)),cross=(1+yz)*.5;
 const along=(a,b)=>[mix(-a[0],b[0],cross),mix(a[1],b[1],cross)];
 const sample=s=>s===r.face?r:sidePose({...q,face:s,gait:{...g,facing:s}},t);
 const left=sample(-1),right=sample(1);
 const hip=along(left.hip,right.hip),neck=along(left.neck,right.neck);
 const head=along(left.head,right.head);
 const arms=[],legs=[],feet=[],paws=[];
 const drag=sin(g.brush*PI/12);
 const weight=r.weight;
 const turnLift=depth*depth*(1-weight);
 head[1]-=turnLift*1.4;
 for(let i=0;i<2;i++){
   const step=along(left.feet[i].toe,right.feet[i].toe);
   const limb=(src,k)=>along(left[src][i][k],right[src][i][k]);
   const legStart=limb('legs',0),legEnd=limb('legs',2);
   const armStart=limb('arms',0),armEnd=limb('arms',2);
   const side=i?1:-1;
   // At the front view, the outside leg counters the loading shoulder.
   const separation=depth*depth*(1-weight);
   legStart[0]+=side*2.45*separation;
   const xd=legStart[0]-legEnd[0],yd=legStart[1]-legEnd[1],span=hypot(xd,yd);
   if(span>22.68){
     const k=22.68/max(.00001,span);
     legStart[0]=legEnd[0]+k*xd;legStart[1]=legEnd[1]+k*yd;
   }
   // The ankle follows the toe through the turn; palms stay on a grabbed rope.
   if(r.hooked){
      armEnd[0]=(q.current.x-q.x)*5.2*i/q.current.r;
      armEnd[1]=-K.hand-(q.current.y-q.y-K.hand)*5.2*i/q.current.r;
   }
   feet.push({toe:step,offset:mix(-left.feet[i].offset,right.feet[i].offset,cross)});
   if(!r.hooked){
     const a0=along(left.arms[0][2],right.arms[0][2]);
     const a1=along(left.arms[1][2],right.arms[1][2]);
     const lateral=clamp((a1[0]-a0[0])*.5,-6.7,6.7)*separation;
     const opened=armEnd[0]-(a0[0]+a1[0])*.5;
     armStart[0]+=side*.49*lateral;
     armEnd[0]+=side*.86*lateral-opened*separation;
   }
   const leg=hinge(legStart,legEnd,9.4,13.3,yz,-1,7.6);
   const arm=hinge(armStart,armEnd,10.6,10.6,yz,1,8.5);
   arms.push(arm);legs.push(leg);
   paws.push([...armEnd,mix(-left.paws[i][2],right.paws[i][2],cross)]);
 }
 return {heading:g.heading,brush:g.brush,yz,depth,drag,hip,neck,head,legs,arms,feet,paws};
}
function pose(q,t=q.t/60){
 const r=sidePose(q,t);
 if(q.gait&&Number.isFinite(q.gait.heading)&&(q.gait.heading!==6*r.face||q.gait.brush!==6*r.face)){
    r.turn=turnRig(q,t,r);
 }
 return r;
}
if(typeof module==='object'){module.exports={pose};return}
const A=window.ChestnutInk;
const pieces=new Map();
const path=(c,d,paint)=>{c.fillStyle=paint;c.fill(new Path2D(d))};
function stroke(c,color,w,points){
 c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.moveTo(...points[0]);
 for(let j=1;j<points.length;j++)c.lineTo(...points[j]);c.stroke()
}
function oval(c,x,y,rx,ry,tint,r=0){
 c.fillStyle=tint;c.beginPath();c.ellipse(x,y,rx,ry,r,0,2*PI);c.fill()
}
function make(id){
 const parts=A.filter(k=>k[0]===id),zoom=3.25;
 const sheet=document.createElement('canvas');
 const [x,y,w,h]=({brush:[0,3,125,139],head:[102,35,102,70],cap:[105,11,90,55],ear:[107,8,50,61],coat:[63,62,98,94],sash:[53,73,107,40],back:[95,102,91,64],foot:[66,89,90,77],paw:[113,85,69,50]})[id];
 sheet.width=Math.ceil(w*zoom);sheet.height=Math.ceil(h*zoom);
 const c=sheet.getContext('2d');c.scale(zoom,zoom);c.translate(-x,-y);
 c.lineCap='round';c.lineJoin='round';
 for(const part of parts){
   const stage=A.light[A.indexOf(part)];let tint=part[1];
   if(stage){
     let [u,v,r,a,b,d]=stage;
     tint=c.createRadialGradient(u,v,0,u,v,r);tint.addColorStop(0,a);tint.addColorStop(.57,b);tint.addColorStop(1,d);
   }
   path(c,part[2],tint);
 }
 if(id!=='head')c.clip(new Path2D(parts[0][2]));
 A.stipple(id,(x,y,u,v,w,color,alpha)=>{c.globalAlpha=alpha;stroke(c,color,w,[[x,y],[u,v]])});
 const tex={sheet,x,y,w:sheet.width/zoom,h:sheet.height/zoom};
 pieces.set(id,tex);return tex;
}
function part(c,id,origin,pivot,s,r=0){
 const k=pieces.get(id)||make(id);c.save();c.translate(...origin);c.rotate(r);c.scale(s,s);
 c.drawImage(k.sheet,k.x-pivot[0],k.y-pivot[1],k.w,k.h);c.restore()
}
// The fixed-length bones use their own plates so the texture travels with the limb.
const pelts=new Map();
function plush(length,w,u,near,front){
 const key=[length.toFixed(1),w,u,+near,+front].join('/');
 if(pelts.has(key))return pelts.get(key);
 const scale=6,margin=w+1.25,radius=w+1.15;
 const sheet=document.createElement('canvas');
 sheet.width=Math.ceil((length+margin+u+1.5)*scale);sheet.height=Math.ceil(2*radius*scale);
 const c=sheet.getContext('2d');
 c.scale(scale,scale);c.translate(margin,radius);
 c.lineCap='round';c.lineJoin='round';
 let seed=Math.round(61*w+14*u+31*length);
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const thigh=w>5,distal=w<3.5;
 const tones=near?['#6c2d1c','#d77436','#d97936','#a34723','#712e1c']:['#442319','#93451e','#9f4c22','#75331d','#482218'];
 const ink=c.createLinearGradient(0,-w*.98,0,w);
 [0,.18,.43,.74,1].forEach((t,i)=>ink.addColorStop(t,tones[i]));
 const shape=new Path2D();
 shape.moveTo(0,-w);
 shape.bezierCurveTo(length*.54,-.99*w,length*.75,-u*.87,length,-u);
 shape.arc(length,0,u,-PI/2,PI/2);
 shape.bezierCurveTo(length*.7,u*.91,length*.42,w*1.03,0,w);
 shape.arc(0,0,w,PI/2,1.5*PI);shape.closePath();
 c.lineWidth=distal?.55:.64;c.strokeStyle=near?'#582617':'#3d211a';c.stroke(shape);
 c.fillStyle=ink;c.fill(shape);
 c.save();c.clip(shape);
 const light=c.createRadialGradient(.13*length,-.45*w,.01,.25*length,-.35*w,length*.95);
 light.addColorStop(0,near?'#ffdda68a':'#df914448');light.addColorStop(.50,'#ebb67a08');
 light.addColorStop(1,'#4d21154f');
 c.fillStyle=light;c.fillRect(-w-1,-w-1,length+w+u+3,w*2+2);
 c.save();c.globalAlpha=near?.54:.44;
 for(let n=0;n<(thigh?774:front?216:314);n++){
    const x=rand()*(length+w+u+2)-w-1,y=(rand()*2-1)*w;
    const h=y/w;
    const len=(thigh?2.68:1.86)*(.26+rand());
    const dy=-h*len*(thigh?.30:.14)+sin(.78*x+.47*y)*.29;
    const fuzz=rand()-.5;
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+.5*len,y+dy*.41+fuzz*.56,x+len,y+dy+fuzz*.35);
    c.lineWidth=.085+.157*rand();
    c.strokeStyle=n%5===0?'#481b166b':n%3===0?'#722a1468':n%2?(near?'#ffdda171':'#eda96955'):'#fbb36749';c.stroke();
 }
 if(thigh){
   for(let j=0;j<51;j++){
      const a=rand()*2.44+2.9,dx=cos(a),dy=sin(a);
      stroke(c,j%2?'#ffdd989a':'#89361c88',.15,[[dx*w*.82,dy*w*.82],[dx*(w-1)+1.12,dy*(w-1)+.34],[dx*w+2.21,dy*w+.57]]);
   }
 }
 c.restore();
 if(front){
   for(const [o,color,size] of [[0,'#4b281b',1.05],[.16,near?'#cf9150':'#ae6c3b',.63],[.26,'#ffdb87',.2]]){
      c.beginPath();c.moveTo(length-2+o,-u-.37);
      c.quadraticCurveTo(length-2.92+o,.42,length-1.91+o,u+.4);
      c.strokeStyle=color;c.lineWidth=size;c.stroke();
   }
 }
 c.restore();
 const data={sheet,x:-margin,y:-radius,width:sheet.width/scale,height:sheet.height/scale};
 pelts.set(key,data);
 return data;
}
function limb(c,a,b,w,u,near,front=false){
 const dx=b[0]-a[0],dy=b[1]-a[1],length=hypot(dx,dy);
 const p=plush(length,w,u,near,front);
 c.save();c.translate(...a);c.rotate(atan2(dy,dx));
 c.drawImage(p.sheet,p.x,p.y,p.width,p.height);
 c.restore();
}
function fold(c,a,b,d,r,near){
 const incoming=atan2(b[1]-a[1],b[0]-a[0]);
 const outgoing=atan2(d[1]-b[1],d[0]-b[0]);
 c.save();c.translate(...b);
 // Short guard hairs break up the seam without bridging the inside of the bend.
 for(let n=0;n<23;n++){
   const t=((n*17)%23-11)/12.4,dx=cos(incoming),dy=sin(incoming),u=cos(outgoing),v=sin(outgoing);
   const x=-r*(.4+.17*sin(n)),y=t*r*.88;
   const bx=-dy*y,by=dx*y;
   stroke(c,n%3===0?'#52241852':near?'#ffd1825b':'#ce834971',.18,
     [[dx*x+bx,dy*x+by],[bx*.85,by*.85],[u*r*.74-v*y*.62,v*r*.74+u*y*.62]]);
 }
 c.restore();
}
function leg(c,r,i){
 const [a,b,d]=r.legs[i],near=!!i;
 limb(c,a,b,near?7.5:6.2,3.65,near);
 limb(c,b,d,3.25,2.04,near);fold(c,a,b,d,3.14,near);
 const foot=r.feet[i];c.save();c.translate(...foot.toe);c.rotate(foot.offset);
 path(c,'M-6-2Q-5-6-2.6-5L.4-3.3Q4-3 6-.6L5 0H-4Q-6-.2-6-2Z','#4c241a');
 path(c,'M-5-2Q-4.3-5-2.4-4L-.5-2.6L4-1.3H-3Z',near?'#bf5d2e':'#85351d');
 for(let j=0;j<4;j++){
   const x=j*1.21;
   stroke(c,near?'#f1a761':'#bf7745',.36,[[x-1.82,-2.32],[x+.19,-1.27],[x+.9,-.53]]);
   stroke(c,'#512c1d',.32,[[x+.3,-1.3],[x+1.45,-.7],[x+1.71,-.19]]);
 }
 c.restore()
}
function arm(c,r,i){
 const [a,b,d]=r.arms[i];limb(c,a,b,3.6,2.6,!!i);limb(c,b,d,2.69,1.81,!!i,true);fold(c,a,b,d,2.35,!!i);
}
function paw(c,r,i){
 const [u,v,angle]=r.paws[i];c.save();c.translate(u,v);c.rotate(angle);
 if(r.hooked||r.weight>.42){
   oval(c,0,0,3.8,2.82,'#4d2518');oval(c,-.2,-.2,3.1,2.2,'#9c532a');
   for(let j=0;j<3;j++){
     const y=-1.6+1.48*j;
     stroke(c,'#482018',1.22,[[-1.95,y],[.83,y-.26],[2.35,y+.25]]);
     stroke(c,i?'#ed9d55':'#b36b3d',.83,[[-1.95,y-.13],[.83,y-.34],[1.98,y+.16]]);
     oval(c,2.08,y+.19,.53,.36,'#ffdeb2');
   }
   stroke(c,'#642918',1.31,[[1,1.6],[2.1,.19],[1.8,-1.5]]);
 }else{
   oval(c,.3,0,3.5,2.1,'#71341e');oval(c,.3,-.2,3.25,1.72,i?'#da7637':'#934027');
   for(let j=0;j<4;j++){
     const x=2.9-j*.8;
     stroke(c,'#592818',.63,[[x,-.6],[x+1.8,.32],[x+2.34,1.08]]);
     stroke(c,'#f6ad65',.37,[[x,-.98],[x+1.75,.16]])
   }
 }
 c.restore();
}
// A through-turn uses separate nose, ear, cap, white muzzle and eye placements
// sampled on the rounded front of the head. Cache each of the small view plates.
const pivots=new Map();
function viewPlate(key,half,factor,paint){
 if(pivots.has(key))return pivots.get(key);
 const a=document.createElement('canvas');a.width=a.height=2*half*factor;
 const k=a.getContext('2d');k.scale(factor,factor);k.translate(half,half);
 k.lineCap=k.lineJoin='round';
 let seed=2987;
 const dice=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 paint(k,dice);
 pivots.set(key,a);return a;
}
function stops(g,colors){
 colors.forEach((tone,i)=>g.addColorStop(i/(colors.length-1),tone));return g;
}
// Close over four ticks, settle for one, then raise more slowly.
function closing(sc){
 const phase=(sc*2.2+1.6)/(2*PI);
 const n=(phase-Math.round(phase))*2*PI*60/2.2;
 return 1-ease((Math.abs(n)-.72)/(n<0?3.9:5.24));
}
function eyelid(a,x,y,w,h,f){
 if(f<.001)return;
 a.save();a.translate(x,y);a.scale(w,h);
 a.beginPath();a.arc(0,0,1,0,PI*2);a.clip();
 const g=stops(a.createLinearGradient(0,-1,0,1),['#853618','#d37531','#ec9142','#a54924']);
 const edge=(s,t)=>{
    a.beginPath();a.moveTo(-1.05,s);a.quadraticCurveTo(0,t,1.05,s);
 };
 const outer=mix(-1.5,-.12,f),inside=mix(-.75,.57,f);
 edge(outer,inside);a.lineTo(1.1,-1.2);a.lineTo(-1.1,-1.2);a.closePath();a.fillStyle=g;a.fill();
 edge(mix(1.25,-.13,f),mix(1.05,.5,f));
 a.lineTo(1.1,1.2);a.lineTo(-1.1,1.2);a.closePath();a.fill();
 edge(outer,inside);a.strokeStyle='#431d17';a.lineWidth=.15;a.stroke();
 edge(outer-.21,inside-.27);a.strokeStyle='#ffd186bc';a.lineWidth=.034;a.stroke();
 a.restore();
}
function profileLid(c,o,tilt,f){
 if(f<.001)return;
 c.save();c.translate(...o);c.rotate(tilt);
 eyelid(c,7.95,-9.86,3.71,2.92,f);c.restore();
}
function headOn(c,o,heading,blink,aim){
 const yaw=sin(PI*heading/12),front=cos(PI*heading/12);
 const k=viewPlate('face/'+heading,36,6,(a,rnd)=>{
   const curve=(w,color,...p)=>{
     a.beginPath();a.moveTo(...p[0]);a.quadraticCurveTo(...p[1],...p[2]);a.lineWidth=w;a.strokeStyle=color;a.stroke();
   };
   // Far ear tips clear the woolen crown before the nose comes around.
   for(const side of [-1,1]){
     const away=side*yaw>0;
     const ex=side*(6.41*front+2.58)-yaw*(1.14+3.08*(1-front));
     if(away&&front<.47)continue;
     a.save();a.translate(ex,-14.13);a.scale(side,away?clamp((front-.38)*2.81,.32,1):1);
     a.rotate(.09*side*yaw+.13*front);
     const inner=stops(a.createLinearGradient(0,-11,0,1),['#522319','#bd5630','#4e211b']);
     path(a,'M-3 3Q-4 -5 0 -8L1 -12L2 -10L4 -14L4 -9L5 -10Q6 -2 1 3Z','#471d16');
     path(a,'M-2 2Q-3 -5 1 -8L3 -11Q4 -1 1 3Z',inner);
     path(a,'M0 0Q-1 -4 2 -7L2 0Z','#592216');
     for(let n=0;n<57;n++){
       const x=rnd()*3.9-1.6,y=-rnd()*5;
       stroke(a,n%3?'#fba05f6a':'#ffc3909b',.11,[[x,y],[x+.5,y-1],[x+1+rnd(),y-2-rnd()]]);
     }
     a.restore();
   }
   const ox=yaw*3.8,rx=12.7+Math.abs(yaw)*.18;
   const shade=stops(a.createRadialGradient(ox-3,-13,1,ox-1,-8,16),['#ffc56d','#d6742e','#b2461e','#642b1e']);
   a.beginPath();a.moveTo(ox-rx,-6);a.bezierCurveTo(ox-rx,-19,ox+rx,-21,ox+rx,-6);
   a.lineTo(ox+rx+.76,-4.8);a.lineTo(ox+rx-.7,-4.76);a.lineTo(ox+rx+.8,-3.08);
   a.quadraticCurveTo(ox+rx-1,2,ox,2.3);a.quadraticCurveTo(ox-rx+1,2,ox-rx-.8,-3.08);
   a.lineTo(ox-rx+.7,-4.76);a.lineTo(ox-rx-.76,-4.8);a.closePath();
   a.strokeStyle='#462117';a.lineWidth=.93;a.stroke();a.fillStyle=shade;a.fill();
   a.save();a.clip();
   const snout=(16+4.65*Math.pow(yaw,4))*yaw,chin=yaw*10;
   oval(a,chin,-1,13,5.3,'#ffebbe');
   for(let n=0;n<1470;n++){
     const x=rnd()*29+ox-14.5,y=rnd()*20-17,dx=(x-ox)*.15+yaw*(-.82),dy=(y+14)*.08-rnd()*.65+.7;
     stroke(a,n%4===0?'#52161848':n%2?'#ffec9a49':'#ffbc8338',rnd()*.12+.066,[[x,y],[x+.5*dx,y+.42*dy],[x+dx,y+dy]]);
   }
   a.restore();
   const noseTint=stops(a.createLinearGradient(2,-9,2,1),['#b95026','#eda764','#fee4bd','#ffeec6']);
   a.beginPath();a.moveTo(ox-4.7,-7);a.quadraticCurveTo(ox+3*yaw,-11,ox+4.7,-7);
   a.lineTo(snout+3.6,-3.55);a.quadraticCurveTo(snout+4.71,.4,chin,2.13);
   a.quadraticCurveTo(mix(chin,snout,.6)-6,.92,snout-3.4,-3.55);a.closePath();
   a.fillStyle=noseTint;a.fill();
   oval(a,snout,-2.42,4.25,2.76,'#ffebcd');
   for(const side of [-1,1]){
      const away=side*yaw>0;
      const width=away?clamp(front*1.76-.78,0,1):1;
      if(width<.35)continue;
      const x=side*(6.16*front+.75)+yaw*10.42+(away?0:1.6*yaw),y=-8.7;
      a.save();a.translate(x,y);a.scale(width,1);
      oval(a,0,.09,3.38,3.1,'#633018');
      {
         oval(a,0,.26,3.15,2.84,'#feeab6');
         const g=stops(a.createRadialGradient(-1,-.82,.71,.1,.29,3),['#131013','#25191a','#85411f','#48251e']);
         oval(a,yaw*.51,0,2.86,2.83,g);oval(a,yaw*.72,-.25,1.86,2.2,'#171116');
         oval(a,-.78+.53*yaw,-1.03,.79,.71,'#fffbea');oval(a,.18+.62*yaw,-1.42,.31,.28,'#fff8de');
         curve(.28,'#fee6bccf',[-1.32,1.61],[-.05,2.6],[1.42,1.3]);
      }
      curve(.32,'#652611',[-3.16,-2.38],[-.91,-4.47],[2.75,-3.02]);
      curve(.22,'#fdd583',[-2.74,-2.86],[0,-4.88],[2.09,-3.39]);
      a.restore();
   }
   const ny=-3.84;
   oval(a,snout,ny,2.13,1.12,'#361918',-.08*yaw);
   oval(a,snout-.47,ny-.48,.78,.29,'#ffcaaa88');
   curve(.31,'#57251a',[snout,ny+.5],[snout,-1.51],[snout-yaw*1.1,-1.06]);
   for(const side of [-1,1]){
     const w=3.27*(1-.82*side*yaw);
     curve(.31,'#57251a',[snout-yaw*1.1,-1.06],[snout+side*1.13,-.05],[snout+w*side,-1.55]);
     for(let i=0;i<5;i++){
       const u=snout+side*(2+rnd()*1.7),v=-2.2+rnd()*1.54;
       oval(a,u,v,.15,.10,'#673628');
       curve(.085,i%3?'#875e43b6':'#fff2c5da',[u,v],[u+side*(2+i*.32),v-1.4],[u+side*(4.52+i*.98),v-2+i*.68]);
     }
   }
   // Curved visor, gold piping, chevron and thread.
   a.save();a.translate(ox*.84,-16);a.rotate(-.086*yaw);a.scale(1-.059*Math.abs(yaw),1);
   const cap=stops(a.createLinearGradient(-10,-3,10,1),['#073634','#2b9585','#126f68','#073432']);
   path(a,'M-10 1Q-9 -9 0 -9Q9 -8 10 1Z','#062e2b');
   path(a,'M-9 .2Q-8 -8.6 0 -8.42Q8 -7.8 9 .4Z',cap);
   curve(.39,'#b6e2b8',[-5,-6.68],[-1,-9.07],[3.83,-6.83]);
   curve(.23,'#003333c6',[0,-8.02],[3.35*yaw,-4.44],[3.22*yaw,-1.31]);
   oval(a,0,-8.9,1.67,.81,'#b77a34');
   a.save();a.translate(4.55*yaw,-3.48);a.rotate(.785);
   a.fillStyle='#db9b47';a.fillRect(-1.16,-1.16,2.32,2.32);a.restore();
   const left=-11.2+1.7*yaw,right=11.2+1.7*yaw;
   a.beginPath();a.moveTo(left,1.4);a.quadraticCurveTo(0,-.37,right,1.05);
   a.lineTo(right+4.53*yaw,3);a.quadraticCurveTo(2*yaw,1.33,left+4.53*yaw,3.07);a.closePath();
   a.fillStyle='#0c4f4b';a.fill();a.strokeStyle='#092d2f';a.lineWidth=.62;a.stroke();
   curve(.91,'#78bd9e',[left,.28],[0,-1.46],[right,.21]);
   curve(.24,'#fdd27e',[left+1.71*yaw,1.33],[1,-.01],[right+3*yaw,1.67]);
   a.restore();
 });
 c.save();c.translate(...o);c.rotate(aim*yaw);c.drawImage(k,-36,-36,72,72);
 if(blink)for(const side of [-1,1]){
   const away=side*yaw>0,width=away?clamp(front*1.76-.78,0,1):1;
   if(width<.35)continue;
   const x=side*(6.16*front+.75)+yaw*10.42+(away?0:1.6*yaw);
   eyelid(c,x,-8.7,3.37*width,3.08,blink);
 }
 c.restore();
}
function bushy(c,t,r){
 const side=t.brush,spin=t.drag;
 const pivot=[t.hip[0]-2*spin,t.hip[1]+1];
 if(Math.abs(side)>=5){
   c.save();c.translate(...pivot);c.scale(Math.sign(spin),1);
   part(c,'brush',[0,0],[103,119],.409,r.tail+.04);
   c.restore();return;
 }
 const sheet=viewPlate('plume/'+side,53,4,(a,rand)=>{
    // Bend around the center line; the radius stays full when viewed end-on.
    const points=[[3,1,5],[-8,-2,9],[-19,-7,11],[-27,-17,11.6],[-28,-26,10.8],
      [-24,-33,9.3],[-18,-37,8.3],[-11,-37,7],[-5.7,-33,5.3],[-5,-28,3.6],[-9,-21,.19]];
    const samples=[];
    for(let j=0;j<=80;j++){
      const x=j/8,i=Math.floor(x),f=x-i;
      const at=n=>points[clamp(n,0,10)];
      const p=[0,1,2].map(k=>{
        const a=at(i-1)[k],b=at(i)[k],c=at(i+1)[k],d=at(i+2)[k];
        return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(-a+3*b-3*c+d)));
      });
      samples.push([p[0]*spin,p[1],max(.17,p[2]),p[0]]);
    }
    const tube=(offset)=>{
       a.beginPath();
       for(const [x,y,w] of samples){
          const radius=max(.02,w+offset);
          a.moveTo(x+radius,y);a.arc(x,y,radius,0,2*PI);
       }
    };
    tube(.45);a.fillStyle='#542217';a.fill();
    tube(0);a.save();a.clip();
    a.fillStyle=stops(a.createLinearGradient(0,-45,1,7),['#aa441e','#f38a2f','#ed953e','#c75022','#8e3019','#4c1d14']);
    a.fillRect(-52,-52,104,104);
    const hair=(j,offset)=>{
      const [x,y,w]=samples[j],[u,v]=samples[min(j+1,80)],[p,q]=samples[max(0,j-1)];
      const angle=atan2(v-q,samples[min(j+1,80)][3]-samples[max(0,j-1)][3]);
      const z=Math.abs(spin);
      return [x+w*offset*(spin*sin(angle)-(Math.sign(spin)||1)*(1-z)),y-w*offset*cos(angle)*z];
    };
    const flow=(from,to,width,col,off,twist)=>{
      a.beginPath();
      for(let i=from;i<=to;i++){
        const k=hair(i,off+twist*(i-from)/max(to-from,1));
        if(i===from)a.moveTo(...k);else a.lineTo(...k);
      }
      a.strokeStyle=col;a.lineWidth=width;a.stroke();
    };
    const hand=1;
    for(let j=0;j<19;j++){
       const d=j/19;
       flow(0,Math.floor(24+18*d),2.3,'#6023172e',hand*(.76+.18*d),-.19*hand);
       flow(39,79,1.72,'#5e220f27',hand*(-.9+d*.46),.23*hand);
    }
    const glint=stops(a.createRadialGradient(-10*spin,-41,.72,-9*spin,-42,22),['#fffbdf','#ffebb6e9','#ffc56404']);
    oval(a,-9*spin,-42,25,24,glint);
    const tip=stops(a.createRadialGradient(-8*spin,-23,1.5,-6*spin,-26,16),['#71311de2','#ad4924cc','#a7371500']);
    if(Math.abs(spin)>.46)oval(a,-8*spin,-25,16,16,tip);
    for(let i=0;i<1230;i++){
       const z=~~(rand()*73),len=3+~~(rand()*9),d=rand()*2-1;
       const color=i%6===0?'#31181263':i%3===0?'#ffe8b264':i%2?'#71341642':'#ffd97947';
       flow(z,min(79,z+len),.052+.16*rand(),color,d,.17*(rand()-.5));
    }
    // Guide hairs follow the surface around the entire curl, including the
    // rounded crown exposed when the brush crosses behind the ears.
    const rad=sqrt(max(0,1-spin*spin));
    const axis=samples.map((p,i)=>{
       const prev=samples[max(0,i-1)],next=samples[min(80,i+1)];
       const alpha=atan2(next[1]-prev[1],next[3]-prev[3]);
       return [sin(alpha),cos(alpha)];
    });
    function fibre(i,beta,rho){
      const [x,y,w]=samples[i],n=axis[i],l=cos(beta)*rho*w;
      return [x+spin*l*n[0]+rad*sin(beta)*rho*w,y-l*n[1]];
    }
    const guard=(from,to,alpha,arc,radius,width,tone)=>{
       const mid=(from+to)>>1;
       const p=fibre(from,alpha,radius);
       const q=fibre(mid,alpha+arc*.37,radius+.035);
       const d=fibre(to,alpha+arc,radius+.066);
       a.beginPath();a.moveTo(...p);a.quadraticCurveTo(...q,...d);
       a.lineWidth=width;a.strokeStyle=tone;a.stroke();
    };
    for(let i=0;i<1390;i++){
       const z=~~(rand()*45)+22,len=2+~~(rand()*4),ang=(rand()-.5)*PI*1.58;
       const line=i%5===0?'#42160945':i%3?'#80331a37':'#fff5d380';
       guard(z,min(78,z+len),ang,.35*(rand()-.5),.74+.26*rand(),.046+.142*rand(),line);
    }
    a.restore();
    for(let n=0;n<187;n++){
       const z=19+~~(rand()*40);
       const ang=atan2(rad,spin*axis[z][0])+(n%2?0:PI)+.36*(rand()-.5);
       guard(z,z+5,ang,.18*(rand()-.5),.953+rand()*.09,.08+.12*rand(),n%3?'#642518af':'#fca862ce');
    }
    for(let n=0;n<256;n++){
      const i=~~(rand()*69),off=n%2?-1:1;
      flow(i,i+4,.11,n%3?'#a84e2394':'#5c241a9c',.92*off,.16*off);
    }
 });
 c.save();c.translate(...pivot);c.rotate((r.tail+.04)*spin);c.drawImage(sheet,-53,-53,106,106);c.restore();
}
function chest(c,t,r){
 const lean=t.yz*r.lean;
 if(Math.abs(t.heading)>=5){
   c.save();c.scale(Math.sign(t.heading),1);part(c,'coat',r.hip,[105,123],.411,r.lean);c.restore();return;
 }
 const sheet=viewPlate('chest/'+t.heading,36,5,(a,rand)=>{
   const top=11*t.yz;
   const shell=stops(a.createRadialGradient(top*.45-4,-10,2,0,-10,21),['#ffa358','#cf6225','#803720','#4c1a14']);
   a.beginPath();a.moveTo(-11,2);
   a.bezierCurveTo(-13,-12,top-9,-23,top,-23);
   a.bezierCurveTo(top+12,-23,12,-11,12,1);a.quadraticCurveTo(12,10,0,9.6);a.quadraticCurveTo(-11,9,-11,2);a.closePath();
   a.lineWidth=.65;a.strokeStyle='#4b211b';a.stroke();a.fillStyle=shell;a.fill();
   a.save();a.clip();
   const bib=stops(a.createLinearGradient(0,-20,3,10),['#73331f','#f5bb70','#fff0ce','#c66a40']);
   oval(a,t.yz*8,-7,7.92,17,bib,.17*t.yz);
   for(let n=0;n<1480;n++){
     const x=rand()*31-16,y=rand()*36-25,dx=.082*(x-t.yz*9);
     stroke(a,n%3?'#ffeaa55f':'#80311d5a',.05+.14*rand(),[[x,y],[x+dx*.64-.14,y+1],[x+dx,y+1.6+rand()]]);
   }
   a.restore();
 });
 c.save();c.translate(...t.hip);c.rotate(lean);c.drawImage(sheet,-36,-36,72,72);c.restore();
}

function projectedLimb(c,a,b,w,u,near,fore,L){
 const dx=b[0]-a[0],dy=b[1]-a[1],length=hypot(dx,dy);
 const p=plush(L,w,u,near,fore),z=p.sheet.width/p.width,margin=-p.x;
 c.save();c.translate(a[0],a[1]);c.rotate(atan2(dy,dx));
 // Keep the rounded ends, foreshorten only the part between the two joints.
 const patch=(start,width,x,extent)=>{
   if(width<=.001||extent<=.001)return;
   c.drawImage(p.sheet,z*start,0,z*width,p.sheet.height,x,p.y,extent,p.height);
 };
 patch(0,margin+.05,p.x,margin+.09);
 patch(margin,L,-.13,length+.26);
 patch(margin+L,p.width-margin-L,length-.02,p.width-margin-L);
 c.restore();
}
// The ledge receives the contact shadow. Widen and soften the penumbra as each
// foot rises, and clip it at the end of the log.
function soleShadow(c,q,r){
 if(r.air)return;
 const rock=F.room(q).rocks[q.rock];
 c.save();c.beginPath();c.rect(rock[0]-q.x,-5,rock[1]-rock[0],10);c.clip();
 const hip=r.turn?r.turn.hip[0]:r.hip[0]*r.face;
 const g=stops(c.createRadialGradient(hip*.5,0,1,hip*.5,0,22),['#071d18a6','#0a201957','#04191800']);
 oval(c,hip*.5,.88,22,2.82,g);
 const feet=r.turn?r.turn.feet:r.feet;
 for(let i=0;i<2;i++){
   const [u,v]=feet[i].toe,x=r.turn?u:u*r.face;
   const contact=1-ease(-v/5.6);
   c.globalAlpha=.15+.85*contact;
   oval(c,x,.56,8.1-contact*2.14,1.59-.72*contact,'#211910a8');
   c.globalAlpha=contact;
   oval(c,x,.24,5.45,.56,'#231310c0');
 }
 c.restore();
}
function turnView(c,q,r,overCord){
 const t=r.turn,h=t.heading,dir=h<0?-1:1,yaw=t.yz;
 const p=t.hip,neck=t.neck,blink=closing(r.sc);
 soleShadow(c,q,r);
 bushy(c,t,r);
 const foot=(i)=>{
   const [a,b,d]=t.legs[i],near=!!i;
   projectedLimb(c,a,b,near?7.5:6.2,3.65,near,false,9.4);
   projectedLimb(c,b,d,3.25,2.04,near,false,13.3);
   fold(c,[a[0],a[1]],[b[0],b[1]],[d[0],d[1]],3.14,near);
   const f=t.feet[i];c.save();c.translate(...f.toe);c.rotate(f.offset);
   const sx=-2.75*yaw;
   oval(c,sx,-2.55,2.54,2.48,'#562618');
   oval(c,-.36*yaw,-1.44,4.86+.65*Math.abs(yaw),1.44,'#492017');
   oval(c,-.54*yaw,-1.78,4.23,1.41,near?'#bf5d2e':'#79351b');
   for(let j=0;j<4;j++){
      const x=dir*((j-1.5)*(1.78-.66*Math.abs(yaw)))+2.1*yaw;
      stroke(c,'#571e14',.88,[[x-1.9*yaw,-2.38],[x,-1.12],[x+.73*yaw,-.47]]);
      stroke(c,near?'#f7af65':'#b56e42',.44,[[x-1.82*yaw,-2.5],[x,-1.49],[x+.49*yaw,-.76]]);
   }
   c.restore();
 };
 const hands=(i)=>{
   const [a,b,d]=t.arms[i];
   projectedLimb(c,a,b,3.6,2.6,!!i,false,10.6);
   projectedLimb(c,b,d,2.69,1.81,!!i,true,10.6);
   fold(c,[a[0],a[1]],[b[0],b[1]],[d[0],d[1]],2.35,!!i);
 };
 const palm=i=>{
   const [x,y,rot]=t.paws[i];c.save();c.translate(x,y);c.rotate(rot);
   if(Math.abs(h)>=3||r.hooked||r.weight>.42){
     c.scale(dir,1);paw(c,{paws:[[0,0,0],[0,0,0]],hooked:r.hooked,weight:r.weight},i);
   }else{
     oval(c,0,0,3.54,2.61,'#532519');
     oval(c,0,-.3,3.14,2.06,i?'#da7637':'#9e4422');
     for(let j=0;j<4;j++){
       const x=(j-1.5)*1.51;
       stroke(c,'#602417',.74,[[x,-.8],[x+.8*yaw,.21],[x+1.4*yaw,1.94]]);
       stroke(c,'#ffca87',.29,[[x-.24,-1.05],[x+1.14*yaw,.76]]);
     }
   }
   c.restore();
 };
 foot(0);
 if(Math.abs(h)>2){hands(0);if(!r.hooked)palm(0)}
 chest(c,t,r);foot(1);
 c.save();c.translate(...neck);
 const tailEnd=-25*t.drag;
 if(Math.abs(t.brush)>=4){
    c.scale(Math.sign(t.brush),1);
    part(c,'sash',[0,0],[134,91],.407,r.lean*.35+.098*sin(r.sc*4-.4)+r.tail*.27);
 }else{
    const end=tailEnd*.95;
    const w=5.5+3.2*Math.abs(yaw);
    path(c,'M-6 -2L'+end+' -5L'+(.69*end)+' -1L'+(.85*end)+' 2L6 4Z','#154b45');
    oval(c,0,0,w+2,3.51,'#083332');
    oval(c,0,-.21,w+1.5,2.77,'#197568');
    stroke(c,'#81c5a3',.57,[[-w,-.85],[-2,.3],[w,-1.17]]);
    oval(c,3*yaw,2,1.48,1.34,'#643d21');oval(c,3*yaw,1.62,1.12,1.09,'#e1a957');
 }
 c.restore();
 if(Math.abs(h)>=5){
   c.save();c.scale(dir,1);
   const origin=[t.head[0]*dir,t.head[1]];
   part(c,'ear',origin,[133,90],.37,r.aim+.062*sin(r.sc*3.6));
   part(c,'head',origin,[133,90],.37,r.aim);
   profileLid(c,origin,r.aim,blink);
   part(c,'cap',origin,[133,90],.37,r.aim);c.restore();
 }else headOn(c,t.head,h,blink,r.aim);
 if(Math.abs(h)<=2){hands(0);if(!r.hooked)palm(0)}
 if(r.hooked&&overCord)overCord(c,1);
 hands(1);
 if(r.hooked){
   c.save();c.translate(0,-K.hand);c.rotate(-q.current.a);
   stroke(c,'#32271c',3.45,[[0,-8],[0,3.3]]);stroke(c,'#efba59',1.7,[[0,-8],[0,3.3]]);
   oval(c,0,3.35,2.24,1.3,'#764522');oval(c,-.38,3.17,1.52,.55,'#ffd586');c.restore();
   palm(0);
 }
 palm(1);
}
function draw(c,q,t,overCord=null){
 c.save();c.lineCap='round';c.lineJoin='round';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 const r=pose(q,t);
 if(r.turn){turnView(c,q,r,overCord);c.restore();return r}
 soleShadow(c,q,r);
 c.scale(r.face,1);
 const [x,y]=r.hip,n=r.neck;
 // Counterweight starts at the sacrum. Distinct near and far chains cross behind the ribcage.
 part(c,'brush',[x-2,y+1],[103,119],.409,r.tail+.04);
 leg(c,r,0);arm(c,r,0);if(!r.hooked)paw(c,r,0);
 part(c,'coat',r.hip,[105,123],.411,r.lean);
 leg(c,r,1);
 part(c,'sash',n,[134,91],.407,r.lean*.35+.098*sin(r.sc*4-.4)+r.tail*.27);
 part(c,'ear',r.head,[133,90],.37,r.aim+.062*sin(r.sc*3.6));
 part(c,'head',r.head,[133,90],.37,r.aim);
 profileLid(c,r.head,r.aim,closing(r.sc));
 part(c,'cap',r.head,[133,90],.37,r.aim);
 if(r.hooked&&overCord)overCord(c,r.face);
 arm(c,r,1);
 if(r.hooked){
   c.save();c.translate(0,-K.hand);c.rotate(-q.current.a*r.face);
   stroke(c,'#32271c',3.45,[[0,-8],[0,3.3]]);stroke(c,'#efba59',1.7,[[0,-8],[0,3.3]]);
   oval(c,0,3.35,2.24,1.3,'#764522');oval(c,-.38,3.17,1.52,.55,'#ffd586');c.restore();
   paw(c,r,0)
 }
 paw(c,r,1);c.restore();
 return r
}
function atlas(c,t){
 c.save();c.translate(-127,-154);
 for(const id of ['brush','back','coat','sash','ear','head','cap','foot','paw'])part(c,id,[0,0],[0,0],1);
 c.restore()
}
// Prime the finite turn set before the first controllable frame, using the
// same drawing routines as live play. No network fetch or external atlas.
let primed=false;
function warm(){
 if(primed)return;
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=160;
 const c=canvas.getContext('2d',{willReadFrequently:true});
 c.translate(80,80);
 const r={lean:0,tail:0};
 for(let h=-4;h<=4;h++){
   const yaw=sin(h*PI/12);
   const t={hip:[0,0],brush:h,drag:yaw,heading:h,yz:yaw};
   headOn(c,[0,0],h,0,0);
   bushy(c,t,r);chest(c,t,r);
 }
 primed=true;
}
window.Ranger={pose,draw,atlas,warm};
})();

/* Foreground, navigational cues and wildlife. Local Cocos nodes use the foot or
   attachment center as origin. All pictures are drawn offline. */
(function(){
'use strict';
const F=MartenPlay,K=MossSurvey,ink='#0c302d',gold='#ffda76',ivory='#fff9e2',jade='#94f5ca';
const {sin,cos,PI,min,max,floor,abs,atan2,hypot}=Math,tau=PI*2;
const {sets,rng,paint,fill,gradient,haze,halo,oval,line,poly,leaf,fern,lichen,clump,branch,backdrop,ledge}=Canopy;
const cache=new Map(),get=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k)};
function pad(c,x,y,w,h,col,r=0){
 c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
}
function txt(c,s,x,y,sz,col=ivory,weight=700,align='center'){
 c.fillStyle=col;c.font=weight+' '+sz+'px Arial,"Microsoft YaHei",sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);
}
function rim(c,x,y,r,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()}
function path(c,col,d){c.fillStyle=col;c.fill(new Path2D(d))}
function flake(c,x,y,r,col){poly(c,col,x,y-r,x+r*.21,y-r*.23,x+r*.76,y,x+r*.21,y+r*.21,x,y+r,x-r*.19,y+r*.21,x-r*.73,y,x-r*.23,y-r*.19)}
function braid(c,x,y,u,v,tone,glint){
 const d=hypot(u-x,v-y),sn=(u-x)/d,co=(v-y)/d;c.save();c.translate(x,y);c.rotate(-atan2(sn,co));c.lineCap='round';
 line(c,'#102823',5.7,0,0,0,d);
 line(c,tone,3.7,0,0,0,d);
 for(let h=1;h<d-2;h+=4.3){line(c,'#261d1f89',1.03,-1.63,h,1.43,h+1.82);line(c,glint,.83,-1.63,h+1.18,1.48,h+3.06)}
 line(c,'#fffdc08a',.79,-.93,.6,-.93,d-1);c.restore()
}
function ring(c,id,q,t){
 const active=q.current?.id===id,can=F.available(q)===id,done=!!(q.latched&(1<<id)),p=sets[q.index],h=540-F.room(q).spools[id][1];
 const light=done?jade:gold,tint=done?'#23795e':'#ad702d',r=rng(id+27);
 c.lineJoin='round';c.lineCap='round';
 braid(c,-13,-h-9,0,-16,'#54843f','#f4dd86');
 for(let v=-h;v<-30;v+=7.2){const x=(v+16)/h*13;leaf(c,x,v,r()*9+8,r()<.5?2.62:.57,p[6],p[8])}
 for(let dir of [-1,1]){leaf(c,-1,-20,27,dir<0?3.88:-.51,p[8],p[9]);leaf(c,-1,-23,18,dir<0?4.18:-1.24,p[8],p[10])}
 haze(c,0,0,can?89:55,can?'#fffccdff':'#ffe7989e');
 oval(c,'#0b2724',0,0,22.5,22.5);
 rim(c,0,0,18,6.2,gradient(c,-13,-17,11,20,ivory,light,tint,light));
 for(let j=0;j<20;j++){
   const a=j*tau/20;
   line(c,'#573b267d',.8,cos(a)*16,sin(a)*16,cos(a+.09)*20,sin(a+.09)*20)
 }
 oval(c,gradient(c,0,-16,0,16,'#245a4d','#091c1f'),0,0,13.7,13.7);rim(c,0,0,13.7,.94,ivory);
 if(done)line(c,light,3,-6,-1,-1,4,7,-5);else txt(c,id+1,0,1,16);
 if(can||active){const k=27+sin(t*7)*1.5;
   for(let j=0;j<4;j++){const a=t*.78+j*PI*.5;c.beginPath();c.arc(0,0,k,a,a+.75);c.strokeStyle=ivory;c.lineWidth=2;c.stroke()}
 }
}
function berry(c,id,q,t){
 if((q.dew>>id)&1)return;
 const b=sin(t*2.3+id*1.73);c.translate(0,2.8*b);haze(c,0,0,28,'#5cfacbcc');
 const drop=new Path2D('M0-16C-5-8-11-5-11 3A11 11 0 1 0 11 3C11-4 5-8 0-16Z');
 c.fillStyle=gradient(c,-3,-12,2,14,'#ddffd2','#77f2de','#038474','#86ffe8');c.fill(drop);
 c.lineWidth=2.45;c.strokeStyle='#053b33';c.stroke(drop);oval(c,'#fffef2',-4,1.1,2.2,4.1,.54);
 oval(c,'#e2ffbb',3.1,9,3.4,1.12,-.38);flake(c,10,-11,4.6+b,ivory)
}
function flag(c,k,q,t){
 const ok=q.flag>=k,material=ok?jade:'#ffedba',dy=sin(t*3.03+k*.27)*2.4;
 oval(c,'#152c2885',1,0,10,2.3);
 line(c,ink,5.4,0,1,0,-76);line(c,'#ac7636',3.6,0,1,0,-76);line(c,'#ffebae',.9,-.9,-3,-.9,-76);
 for(let j=0;j<3;j++)line(c,'#633122',1.36,-2,-11-j*2,3,-11.6-j*2);
 oval(c,ink,0,-78,4.9,4.9);oval(c,material,0,-78,3.3,3.3);
 c.beginPath();c.moveTo(-2,-71);c.bezierCurveTo(15,-77,19,-65+dy,40,-69+dy);c.lineTo(30,-55+dy);c.lineTo(40,-43+dy);
 c.bezierCurveTo(18,-39+dy,15,-50,-2,-44);c.closePath();c.strokeStyle=ink;c.lineWidth=3;c.stroke();
 c.fillStyle=gradient(c,0,-62,38,-62,material,ivory,ok?'#3daf86':'#d5a34d',material);c.fill();
 if(ok)line(c,ink,2.7,7,-58,12,-53,20,-62);else flake(c,14,-57,7,'#bc6328')
}
function briar(c,k,q,t){
 const r=F.room(q).hazards[k][2];c.save();c.rotate(sin(t*1.72+k)*.46);
 for(let j=0;j<12;j++){
   c.rotate(tau/12);
   poly(c,'#4f1c26',-5,-r*.44,0,-r-3.7,7,-r*.4);
   poly(c,j%2?'#f45941':'#f39045',-4,-r*.47,0,-r-2,3,-r*.72)
 }
 oval(c,halo(c,-4,-6,r*1.3,'#ffc069','#e43326','#580d1d'),0,0,r*.78,r*.78);
 for(let j=0;j<11;j++)oval(c,j%2?'#ffe09088':'#741727',r*.6*sin(j*2.4),r*.62*cos(j*2.4),1.52,1.63);
 c.restore();
 for(let s of [-1,1]){line(c,'#501b28',4.7,-5,-5*s,5,5*s);line(c,ivory,2.1,-5,-5*s,5,5*s)}
}
function nestLayer(p,near,seed){
 return paint(136,108,c=>{
   const r=rng(seed);c.translate(68,104);
   if(!near){
    oval(c,'#0a1a1caa',0,0,43,4.5);
    for(let sign of [-1,1]){
      branch(c,p,sign*18,2,62,-PI/2+sign*.5,-sign*.14,'#5f3c22',7);
      for(let j=0;j<5;j++)leaf(c,sign*(28+4*j),-35-j*6,21,sign<0?3.56+r()*.4:-.69+r()*.45,p[6],p[8])
    }
    oval(c,'#54341b',0,-25,45,23);
    oval(c,halo(c,1,-38,43,'#18140f','#603620','#d79b57'),0,-33,43,14.6);
    for(let j=0;j<150;j++){
      const u=r()*PI+PI,x=41*cos(u),y=-31+12.6*sin(u)+r()*7;
      line(c,['#582e18','#d48a4b','#edb466','#936031'][j%4],.6+r()*1.3,x+9*sin(u),y-4*cos(u),x,y,x-8*sin(u),y+3*cos(u))
    }
   }else{
    path(c,gradient(c,0,-37,0,1,'#d79a4a','#885426','#462917'),'M-46 -33Q-6 -10 46 -33Q40 2 0 0Q-40 1-46 -33Z');
    for(let j=0;j<370;j++){
      const v=r(),s=(r()*2-1),a=(40-14*v)*s,y=-20+19*v-11*s*s,len=3+r()*14,dy=-s*len*.49;
      c.beginPath();c.moveTo(a-len*.51,y-dy*.55);c.quadraticCurveTo(a,y+r()*4,a+len*.6,y+dy*.7-2);c.lineWidth=r()*1.36+.33;
      c.strokeStyle=['#643818','#8b4722','#ce9146','#da9956','#442b1c','#efbd75'][j%6];c.stroke()
    }
    for(let j=0;j<8;j++){
      const u=-34+j*10;
      line(c,j%2?'#f4d696':'#c49551',1.17,u-6,-26-abs(u)*.25,u,-20-abs(u)*.22,u+6,-16-abs(u)*.13)
    }
   }
 },2.3)
}
function fledgling(c,q,t){
 const b=sin(t*3.54+q.index)*1.86,tilt=sin(t*1.25+.91)*.11;
 const ochre=['#b15629','#6c6068','#a04b2f'][q.index],throat=['#f7ba5e','#e3dfb5','#ef8a46'][q.index],r=rng(825+q.index);
 c.save();c.translate(0,-43+b*.5);c.rotate(.04*tilt);
 poly(c,'#5d402a',9,2,36,-8,26,6,32,3,11,13);
 oval(c,halo(c,-6,1,26,'#fffbc8',throat,ochre,'#472914'),1,5,20,20.5,-.32);
 for(let i=0;i<73;i++){
   let a=r()*PI*.9+.4,v=.6+r()*.32;
   line(c,i%3?'#ffefd16b':'#50221966',.63,-3+13*cos(a)*v,11*sin(a)*v,-4+14*cos(a)*v,13*sin(a)*v+2)
 }
 oval(c,gradient(c,15,-6,5,17,'#4b3826','#9b653a','#3c281d'),12,6,11,15,-.8);
 for(let i=0;i<6;i++){
   const x=5+i*1.9,y=10-i*1.9;
   oval(c,i%2?'#7a552e':'#503623',x+6,y,9,2.32,.74);
   line(c,'#ffdca6ac',.5,x+1,y-3.5,x+5,y,x+11,y+3.5)
 }
 c.translate(-5,-12+b);c.rotate(tilt);
 for(let i=0;i<8;i++){
   const x=i*.96-3.5;
   line(c,i%2?'#ac753f':'#533622',.78,x,-12,x+1,-20,x+3+r()*5,-21-i%4)
 }
 oval(c,halo(c,-4,-6,25,'#cf9949','#965937','#523321','#271f1d'),0,0,19.4,17.4,-.23);
 oval(c,gradient(c,0,-6,0,11,'#f1b572','#fff1cb',throat),-2,5,16,10,-.19);
 path(c,'#332119','M-19-4 Q-1-14 15-4 Q10-2 3-1 Q-10 7-19 3Z');
 path(c,'#fff0c3','M-17-7Q-7-17 12-9 Q-5-12-17-5Z');
 for(let j=0;j<57;j++){
   const a=-PI+r()*PI,x=cos(a)*15,y=sin(a)*14;
   line(c,j%2?'#ffdc9294':'#4d281d65',.43,x,y,x+cos(a)*3.7,y+sin(a)*3.3)
 }
 if(cos(t*3.18)<.982){
  oval(c,'#c08b50',-7,-2,5.7,5.5);oval(c,'#160f14',-7,-2.1,4.85,4.9);
  oval(c,'#fffef1',-8.48,-4.2,1.22,1.22);oval(c,'#fffdb0',-5.04,-.12,.55,.55)
 }else line(c,'#f1c981',1,-12,-1,-7,1,-2,-1);
 const gape=1+3*pow2(max(0,cos(2*t+.4)));
 poly(c,'#512813',-16,0,-30,4,-15,5+gape);
 poly(c,'#f5b540',-17,-.58,-29,3,-15,3.43);
 poly(c,'#e78623',-15,4+gape,-27,4.8,-15,5+gape);c.restore()
}
const pow2=x=>x*x;
function nursery(c,q,t,cover=false){
 const p=sets[q.index],ok=F.all(q);
 if(!cover){c.save();c.translate(44,0);c.scale(.94,.94)}
 if(ok||cover)haze(c,0,-53,92,'#ffeba066');
 for(const front of [0,1]){
   if(front)fledgling(c,q,t);
   const tex=get('nest'+q.index+front,()=>nestLayer(p,front,436+front*88+q.index));
   c.drawImage(tex,-68,-104,136,108)
 }
 if(!cover){
  pad(c,-45,-119,90,25,'#102e2ddd',11);txt(c,q.mode==='clear'?'雏鸟归巢':ok?'回到巢边':'接齐藤环',0,-106,14,ok?jade:gold);
   c.restore()
 }
}
function filament(c,q,prediction){
 const h=q.current;
 if(q.rock<0)for(const [j,[x,y]] of q.trail.entries())oval(c,'#fff4b52c',x-q.cam,540-y,j*.49+.4,j*.49+.4);
 if(!h||!prediction)return;
 const {dots,good,transfer,anchor,contact,eta}=prediction;
 const u=q.x-q.cam,v=540-q.y,hot=good?'#ffe46e':'#aef6e6',x=h.x-q.cam,y=540-h.y;
 c.save();c.lineCap='round';

 oval(c,'#092e2b',x,y,5.3,5.3);oval(c,hot,x,y,3.32,3.32);oval(c,ivory,x-.81,y-1,.98,.98);
 for(const [j,pt] of dots.entries()){
   const [a,b]=pt,s=2+j*.13;if(hypot(a-q.x,b-(q.y+K.hand))<30)continue;
   oval(c,ink,a-q.cam,540-b,s+1.24,s+1.24);oval(c,hot,a-q.cam,540-b,s,s)
 }
 if(good&&contact){
   const tx=contact[0]-q.cam,ty=540-contact[1];
   if(anchor){
     c.setLineDash([5.8,5.1]);line(c,'#17352bde',3.44,tx,ty-K.hand,anchor[0]-q.cam,540-anchor[1]);
     line(c,gold,1.56,tx,ty-K.hand,anchor[0]-q.cam,540-anchor[1]);c.setLineDash([]);
     rim(c,tx,ty-K.hand,9.4,2.2,gold)
   }else{
     oval(c,'#112f2d',tx,ty,14.3,4.2);oval(c,hot,tx,ty,11.2,2.7);
     line(c,ink,5,tx-5,ty-15,tx,ty-9,tx+5,ty-15);line(c,hot,2.4,tx-5,ty-15,tx,ty-9,tx+5,ty-15)
   }
 }
 // Choose the side away from the cable. Keep the predicted landing visible.
 const dir=u>=x?1:-1,px=max(80,min(880,u+dir*88)),py=max(77,v-108);
 const label=good?transfer?'松开 · 再抓':'松手  →':'继续摆荡';
 const sub=good?(eta+' 帧后'+(transfer?'可换索':'落台')):('第 '+(h.id+1)+' 环  ·  '+Math.round(h.r)+' px');
 pad(c,px-63,py-21,126,46,'#092929ee',10);pad(c,px-58,py-12,2.6,27,hot,1.3);
 txt(c,label,px+3,py-6,16,hot);txt(c,sub,px+3,py+12,12,ivory,500);
 c.restore()
}
function startHint(c,q){
 if(q.t>156||q.mode!=='run'||q.rock!==0)return;
 const e=F.room(q).rocks[0],x=e[1]-q.cam,y=540-e[2];
 poly(c,'#0b2527e6',x-20,y-83,x-5,y-66,x+6,y-83);
 pad(c,x-90,y-110,148,33,'#0b2527e6',15);
 txt(c,q.index===2?'跳到旗点  ↗':'起跳 + 按住索',x-16,y-93,15,gold)
}
function upper(c,q,t){
 const d=F.room(q),go=q.index===2&&q.previous===0&&!q.current&&q.rock<0&&!q.linked;
 if(q.mode!=='run')return;
 if(go||q.show>0&&!q.current){
   const s=go?'立刻再按住牵索，接第二环':q.banner;
   c.font='600 16px Arial,"Microsoft YaHei",sans-serif';
   const w=c.measureText(s).width+40;
   pad(c,(960-w)/2,482,w,36,go?'#883922f2':'#0c2c2ee6',18);
   txt(c,s,480,500,16,go?ivory:jade,600)
 }
 pad(c,16,15,224,40,'#092924dd',11);
 const width=145,start=30,yy=35;
 line(c,'#5c8984',2,start,yy,start+width,yy);line(c,jade,3,start,yy,start+width*q.x/d.end,yy);
 for(let i=0;i<d.flags.length;i++){
   const u=start+d.flags[i][1]/d.end*width;line(c,q.flag>=i?gold:ivory,2,u,yy-5,u,yy+5)
 }
 oval(c,gold,start+width*q.x/d.end,yy,4.8,4.8);
 txt(c,Math.floor(100*max(0,min(1,(q.x-d.start)/(d.finish-d.start-25))))+'%',207,yy+1,14,ivory,600);
 pad(c,738,15,205,40,'#092924dd',11);
 const good=!q.fallen&&q.t<=d.limit;
 txt(c,good?'三星时限':'归巢目标',781,35,14,good?gold:ivory,600);
 txt(c,good?((d.limit-q.t)/60).toFixed(1)+' s   ·   '+F.count(q.dew)+'/3 滴':F.count(q.latched)+' / '+d.spools.length+' 环',877,36,14,ivory,700)
}
function logTexture(p,index){
 return paint(650,244,c=>{
   c.translate(-453,-297);const r=rng(3110+index);
   const log=new Path2D('M1120 319Q946 358 781 365Q673 369 559 364Q522 362 497 392Q540 392 624 410Q703 439 768 439Q863 468 1130 392Z');
   c.fillStyle=gradient(c,0,340,0,455,'#d4a565','#915436','#58321d','#27241f',p[7]);c.fill(log);
   c.save();c.clip(log);
   for(let j=0;j<375;j++){
     const x=460+r()*577,y=340+r()*132,d=12+r()*120,v=sin(x*.008+3)*12+8*r();
     c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+d*.2,y-5*r(),x+d*.83,y+v,x+d,y+v*.8);
     c.strokeStyle=['#f5bc6049','#130d1072','#f8e1972b','#381e16a3'][j%4];c.lineWidth=.2+r()*3.4;c.stroke()
   }
   for(let k of [612,763,924]){
     const y=k===924?393:406;
     for(let i=0;i<8;i++)oval(c,i%2?'#cf96504b':'#2711147a',k+2*cos(i),y,40-4*i,11-i*.96,-.07)
   }
   c.restore();
   for(let j=0;j<9;j++){
     const x=498+j*58;lichen(c,x,373+3*cos(j*1.2),62,p,r);
     if(j%2===0)clump(c,x+5,379,28,p,r)
   }
   for(let j=0;j<4;j++){
     const x=[571,728,761,840][j],y=[397,419,433,427][j],w=16+r()*14;
     oval(c,'#24191a',x,y+4,w+1,8,-.12);
     for(let i=0;i<6;i++)oval(c,['#f9dc9c','#d28d4e','#eea24e','#d9772f','#ae502a','#763117'][i],x,y-i*.91,w-i*1.82,7-i*.53,-.12)
   }
   for(let x of [561,603,792,921])fern(c,x,369,r()*.96+1.1,x===561||x===792?-1:1,p[8],p[9],r)
 },1.65)
}
function front(c,q,t){
 const p=sets[q.index],small=document.documentElement.clientWidth<=570;
 c.save();c.translate(small?-126:0,0);
 haze(c,717,234,211,p[11]+'6e');
 const tex=get('log'+q.index,()=>logTexture(p,q.index));
 c.drawImage(tex,453,297,650,244);
 c.save();c.translate(702,370);c.scale(3.85,3.85);Ranger.draw(c,q,t);c.restore();
 c.save();c.translate(864,371);c.scale(1.36,1.36);nursery(c,q,t,true);c.restore();
 c.save();c.translate(small?410:850,99);c.scale(1.27,1.27);ring(c,0,q,t);c.restore();
 c.restore()
}
function sprite(c,q,t,view){
 const h=q.current;
 return Ranger.draw(c,q,t,h?((c,face)=>{
   const x=(h.x-q.x)*face,y=q.y-h.y,ready=!!view?.good;
   // The braid hangs in front of the cheek, behind the fingers.
   const f=5/h.r;
   braid(c,x*(1-f),y+(-K.hand-y)*f,0,-K.hand,ready?'#e9aa37':'#54b18c',ivory)
 }):null)
}
window.CrownArt={front,backdrop,ledge,ring,berry,flag,briar,nursery,sprite,filament,upper,startHint};
})();

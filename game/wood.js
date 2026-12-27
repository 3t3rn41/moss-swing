/* Painted woodland for Cocos Canvas renderer. All paths are local. */
(function(){
'use strict';
const G=window.MartenPlay,K=window.MossSurvey;
const tau=Math.PI*2,sin=Math.sin,cos=Math.cos,pi=Math.PI,ink='#133438',butter='#ffdb73',white='#fff5d2',mint='#94f6cf';
const palettes=[
 ['#559eab','#ffe8af','#f8c184','#759797','#498382','#1d6868','#134b4d','#20706a','#264f50','#113c41','#659124','#bee868','#ffdfa6','#ffecd2'],
 ['#396793','#aae4e1','#8eb6cc','#567899','#35758b','#295775','#123950','#266e73','#1c4059','#11293f','#3c976a','#82eea0','#e4ffde','#d7f8f5'],
 ['#55406e','#ffad72','#ef765f','#996480','#804e6b','#564264','#302444','#71475b','#542f4c','#2e263d','#b4512e','#ffb94e','#ffe89d','#fff4cf']
];
const palette=q=>palettes[q.index];
function brush(c,col,d){c.fillStyle=col;c.fill(new Path2D(d))}
function patch(c,col,...a){
 c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fillStyle=col;c.fill();
}
function stroke(c,col,w,...a){
 c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
function oval(c,x,y,w,h,col,r=0){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.abs(w),Math.abs(h),r,0,tau);c.fill();
}
function hoop(c,x,y,r,w,col){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,tau);c.stroke();
}
function box(c,col,x,y,w,h,r=0){
 c.fillStyle=col;if(!r)c.fillRect(x,y,w,h);
 else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
}
function wash(c,y,h,top,bot){
 const t=c.createLinearGradient(0,y,0,y+h);t.addColorStop(0,top);t.addColorStop(1,bot);return t;
}
function shine(c,x,y,size,light){
 const a=c.createRadialGradient(x,y,0,x,y,size);a.addColorStop(0,light);a.addColorStop(1,light.slice(0,7)+'00');
 box(c,a,x-size,y-size,size*2,size*2);
}
function text(c,s,x,y,size,col=white,weight=700){
 c.fillStyle=col;c.font=weight+' '+size+'px Arial,"Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y);
}
function flake(c,x,y,r,color){
 patch(c,color,x,y-r,x+r*.23,y-r*.2,x+r*.79,y,x+r*.23,y+r*.21,x,y+r,x-r*.19,y+r*.22,x-r*.73,y,x-r*.23,y-r*.18);
}
function leaf(c,x,y,len,col,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(len/20,len/20);
 brush(c,col,'M0 0Q-4-12 20-8Q15 3 0 0Z');c.restore();
}
function foliage(c,x,y,sz,col){
 oval(c,x,y,sz,sz*.51,col);
 for(let i=0;i<11;i++){
  const a=tau*i/11;oval(c,x+cos(a)*sz*.92,y+sin(a)*sz*.47,sz*(.25+.13*sin(i*5)),sz*.21,col,a*.5);
 }
}
function random(i){const n=sin(i*19.71+21.2)*23271;return n-Math.floor(n)}
function twig(c,x,b,h,s,col){
 c.save();c.translate(x,b);c.scale(s*h/210,h/210);
 brush(c,col,'M-10 19L-6-55L-18-115L-12-123L-8-178L-3-158L5-104L14-36L20 9Z');
 for(let i=0;i<4;i++){
    c.save();c.translate(i%2?2:-8,-69-i*34);c.scale(i%2?-1:1,.8);
    brush(c,col,'M-3 7Q45-20 55-53L52-37L78-56Q73-42 50-30Q46-14 3 20Z');
    foliage(c,63,-58,43+i*4,col);c.restore();
 }
 foliage(c,-5,-213,72,col);c.restore();
}
function pine(c,x,y,h,col){
 box(c,col,x-h*.018,y-h*.74,h*.036,h*.8);
 for(let n=0;n<5;n++){
   const p=y-h+n*h*.14,z=(.087+n*.026)*h;
   patch(c,col,x,p,x+z,p+.28*h,x+z*.44,p+.24*h,x+z*.55,p+.3*h,x-z,p+.28*h);
 }
}
function ridge(c,x,y,s,col){
 c.save();c.translate(x,y);c.scale(s,s);
 brush(c,col,'M-124 209L-121 21L-87-3L-74-112L-48-106L-21-227L-4-237L3-199L16-195L29-80L62-47L93-32L101 87L148 169L164 239Z');
 for(const [a,b,u] of [[-9,-236,41],[20,-111,47],[-65,-103,36],[93,-16,51]])pine(c,a,b,u,col);
 c.restore();
}
function drawPlane(w,h,build){
 const a=document.createElement('canvas');a.width=w;a.height=h;
 const c=a.getContext('2d');build(c,w,h);return a;
}
function forest(index){
 const p=palettes[index],seed=index*51;
 const far=drawPlane(1280,540,(c,W,H)=>{
   const a=c.createLinearGradient(0,0,0,H);
   a.addColorStop(0,p[0]);a.addColorStop(.45,p[1]);a.addColorStop(1,p[2]);box(c,a,0,0,W,H);
   shine(c,646,142,216,p[12]+'ee');oval(c,646,142,index===2?72:57,index===2?72:57,p[13]);
   for(let i=0;i<22;i++){
      const x=random(i)*W,y=65+random(2*i+7)*143;
      oval(c,x,y,47+random(i+2)*87,4+random(i+40)*8,'#fff8e438');
      oval(c,x+18,y-8,55,7,'#fff8e42e');
   }
   for(let i=0;i<12;i++)ridge(c,i*125-39,368+106*random(3*i+7),.7+.61*random(i),p[3]);
   for(let i=0;i<48;i++)pine(c,i*28,430+22*sin(i),87+117*random(i+3),p[4]);
   box(c,wash(c,205,215,p[1]+'00',p[1]+'9b'),0,200,W,335);
   // Hanging footbridge disappearing into the haze.
   for(let j=0;j<3;j++){
      const dx=j*430;
      c.beginPath();c.moveTo(dx,232);c.quadraticCurveTo(dx+202,360,dx+430,232);c.lineWidth=3;c.strokeStyle=p[4]+'b0';c.stroke();
      for(let k=1;k<=25;k++){
        const t=k/26,x=dx+430*t,y=231+256*t*(1-t);stroke(c,p[4]+'85',1.6,x,y-3,x,y+21);
        stroke(c,p[4]+'80',5,x-7,y+21,x+6,y+21+5*(1-t*2));
      }
   }
 });
 const trunks=drawPlane(1470,540,(c,W,H)=>{
   for(let i=0;i<15;i++){
      const x=94*i+19,y=467+68*random(i+11),h=142+154*random(i+19);
      twig(c,x,y,h,random(i+2)>.5?1:-1,p[4]);pine(c,x-54,y,1.13*h,p[4]);
   }
   for(let k=0;k<9;k++){
     const x=k*191-26,y=435+random(k)*83;
     foliage(c,x,y,123,p[5]);pine(c,x+31,y,170+random(k+56)*50,p[5]);
   }
   box(c,wash(c,305,230,p[1]+'00',p[1]+'80'),0,300,W,240);
   for(let i=0;i<4;i++){
      const x=[92,417,849,1240][i];
      if(i===1)continue;
      const o=i%2?1:-1;
      c.save();c.translate(x,0);c.scale(o,1);
      brush(c,p[6],'M-53-5L-31 83L-5 184L-14 272L-59 451L-53 540L64 540L17 453L9 374L26 215L72 135L89 78L52 130L18 155L9 55L37-17Z');
      brush(c,p[5],'M-18-17L3 52L-3 68L9 157L-14 97L-18 118L-27 29Z');
      brush(c,p[6],'M4 269Q-52 194-78 207Q-132 195-157 161L-118 179L-142 116L-107 164Q-56 199-17 195Z');
      brush(c,p[5],'M-48 541L-38 465L3 282L-9 404L-2 393L-17 448L-18 523Z');
      for(let n=0;n<15;n++)leaf(c,76+sin(n)*17,114-n*5,12+random(n)*21,p[n%2?5:4],n*.75);
      for(let n=0;n<7;n++)foliage(c,68+n*12,87-9*n,49,p[5]);
      for(let n=0;n<11;n++)leaf(c,-45-n*6,196-20*random(n),14+random(n)*21,p[5],-1.5+.17*n);
      c.restore();
   }
   for(let x=10;x<W;x+=60){
     const h=53+random(x+seed)*146;
     stroke(c,p[5],1.7,x,0,x+sin(x)*6,h);
     for(let j=0;j<h;j+=13)leaf(c,x+sin(x)*6*j/h,j,13,p[j%2?6:5],j%2?2.93:.9);
     if(x%180===10){oval(c,x+sin(x)*6,h+8,4,8,p[12]);shine(c,x,h,35,'#ffce5c61')}
   }
   for(let n=0;n<37;n++){foliage(c,n*45,random(n+1)*32-12,36+random(n+10)*45,p[5]);foliage(c,n*45,-10+22*random(n*5+1),37,p[6])}
 });
 const veil=drawPlane(1680,540,(c,W,H)=>{
    for(let k=0;k<18;k++){
       const x=k*98+random(k+seed)*135,s=22+random(k)*90;
       patch(c,'#fffcce11',x,0,x+s,0,x-150,462,x-231,462);
    }
    box(c,wash(c,397,117,p[9]+'00',p[9]+'dd'),0,395,W,145);
    for(let k=0;k<40;k++){
       const x=k*47;foliage(c,x,535,48+random(k)*29,p[9]);
       for(let i=0;i<5;i++)leaf(c,x,539,31+random(k+i*12)*35,i%2?p[8]:p[9],-2.33+i*.55);
    }
 });
 return {far,trunks,veil};
}
let artIndex=-1,woods;
function backdrop(c,q,t){
 if(artIndex!==q.index){artIndex=q.index;woods=forest(q.index)}
 const p=palette(q);
 c.drawImage(woods.far,-Math.round(q.cam*.18),0);
 c.drawImage(woods.trunks,-Math.round(q.cam*.35),0);
 c.drawImage(woods.veil,-Math.round(q.cam*.52),0);
 for(let i=0;i<45;i++){
   const x=((i*237+sin(i+t*.6)*19-q.cam*.48)%1030+1030)%1030-25;
   const y=42+random(i)*411+19*cos(t*1.6+i*8);
   const r=1.3+sin(2*t+i);shine(c,x,y,6+4*r,p[12]+'46');oval(c,x,y,r,r,p[13]);
 }
 if(q.index===1)for(let i=0;i<116;i++){
   const y=(i*97+t*262)%590-10,x=(i*131-y*.16+1060)%1010;
   stroke(c,'#dcfffb55',1,x,y,x-1.7,y+10);
 }
 for(const [a,b,v] of G.room(q).gusts){
   const x=a-q.cam;box(c,'#f8ffd712',x,61,b-a,405,10);
   for(let k=0;k<9;k++){
     const w=b-a-49,from=x+29+((k*37+t*v*1100)%w+w)%w;
     const h=127+random(k+312)*211;
     const s=v>0?1:-1;
     stroke(c,'#e9fffbad',2,from-20*s,h,from+6*s,h,from-2*s,h-5);
     stroke(c,'#e9fffbad',2,from+6*s,h,from-2*s,h+5);
   }
 }
}

function ledge(c,n,q,t){
 const d=G.room(q).rocks[n],w=d[1]-d[0],p=palette(q),move=d.length>3;
 c.lineCap='round';c.lineJoin='round';
 if(move){
   const y=G.ledge(d,q.t)-d[2];
   for(const x of [17,w-17]){
     stroke(c,ink,6,x,y-d[3]-8,x,y+d[3]+8);stroke(c,'#c5d8aa',2,x,y-d[3]-7,x,y+d[3]+7);
     for(const s of [-1,1])oval(c,x,y+s*(d[3]+7),5,5,ink);
   }
   box(c,ink,-3,0,w+6,32,9);box(c,'#966139',0,3,w,24,8);
   for(let u=4;u<w-12;u+=21){box(c,'#d78d52',u,4,19,15,3);stroke(c,'#ffcf87',2,u+3,7,u+12,7)}
   box(c,mint,-3,0,w+6,6,3);
   oval(c,w/2,23,16,16,ink);hoop(c,w/2,23,13,1.7,mint);
   for(const y of [19,27])stroke(c,mint,2,w/2-5,y+(y===19?3:-3),w/2,y+(y===19?-2:2),w/2+5,y+(y===19?3:-3));
   return;
 }
 const wall=wash(c,10,140,p[8],p[9]);
 patch(c,wall,1,10,w-2,10,w-3,57,w-16,88,w-14,111,w-2,150,w-8,305,9,305,21,168,11,111,21,79,4,61);
 for(let x=4;x<w-20;x+=29){
    const y=32+random(n*30+x+6)*84;
    patch(c,p[9]+'99',x,26,x+25,26,x+24,y-11,x+15,y+26,x+9,y);
    patch(c,p[7],x+3,25,x+22,25,x+13,y-16);
 }
 box(c,ink,-3,0,w+6,33,12);box(c,'#79513b',-1,4,w+2,22,7);
 for(let i=0;i<w-5;i+=18){
    const y=5+random(i+n*17)*10;
    oval(c,i+6,y+11,8,y*.52,'#9e684e');
    if(i%5)oval(c,i+3,y+8,5,3,'#bf8460');
 }
 box(c,p[10],-4,0,w+8,12,6);box(c,p[11],-4,-2,w+8,7,3.5);
 for(let x=7;x<w-4;x+=11){
    const d=random(x+n*11);
    oval(c,x,7,6.6,4+d*8,p[10]);oval(c,x,3,6.2,3+3*d,p[11]);
    if(d>.63){leaf(c,x,2,7+7*d,p[11],-1.8);leaf(c,x+1,1,8,p[10],-.38)}
 }
 for(let i=0;i<3;i++){
   const x=[7,w-16,w*.4][i];
   const h=31+random(n*5+i)*52;
   stroke(c,p[10],2.3,x,8,x+4,h*.67,x,h);
   for(let j=0;j<h-14;j+=8)leaf(c,x+sin(j)*2,10+j,7+random(j)*10,j%3?p[10]:p[11],j%3?.8:2.9);
 }
 for(let i=0;i<w-29;i+=54){
    const x=i+16;
    stroke(c,p[10],2,x,1,x+2,-11);
    for(let j=0;j<5;j++)oval(c,x+2+cos(j*1.257)*4,-12+sin(j*1.257)*4,2.5,3,i%4?white:'#ff9d82');
    oval(c,x+2,-12,2.5,2.5,butter);
 }
}
function ring(c,id,q,t){
 const attached=q.current?.id===id,can=G.available(q)===id;
 const used=!!(q.latched&(1<<id)),rim=used?mint:butter;
 const d=G.room(q).spools[id],h=540-d[1];
 shine(c,0,0,can?84:57,can?'#fffac7fa':'#fffac796');
 c.lineCap='round';
 stroke(c,ink,7,-11,-h,-9,-56,0,-23);
 stroke(c,'#6d9c53',4,-11,-h,-9,-56,0,-23);
 stroke(c,'#b9cd72',1.65,-11,-h,-9,-56,0,-23);
 for(let j=0;j<h-21;j+=15){const y=-h+j;leaf(c,-9,y,16+random(y)*15,j%2?'#627e3b':'#48834b',j%2?.74:2.66)}
 for(let n=0;n<2;n++){
   const k=n?1:-1;
   leaf(c,1,-20,25,n?'#99cf5c':'#6db34f',k<0?3.96:-.33);
 }
 hoop(c,0,0,18,9,ink);hoop(c,0,0,18,5.3,rim);oval(c,0,0,12,12,'#164446');
 if(used)stroke(c,mint,3,-6,0,-1,5,7,-5);
 else text(c,id+1,0,1,15);
 if(can||attached){
   const r=27+sin(t*9)*2;
   for(let j=0;j<4;j++){
     const a=t*.93+j*1.571;
     c.beginPath();c.arc(0,0,r,a,a+.81);c.strokeStyle=white;c.lineWidth=2.7;c.stroke();
   }
 }
}
function berry(c,k,q,t){
 const wave=t*2.7+k*2;if((q.dew>>k)&1)return;
 c.translate(0,4*sin(wave));shine(c,0,0,30,'#82ffdae2');
 c.lineWidth=3;c.strokeStyle=ink;
 const drop=new Path2D('M0-16C-4-9-12-5-12 3C-12 20 12 20 12 3C12-5 4-9 0-16Z');
 c.fillStyle='#2be7d3';c.fill(drop);c.stroke(drop);
 oval(c,-4,2,3.4,5.2,'#e7ffe2',.42);flake(c,12,-10,4.7+1.8*sin(wave),white);
}
function flag(c,k,q,t){
 const active=q.flag>=k;
 stroke(c,ink,6,0,0,0,-69);stroke(c,butter,2.8,0,0,0,-69);
 const lift=2.6*sin(4*t);
 patch(c,ink,-4,-66,37,-60+lift,28,-47,37,-34+lift,-4,-40);
 patch(c,active?mint:'#fff2bc',0,-62,31,-57+lift,24,-47,31,-38+lift,0,-43);
 if(active)stroke(c,ink,2.5,7,-53,11,-48,20,-56);
 else flake(c,13,-51,6.2,'#ce823c');
 oval(c,0,-69,5.6,5.6,ink);oval(c,0,-69,3.6,3.6,active?mint:butter);
}
function briar(c,k,q,t){
 const o=G.room(q).hazards[k],r=o[2];
 c.save();c.rotate(sin(t*1.9+k)*.75);
 for(let j=0;j<9;j++){c.rotate(tau/9);patch(c,'#531e34',-8,-r*.78,0,-r-11,9,-r*.7);patch(c,'#ff7562',-5,-r*.65,0,-r-6,5,-r*.55)}
 oval(c,0,0,r,r,'#601b31');oval(c,0,-1,r-3,r-3,'#d33f48');
 oval(c,-4,-8,7,4,'#ff8062',-.26);c.restore();
 stroke(c,'#501f2c',3,-8,-2,7,8);stroke(c,white,2.5,-7,7,8,-5);
}
function nursery(c,q,t){
 const ok=G.all(q),p=palette(q);
 if(ok)shine(c,0,-53,91,'#fff0aabe');
 for(let i=0;i<2;i++){
    const s=i===0?-1:1;
    stroke(c,ink,7,s*24,0,s*16,-37,s*41,-69);
    stroke(c,'#98653b',4,s*24,0,s*16,-37,s*41,-69);
    for(let k=0;k<5;k++)leaf(c,s*(20+6*k),-49-4*k,22,k%2?p[11]:p[10],s<0?3.72:-.01);
 }
 oval(c,0,-25,44,22,ink);oval(c,0,-27,42,19,'#c37a36');
 oval(c,0,-32,39,13,'#714329');
 const b=sin(t*4)*1.8;
 c.save();c.translate(0,-48+b);
 oval(c,1,6,23,24,ink);oval(c,1,5,20.2,21.8,'#ffcf7d');
 oval(c,0,-7,25,23,ink);oval(c,0,-7,22,20,white);
 leaf(c,-5,-26,21,ink,-1.9);leaf(c,-3,-24,18,litColor(),-1.84);
 oval(c,-9,-9,2.6,4,ink);oval(c,9,-9,2.6,4,ink);
 patch(c,'#ec722e',-8,-3,0,-8,8,-3,0,2);
 for(const sign of [-1,1])oval(c,15*sign,-3,4.5,2.5,'#faa97a');
 c.restore();
 brush(c,ink,'M-46-34Q0-17 46-34L34-7Q0 12-34-7Z');
 brush(c,'#ba7743','M-41-29Q0-15 41-29L32-10Q0 8-32-10Z');
 for(let j=0;j<9;j++)stroke(c,'#f6b54c',2.9,-38+j*8,-24+4*sin(j*.29),-25+j*7,-11+4*sin(j*.4));
 box(c,ink,-35,-123,70,25,10);text(c,ok?'到巢啦':'接齐藤环',0,-110,13,ok?mint:butter);
}
function litColor(){return '#f29a38'}

const marks=window.ChestnutInk.map(([layer,paint,d])=>({layer,paint,path:new Path2D(d)}));
function sprite(c,q,t){
 const flying=q.rock<0,stride=sin(t*20);
 const swing=q.current?clampTilt(q.current.a):0;
 if(!flying)oval(c,0,1,24,4,'#0b232660');
 c.save();c.scale(q.face*.414,.414);c.rotate(swing);
 c.translate(-127,-154);
 function pivot(x,y,rot){c.translate(x,y);c.rotate(rot);c.translate(-x,-y)}
 for(const piece of marks){
   c.save();
   switch(piece.layer){
    case 'brush':pivot(100,112,.08*sin(t*4)+.028*q.vy);break;
    case 'ear':case 'head':case 'cap':c.translate(0,Math.sin(6*t)*2);break;
    case 'back':case 'foot':pivot(123,131,(piece.layer==='back'?-1:1)*(flying?.67:stride*Math.abs(q.vx)*.143));break;
    case 'flag':pivot(105,100,.13*sin(t*8)+q.vy*.033);break;
    case 'paw':pivot(115,118,q.current?-1.04:flying?-.58:stride*.2);break;
   }
   c.fillStyle=piece.paint;c.fill(piece.path);c.restore();
 }
 c.restore();
}
const clampTilt=a=>Math.max(-.36,Math.min(.36,-a*.34));
function filament(c,q,forecast){
 const m=q.current;
 if(q.rock<0){
   for(const [j,[x,y]] of q.trail.entries())oval(c,x-q.cam,540-y,(j+1)*.8,(j+1)*.75,'#ffffb14b');
 }
 if(!m)return;
 const {dots,good,transfer}=forecast;
 const u=q.x-q.cam,v=540-q.y,hot=good?'#ffe36a':'#e0fff8';
 const a=m.x-q.cam,b=540-m.y;
 stroke(c,ink,6,u,v-23,a,b);stroke(c,good?butter:'#8bf3c1',3.2,u,v-23,a,b);
 for(let k=0;k<7;k++){
   const h=(k*19+q.t*1.63)%133/133;
   oval(c,a+(u-a)*h,b+(v-23-b)*h,2.3,2.3,white);
 }
 for(const [n,[x,y]] of dots.entries()){
   const s=2+n*.13;oval(c,x-q.cam,540-y,s+1.2,s+1.2,ink);oval(c,x-q.cam,540-y,s,s,hot);
 }
 const y=v-89;
 box(c,ink,u-47,y-11,94,25,10);
 text(c,good?transfer?'松开 · 再抓':'松手  →':'继续摆荡',u,y+2,14,hot);
 if(good&&forecast.contact){
    const hit=forecast.contact;
    hoop(c,hit[0]-q.cam,540-hit[1]-7,10,2.4,butter);
 }
}
function startHint(c,q){
 if(q.t>156||q.mode!=='run'||q.rock!==0)return;
 const edge=G.room(q).rocks[0][1]-q.cam;
 const v=540-G.room(q).rocks[0][2];
 patch(c,ink,edge-66,v-60,edge-43,v-29,edge-22,v-60);
 box(c,ink,edge-111,v-86,138,33,15);
 text(c,q.index===2?'跳到旗点  ↗':'起跳 + 按住索',edge-43,v-69,15,butter);
}
function upper(c,q,time){
 if(q.mode!=='run')return;
 const p=G.room(q),v=q.index===2&&q.previous===0&&!q.current&&q.rock<0&&!q.linked;
 if(v||q.show>0&&!q.current){
    const label=v?'立刻再按住牵索，接第二环':q.banner;
    c.font='600 16px Arial,"Microsoft YaHei",sans-serif';
    const l=c.measureText(label).width+40;
    box(c,v?'#963921':'#102f35e6',(960-l)/2,481,l,38,19);
    text(c,label,480,500,16,v?white:mint,600);
 }
 const w=185;
 box(c,'#0c282fba',18,20,w+24,31,15);
 stroke(c,'#659997',2,30,35,w+30,35);
 stroke(c,mint,3,30,35,30+w*q.x/p.end,35);
 for(const [,x] of p.flags){const h=30+x/p.end*w;stroke(c,white,2,h,30,h,41)}
 oval(c,30+w*q.x/p.end,35,5.4,5.4,butter);
}

function front(c,q,t){
 const p=palette(q),small=document.documentElement.clientWidth<=570;
 const h=small?-163:0;
 c.save();c.translate(h,0);
 shine(c,695,254,268,p[12]+'61');
 // A bough with tiny shelf mushrooms, bracket fungi and a spring nest.
 brush(c,ink,'M1230 331Q1064 374 899 361Q764 388 558 374Q494 375 483 410Q557 402 651 426Q754 479 874 465Q1065 412 1230 459Z');
 brush(c,p[8],'M1133 363Q932 370 770 394L550 382L515 400Q615 395 709 426Q841 485 953 407L1130 409Z');
 brush(c,p[10],'M1130 347L822 370Q598 360 524 368Q487 374 486 397L626 389L691 409Q855 369 1130 375Z');
 for(let i=0;i<34;i++){
   const x=499+20*i,y=374+6*sin(i*.24);
   oval(c,x,y,18,8,p[10]);oval(c,x,y-6,15,5,p[11]);
   if(i%3===0){leaf(c,x,y-5,24,p[11],-1.1);leaf(c,x,y-3,22,p[10],-.34)}
   if(i%4===0){
     stroke(c,p[10],3,x,y,x-12,y+67);
     for(let n=0;n<5;n++)leaf(c,x-2*n,y+18+n*10,14,n%2?p[11]:p[10],n%2?.75:2.98);
   }
 }
 for(let j=0;j<5;j++){
   const u=565+65*j,v=414+16*cos(j*2);
   oval(c,u,v,16-1.5*j,7,'#702f29');oval(c,u-2,v-4,15-1.5*j,5,'#f19c57');
 }
 c.save();c.translate(683,370);c.scale(3.16,3.16);sprite(c,q,t);c.restore();
 const x=842,y=374;
 c.save();c.translate(x,y);c.scale(1.32,1.32);
 // The nest uses its own artwork here, before the player reaches a level.
 oval(c,0,-30,50,25,ink);oval(c,0,-29,46,21,'#b46632');
 oval(c,0,-37,44,15,'#7e442d');
 c.save();c.translate(0,-53+sin(4.8*t)*3);
 oval(c,0,-1,29,29,ink);oval(c,0,-3,25,25,'#ffdf8b');
 oval(c,-5,-10,26,21,white);
 leaf(c,-5,-25,18,ink,-1.3);leaf(c,-5,-24,16,butter,-1.35);
 oval(c,-20,-10,3,5,ink);oval(c,2,-10,3,5,ink);
 oval(c,11,-2,5,3,'#ff9984');patch(c,'#e47e24',-22,-6,-10,-10,-5,-5,-12,1);
 c.restore();
 brush(c,ink,'M-51-38Q0-21 51-38L35-6Q0 9-35-6Z');
 brush(c,'#daad54','M-44-32Q0-19 44-32L33-11Q0 0-33-11Z');
 for(let j=0;j<10;j++)stroke(c,'#915738',3,-36+8*j,-26+4*sin(j*.3),-26+6*j,-13+4*sin(j*.3));c.restore();
 for(let k=0;k<6;k++){
    const x=535+72*k,y=116+48*sin(.9*k+1)+sin(t*2+k)*7;
    flake(c,x,y,6+sin(t+k)*3,'#fff6ad');
 }
 if(small){
   c.save();c.translate(440,140);c.scale(2.1,2.1);ring(c,0,q,t);c.restore();
 }
 c.restore();
}
window.CrownArt={front,backdrop,ledge,ring,berry,flag,briar,nursery,sprite,filament,upper,startHint};
})();

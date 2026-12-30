/* Field paintings are generated once per course. Focal leaves and exposed wood
   use separate colour ramps. Distant boughs are dissolved into atmospheric haze. */
(function(){
'use strict';
const F=MartenPlay,{sin,cos,PI,pow,max,min,floor,abs,atan2,hypot}=Math,tau=2*PI;
const sets=[
 ['#437b88','#c1dbbb','#ffe7b2','#789c95','#547b70','#254e47','#103733','#092d2c','#809c37','#dae26e','#f7ffc3','#fff7cd','#193c39','#476553','#172e26'],
 ['#2a4d73','#a7d5d6','#d0e9dd','#759daa','#597d8d','#25576a','#143f47','#082b33','#559f66','#a2eac2','#afffca','#e2fffd','#173d46','#426569','#132d38'],
 ['#493957','#ec8f67','#ffdf91','#b86962','#894e56','#5d354d','#32283f','#211b2d','#bf642a','#f5b83e','#ffde75','#fff5c5','#35253d','#835044','#2d1d28']
];
function rng(seed){let s=seed*87633+3311;return ()=>{s=(1664525*s+1013904223)>>>0;return s/4294967296}}
function paint(w,h,f,r=1){
 const a=document.createElement('canvas');a.width=Math.ceil(w*r);a.height=Math.ceil(h*r);
 let c=a.getContext('2d');c.scale(r,r);c.lineJoin='round';c.lineCap='round';f(c);return a
}
const fill=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
function line(c,col,w,...pts){
 c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
 c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function oval(c,col,x,y,a,b,an=0){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.abs(a),Math.abs(b),an,0,tau);c.fill()
}
function poly(c,col,...pts){
 c.fillStyle=col;c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill()
}
function ramp(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
const gradient=(c,x,y,u,v,...cs)=>ramp(c.createLinearGradient(x,y,u,v),cs);
const halo=(c,x,y,r,...cs)=>ramp(c.createRadialGradient(x,y,0,x,y,r),cs);
function haze(c,x,y,r,col){fill(c,halo(c,x,y,r,col,col.slice(0,7)+'00'),x-r,y-r,r*2,r*2)}
function branch(c,p,x,y,L,theta,curv,color,width,twist=.3){
 const ax=x+.4*L*cos(theta+curv),ay=y+.4*L*sin(theta+curv),u=x+L*cos(theta),v=y+L*sin(theta),vx=width*sin(theta),vy=-width*cos(theta);
 c.beginPath();c.moveTo(x+vx,y+vy);c.quadraticCurveTo(ax+vx*.44,ay+vy*.44,u,v);
 c.quadraticCurveTo(ax-vx*.67,ay-vy*.67,x-vx,y-vy);c.closePath();c.fillStyle=color;c.fill();
 if(width>3)for(let k=0;k<12;k++){
    const q=sin(k*83.47);
    c.beginPath();c.moveTo(x+vx*q,y+vy*q);c.quadraticCurveTo(ax+vx*q*.48,ay+vy*q*.48,u+q,v);
    c.strokeStyle=k%3===0?'#ffe9b526':'#140e1e32';c.lineWidth=.46+(k%3)*.25;c.stroke()
 }
}
function leaf(c,x,y,len,a,col,light,detail=true){
 c.save();c.translate(x,y);c.rotate(a);const w=len*.26;
 c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.2*len,-w,.6*len,-w,len,-.18*w);c.quadraticCurveTo(len*.42,w*1.5,0,0);c.fill();
 c.fillStyle=light;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.34*len,-.21*w,len,-.18*w);c.quadraticCurveTo(.48*len,-w*1.31,0,0);c.fill();
 if(detail){
  line(c,'#f4eaaa99',.48,0,0,len*.9,-w*.17);
  for(let j=1;j<=4;j++){
    const d=len*j*.15;
    line(c,'#142c2e4c',.42,d,-.10*w,d+len*.13,-sin(j*.64)*w*.77);
    line(c,'#ffe3a558',.42,d,-.03*w,d+len*.13,sin(j*.64)*w*.55)
  }
 }
 c.restore()
}
function fern(c,x,y,s,dir,col,hi,r){
 c.save();c.translate(x,y);c.scale(dir*s,s);
 const point=v=>[v*30+sin(v*2)*7,-sin(v*2.4)*24-9*v];
 let old=[0,0];
 for(let j=1;j<11;j++){
   const u=j/11,z=point(u);
   line(c,col,1.13,...old,...z);
   let a=atan2(z[1]-old[1],z[0]-old[0]);
   for(let d of [-1,1])leaf(c,...z,2.7+(1-u)*9+r()*2,a+d*.86,col,hi,false);
   old=z
 }
 leaf(c,...old,7,-.36,col,hi,false);c.restore()
}
function fir(c,x,y,h,col,r,detail=0){
 const half=h*(.11+r()*.088),lean=(r()-.5)*.12*h,n=detail?24:12;
 line(c,col,max(.55,h*.017),x,y+h*.027,x+lean,y-h);
 c.beginPath();
 for(let i=0;i<n;i++){
  const u=(i+1)/n,xx=x+lean*(1-u),yy=y-h+u*h*.87;
  for(let d of [-1,1]){
    const w=(.1+u)*half*(.55+r()*.58)*d;
    const z=h*(.037+.063*u)*(.66+r()*.5);
    c.moveTo(xx,yy-z*.55);c.quadraticCurveTo(xx+w*.18,yy,xx+w,yy+z*.38);
    c.lineTo(xx+w*.45,yy+z*.4);c.lineTo(xx+w*.56,yy+z*.6);c.lineTo(xx,yy+z*.33);c.closePath();
  }
 }
 c.fillStyle=col;c.fill()
}
function ridge(c,w,y,h,phase,index,p,r){
 const col=p[index+3];
 const height=x=>y+h*(.52*sin(x/125+phase)+.28*cos(x/46+phase*.61)+.13*sin(x/17)+.07*cos(x/8+phase));
 c.beginPath();c.moveTo(0,550);
 for(let x=0;x<=w+2;x+=2)c.lineTo(x,height(x)-(r()-.46)*4);
 c.lineTo(w,550);c.closePath();c.fillStyle=gradient(c,0,y-h,0,y+h*1.5,col,p[2]+'75');c.fill();
 for(let x=1;x<w;x+=1+r()*(4+index*6))fir(c,x,height(x)+2,3+pow(r(),1.8)*(19+index*27),col,r,index>1?1:0);
}
function environment(index){
 const p=sets[index],r=rng(223+index*67),wet=index===1;
 const sky=paint(1248,542,c=>{
   fill(c,gradient(c,0,-44,0,404,p[0],p[1],p[2],p[3]),0,0,1248,542);
   const x=index===2?605:662,y=wet?182:149;
   haze(c,x,y,330,p[11]+'e5');haze(c,x,y,156,p[11]+'ee');
   if(!wet)oval(c,'#fffadc',x,y,44,44);
   for(let j=0;j<63;j++){
     const a=r()*1260,b=34+r()*204,l=r()*159+16;
     for(let k=0;k<7;k++)oval(c,p[11]+'25',a+r()*l,b+r()*9,l*.33*r(),1+r()*3,-.037)
   }
   for(let i=0;i<3;i++){
     ridge(c,1248,210+76*i,77-7*i,1.07+index*1.94+i*2.3,i,p,r);
     fill(c,gradient(c,0,118+i*65,0,328+i*65,p[2]+'00',p[2]+(wet?'9e':'64')),0,108+i*65,1248,226);
   }
   for(let i=0;i<8;i++){
    const a=406+i*18,b=138+14*cos(i*.8)+r()*18;
    line(c,p[4]+'d0',.97,a-4,b-2,a,b,a+1,b+1,a+4,b-1,a+7,b-.8)
   }
   for(let i=0;i<9000;i++){
    const x=r()*1248,y=r()*490;fill(c,i%2?'#fffcdc12':'#1c283314',x,y,1,1)
   }
 });
 const mid=paint(1440,540,c=>{
  for(let j=0;j<2;j++){
   for(let i=0;i<24;i++)fir(c,r()*1460-8,510+r()*81,123+r()*159,p[5+j]+'bc',r,1);
   for(let k=0;k<12;k++){
     const u=-94+154*k+r()*122,L=8+r()*15,w=L*(1.12+.28*r()),v=(r()-.5)*108;
     if((k+index*2)%4===1)continue;
     c.save();c.globalAlpha=.21+.085*j;c.translate(u,0);c.transform(1,0,v/540,1,0,0);
     const tint=gradient(c,-w,0,w,0,p[6],p[4],p[5],p[7]);
     poly(c,tint,-L,-5,L,-5,w,550,-w*1.1,550);
     for(let a=0;a<9;a++){
       const y=42+r()*345,sign=r()>.5?1:-1,h=27+r()*78,theta=-1.55+sign*(.6+r()*.68);
       branch(c,p,0,y,h,theta,sign*.22,p[6],h*.041);
       const tx=h*cos(theta),ty=y+h*sin(theta);
       for(let z=0;z<7;z++){
        const ix=tx*(.48+r()*.5),iy=y+(ty-y)*ix/tx;
        const ang=theta+sin(z*2.5)*.75,l=10+r()*24;
        branch(c,p,ix,iy,l,ang,sign*.13,p[6],1.77);
        for(let w=0;w<6;w++)oval(c,p[5],ix+l*cos(ang)+r()*14,iy+l*sin(ang)+r()*9,5+r()*4,2+r()*4,ang)
       }
     }
     c.restore()
   }
   fill(c,gradient(c,0,148,0,540,p[1]+'00',p[1]+'3e',p[2]+'52'),0,140,1440,400)
  }
  for(let j=0;j<42;j++){
   const x=r()*1480,y=148+r()*341;
   c.save();c.translate(x,y);c.scale(3.9,.73);haze(c,0,0,90,p[1]+'38');c.restore()
  }
 });
 const near=paint(1660,540,c=>{
   function crown(x,y,w,h,f){
     oval(c,p[f],x,y,w*.75,h*.61);
     for(let i=0;i<126;i++){
       const a=r()*tau,m=Math.sqrt(r()),u=x+cos(a)*w*m,v=y+sin(a)*h*m;
       const color=p[(i%4===0)?f-1:f];
       oval(c,color,u,v,4+r()*14,3+r()*7,a);
       if(i%2===0)leaf(c,u,v,8+r()*25,a,color,p[f-1]+'cc',false)
     }
   }
   for(let i=0;i<23;i++){
     const x=i*82-30;
     crown(x,9+r()*28,76+r()*70,32+r()*35,5)
   }
   for(let x of [-31,995,1630]){
     let d=x<100?1:-1;
     c.save();c.translate(x,0);c.scale(d,1);
     const bark=gradient(c,-52,0,68,0,p[7],p[12],p[5],p[6],p[7]);
     const tree=new Path2D('M-69 550Q-34 363 2 283Q49 189 1 66L-37-30H44Q155 120 57 294Q17 370 14 550Z');
     c.fillStyle=bark;c.fill(tree);c.save();c.clip(tree);
     for(let j=0;j<161;j++){
       const a=r()*136-88,b=r()*558;
       line(c,j%3?p[7]+'84':p[3]+'74',.42+r()*1.4,a,b,a+3,b-17,a+10,b-43,a+17,b-77)
     }
     c.restore();
     for(let j=0;j<6;j++){
       const v=65+j*25,u=42+26*cos(v*.009),l=79+r()*82;
       branch(c,p,u,v,l,-.68,.22,p[6],9+r()*7);
       crown(u+l*.72,v-l*.65,43+r()*19,18+r()*10,6);
     }
     c.restore()
   }
   // Light lanes have feathered edges and a vanishing point high above the valley.
   for(let i=0;i<20;i++){
     const a=110+r()*1470,w=9+r()*100;
     c.save();c.transform(1,0,-.59,1,a,-5);
     fill(c,gradient(c,0,0,w,0,p[11]+'00',p[11]+(wet?'0a':i%2?'19':'2e'),p[11]+'00'),0,0,w,567);c.restore()
   }
   for(let j=0;j<25;j++){
     const x=j*80-96,h=28+r()*126,drift=r()*23;
     line(c,p[7]+'bd',1+r()*1.2,x,0,x-drift*.38,h/2,x+drift*.39,h);
     for(let y=13;y<h-6;y+=9){
        const u=x-drift*.38+abs(y/h-.5)*drift;
        leaf(c,u,y,7+r()*14,r()>.5?.84:2.57,p[6],p[5],false)
     }
   }
   for(let i=0;i<22;i++)crown(i*92-30,537+30*cos(i*2.4),68+r()*42,55,7);
   fill(c,gradient(c,0,354,0,542,p[7]+'00',p[7]+'e7'),0,350,1680,192);
   for(let x=-22;x<1700;x+=20+r()*46)fern(c,x,550,1.58+r()*1.5,r()>.5?-1:1,p[7],p[6],r)
 });
 return {sky,mid,near};
}
let index=-1,world=null,stash=new Map();
function backdrop(c,q,t){
 if(index!==q.index){world=environment(index=q.index);stash.clear()}
 const p=sets[index],r=rng(2922);
 c.drawImage(world.sky,-q.cam*.18,0);c.drawImage(world.mid,-q.cam*.35,0);c.drawImage(world.near,-q.cam*.52,0);
 const wet=index===1;
 for(let j=0;j<51;j++){
   let x=((r()*1210+14*sin(t*.64+j)-q.cam*.53)%1210+1210)%1210-91;
   let y=30+r()*470+14*cos(t+j),s=.5+.61*(1+sin(j+t*1.37));
   if(x<-8||x>968)continue;
   haze(c,x,y,s*8,p[10]+'71');oval(c,p[10],x,y,s,s*.82)
 }
 if(wet)for(let i=0;i<143;i++){
   const v=(i*97+t*341)%594-22,u=(i*131-v*.22+1080)%1030-41;
   line(c,i%4?'#e6fff927':'#edfffe98',i%4?.79:1.38,u,v,u-2,v+12);
 }
 for(const [a,b,v] of F.room(q).gusts){
   const x=a-q.cam,sg=v>0?1:-1;
   fill(c,gradient(c,x,0,x+b-a,0,'#def6f700','#def6f738','#def6f700'),x,70,b-a,376);
   for(let j=0;j<11;j++){
     const w=b-a-49,from=x+29+((j*37+t*v*1100)%w+w)%w,y=133+r()*196;
     line(c,'#193c494b',3.6,from-22*sg,y+1,from+8*sg,y+1,from+1*sg,y-4);
     line(c,'#edffebdb',2,from-22*sg,y,from+8*sg,y,from+1*sg,y-5);
     line(c,'#edffebdb',2,from+8*sg,y,from+sg,y+5)
   }
 }
}
function lichen(c,x,y,w,p,r){
 for(let i=0;i<w*1.8;i++){
   const h=1.3+r()*4.2,u=x+r()*w,v=y+r()*11.7;
   oval(c,i%4?p[8]:p[13],u,v,h,h*r()*.83+.38,r());
   if(i%2===0)oval(c,p[9],u-.8,v-.46,h*.57,h*.37,r());
 }
 for(let j=0;j<w*2.8;j++){
   const u=x+w*r(),v=y+r()*7,l=1+r()*4.3;
   line(c,j%2?p[10]+'b1':p[9],r()+.26,u,v,u+(r()-.5)*4,v-l);
 }
 for(let k=0;k<w/13;k++){
   const u=x+r()*w,v=y+1;
   leaf(c,u,v,r()*13+3,-r()*.91,p[8],p[9]);
   leaf(c,u,v,r()*10+4,PI+r()*.7,p[8],p[9]);
 }
}
function clump(c,x,y,w,p,r){
 for(let j=0;j<5;j++){
   const a=x+w*r(),h=16+r()*64,b=r()*24-12;
   c.beginPath();c.moveTo(a,y);c.bezierCurveTo(a-7,y+h*.33,a+b+7,y+h*.69,a+b,y+h);c.lineWidth=1.6;c.strokeStyle=p[8];c.stroke();
   for(let k=0;k<h;k+=5.8)leaf(c,a+k/h*b,y+k,6+(1-k/h)*r()*13,k%3>1.5?.9:2.4,p[8],p[9],false)
 }
}
function rock(w,p,r){
 return paint(w+84,380,c=>{
   c.translate(42,28);
   const rim=new Path2D();
   rim.moveTo(0,1);rim.lineTo(w,1);rim.lineTo(w-4,42);
   for(let y=47;y<356;y+=18)rim.lineTo(w-6-r()*16+sin(y*.054)*8,y);
   for(let y=352;y>22;y-=17)rim.lineTo(7+r()*15+cos(y*.043)*9,y);
   rim.closePath();c.save();c.clip(rim);
   fill(c,gradient(c,0,0,0,304,p[13],p[12],p[7]),-10,0,w+20,368);
   // Fractures follow the bed, small inclusions lie inside the stone.
   for(let y=0;y<309;y+=14+r()*17){
     for(let x=-20;x<w;){
       const d=24+r()*71,h=14+r()*37,a=x+r()*7,b=x+d,m=y+r()*8;
       const rock=gradient(c,a,m,b-13,m+h,p[5],p[13],p[12],p[14]);
       poly(c,rock,a-7,m,a+7,m-4,b,m+1,b+5,m+h*.37,b-6,m+h,a+7,m+h-3,a-2,m+16);
       poly(c,p[3]+'53',a-5,m,a+7,m-4,b,m+1,b-8,m+5,a+7,m+3);
       line(c,p[7]+'9e',1.6,b,m+3,b+3,m+h*.45,b-5,m+h);
       for(let j=0;j<6;j++){
        const yy=m+r()*h;
        line(c,j%2?p[7]+'50':p[3]+'49',.4+r(),a+5,yy,a+d*.34,yy+1,b-8,yy+1+r()*6)
       }
       x+=d-1
     }
   }
   for(let j=0;j<w*13;j++)oval(c,j%3?p[3]+'42':p[7]+'53',w*r(),r()*255,1.3*r(),.23+r()*.53,-.26+r()*.55);
   fill(c,gradient(c,0,3,0,345,p[7]+'3a',p[7]+'08',p[7]+'aa',p[7]+'ff'),-18,0,w+32,355);
   for(let j=0;j<5;j++){
    let x=r()*w;
    for(let y=0;y<49+52*r();y+=5){
      const a=x+10*r()-5;
      line(c,'#231b1ab9',5-y*.032,x,y,a,y+6);line(c,'#ab834f7a',2,x-1,y,a-1,y+6);x=a;
    }
   }
   c.restore();
   poly(c,p[7],-3,2,2,-1,w,-1,w+3,3,w-1,19,10,24,-2,17);
   fill(c,gradient(c,0,0,0,25,'#514128','#66462e','#271f1b'),-1,3,w+2,15);
   for(let j=0;j<w;j++){
     const x=r()*w,y=1+r()*16;
     oval(c,j%2?'#f0ae6272':'#1d1821a6',x,y,1+r()*4,1+r(),.5*r())
   }
   for(let i=0;i<5;i++){
     const x=r()*w;
     if(i<2)fern(c,x,4,.4+r()*.57,r()>.5?1:-1,p[8],p[9],r);
     if(i<3)clump(c,max(0,min(w-32,x)),12,33,p,r)
   }
   lichen(c,0,1,w,p,r);
   line(c,p[10]+'cf',1.17,1,0,w-1,0);
   for(let j=0;j<w/21;j++){
     const x=4+r()*(w-8),y=-2-r()*10;
     line(c,p[8],.79,x,5,x+2,y);
     for(let i=0;i<6;i++)oval(c,j%3?p[11]:'#fd8554',x+2+cos(i*tau/6)*2.35,y+sin(i*tau/6)*2.35,2.36,1.1,i*tau/6);
     oval(c,'#f0a429',x+2,y,1.67,1.67)
   }
 },1.5);
}
function ledge(c,i,q,t){
 const led=F.room(q).rocks[i],w=led[1]-led[0],p=sets[q.index],k='rock'+i;
 if(led.length<4){
   if(!stash.has(k))stash.set(k,rock(w,p,rng(71+i*13+q.index*99)));
   c.drawImage(stash.get(k),-42,-28,w+84,380);return
 }
 const h=F.ledge(led,q.t)-led[2],r=rng(6413);
 for(let x of [13,w-13]){
   fill(c,gradient(c,x-4,0,x+4,0,'#182b2e','#e6d49c','#916032','#31251c'),x-4,h-led[3]-9,8,led[3]*2+42);
   for(let y of [h-led[3]-9,h+led[3]+32]){fill(c,'#153d3a',x-7,y,14,5);fill(c,'#cfac61',x-7,y,14,2)}
   fill(c,'#1e4335',x-7,1,14,33)
 }
 fill(c,'#152e29',-3,-1,w+6,29);
 fill(c,gradient(c,0,0,0,29,'#ffeea1','#c48a41','#794528','#402b20'),0,1,w,25);
 for(let j=0;j<108;j++){
   const x=r()*(w-21),y=5+r()*18;line(c,j%2?'#391b1681':'#ffd3799a',.4+r()*.57,x,y,x+5+r()*16,y+.7)
 }
 for(let x of [13,w-13]){
   fill(c,gradient(c,x-7,0,x+7,0,'#714223','#fae9a1','#c07830','#533522'),x-7,0,14,29);
   for(let y of [6,20]){oval(c,'#6c401a',x,y,3,3);oval(c,'#fae593',x-.53,y-.9,2,2)}
 }
 fill(c,'#aeffe3',-1,0,w+2,3.5);
 oval(c,'#103334',w*.5,19,15,15);oval(c,'#dbad67',w*.5,19,13,13);oval(c,'#114242',w*.5,19,11,11);
 for(let j of [-1,1])line(c,'#a1ebd2',2,w*.5-5,19+j*2,w*.5,19+j*7,w*.5+5,19+j*2)
}
window.Canopy={sets,rng,paint,fill,gradient,haze,halo,oval,line,poly,leaf,fern,lichen,clump,branch,backdrop,ledge};
})();

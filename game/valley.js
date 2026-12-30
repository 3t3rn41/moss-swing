/* Cocos scene, fixed-tick input adapter and exhibit controls. */
(()=>{
'use strict';
const T=MossSurvey,F=MartenPlay,A=CrownArt,V=FernTape;
const id=s=>document.getElementById(s),all=s=>[...document.querySelectorAll(s)];
const titles=['01','02','03'],modes=['露苔崖','雨幕涧','流火长峡'];
const bind={ArrowLeft:1,KeyA:1,ArrowRight:2,KeyD:2,ArrowUp:4,Space:4,KeyJ:4,KeyE:8,KeyK:8};
let q=F.spawn(),stage=0,panel='choice',kind='manual',safe=null,cursor=null,lastCall=null;
let drift=0,timer=0,worldTime=0,nextJump=false,guard=false,pendingPause=false,pulse=0,vision=null,toast=0;
let gentle=true,observed=0;
const best=[0,0,0],held=new Map();
const write=(i,v)=>{const el=id(i);if(el.textContent!==v)el.textContent=v};
const pressed=()=>Array.from(held.values()).reduce((a,b)=>a|b,0);
const snap=()=>F.data(q);
function pads(){
 const k=pressed();
 for(const p of all('[data-bit]')){
   p.disabled=panel!=='run'||kind!=='manual';
   p.setAttribute('aria-pressed',String(!!(k&Number(p.dataset.bit))));
 }
}
function forget(){
 held.clear();nextJump=false;guard=false;pads();
}
function beginHold(token,bit){
 if(panel!=='run'||kind!=='manual')return;
 if(bit===4&&!(pressed()&4))nextJump=true;
 if(bit===8)guard=false;
 held.set(token,bit);pads();
}
function stopHold(token){if(held.delete(token))pads()}
function announce(msg){
 write('toast',msg);clearTimeout(toast);toast=setTimeout(()=>write('toast',''),2300);
}
function gauge(){
 const d=F.room(q);
 write('course',titles[q.index]+'　'+d.name);
 write('loops',F.count(q.latched)+' / '+d.spools.length);write('drops',F.count(q.dew)+' / 3');
 id('pair').hidden=!d.pair;write('chain',q.linked?'已接':'待接');
 write('returns',String(q.fallen));write('watch',(q.t/60).toFixed(1)+' s');
 let note='跑向右边的巢，途中接齐藤环';
 if(panel==='choice')note='按 J 跳起，按住 K 抓住藤环';
 else if(kind!=='manual')note=(kind==='tour'?'示范':'回看')+' · '+(keyLabel(q.pre)||'松开')+' · P 逐帧练习';
 else if(panel==='pause')note='已暂停 · 继续时重新按下方向';
 else if(panel==='lost')note='按 Enter 回旗点，继续这一段';
 else if(panel==='clear')note='已归巢 · 可以导出本次操作记录';
 else if(q.current)note=guard?'索已保留 · 按住 K 接管再松手':vision?.good?(vision.transfer?'松开 K，再抓':'松开 K 抛出')+' · '+vision.eta+' 帧后'+(vision.transfer?'可换索':'落台'):'继续按住 K，摆向下一处';
 else if(q.previous===0&&d.pair&&!q.linked)note='再按住 K，连续接到第二枚藤环';
 else if(q.rock===-1&&F.available(q)!==-1)note='藤环已在范围内 · 按住 K';
 else if(q.blocked)note='藤环还没接齐 · 按 R 回退';
 else if(q.rock===0)note=q.index===2?'助跑跳上有旗的高台':'靠近台边，按 J 跳起并按住 K';
 else if(q.rock>=0&&q.rock!==d.rocks.length-1){
    const gap=d.rocks[q.rock+1][0]-d.rocks[q.rock][1];
    note=gap>260?'前面是大断崖，起跳后牵索':'普通跳跃 · 看准下一块平台';
 }
 write('advice',note);
}
function describe(kicker,name,caption,go,aside){
 write('kicker',kicker);write('heading',name);write('prompt',caption);write('continue',go);write('other',aside);
}
function keyLabel(bits){
 return [[1,'←'],[2,'→'],[4,'J 跳'],[8,'K 索']].filter(([b])=>bits&b).map(x=>x[1]).join(' ');
}
function tape(){return kind==='tour'?RidgeLines[stage]:safe?.q.trace||[]}
function timeline(){
 const open=kind!=='manual'&&panel==='pause';
 id('seek').hidden=!open;id('controls').hidden=open;
 if(!open)return;
 const total=tape().reduce((a,[v,n])=>a+(v>=0?n:0),0);
 id('position').max=total;id('position').value=q.t;
 id('backStep').disabled=q.t===0;id('nextStep').disabled=q.t===total;
 const state=q.current?'环 '+(q.current.id+1):q.rock>=0?'台 '+(q.rock+1):q.mode==='lost'?'落空':'空中';
 write('frameInfo',q.t+' / '+total+'　'+(keyLabel(q.pre)||'松开')+'　'+state);
}
function seek(n){
 if(kind==='manual'||panel!=='pause')return;
 q=F.spawn(stage);cursor=V.bitsAt(tape());
 while(q.t<n){
   const v=cursor();
   if(v===null)break;
   if(v<0)F.restore(q,v===-2);
   else F.tick(q,v);
 }
 vision=q.current?F.predict(q):null;drift=0;worldTime=q.t/T.hz;
 timeline();gauge();align();
}
function refresh(){
 const d=F.room(q),playing=panel==='run',choosing=panel==='choice';
 const manual=kind==='manual',tour=kind==='tour',replay=kind==='replay';
 timeline();id('curtain').hidden=playing||(!manual&&panel==='pause');id('curtain').dataset.show=panel;
 id('tabs').hidden=!choosing;id('more').hidden=choosing||!manual;
 id('rehearsal').hidden=manual;write('rehearsal',replay?'操作回看':'路线示范');
 id('menu').disabled=choosing;id('wait').disabled=!(playing||panel==='pause');
 write('wait',panel==='pause'?'继续':'暂停');id('ease').setAttribute('aria-pressed',String(gentle));write('ease',gentle?'缓摆 · 开':'缓摆 · 关');
 id('flag').hidden=panel!=='pause'||!manual;
 id('save').disabled=id('replay').disabled=!q.t;
 if(choosing){
   id('tabs').innerHTML=T.valleys.map((v,n)=>'<button data-course="'+n+'" aria-pressed="'+(n===stage)+'"><b>'+titles[n]+' '+v.name+'</b><small>'+'★'.repeat(best[n])+'☆'.repeat(3-best[n])+'</small></button>').join('');
   describe('林间救援　/　'+titles[stage]+'　'+d.name,stage===0?'接住第一枚藤环':stage===1?'穿过逆风雨幕':'空中换索',d.intro,'出发　→','看示范');
 }else if(panel==='pause'){
    describe(tour?'示范暂停':replay?'回看暂停':'林中小憩',d.name,'第 '+q.t+' 帧 · 已点亮 '+F.count(q.latched)+' 枚藤环。'+(q.current?'继续时按住 K 接管藤索，再选择松手时机。':'继续时重新按下方向键。'),'继续','回选关');
 }else if(panel==='lost'){
    describe('回程绳已接住你　/　'+titles[stage],q.crash,(q.flag>=0?'从第 '+(q.flag+1)+' 个旗点':'从起点')+'重新出发。'+(q.crash==='碰到了赤棘球'?'留意刺球高度，提早起跳。':'起跳后保持前进，等到金箭头再放手。'),'再试一次','回选关');
 }else if(panel==='clear'){
    const stars=F.rating(q);
    const total=best.reduce((a,b)=>a+b,0);
    const complete=best.every(n=>n>0);
    describe('归巢　/　'+'★'.repeat(stars)+'☆'.repeat(3-stars),complete?'三只雏鸟都到家了':d.name+'送达',
     '露珠 '+F.count(q.dew)+' / 3　接索 '+q.catches+' 次　返回 '+q.fallen+' 次\n'+q.t+' 帧 · '+(q.t/60).toFixed(2)+' 秒　本页最佳 '+total+' / 9 星',
     stage<2?'下一段　→':'再走一遍','回选关');
 }else if(panel==='watchEnd'){
   describe('示范结束　/　'+d.name,'轮到你了','这条路线用时 '+q.t+' 帧，起跳 '+q.jumps+' 次，接索 '+q.catches+' 次。成绩留给你的手动尝试。','自己试试','回选关');
 }
 pads();gauge();
}
function reset(index,style='manual',start=true){
 clearTimeout(toast);write('toast','');pendingPause=false;
 forget();stage=index;kind=style;panel=start?'run':'choice';q=F.spawn(index);safe=null;
 cursor=style==='tour'?V.bitsAt(RidgeLines[index]):null;
 vision=null;drift=0;pulse=0;refresh();
}
function pause(focusLoss=false){
 if(panel!=='run')return;
 pendingPause=!!focusLoss;panel='pause';forget();drift=0;refresh();
}
function resume(){
 if(panel!=='pause')return;
 panel='run';pendingPause=false;guard=kind==='manual'&&!!q.current;refresh();
}
function replay(){
 if(!q.t||kind!=='manual')return;
 safe={q,panel,vision};cursor=V.bitsAt(q.trace);q=F.spawn(stage);kind='replay';
 panel='run';drift=0;vision=null;forget();refresh();
}
function finishView(){
 if(kind==='replay'){
   const same=JSON.stringify(snap())===JSON.stringify(F.data(safe.q));
   q=safe.q;panel=safe.panel;vision=safe.vision;safe=null;kind='manual';cursor=null;
   announce(same?'复演终点与原局一致':'复演终点有差异');
 }else panel='watchEnd';
 refresh();
}
function nextFrame(){
 if(panel!=='run')return;
 let mask=pressed();
 if(kind!=='manual'){
    mask=cursor();
    while(mask===-2||mask===-1){
       F.restore(q,mask===-2);mask=cursor();
    }
    if(mask===null){finishView();return}
    if(mask&8)guard=false;
 }else{
    if(nextJump)mask|=4;if(guard)mask|=8;nextJump=false;
 }
 F.tick(q,mask);observed++;
 vision=q.current?F.predict(q):null;
 if(q.mode==='run')return;
 if(kind==='manual'){
   if(q.mode==='clear')best[stage]=Math.max(best[stage],F.rating(q));
   panel=q.mode;forget();refresh();
 }
}
function save(){
 if(kind!=='manual'||!q.t)return;
 let raw;try{raw=V.pack(q,'manual');V.check(raw)}catch(_){announce('记录过长或无法复核，请重走本段');return}
 const addr=URL.createObjectURL(new Blob([raw],{type:'application/json;charset=utf-8'}));
 const anchor=document.createElement('a');anchor.download='moss-'+F.room(q).id+'-'+q.t+'.json';anchor.href=addr;anchor.click();
 setTimeout(()=>URL.revokeObjectURL(addr),2200);announce('已导出 '+q.t+' 帧按键');
}
function act(command){
 if(command==='backStep'||command==='nextStep'){seek(q.t+(command==='backStep'?-1:1));return}
 if(command==='resumeFilm'){resume();return}
 if(command==='continue'){
    if(panel==='pause')resume();
    else if(panel==='lost'){F.restore(q);panel='run';vision=null;drift=0;forget();refresh()}
    else if(panel==='clear')reset(stage<2?stage+1:stage);
    else if(panel==='choice'||panel==='watchEnd')reset(stage);
 }else if(command==='other'){
    if(panel==='choice')reset(stage,'tour');else reset(stage,'manual',false);
 }else if(command==='menu')reset(stage,'manual',false);
 else if(command==='ease'){gentle=!gentle;refresh()}
 else if(command==='book'){if(panel==='run')pause();id('manual').showModal();id('manual').scrollTop=0}
 else if(command==='wait'){if(panel==='pause')resume();else pause()}
 else if(command==='retry')reset(stage);
 else if(command==='save')save();
 else if(command==='replay')replay();
 else if(command==='flag'&&(panel==='run'||panel==='pause')&&kind==='manual'){
    panel='run';pendingPause=false;F.restore(q,true);vision=null;drift=0;forget();refresh();
 }
}
function install(){
 id('position').addEventListener('input',e=>seek(+e.target.value));
 document.addEventListener('click',e=>{
   const node=e.target.closest('button');
   if(!node||node.disabled||node.dataset.bit||id('manual').open)return;
   if(node.dataset.course!==undefined)reset(+node.dataset.course,'manual',false);
   else act(node.id);
   if(e.detail)node.blur();
 });
 for(const pad of all('[data-bit]')){
   pad.addEventListener('pointerdown',e=>{
     if(pad.disabled||e.button!==0)return;
     e.preventDefault();pad.setPointerCapture(e.pointerId);beginHold('touch-'+e.pointerId,+pad.dataset.bit);
   });
   for(const k of ['pointercancel','lostpointercapture','pointerup'])pad.addEventListener(k,e=>stopHold('touch-'+e.pointerId));
   pad.addEventListener('contextmenu',e=>e.preventDefault());
 }
 document.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey||id('manual').open||e.isComposing)return;
   const k=e.code,bit=bind[k];
   if(kind!=='manual'&&panel==='pause'&&['ArrowLeft','ArrowRight'].includes(k)){e.preventDefault();seek(q.t+(k==='ArrowRight'?1:-1));return}
   if(['Enter','Space'].includes(k)&&document.activeElement?.tagName==='BUTTON')return;
   if(!bit&&!['KeyP','KeyR','Escape','Enter'].includes(k))return;
   e.preventDefault();if(e.repeat)return;
   if(bit){beginHold(k,bit);return}
   if(k==='Enter')act('continue');else if(k==='KeyR')act('flag');else act('wait');
 });
 document.addEventListener('keyup',e=>stopHold(e.code));
 const hide=()=>{forget();pause(true)};
 window.addEventListener('blur',hide);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});
}
// Scene graph. The Cocos scheduler owns all gameplay steps.
new cc.Application();
cc.setup('grove',960,540);
const chief=cc.Director.getInstance();chief.setDisplayStats(false);
const valley=cc.Scene.create();
const Sketch=cc.Node.extend({
 draw:function(ctx){
    const c=ctx||cc.renderContext;
    c.save();this.paint(c);c.restore();
 }
});
function spawnNode(z,paint){
 const o=new Sketch();o.paint=paint;o.setPosition(0,540);valley.addChild(o,z);return o;
}
spawnNode(-10,c=>{A.backdrop(c,q,worldTime);if(panel==='choice')A.front(c,q,worldTime)});
const stages=[
 ['rocks',5,1,A.ledge,(a)=>[a[0],F.ledge(a,q.t)]],
 ['spools',3,3,A.ring,a=>a],
 ['flags',2,4,A.flag,a=>[a[1],F.ledge(F.room(q).rocks[a[0]],q.t)]],
 ['hazards',4,5,A.briar,a=>[a[0],F.thorn(a,q.t)]],
 ['drops',3,6,A.berry,a=>a]
];
const crew=[];
for(const [prop,count,z,paint,pos] of stages){
 for(let i=0;i<count;i++){
   const o=spawnNode(z,c=>paint(c,i,q,worldTime));crew.push({prop,i,o,pos});
 }
}
const nest=spawnNode(7,c=>A.nursery(c,q,worldTime));
spawnNode(8,c=>A.filament(c,q,vision));
const actor=spawnNode(9,c=>A.sprite(c,q,worldTime,vision));
spawnNode(10,c=>{if(panel==='run'||(kind!=='manual'&&panel==='pause')){A.startHint(c,q);A.upper(c,q,worldTime)}});
function align(){
 const d=F.room(q);
 for(const {prop,i,o,pos} of crew){
   const obj=d[prop][i];o.setVisible(!!obj&&panel!=='choice');
   if(obj){const [x,y]=pos(obj);o.setPosition(x-q.cam,y)}
 }
 actor.setVisible(panel!=='choice');nest.setVisible(panel!=='choice');
 actor.setPosition(q.x-q.cam,q.y);
 nest.setPosition(d.finish-q.cam,d.rocks.at(-1)[2]);
}
const Controller=cc.Node.extend({
 update:function(dt){
    const amount=Math.min(.133,Math.max(0,dt||0));
    if(panel==='run'||panel==='choice')worldTime+=amount;
    if(panel==='run'){
       drift+=amount;
       while(panel==='run'){
         const unit=1/(T.hz*(gentle&&q.current ? .45 : 1));
         if(drift+1e-8<unit)break;
         drift-=unit;nextFrame();
       }
       if(panel!=='run')drift=0;
       gauge();
    }
    align();
 }
});
const driver=new Controller();valley.addChild(driver,12);driver.scheduleUpdate();
Ranger.warm();
install();align();refresh();chief.runWithScene(valley);
window.MossView={
 read:()=>({...snap(),panel,kind,guard,pressed:pressed(),observed,gentle,preview:vision?.good||false,
    best:best.slice(),version:cc.ENGINE_VERSION,attached:chief.getRunningScene()===valley,
    nodes:valley.getChildrenCount(),avatar:[actor.getPositionX(),actor.getPositionY()],scroll:q.cam,
    events:q.events.slice(-16),inputCount:q.trace.length,fromBlur:pendingPause}),
 record:()=>V.pack(q,kind==='manual'?'manual':'tour')
};
function frame(stamp){
 if(!document.hidden){chief.drawScene();lastCall=stamp}
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();

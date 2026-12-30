/* Optional Playwright exercise. Run from the project folder after installing Playwright
   and its Chromium. PW_BROWSER may name a compatible executable on this machine.
   All page loads are offline. Downloads are checked in the temporary browser profile. */
'use strict'
const {chromium}=require('playwright')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const root=path.resolve(__dirname,'..')
async function inspect(file,widths,height,exercise,options={}){
  const browser=await chromium.launch({headless:true,executablePath:process.env.PW_BROWSER||undefined,args:['--disable-background-networking']})
  try{
    console.log('Chromium',browser.version())
    for(const width of widths){
      const ctx=await browser.newContext({viewport:{width,height},acceptDownloads:true,offline:true,hasTouch:true,...options})
      const p=await ctx.newPage(),errors=[]
      p.setDefaultTimeout(45000)
      p.on('pageerror',err=>errors.push(err.message))
      p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
      const click=sel=>p.locator(sel).click(),text=sel=>p.locator(sel).innerText(),fill=(sel,value)=>p.locator(sel).fill(value)
      async function fits(){
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('dialog[open]')].every(el=>el.scrollWidth<=el.clientWidth+1)),'layout '+width)
      }
      await p.goto(pathToFileURL(path.join(root,file)).href)
      await exercise({p,width,click,text,fill,fits})
      await fits()
      assert.deepEqual(errors,[])
      await ctx.close()
      console.log('offline window',width,height,'PASS')
    }
    console.log('BROWSER PASS',file)
  }finally{await browser.close()}
}

const R=require('../game/record.js'),G=require('../game/leap.js');
const input=[[[2,29],[14,47],[2,44],[6,1],[2,35],[6,1],[2,47]],[[2,24],[14,45],[2,30],[6,1],[2,40],[6,1],[2,57],[14,43],[2,35]],[[2,20],[6,1],[2,59],[14,43],[2,1],[10,43],[2,44],[6,1],[2,45],[14,48],[2,33]]];
inspect('game/index.html',[1280],940,async({p,click,text})=>{
 await p.addInitScript(()=>{let time=Date.now();Date.now=()=>time;window.advanceClock=ms=>time+=ms});
 await p.reload();
 const read=()=>p.evaluate(()=>MossView.read()),key=k=>p.keyboard.press(k);
 await p.waitForFunction(()=>MossView.read().attached);
 await click('#ease');assert.equal((await read()).gentle,false);
 let clock=0,mask=0,counter=0;
 const trace=[];
 async function setKeys(bits){
   for(const [b,s] of [[1,'a'],[2,'ArrowRight'],[4,'j'],[8,'k']]){
     if((bits^mask)&b)await p.keyboard[bits&b?'down':'up'](s);
   }
   mask=bits;
 }
 async function time(n){
   const ms=Math.ceil((clock+n)*1000/60)-Math.ceil(clock*1000/60);clock+=n;
   const z=await p.evaluate(async ms=>{window.advanceClock(ms);await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);return MossView.read()},ms);
   assert.ok(z.attached&&z.nodes===23&&z.version.includes('v2.2.2'));
   assert.ok(Math.abs(z.avatar[0]+z.scroll-z.foot[0])<.001&&Math.abs(z.avatar[1]-z.foot[1])<.001,JSON.stringify(z));
   counter++;
   return z;
 }
 async function steps(cmd,reference){
   let state;
   for(let [k,n] of cmd){
    await setKeys(k);
    const begin=await read();assert.equal(begin.pressed,k);
    while(n){
     const m=Math.min(7,n);n-=m;
     state=await time(m);
     if(reference){
       for(let j=0;j<m;j++)G.tick(reference,k);
       for(const [prop,val] of Object.entries(G.data(reference)))assert.deepEqual(state[prop],val,'frame '+clock+' '+prop+' got '+JSON.stringify(state[prop])+' expected '+JSON.stringify(val));

       trace.push([state.stage,state.frame,state.panel,state.hooked,state.mask,state.dew,state.ground,state.foot,state.stars]);
     }
    }
   }
   await setKeys(0);return state;
 }
 async function exportOne(label){
  const [f]=await Promise.all([p.waitForEvent('download'),click('#save')]);
  const filename=await f.path();
  const out=R.check(fs.readFileSync(filename,'utf8'));
  assert.equal(out.origin,'manual');assert.equal(out.end.frame,(await read()).frame);
  console.log(label,f.suggestedFilename(),out.end.stars,out.q.trace.length);
  return out;
 }
 await key('Enter');
 for(let i=0;i<3;i++){
   clock=0;
   const reference=G.spawn(i);
   let state=await steps(input[i],reference);
   assert.equal(state.panel,'clear');assert.equal(state.kind,'manual');assert.equal(state.stars,3);
   if(i===2){assert.equal(state.linked,true);assert.deepEqual(state.best,[3,3,3]);assert.ok((await text('#heading')).includes('三只'));}
   const observed=state.observed,score=state.best;
   const copy=await exportOne(state.stage);assert.deepEqual(copy.q.trace,input[i]);
   await click('#replay');clock=0;assert.equal((await read()).kind,'replay');
   let remain=state.frame+1;while(remain){let next=Math.min(remain,7);remain-=next;state=await time(next)}
   assert.equal(state.kind,'manual');assert.equal(state.panel,'clear');
   assert.equal(state.observed,observed+state.frame);assert.deepEqual(state.best,score);
   assert.equal(await text('#toast'),'复演终点与原局一致');
   if(i<2)await key('Enter');
 }
 await click('#menu');await click('[data-course="0"]');await click('#continue');clock=0;
 let z=await steps([[2,30],[14,44],[2,74]],G.spawn(0));assert.equal(z.panel,'lost');assert.equal(z.flags,1);
 await key('Enter');z=await read();assert.deepEqual(z.foot,[775,142]);assert.equal(z.dew,3);assert.equal(z.miss,1);
 await key('r');z=await read();assert.equal(z.miss,2);clock=0;
 z=await steps([[2,8],[6,1],[2,39],[6,1],[2,46]]);assert.equal(z.stars,2);assert.equal(z.frame,243);assert.deepEqual(z.best,[3,3,3]);
 const restored=await exportOne('return');assert.deepEqual(restored.q.trace.filter(x=>x[0]<0),[[-1,1],[-2,1]]);
 await click('#retry');clock=0;z=await steps([[2,30],[14,44]]);assert.equal(z.hooked,0);
 await key('p');assert.equal((await read()).panel,'pause');await time(6);assert.equal((await read()).frame,74);
 await click('#continue');z=await time(1);assert.equal(z.hooked,0);assert.equal(z.guard,true);await p.keyboard.down('k');
 assert.equal((await read()).guard,false);await p.keyboard.up('k');z=await time(1);assert.equal(z.hooked,-1);assert.equal(z.casts,1);
 await click('#book');assert.ok(await p.locator('#manual').isVisible());assert.equal((await read()).panel,'pause');
 await click('#close');assert.equal((await read()).panel,'pause');await key('Escape');assert.equal((await read()).panel,'run');
 assert.equal(counter,307);assert.equal(trace.length,156);
 console.log('samples',counter,'reference',trace.length);
}).catch(e=>{console.error(e);process.exitCode=1});

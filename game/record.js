/* Portable input recordings. Commands -1 and -2 are restart events. */
(function(){
'use strict';
const M=typeof module==='object'?require('./leap.js'):window.MartenPlay;
const magic='MOSS-60';
function run(index,moves){
 if(!Array.isArray(moves)||moves.length>72000)throw Error('input length');
 const q=M.spawn(index);
 let duration=0;
 for(const record of moves){
   if(!Array.isArray(record)||record.length!==2)throw Error('input row');
   const [bits,n]=record;
   if(!Number.isInteger(bits)||!Number.isInteger(n)||n<=0||bits< -2||bits>15)throw Error('illegal key');
   if(bits<0){
     if(n!==1||bits===-2&&q.mode!=='run'||bits===-1&&q.mode!=='lost'||!M.restore(q,bits===-2))throw Error('invalid restart');
     continue;
   }
   if((duration+=n)>108000)throw Error('too many frames');
   for(let j=0;j<n;j++){
     if(q.mode!=='run')throw Error('input outside attempt');
     M.tick(q,bits);
   }
 }
 return q;
}
function pack(q,origin){
 if(!['manual','tour'].includes(origin)||q.trace.length>72000||q.t>108000)throw Error('limit');
 return JSON.stringify({format:magic,stage:q.index,origin,commands:q.trace,final:M.data(q)},null,2)+'\n';
}
function check(raw){
 if(typeof raw!=='string'||raw.length>6000000)throw Error('record size');
 const data=JSON.parse(raw);
 if(data.format!==magic||!['manual','tour'].includes(data.origin))throw Error('unknown recording');
 const q=run(data.stage,data.commands);
 if(JSON.stringify(M.data(q))!==JSON.stringify(data.final))throw Error('record mismatch');
 return {stage:data.stage,origin:data.origin,end:M.data(q),q};
}
function bitsAt(moves){
 let j=0,n=0;
 return ()=>{
   if(j===moves.length)return null;
   const v=moves[j][0];if(++n===moves[j][1]){n=0;j++}return v;
 };
}
const api={run,pack,check,bitsAt};
if(typeof module==='object')module.exports=api;else window.FernTape=api;
})();

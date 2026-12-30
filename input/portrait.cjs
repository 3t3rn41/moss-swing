'use strict';
const layers=require('./chestnut.js');
function draw(){
 const stacks=[...new Set(layers.map(k=>k[0]))];
 const shades=Object.entries(layers.light).map(([k,[x,y,r,a,b,d]])=>'<radialGradient id="light'+k+'" gradientUnits="userSpaceOnUse" cx="'+x+'" cy="'+y+'" r="'+r+'"><stop stop-color="'+a+'"/><stop offset=".57" stop-color="'+b+'"/><stop offset="1" stop-color="'+d+'"/></radialGradient>').join('');
 const paths=stacks.map(id=>{
   const parts=layers.filter(k=>k[0]===id), edge=parts[0][2],hatch=[];
   layers.stipple(id,(x,y,u,v,w,color,a)=>{
    const d=[x,y,u,v].map(v=>v.toFixed(2));
    hatch.push('<path d="M'+d[0]+' '+d[1]+'L'+d[2]+' '+d[3]+'" stroke="'+color+'" stroke-width="'+w.toFixed(2)+'" opacity="'+a.toFixed(2)+'"/>')
   });
   return '<g id="'+id+'">'+parts.map(part=>'<path d="'+part[2]+'" fill="'+(layers.light[layers.indexOf(part)]?'url(#light'+layers.indexOf(part)+')':part[1])+'"/>').join('')+
    '<clipPath id="rim-'+id+'"><path d="'+edge+'"/></clipPath><g stroke-linecap="round" fill="none" '+(id==='head'?'':'clip-path="url(#rim-'+id+')"')+'>'+hatch.join('')+'</g></g>'
 });
 return '<svg xmlns="http://www.w3.org/2000/svg" width="102mm" height="83mm" viewBox="0 0 204 166" role="img" aria-label="栗尾，松林护巢员"><defs>'+shades+'</defs>'+paths.join('\n')+'</svg>\n';
}
if(require.main===module)require('node:fs').writeFileSync(require('node:path').join(__dirname,'chestnut.svg'),draw());
module.exports=draw;

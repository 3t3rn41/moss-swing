'use strict';
const layers=require('./chestnut.js');
function draw(){
 const stacks=[...new Set(layers.map(k=>k[0]))];
 const paths=stacks.map(id=>'<g id="'+id+'">'+layers.filter(f=>f[0]===id).map(([,fill,d])=>'<path d="'+d+'" fill="'+fill+'"/>').join('')+'</g>');
 return '<svg xmlns="http://www.w3.org/2000/svg" width="102mm" height="83mm" viewBox="0 0 204 166" role="img" aria-label="栗尾，松林护巢员">'+paths.join('\n')+'</svg>\n';
}
if(require.main===module)require('node:fs').writeFileSync(require('node:path').join(__dirname,'chestnut.svg'),draw());
module.exports=draw;

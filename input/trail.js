/* Clifftop survey. Coordinates are pixels in a right/up world. */
(function(){
'use strict';
const trail={
 viewport:[960,540], hz:60,gravity:.52,launch:11.7,pace:5.35,leash:274,hand:23,catchHeight:48,grace:6,queue:7,
 valleys:[
  {id:'dew',name:'露苔崖',intro:'按住方向键跑向崖边，跳起并牵索。看到金色箭头，松手跃向下一座草台。',limit:690,theme:'morning',
   end:1390,start:69,finish:1295,
   rocks:[[0,248,142],[628,840,142],[950,1080,186],[1190,1390,213]],
   landing:[1],spools:[[436,401]], flags:[[1,775,1]], hazards:[],gusts:[],drops:[[161,188],[725,189],[1013,230]]},
  {id:'mist',name:'雨幕涧',intro:'雾带中的逆风会减慢右移。看准升降木的高度，再跳向另一根藤索。',limit:960,theme:'rain',
   end:1860,start:62,finish:1770,
   rocks:[[0,218,166],[570,742,181],[826,960,192,41,188,32],[1047,1245,168],[1600,1860,190]],
   landing:[1,4],spools:[[407,423],[1425,411]],flags:[[1,663,1],[3,1192,1]],
   hazards:[[791,97,20,19,138,12],[1005,113,22,26,112,31],[1524,70,21,26,136,0]],
   gusts:[[740,1070,-.122]],drops:[[130,211],[896,257],[1164,210]]},
  {id:'dusk',name:'流火长峡',intro:'在第一枚藤环上向前摆，松手后再按住牵索，空中接住第二枚。',limit:1150,theme:'amber',
   end:2260,start:59,finish:2160,
   rocks:[[0,167,141],[278,488,219],[1215,1424,155],[1516,1651,178,37,154,82],[2012,2260,193]],
   landing:[-1,2,4],spools:[[661,434],[1013,413],[1833,424]],flags:[[1,429,0],[2,1376,3]],pair:[0,1],
   hazards:[[221,136,19,28,132,44],[841,74,22,24,150,20],[1465,124,22,23,110,12],[1898,73,20,20,164,0]],
   gusts:[[794,969,.063],[1470,1680,-.082]],drops:[[360,263],[1309,198],[1586,239]]}
 ]
};
if(typeof module==='object')module.exports=trail;else window.MossSurvey=trail;
})();

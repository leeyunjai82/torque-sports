'use strict';
/* 공용 수학 도우미와 선수 명단 */
const R=Math.random,PI=Math.PI,{min,max,abs,hypot,sin,cos,sqrt,atan2,exp,floor}=Math;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,damp=(a,b,k,dt)=>lerp(a,b,1-exp(-k*dt)),ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const angD=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};

const CH=[
 {id:'r1',n:'R1',mk:'Unitree',pos:'가드',tag:'드리블',rank:0,h:1.76,w:.95,spd:9,three:6,mid:7,ins:5,drb:10,stl:7,blk:2,reb:3,dunk:0,win:0},
 {id:'g1',n:'G1',mk:'Unitree',pos:'슈터',tag:'3점슛',rank:1,h:1.84,w:.95,spd:7,three:10,mid:9,ins:5,drb:7,stl:6,blk:3,reb:5,dunk:0,win:1},
 {id:'h2',n:'H2',mk:'Unitree',pos:'센터',tag:'덩크',rank:2,h:2.06,w:1.12,spd:5,three:2,mid:5,ins:10,drb:3,stl:3,blk:8,reb:9,dunk:1,win:2},
 {id:'x2',n:'X2',mk:'AgiBot',pos:'가드',tag:'스틸',rank:0,h:1.78,w:.95,spd:10,three:7,mid:6,ins:6,drb:8,stl:10,blk:3,reb:4,dunk:0,win:1},
 {id:'k1',n:'Sapiens',mk:'ROBOTIS',pos:'포워드',tag:'돌파',rank:1,h:1.86,w:.96,spd:8,three:7,mid:8,ins:8,drb:8,stl:6,blk:5,reb:6,dunk:1,win:0},
 {id:'tk',n:'Tienkung',mk:'X-Humanoid',pos:'센터',tag:'블록',rank:2,h:2.04,w:1.1,spd:6,three:4,mid:6,ins:8,drb:4,stl:4,blk:10,reb:8,dunk:1,win:2},
 {id:'leo',n:'레오',mk:'도크사이드',pos:'가드',tag:'돌파',rank:0,h:1.82,w:.94,spd:10,three:6,mid:7,ins:7,drb:9,stl:7,blk:3,reb:4,dunk:0,win:0,hm:1,top:'tank',hair:'#15100e'},
 {id:'maya',n:'마야',mk:'도크사이드',pos:'슈터',tag:'3점슛',rank:1,h:1.80,w:.9,spd:8,three:10,mid:9,ins:5,drb:7,stl:7,blk:3,reb:4,dunk:0,win:1,hm:1,top:'tee',hair:'#241814'},
 {id:'bruno',n:'브루노',mk:'도크사이드',pos:'센터',tag:'골밑',rank:2,h:2.03,w:1.2,spd:5,three:3,mid:5,ins:10,drb:3,stl:3,blk:8,reb:10,dunk:1,win:2,hm:1,top:'tank'},
 {id:'jun',n:'준',mk:'힐탑',pos:'가드',tag:'스틸',rank:0,h:1.79,w:.92,spd:9,three:8,mid:7,ins:5,drb:9,stl:9,blk:2,reb:3,dunk:0,win:1,hm:1,top:'tee',hair:'#141214'},
 {id:'kane',n:'케인',mk:'힐탑',pos:'포워드',tag:'중거리',rank:1,h:1.92,w:1.02,spd:7,three:8,mid:10,ins:7,drb:7,stl:5,blk:5,reb:6,dunk:1,win:0,hm:1,top:'hood',hair:'#3f2819'},
 {id:'omar',n:'오마르',mk:'힐탑',pos:'센터',tag:'블록',rank:2,h:2.07,w:1.12,spd:6,three:4,mid:6,ins:9,drb:4,stl:4,blk:10,reb:8,dunk:1,win:2,hm:1,top:'tank'}];
/* 풋살 골키퍼 */
const GK=[
 {id:'g1k',rob:'g1',n:'G1-K',mk:'Unitree',pos:'골키퍼',tag:'선방',rank:3,h:1.88,w:1,spd:7,three:5,mid:5,ins:3,drb:3,stl:5,blk:8,reb:8,dunk:0,win:1},
 {id:'x2k',rob:'x2',n:'X2-K',mk:'AgiBot',pos:'골키퍼',tag:'선방',rank:3,h:1.88,w:1,spd:8,three:5,mid:5,ins:3,drb:4,stl:6,blk:8,reb:8,dunk:0,win:2},
 {id:'nico',n:'니코',mk:'도크사이드',pos:'골키퍼',tag:'선방',rank:3,h:1.90,w:1,spd:7,three:5,mid:6,ins:3,drb:4,stl:5,blk:9,reb:8,dunk:0,win:2,hm:1,top:'long'},
 {id:'teo',n:'태오',mk:'힐탑',pos:'골키퍼',tag:'선방',rank:3,h:1.86,w:1,spd:8,three:6,mid:5,ins:3,drb:4,stl:6,blk:8,reb:8,dunk:0,win:0,hm:1,top:'long'}];
/* c: 화면 색, 로봇은 shell/sub/line 으로 도색 */
const TEAMS=[
 {id:'unit',gk:'g1k',n:'유니트리',s:'로봇',c:'#d9591f',m:['r1','g1','h2'],shell:'#b8461c',sub:'#1f2124',line:'#ddd4bf'},
 {id:'ally',gk:'x2k',n:'연합 로봇',s:'로봇',c:'#1c6f73',m:['x2','k1','tk'],shell:'#174a4e',sub:'#c4bba4',line:'#d39a2c'},
 {id:'dock',gk:'nico',n:'도크사이드',s:'사람',c:'#8d2836',m:['leo','maya','bruno']},
 {id:'hill',gk:'teo',n:'힐탑',s:'사람',c:'#b5821f',m:['jun','kane','omar']}];
const teamOf=id=>TEAMS.find(t=>t.id===id);


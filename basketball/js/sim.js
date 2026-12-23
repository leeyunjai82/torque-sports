'use strict';
/* 경기 규칙 · 물리 · AI. 화면과 분리되어 있어 단독으로 돌릴 수 있습니다. */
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
/* c: 화면 색, 로봇은 shell/sub/line 으로 도색 */
const TEAMS=[
 {id:'unit',n:'유니트리',s:'로봇',c:'#d9591f',m:['r1','g1','h2'],shell:'#b8461c',sub:'#1f2124',line:'#ddd4bf'},
 {id:'ally',n:'연합 로봇',s:'로봇',c:'#1c6f73',m:['x2','k1','tk'],shell:'#174a4e',sub:'#c4bba4',line:'#d39a2c'},
 {id:'dock',n:'도크사이드',s:'사람',c:'#8d2836',m:['leo','maya','bruno']},
 {id:'hill',n:'힐탑',s:'사람',c:'#b5821f',m:['jun','kane','omar']}];
const teamOf=id=>TEAMS.find(t=>t.id===id);

const LV=[{react:.42,steal:.2,err:.12,block:.32,spd:.9,bite:.8},{react:.27,steal:.45,err:.08,block:.6,spd:.98,bite:.55},{react:.17,steal:.75,err:.05,block:.85,spd:1.05,bite:.3}];
const RIM={y:3.05,r:.25},BR=.128,G=9.8,ARC=6.3,CX=7.3,Z0=-1.35,Z1=10.2,IDEAL=.46,SHOTMAX=.72,LIFT=.14;
const opt={diff:0,sky:'coast',len:180,ctrl:'ball',keys:'arrow',team:'dock',opp:'unit',cup:0};
const S={mode:'menu',phase:'reset',t:0,pt:0,score:[0,0],clock:180,shot:20,poss:0,cleared:true,ctrl:null,hype:0,hypeT:0,call:0,slow:1,stop:0,shake:0,ot:false,net:0};
const B={x:0,y:1,z:8,vx:0,vy:0,vz:0,state:'held',holder:null,t:0};
let P=[];
const fx={sound(){},toast(){},cut(){},puff(){},burst(){},over(){}};
const isThree=(x,z)=>z>0?hypot(x,z)>ARC:abs(x)>ARC;
const dHoop=p=>hypot(p.x,p.z),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const mates=p=>P.filter(q=>q.team===p.team&&q!==p),foes=p=>P.filter(q=>q.team!==p.team);
const openness=p=>min(...foes(p).map(q=>dist(p,q)));
const lv=p=>S.mode!=='play'||p.team===0?LV[1]:LV[opt.diff];
const human=p=>S.mode==='play'&&p===S.ctrl;
const hot=p=>S.hypeT>0&&p.team===0;
const hit=(t,shake)=>{S.stop=max(S.stop,t);S.shake=max(S.shake,shake)};

function mkPlayer(ch,team){return{ch,team,x:0,y:0,z:5,vx:0,vy:0,vz:0,face:PI,st:'move',t:0,cd:0,noCatch:0,stam:1,drib:0,hs:-1,rhythm:0,chain:0,land:0,scale:ch.h/1.9,
  ai:{tick:R()*.3,spotT:0,sx:0,sz:5,mode:'hold',modeT:1,side:R()<.5?-1:1,react:0},stat:{pts:0,fgm:0,fga:0,tpm:0,reb:0,ast:0,stl:0,blk:0}}}
function newGame(ta,tb,mode,ctrl){
  const h=teamOf(ta).m.map(i=>CH.find(c=>c.id===i)),a=teamOf(tb).m.map(i=>CH.find(c=>c.id===i)),by=(m,n)=>m.ch.rank-n.ch.rank;S.teams=[teamOf(ta),teamOf(tb)];
  P=[...h.map(c=>mkPlayer(c,0)).sort(by),...a.map(c=>mkPlayer(c,1)).sort(by)];
  for(let i=0;i<3;i++){P[i].mark=P[i+3];P[i+3].mark=P[i]}
  Object.assign(S,{mode,score:[0,0],clock:opt.len,hype:0,hypeT:0,ot:false,call:0,slow:1,stop:0,shake:0});
  S.ctrl=mode==='play'?P[ctrl||0]:null;startReset(0,true)}
const setP=ph=>{S.phase=ph;S.pt=0};
function startReset(team,snap){
  S.poss=team;S.cleared=true;S.shot=20;setP('reset');
  const o=P.filter(p=>p.team===team),d=P.filter(p=>p.team!==team),side=R()<.5?-1:1,sp=[[0,7.5],[side*5.4,4.4],[-side*2.9,2.4]];
  o.forEach((p,i)=>{p.gx=sp[i][0];p.gz=sp[i][1]});
  d.forEach(p=>{const m=p.mark,l=hypot(m.gx,m.gz),g=m===o[0]?1.7:1.3;p.gx=m.gx*(1-g/l);p.gz=m.gz*(1-g/l)});
  for(const p of P){p.st='move';p.t=0;p.y=0;p.vy=0;p.fall=0;p.oop=false;p.ai.mode='hold';p.ai.modeT=.6+R();p.ai.spotT=1.5+R()*2;if(snap){p.x=p.gx;p.z=p.gz;p.vx=p.vz=0}}
  give(o[0]);S.lastPass=null;
  if(S.mode==='play'&&opt.ctrl==='ball')S.ctrl=team===0?o[0]:P.find(p=>p.team===0&&p.mark===o[0])}
function give(p){B.state='held';B.holder=p;B.vx=B.vy=B.vz=0;p.drib=1.2}
function nearestHome(x,z,not){return P.filter(p=>p.team===0&&p!==not).sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z))[0]}
function addHype(p,n){if(p.team===0&&S.hypeT<=0&&S.mode==='play')S.hype=min(1,S.hype+n)}
function gain(p,how){
  const turn=S.poss!==p.team;give(p);p.ai.mode='hold';p.ai.modeT=.1+R()*.4;
  if(how==='reb'){p.stat.reb++;addHype(p,.1);if(!turn)S.shot=max(S.shot,14);if(p.team===0||!turn)fx.toast(turn?'리바운드':'공격 리바운드',p.team)}
  if(how==='stl'){p.stat.stl++;addHype(p,.18);hit(.07,.25);fx.burst(p.x,1.1,p.z);fx.toast(p.team?'빼앗겼습니다':'스틸',p.team)}
  if(turn){S.poss=p.team;S.shot=20;S.cleared=isThree(p.x,p.z);S.lastPass=null}
  if(S.mode==='play'&&opt.ctrl==='ball'){if(p.team===0)S.ctrl=p;else if(turn)S.ctrl=nearestHome(p.x,p.z)}}

/* 슛 확률 = 거리·능력치 × 타이밍 × 수비 압박 */
function contest(p){
  let c=0;const l=dHoop(p)||1;
  for(const q of foes(p)){if(q.st==='stun')continue;const d=dist(p,q),dot=((q.x-p.x)*-p.x+(q.z-p.z)*-p.z)/((d||1)*l);
    if(dot<-.3)continue;c=max(c,clamp(1-(d-.65)/1.4)*(q.y>.2?1:.5)*(.7+q.ch.blk*.03))}
  return clamp(c)}
function base(p){const d=dHoop(p),c=p.ch;
  if(d<2.2)return .62+c.ins*.028;
  if(!isThree(p.x,p.z))return .38+c.mid*.034-(d-2.2)*.012;
  return max(.03,.19+c.three*.036-max(0,d-6.8)*.09)}
function pct(p,q,perfect){const c=contest(p);let v=base(p)*(.45+.55*q)*(1-.6*c);if(perfect)v+=(1-v)*.5*(1-c*.7);if(p.rhythm>0)v+=(1-v)*.14;if(hot(p))v+=(1-v)*.2;return clamp(v,.01,.97)}

function local(p,x,y,z){const s=sin(p.face),c=cos(p.face),k=p.scale;return[p.x+(x*c+z*s)*k,p.y+y*k,p.z+(-x*s+z*c)*k]}
function launch(p,tx,tz,H){
  const vy=sqrt(2*G*max(.05,H-B.y)),T=vy/G+sqrt(2*(H-RIM.y)/G);
  B.vx=(tx-B.x)/T;B.vz=(tz-B.z)/T;B.vy=vy;B.state='shot';B.holder=null;B.t=0;B.touched=false;B.shooter=p;p.noCatch=.5}
function shootBall(p,off,close){
  const perfect=abs(off)<.045,q=clamp(1-(abs(off)-.03)/.25),three=isThree(p.sx,p.sz),c=contest(p);
  const v=close?clamp((.6+p.ch.ins*.034)*(1-.5*c)+(hot(p)?.1:0)):pct(p,q,perfect);
  B.pts=three?3:2;B.make=R()<v;B.perfect=perfect&&!close;p.stat.fga++;
  let tx=(R()-.5)*.08,tz=(R()-.5)*.08;
  if(!B.make){const l=hypot(B.x,B.z)||1,ux=B.x/l,uz=B.z/l,a=(R()-.5)*1.7,r=(q<.25&&R()<.35?.62:.24+R()*.13)*(off<0?1:off>0?-1:R()<.5?1:-1);
    tx=(ux*cos(a)-uz*sin(a))*r;tz=(ux*sin(a)+uz*cos(a))*r}
  launch(p,tx,tz,max(B.y,RIM.y)+(close?.5:.8+hypot(B.x,B.z)*.17));
  if(human(p)&&!close)fx.toast((perfect?'완벽한 타이밍':off<-.12?'조금 빨랐습니다':off>.12?'조금 늦었습니다':'좋은 타이밍')+(c>.45?', 수비에 막힘':c<.12?', 노마크':''),0,true)}
function startShot(p){
  if(!S.cleared){if(human(p))fx.toast('3점 라인 밖으로 먼저',0,true);p.cd=.25;return}
  const d=dHoop(p),to=d?(-p.x*p.vx-p.z*p.vz)/d:0;
  p.t=0;p.auto=false;p.sx=p.x;p.sz=p.z;p.x0=p.x;p.z0=p.z;p.tried=false;p.oop=false;p.aiRel=IDEAL+(R()+R()-1)*lv(p).err*1.5;
  if(d<3.2&&to>1.6||d<1.3){
    p.face=atan2(-p.x,-p.z);const l=d||1;
    if((p.ch.dunk||hot(p))&&d<3.2&&to>2){p.st='dunk';p.dv=hot(p)?3:floor(R()*3);p.x1=p.x/l*.6;p.z1=max(.34,p.z/l*.6)}
    else{p.st='layup';p.x1=p.x/l*.85;p.z1=max(.25,p.z/l*.85)}
    fx.sound('squeak');fx.puff(p.x,p.z);return}
  p.st='shoot';p.face=atan2(-p.x,-p.z);p.vx*=.25;p.vz*=.25}
function jump(p,why){if(p.st!=='move'||p.cd>0)return;p.st='jump';p.t=0;p.why=why;p.tried=false;p.vy=3.8+(why==='reb'?p.ch.reb:p.ch.blk)*.075;p.vx*=.6;p.vz*=.6}
function steal(p){if(p.st!=='move'||p.cd>0)return;p.st='steal';p.t=0;p.tried=false;const b=B.holder||B;p.face=atan2(b.x-p.x,b.z-p.z)}
function fake(p){if(p.cd>0)return;p.st='fake';p.t=0;p.cd=.45;p.face=atan2(-p.x,-p.z);p.vx=p.vz=0;
  for(const q of foes(p))if(!human(q)&&dist(p,q)<2.1&&q.st==='move'&&R()<lv(q).bite){q.bite=.1+R()*.1;p.rhythm=.9}}
/* 돌파: 뒤로 = 스텝백, 연속 입력 = 스핀, 그 외 크로스오버·비하인드 */
function dribMove(p,mx,mz){
  if(p.cd>0||p.stam<.1)return;const d=dHoop(p)||1,hx=-p.x/d,hz=-p.z/d;let l=hypot(mx,mz);
  if(l<.2){const s=p.hs;mx=hx*.75-hz*s*.7;mz=hz*.75+hx*s*.7;l=hypot(mx,mz)}
  p.dx=mx/l;p.dz=mz/l;const away=p.dx*hx+p.dz*hz<-.45;
  p.mv=away?'step':p.chain>0?'spin':R()<.55?'cross':'behind';p.st='drib';p.t=0;p.cd=.5;p.stam-=.1;p.chain=p.mv==='spin'?0:.85;p.f0=away?atan2(hx,hz):atan2(p.dx,p.dz);
  p.dur={step:.4,spin:.5,cross:.38,behind:.38}[p.mv];p.hs0=p.hs;if(p.mv!=='step')p.hs=-p.hs;p.rhythm=1;fx.sound('squeak');fx.puff(p.x,p.z);
  const q=foes(p).sort((a,b)=>dist(p,a)-dist(p,b))[0];
  if(dist(p,q)<1.9&&q.st!=='stun'&&R()<.06+p.ch.drb*.034-q.ch.stl*.01+(p.mv==='spin'?.12:0)+(q.st==='steal'?.4:0)+(human(p)?.06:0)){
    stun(q,1.15);addHype(p,.14);hit(.06,.2);fx.cut(p,'발목 털기')}}
function stun(p,t){p.st='stun';p.t=0;p.stunT=t;p.vx*=.3;p.vz*=.3}
function laneRisk(a,b){let r=0;const dx=b.x-a.x,dz=b.z-a.z,l=hypot(dx,dz)||1;
  for(const q of foes(a)){const u=((q.x-a.x)*dx+(q.z-a.z)*dz)/l;if(u<.7||u>l-.2)continue;r=max(r,clamp(1-(abs((q.x-a.x)*dz-(q.z-a.z)*dx)/l-.25)/.8))}return r}
const canOop=q=>q&&(q.ch.dunk||hot(q))&&q.st==='move'&&dHoop(q)<4.6;
function pass(p,to,lob){
  if(!to||B.holder!==p)return;const h=local(p,0,lob?1.9:1.25,.45);[B.x,B.y,B.z]=h;
  p.st='pass';p.t=0;p.lob=!!lob;p.face=atan2(to.x-p.x,to.z-p.z);p.noCatch=.25;B.holder=null;B.from=p;B.to=to;B.t=0;S.lastPass={from:p,to,t:S.t};fx.sound('pass');
  if(lob){B.state='lob';B.x0=B.x;B.y0=B.y;B.z0=B.z;const d=dHoop(to)||1;Object.assign(to,{st:'dunk',t:0,oop:true,dv:R()<.5?0:1,x0:to.x,z0:to.z,sx:to.x,sz:to.z,x1:to.x/d*.6,z1:max(.34,to.z/d*.6),face:atan2(-to.x,-to.z),tried:false})}
  else{B.state='pass';B.rolled=new Set}
  if(S.mode==='play'&&opt.ctrl==='ball'&&p.team===0)S.ctrl=to}
function pickMate(p,mx,mz){const l=hypot(mx,mz);return mates(p).sort((a,b)=>f(b)-f(a))[0];
  function f(q){const d=dist(p,q)||1;return l>.2?((q.x-p.x)*mx+(q.z-p.z)*mz)/(d*l):openness(q)*.4-laneRisk(p,q)*2+base(q)}}
function block(q,p){q.stat.blk++;addHype(q,.2);fx.sound('block');hit(.1,.55);fx.burst(B.x,B.y,B.z);fx.cut(q,'블록');
  B.state='loose';B.holder=null;B.t=0;B.touched=true;const l=dHoop(p)||1;B.vx=p.x/l*(3+R()*2.5)+(R()-.5)*3;B.vz=p.z/l*(3+R()*2.5)+(R()-.5)*2;B.vy=1.2+R()*1.5;p.noCatch=.45}
const hand=p=>local(p,-.1,2.1,.25);

function moveP(p,I,dt,has){
  let l=hypot(I.mx,I.mz),mx=I.mx,mz=I.mz;if(l>1){mx/=l;mz/=l;l=1}
  const spr=I.sprint&&l>.3&&p.stam>.02;p.spr=spr;
  p.stam=clamp(p.stam+(spr?-.15:.12)*dt*(hot(p)?.3:1));
  const v=(3.7+p.ch.spd*.2)*(spr?1.32:1)*(has?.94:1)*(hot(p)?1.12:1)*(human(p)?1.05:lv(p).spd),k=l>.05?13:16;
  p.vx=damp(p.vx,mx*v,k,dt);p.vz=damp(p.vz,mz*v,k,dt);let f;
  if(!has&&S.poss!==p.team&&!spr){const b=B.holder||B;f=atan2(b.x-p.x,b.z-p.z)}
  else if(l>.12)f=atan2(mx,mz);else if(has)f=atan2(-p.x,-p.z);else f=atan2(B.x-p.x,B.z-p.z);
  p.face+=angD(p.face,f)*(1-exp(-(human(p)?17:12)*dt))}
const act=(I,a)=>I[a]?(I.done&&I.done(a),true):false;
const DT=.6,OT=.86;
function dunkHand(p){ // 덩크 때 공을 쥔 손의 위치 (몸 기준)
  const T=p.oop?OT:DT,u=clamp(p.t/T),a=p.oop?clamp((p.t-.5)/.36):u;
  if(p.dv===1)return[-.02,lerp(1.25,2.16,ease(a*1.5))-.28*ease((a-.7)*3.4)*0,lerp(.35,-.05,ease(a*1.6))+.34*ease((a-.72)*4)];
  if(p.dv===2){const w=lerp(-.4,2*PI-.25,ease(a*1.04));return[-.24,1.42+cos(w)*.66,sin(w)*.5+.05]}
  return[-.2,lerp(1.2,2.12,ease(a*1.7)),lerp(.35,-.36,ease(a*1.8))+.62*ease((a-.7)*3.6)]}

function upd(p,I,dt){
  p.t+=dt;p.cd=max(0,p.cd-dt);p.noCatch=max(0,p.noCatch-dt);p.rhythm=max(0,p.rhythm-dt);p.chain=max(0,p.chain-dt);p.land=max(0,p.land-dt);
  const has=B.holder===p,touchDown=()=>{p.y=0;p.fall=0;p.st='move';p.t=0;p.land=.2;p.oop=false;fx.puff(p.x,p.z)};
  switch(p.st){
  case'move':
    moveP(p,I,dt,has);if(p.bite>0&&(p.bite-=dt)<=0)jump(p,'blk');if(S.phase!=='live')break;
    if(has){if(act(I,'shoot'))startShot(p);else if(act(I,'pass')){const q=I.to||pickMate(p,I.mx,I.mz);pass(p,q,(I.lob||human(p)&&I.sprint)&&canOop(q)&&S.cleared)}else if(act(I,'act'))fake(p);else if(p.cd<=0&&act(I,'spec'))dribMove(p,I.mx,I.mz)}
    else if(act(I,'shoot'))jump(p,B.state==='held'||B.state==='shot'&&!B.touched?'blk':'reb');
    else if(I.act&&S.poss!==p.team&&act(I,'act'))steal(p);break;
  case'shoot':{
    p.vx=damp(p.vx,0,3,dt);p.vz=damp(p.vz,0,3,dt);const a=p.t-LIFT;p.y=a>0?max(0,4.05*a-G/2*a*a):0;
    if(has){let go=false,off=p.t-IDEAL;
      if(human(p)){if(I.up&&act(I,'up')){if(p.t<.2)p.auto=true;else if(!p.auto)go=true}
        if(p.auto&&p.t>=IDEAL){go=true;off=(R()<.5?-1:1)*(.07+R()*.08)}if(p.t>=SHOTMAX)go=true}
      else if(p.t>=p.aiRel)go=true;
      if(go)shootBall(p,off)}
    if(a>.1&&p.y<=0){touchDown();p.cd=.12}break}
  case'layup':{const T=.5,u=p.t/T;
    if(u<1){p.x=lerp(p.x0,p.x1,u);p.z=lerp(p.z0,p.z1,u);p.y=.8*sin(u*PI*.72);p.vx=(p.x1-p.x0)/T;p.vz=(p.z1-p.z0)/T}
    else{p.fall=(p.fall||1.2)+G*dt;p.y-=dt*p.fall;p.vx*=.95;p.vz*=.95;if(p.y<=0)touchDown()}
    if(has&&p.t>.36)shootBall(p,(R()-.5)*.1,true);break}
  case'dunk':{const T=p.oop?OT:DT,s=p.oop?.3:0,u=clamp(p.t/T),a=clamp((p.t-s)/(T-s)),H=RIM.y+.3-2.12*p.scale;
    if(p.t<T){p.x=lerp(p.x0,p.x1,u);p.z=lerp(p.z0,p.z1,u);p.y=H*sin(min(1,a*1.2)*PI/2);p.vx=(p.x1-p.x0)/T;p.vz=(p.z1-p.z0)/T}
    else{if(has){Object.assign(B,{x:0,z:0,y:RIM.y+.02,pts:2,shooter:p,holder:null,state:'shot',vx:0,vz:0,vy:-6});p.stat.fga++;S.hang=.42;score();fx.cut(p,p.oop?'앨리웁':['토마호크','투핸드 덩크','윈드밀','회전 덩크'][p.dv]);fx.sound('dunk');fx.burst(0,RIM.y,0);hit(.12,.8)}
      p.vx=p.vz=0;if(p.t>T+.42||!S.hang){p.fall=(p.fall||0)+G*dt;p.y-=dt*p.fall;if(p.y<=0)touchDown()}}break}
  case'jump':p.vy-=G*dt;p.y+=p.vy*dt;if(!p.tried&&p.why==='blk')tryBlock(p);if(p.y<=0){touchDown();p.cd=has?0:.16}break;
  case'steal':{const v=p.t<.18?3.8:0;p.vx=damp(p.vx,sin(p.face)*v,14,dt);p.vz=damp(p.vz,cos(p.face)*v,14,dt);
    if(!p.tried&&p.t>.12){p.tried=true;const c=B.holder;
      if(c&&c.team!==p.team&&dist(p,c)<1.4&&['move','drib','fake'].includes(c.st)&&R()<(c.st==='drib'?.03:.17+p.ch.stl*.038-c.ch.drb*.022+(human(p)?.08:0))){c.noCatch=.6;c.st='pass';c.t=0;fx.sound('block');gain(p,'stl')}}
    if(p.t>.44){p.st='move';p.cd=.45}break}
  case'drib':{const u=p.t/p.dur,v={step:6.8,spin:6.2,cross:7.2,behind:6.6}[p.mv]*(u<.65?1:.6);p.vx=p.dx*v;p.vz=p.dz*v;
    p.face=p.mv==='spin'?p.f0+p.hs*2*PI*ease(u):p.face+angD(p.face,p.f0)*(1-exp(-16*dt));
    if(p.t>.2&&p.mv!=='spin'&&act(I,'shoot')){startShot(p);break}
    if(u>=1){p.st='move';p.t=0;p.face=p.f0;p.vx*=.55;p.vz*=.55;p.cd=.06}break}
  case'fake':p.vx=p.vz=0;if(p.t>.24&&act(I,'spec')){p.cd=0;dribMove(p,I.mx,I.mz)}else if(p.t>.34&&act(I,'shoot'))startShot(p);else if(p.t>.5){p.st='move';p.t=0}break;
  case'pass':p.vx*=.92;p.vz*=.92;if(p.t>.26)p.st='move';break;
  case'stun':p.vx=damp(p.vx,0,6,dt);p.vz=damp(p.vz,0,6,dt);p.y=0;if(p.t>p.stunT)p.st='move';break}
  if(!['layup','dunk'].includes(p.st)){p.x+=p.vx*dt;p.z+=p.vz*dt}
  p.x=clamp(p.x,-CX+.3,CX-.3);p.z=clamp(p.z,Z0+.3,Z1-.2)}
function tryBlock(q){
  const c=B.holder,h=hand(q);
  if(c&&c.team!==q.team&&(c.st==='shoot'&&c.t>.2||(c.st==='layup'||c.st==='dunk')&&c.t>.14)&&dist(c,q)<1.25){q.tried=true;
    if(R()<(c.st==='dunk'?.04:.1)+q.ch.blk*.042+(human(q)?.1:0)){c.stat.fga++;block(q,c)}}
  else if(B.state==='shot'&&!B.touched&&B.t<.42&&B.vy>0&&B.shooter.team!==q.team&&hypot(B.x-h[0],B.y-h[1],B.z-h[2])<.42+q.ch.blk*.03){q.tried=true;block(q,B.shooter)}}

function holdBall(p,dt){
  let L;const h=p.hs,b=()=>abs(sin(p.drib));
  if(p.st==='move'||p.st==='drib'){const v=hypot(p.vx,p.vz),o=p.drib;p.drib+=dt*(p.st==='drib'?14:v>1?10.5:8.2);
    if(floor(o/PI)!==floor(p.drib/PI))fx.sound('bounce',.5);
    if(p.st==='drib'){const u=clamp(p.t/p.dur),s=lerp(p.hs0,h,ease(u*1.3));L=p.mv==='step'?[h*.38,.2+b()*.6,.1]:p.mv==='spin'?[h*.1+.0,.75,.34]:p.mv==='behind'?[s*.36,.18+abs(cos(u*PI))*.55,-.3]:[s*.42,.14+abs(cos(u*PI))*.5,.5]}
    else L=[h*(.36+v*.012),.13+b()*(v>1?.85:.72),.26+v*.035]}
  else if(p.st==='shoot'){const u=ease((p.t-.03)/.26);L=[lerp(0,-.06,u),lerp(1.12,2.1,u),lerp(.34,.16,u)]}
  else if(p.st==='fake')L=[0,lerp(1.15,1.75,sin(clamp(p.t/.5)*PI)),.32];
  else if(p.st==='jump')L=[0,p.t>.35?1.75:2.05,.25];
  else if(p.st==='layup'){const u=ease(p.t/.32);L=[-.14,lerp(1.05,2.14,u),lerp(.4,.34,u)]}
  else if(p.st==='dunk')L=dunkHand(p);
  else L=[0,1.2,.36];
  const w=local(p,...L);B.x=w[0];B.y=max(BR,w[1]);B.z=w[2]}

function score(){
  const p=B.shooter,t=p.team;B.state='dead';B.t=0;S.net=1;S.score[t]+=B.pts;p.stat.pts+=B.pts;p.stat.fgm++;if(B.pts===3)p.stat.tpm++;addHype(p,.16);
  const a=S.lastPass;if(a&&a.to===p&&S.t-a.t<4){a.from.stat.ast++;addHype(a.from,.1)}
  S.lastTeam=t;S.scorer=p;setP('dead');fx.sound('swish');fx.sound('cheer');
  if(p.st!=='dunk'){if(B.pts===3&&B.perfect)fx.cut(p,'3점');else fx.toast(B.pts===3?'3점':'2점',t)}}
function ballStep(dt){
  B.vy-=G*dt;const py=B.y;B.x+=B.vx*dt;B.y+=B.vy*dt;B.z+=B.vz*dt;
  if(B.state==='dead'){if(B.y>RIM.y-.5&&B.y<RIM.y){B.vx*=.9;B.vz*=.9;B.vy=max(B.vy,-3.4)}}
  else{
    if(py>RIM.y&&B.y<=RIM.y&&B.vy<0){const r=hypot(B.x,B.z);if(r<RIM.r-.03&&B.shooter){score();return}if(!B.make&&r>.5)B.touched=true}
    if(!(B.state==='shot'&&(B.make||B.vy>0&&!B.touched))){
      const r=hypot(B.x,B.z)||1e-4,dx=B.x-B.x/r*RIM.r,dy=B.y-RIM.y,dz=B.z-B.z/r*RIM.r,d=hypot(dx,dy,dz)||1e-4,m=BR+.02;
      if(d<m){const ux=dx/d,uy=dy/d,uz=dz/d,vn=B.vx*ux+B.vy*uy+B.vz*uz;B.x+=ux*(m-d);B.y+=uy*(m-d);B.z+=uz*(m-d);
        if(vn<0){B.vx-=1.62*vn*ux;B.vy-=1.62*vn*uy;B.vz-=1.62*vn*uz;if(vn<-.8)fx.sound('rim',min(1,-vn/6));S.net=max(S.net,.35)}
        if(!B.touched){B.touched=true;B.state='loose';B.t=0}}
      if(abs(B.x)<.92&&B.y>2.85&&B.y<4&&abs(B.z+.48)<BR+.03){const s=B.z>-.48?1:-1;B.z=-.48+s*(BR+.03);if(B.vz*s<0){B.vz*=-.62;fx.sound('board')}B.touched=true;if(B.state==='shot'){B.state='loose';B.t=0}}}}
  if(B.y<BR){B.y=BR;if(B.vy<-.7)fx.sound('bounce',min(1,-B.vy/6));B.vy=B.vy<-.5?-B.vy*.72:0;B.vx*=.86;B.vz*=.86;if(B.state==='shot'){B.state='loose';B.touched=true;B.t=0}}
  if(abs(B.x)>CX+.5){B.x=clamp(B.x,-CX-.5,CX+.5);B.vx*=-.5}
  if(B.z<Z0-.4){B.z=Z0-.4;B.vz=abs(B.vz)*.5}if(B.z>Z1+.4){B.z=Z1+.4;B.vz=-abs(B.vz)*.5}}
function predict(y){const t=max(0,(B.vy+sqrt(B.vy*B.vy+2*G*max(0,B.y-y)))/G);return{x:clamp(B.x+B.vx*t,-CX,CX),z:clamp(B.z+B.vz*t,Z0,Z1),t}}
function ballUpd(dt){
  B.t+=dt;
  if(B.state==='held'){holdBall(B.holder,dt);return}
  if(B.state==='lob'){const q=B.to,u=clamp(B.t/.6),h=local(q,...dunkHand(q));B.x=lerp(B.x0,h[0],u);B.z=lerp(B.z0,h[2],u);B.y=lerp(B.y0,h[1],u)+sin(u*PI)*1.1;
    if(u>=1){const o=foes(q).sort((a,b)=>dist(a,q)-dist(b,q))[0];if(dist(o,q)<1.1&&R()<(o.y>.2?.6:.22))block(o,q);else{B.state='held';B.holder=q}}return}
  if(B.state==='pass'){
    const q=B.to,dx=q.x+q.vx*.08-B.x,dy=q.y+1.2*q.scale-B.y,dz=q.z+q.vz*.08-B.z,d=hypot(dx,dy,dz)||1,s=min(d,16*dt);B.x+=dx/d*s;B.y+=dy/d*s;B.z+=dz/d*s;
    for(const o of foes(B.from)){if(B.rolled.has(o)||o.st==='stun'||dist(o,B.from)<.9&&B.t<.1)continue;
      if(hypot(o.x-B.x,o.z-B.z)<.52){B.rolled.add(o);if(R()<.08+o.ch.stl*.042+(o.st==='steal'?.3:0)){gain(o,'stl');return}}}
    if(d<.42)gain(q,'pass');return}
  for(let i=0;i<4;i++)ballStep(dt/4);
  if(S.phase==='live'&&(B.state==='loose'||B.state==='shot'&&B.touched)&&B.t>.05){
    let best=null,bs=0;
    for(const p of P){if(p.noCatch>0||!['move','jump'].includes(p.st))continue;const d=hypot(p.x-B.x,p.z-B.z),top=p.y+(p.st==='jump'?2.3:1.75)*p.scale;
      if(d>.8||B.y>top||p.st==='jump'&&B.y<p.y+.5)continue;const s=(1-d)*1.2+p.ch.reb*.09+(p.st==='jump'?.8:0)+(human(p)?.35:0)+R()*.5;if(s>bs){bs=s;best=p}}
    if(best)gain(best,'reb')}}

/* AI */
const SPOTS=[[0,7.3],[-5,5.2],[5,5.2],[-6.6,2],[6.6,2],[-3.6,3.8],[3.6,3.8],[-2,1.3],[2,1.3],[0,4.3]];
const WEIGHT=[[3,3.4,3.4,2.4,2.4,.8,.8,.15,.15,.4],[1.6,3,3,3.8,3.8,1.2,1.2,.2,.2,.5],[.05,.2,.2,.2,.2,2,2,4,4,1.6]];
const go=(I,p,x,z,near=.2,sp=false)=>{const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz);if(d<near)p.ai.stay=true;if(p.ai.stay&&d<near+.38)return;p.ai.stay=false;const k=min(1,d/.7);I.mx=dx/d*k;I.mz=dz/d*k;I.sprint=sp&&d>1.2};
function think(p,dt){
  const I={mx:0,mz:0},A=p.ai,L=lv(p);A.tick-=dt;A.modeT-=dt;A.spotT-=dt;if(S.phase!=='live')return I;
  if((B.state==='loose'||B.state==='shot')&&B.t>.1){
    const w=B.state==='loose'?predict(1.9):{x:B.make?0:-B.vx*.25,z:1.3},f=q=>hypot(q.x-w.x,q.z-w.z)-q.ch.reb*.12,d=hypot(p.x-w.x,p.z-w.z),rk=P.filter(q=>q.team===p.team).sort((a,b)=>f(a)-f(b)).indexOf(p);
    if(rk<2)go(I,p,w.x+(B.state==='shot'?(p.team?-1:1)*(.6+rk*.8):0),w.z+rk*.5*(B.state==='shot'),.12,true);else go(I,p,p.x*.8,5.8,.3);
    if(B.state==='loose'&&d<.95&&B.y>p.ch.h+.25&&B.y<p.ch.h+1.5&&B.vy<.6&&A.tick<=0){A.tick=.12;if(R()<.6)I.shoot=true}return I}
  if(B.holder===p)return carrier(p,I,A,L);
  if(S.poss===p.team){
    if(!S.cleared){go(I,p,A.side*(3+p.ch.rank),7-p.ch.rank,.4);return I}
    if(A.spotT<=0){A.spotT=1.6+R()*2.4;let bs=-1;const W=WEIGHT[p.ch.rank];
      SPOTS.forEach(([x,z],i)=>{let s=W[i]*(.3+R());for(const q of mates(p)){const h=q===B.holder;if(hypot(x-(h?q.x:q.ai.sx),z-(h?q.z:q.ai.sz))<3)s*=.12}if(s>bs){bs=s;A.sx=x;A.sz=z}})}
    go(I,p,A.sx,A.sz,.25,A.spotT>1.4);return I}
  const c=B.holder,m=p.mark;let t=m;
  if(c&&m!==c&&dHoop(c)<4.8&&!P.some(q=>q.team===p.team&&q!==p&&dist(q,c)<1.7&&dHoop(q)<dHoop(c)+.3)){
    const h=P.filter(q=>q.team===p.team&&!human(q)&&q.st!=='stun'&&q.mark!==c).sort((a,b)=>dist(a,c)-dist(b,c))[0];if(h===p)t=c}
  const l=dHoop(t)||1,gap=t===c?(S.cleared?1.0:1.8):clamp(.9+dist(t,c||B)*.17,1.1,2.3),lead=t===c?.13:.05;
  go(I,p,(t.x+t.vx*lead)*(1-gap/l),(t.z+t.vz*lead)*(1-gap/l),.08,dist(p,t)>2.2);
  if(c&&t===c){const d=dist(p,c);
    if(['shoot','layup','dunk'].includes(c.st)){A.react+=dt;if(A.react>L.react&&d<1.9){A.react=-9;if(R()<L.block)I.shoot=true}}
    else{A.react=R()*.08;if(A.tick<=0){A.tick=.35;if(d<1.25&&S.cleared&&R()<L.steal*.14)I.act=true}}}
  return I}
function carrier(p,I,A,L){
  const near=openness(p),d=dHoop(p),l=d||1;
  if(S.call>0&&p.team===0&&S.ctrl!==p&&laneRisk(p,S.ctrl)<.6){S.call=0;I.pass=true;I.to=S.ctrl;return I}
  if(!S.cleared){go(I,p,p.x/l*7.2,max(2.5,p.z/l*7.4),.2,true);
    if(A.tick<=0){A.tick=.4;const q=mates(p).find(q=>isThree(q.x,q.z)&&openness(q)>1.6&&laneRisk(p,q)<.25);if(q&&R()<.5){I.pass=true;I.to=q}}return I}
  if(A.tick<=0){A.tick=.26+R()*.14;
    const val=q=>base(q)*(1-.55*contest(q))*(isThree(q.x,q.z)?3:2),me=val(p),u=S.shot/20,need=lerp(.62,1.15,clamp(u*1.15));
    if(d<2.8&&(near>.7||R()<.5)||me>need&&(near>1.15||u<.3)||S.shot<1.6){if(near<1.4&&d>2.8&&R()<.25)I.act=true;else I.shoot=true;return I}
    const o=mates(p).find(q=>canOop(q)&&dHoop(q)<3&&openness(q)>1);if(o&&d>3.5&&R()<.12){I.pass=true;I.to=o;I.lob=true;return I}
    const best=mates(p).map(q=>({q,s:val(q)-laneRisk(p,q)*1.3})).sort((a,b)=>b.s-a.s)[0];
    if(best.s>me+.12&&R()<.42||near<.9&&best.s>.6&&R()<.25){I.pass=true;I.to=best.q;return I}
    if(A.modeT<=0){A.mode=R()<.62+p.ch.drb*.02?'drive':'hold';A.modeT=.7+R()*1.1;A.side=R()<.5?-1:1}}
  if(A.mode==='drive'){let ux=-p.x/l,uz=-p.z/l;const f=foes(p).sort((a,b)=>dist(p,a)-dist(p,b))[0],dd=dist(p,f);
    if(dd<1.8&&(f.x-p.x)*ux+(f.z-p.z)*uz>0){const s=A.side;[ux,uz]=[ux*.45-uz*s*.9,uz*.45+ux*s*.9];if(dd<1.5&&p.cd<=0&&R()<.03+p.ch.drb*.003){if(R()<.25){ux=p.x/l;uz=p.z/l}I.spec=true}}
    I.mx=ux;I.mz=uz;I.sprint=p.stam>.3}
  else{I.mx=-p.z/l*A.side*.35;I.mz=p.x/l*A.side*.35;if(d>8.2)I.mz=-.6}
  return I}

/* 사람 입력: 0.2초 버퍼로 동작 직전에 눌러도 이어집니다 */
const KEY={mx:0,mz:0,sprint:false,q:{}};
function humanIntent(){const I={mx:KEY.mx,mz:KEY.mz,sprint:KEY.sprint,done(a){delete KEY.q[a];this[a]=false}};
  for(const a in KEY.q){if(S.t-KEY.q[a]>(a==='up'?1:.2))delete KEY.q[a];else I[a]=true}return I}
function doSwitch(){const w=B.state==='loose'?predict(1.6):B,c=nearestHome(w.x,w.z,S.ctrl);if(c)S.ctrl=c}
function endGame(){setP('over');S.slow=1;fx.sound('whistle');fx.over()}
const shooting=h=>h&&['shoot','layup','dunk'].includes(h.st);
function step(dt){
  S.t+=dt;S.pt+=dt;S.call=max(0,S.call-dt);S.hypeT=max(0,S.hypeT-dt);S.net=max(0,S.net-dt*1.5);S.shake=max(0,S.shake-dt*2);
  if(S.hang)S.hang=max(0,S.hang-dt);
  if(S.phase==='reset'){const left=max(.05,1.4-S.pt);
    for(const p of P){const dx=p.gx-p.x,dz=p.gz-p.z,d=hypot(dx,dz);p.st='move';p.t+=dt;p.land=0;if(p.y>0)p.y=max(0,p.y-3*dt);
      if(d>.05){const v=min(d/left*1.15,8.5);p.vx=damp(p.vx,dx/d*v,12,dt);p.vz=damp(p.vz,dz/d*v,12,dt);p.x+=p.vx*dt;p.z+=p.vz*dt;p.face+=angD(p.face,d>.5?atan2(dx,dz):p.team===S.poss?atan2(-p.x,-p.z):atan2(B.x-p.x,B.z-p.z))*.16}
      else{p.vx*=.8;p.vz*=.8;p.face+=angD(p.face,p.team===S.poss?atan2(-p.x,-p.z):atan2(B.x-p.x,B.z-p.z))*.15}}
    KEY.q={};ballUpd(dt);if(S.pt>=1.4){setP('live');fx.sound('go')}return}
  if(S.phase==='over'){for(const p of P){p.vx=p.vz=0;p.t+=dt;if(p.y>0)p.y=max(0,p.y-3*dt);p.st='move'}if(B.state!=='held')for(let i=0;i<4;i++)ballStep(dt/4);return}
  const H=S.mode==='play'?humanIntent():null;
  if(H&&S.phase==='live'){
    if(H.pass&&B.holder!==S.ctrl){act(H,'pass');if(opt.ctrl==='ball'){if(S.poss===1||B.state==='loose'||B.state==='shot')doSwitch()}else if(S.poss===0)S.call=1}
    if(H.hype&&S.hype>=1){act(H,'hype');S.hype=0;S.hypeT=9;fx.cut(S.ctrl,'기세 폭발');fx.sound('cheer')}}
  for(const p of P)upd(p,human(p)?H:think(p,dt),dt);
  for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){const a=P[i],b=P[j];if(abs(a.y-b.y)>.6)continue;const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz)||.01,m=(a.ch.w+b.ch.w)*.33;
    if(d<m){const k=(m-d)/d/2,air=q=>q.st==='dunk'||q.st==='layup'?0:1;a.x-=dx*k*air(a);a.z-=dz*k*air(a);b.x+=dx*k*air(b);b.z+=dz*k*air(b)}}
  ballUpd(dt);const h=B.holder;
  if(S.phase==='live'){
    if(h&&!S.cleared&&isThree(h.x,h.z)&&h.y===0){S.cleared=true;if(human(h))fx.toast('공격 시작',0,true)}
    S.clock=max(0,S.clock-dt);if(B.state!=='shot'&&B.state!=='loose')S.shot-=dt;
    if(S.shot<=0&&h&&!shooting(h)){fx.toast('공격 시간 초과',S.poss);fx.sound('whistle');startReset(1-S.poss);return}
    if(S.clock<=0&&!S.ot&&B.state!=='shot'&&B.state!=='lob'&&!shooting(h)){if(S.score[0]===S.score[1]){S.ot=true;fx.toast('연장, 먼저 넣으면 승리',0,true)}else endGame()}}
  else if(S.phase==='dead'&&S.pt>1.9){if(S.ot||S.clock<=0){if(S.score[0]!==S.score[1])return endGame();S.ot=true}startReset(1-S.lastTeam)}}

/* 화면 없이 경기를 끝까지 돌려 결과만 얻음 (토너먼트 반대편 경기) */
function autoGame(a,b){const s0={...S},b0={...B},p0=P;newGame(a,b,'sim');for(let i=0;i<60*1500&&S.phase!=='over';i++){S.stop=0;step(1/60)}const r=S.score.slice();Object.assign(S,s0);Object.assign(B,b0);P=p0;return{a,b,score:r,win:r[0]>r[1]?a:b}}

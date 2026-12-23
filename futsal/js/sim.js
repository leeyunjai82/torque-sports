'use strict';
/* 풋살 규칙 · 물리 · AI. 벽에 튕기는 케이지 방식이라 아웃이 없습니다. */
const LV=[{react:.30,tackle:.35,err:1.35,spd:.9,think:.34},{react:.21,tackle:.6,err:1,spd:.98,think:.24},{react:.15,tackle:.9,err:.75,spd:1.04,think:.17}];
const BR=.108,G=9.8,GX=11,GW=1.55,GH=2.05,GD=1.0,ZA=-3.0,ZB=9.6,ZC=3.3,CHG=.75,LEN=.7;
const opt={diff:0,sky:'coast',len:180,ctrl:'ball',keys:'arrow',team:'dock',opp:'unit',cup:0,cam:'tv'};
const S={mode:'menu',phase:'reset',t:0,pt:0,score:[0,0],clock:180,poss:0,ctrl:null,hype:0,hypeT:0,call:0,slow:1,stop:0,shake:0,ot:false,net:0,side:1};
const B={x:0,y:BR,z:ZC,vx:0,vy:0,vz:0,state:'held',holder:null,t:0,cu:0};
let P=[];
const fx={sound(){},toast(){},cut(){},puff(){},burst(){},over(){}};
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),dir=t=>t===0?1:-1,own=t=>-dir(t)*GX;
const mates=p=>P.filter(q=>q.team===p.team&&q!==p),foes=p=>P.filter(q=>q.team!==p.team),outs=t=>P.filter(q=>q.team===t&&!q.gk),keeper=t=>P.find(q=>q.team===t&&q.gk);
const dGoal=p=>hypot(p.x-dir(p.team)*GX,p.z-ZC),openness=p=>min(...foes(p).map(q=>dist(p,q)));
const lv=p=>S.mode!=='play'||p.team===0?LV[1]:LV[opt.diff],human=p=>S.mode==='play'&&p===S.ctrl,hot=p=>S.hypeT>0&&p.team===0;
const hit=(t,shake)=>{S.stop=max(S.stop,t);S.shake=max(S.shake,shake)};
const addHype=(p,n)=>{if(p.team===0&&S.hypeT<=0&&S.mode==='play')S.hype=min(1,S.hype+n)};
function mkPlayer(ch,team,gk){return{ch,team,gk:!!gk,x:0,y:0,z:ZC,vx:0,vy:0,vz:0,face:dir(team)*PI/2,st:'move',t:0,cd:0,noCatch:0,stam:1,drib:0,hs:-1,kf:-1,rhythm:0,land:0,chg:0,scale:ch.h/1.9,
  ai:{tick:R()*.3,spotT:0,sx:0,sz:ZC,side:R()<.5?-1:1,wob:R()*9},stat:{pts:0,sh:0,on:0,ast:0,stl:0,sav:0,pas:0}}}
function newGame(ta,tb,mode,ctrl){const T_=[teamOf(ta),teamOf(tb)];S.teams=T_;
  P=T_.flatMap((t,k)=>[...t.m.map(i=>mkPlayer(CH.find(c=>c.id===i),k)),mkPlayer(GK.find(c=>c.id===t.gk),k,true)]);
  Object.assign(S,{mode,score:[0,0],clock:opt.len,hype:0,hypeT:0,ot:false,call:0,slow:1,stop:0,shake:0,lastTeam:1});S.ctrl=mode==='play'?P[ctrl||0]:null;startReset(R()<.5?0:1,true)}
const setP=ph=>{S.phase=ph;S.pt=0};
function startReset(team,snap){S.poss=team;setP('reset');
  for(const t of[0,1]){const d=dir(t),o=outs(t),k=t===team;[[k?-.35:-3.4,ZC+(k?0:0)],[-4.6,ZC-3.4],[k?-2.2:-5.6,ZC+3.2]].forEach(([x,z],i)=>{o[i].gx=d*x;o[i].gz=z});const g=keeper(t);g.gx=own(t)+d*.7;g.gz=ZC}
  for(const p of P){Object.assign(p,{st:'move',t:0,y:0,vy:0,chg:0,bite:0});p.ai.spotT=.5+R();if(snap){p.x=p.gx;p.z=p.gz;p.vx=p.vz=0}}
  const c=outs(team)[0];Object.assign(B,{x:0,y:BR,z:ZC,vx:0,vy:0,vz:0,state:'free',holder:null,t:0,cu:0,shot:null,to:null,kicker:c});S.lastPass=null;S.kick=c;
  if(S.mode==='play'&&opt.ctrl==='ball')S.ctrl=team===0?c:outs(0)[0]}
const nearestHome=(x,z,not)=>outs(0).filter(p=>p!==not).sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z))[0];
function gain(p,how){const turn=S.poss!==p.team;B.state='held';B.holder=p;B.shot=null;B.to=null;B.t=0;p.drib=0;p.ai.tick=.12+R()*.2;
  if(how==='stl'){p.stat.stl++;addHype(p,.16);hit(.05,.2);fx.burst(B.x,.3,B.z);fx.toast(p.team?'빼앗겼습니다':'가로채기',p.team)}
  if(turn)S.lastPass=null;else if(S.lastPass&&S.lastPass.to!==p)S.lastPass=null;S.poss=p.team;
  if(p.gk){p.st='gkhold';p.t=0;p.vx=p.vz=0}
  if(S.mode==='play'&&opt.ctrl==='ball'){if(p.team===0&&!p.gk)S.ctrl=p;else if(turn)S.ctrl=nearestHome(p.x,p.z)}}
function loose(vx,vy,vz){B.state='free';B.holder=null;B.t=0;B.cu=0;B.vx=vx;B.vy=vy;B.vz=vz}

/* 차기: 거리·능력치·압박·힘 조절에 따라 조준이 흔들림 */
function contest(p){let c=0;const gx=dir(p.team)*GX;for(const q of foes(p)){if(q.gk||q.st==='stun')continue;const d=dist(p,q),f=(q.x-p.x)*sign_(gx-p.x);if(f>-.4)c=max(c,clamp(1-(d-.5)/1.6))}return c}
const sign_=v=>v<0?-1:1;
const skill=(p,d)=>(d>8?p.ch.three:d>4.5?p.ch.mid:p.ch.ins)/10;
function laneRisk(a,b,w=.75){let r=0;const dx=b.x-a.x,dz=b.z-a.z,l=hypot(dx,dz)||1;for(const q of P){if(q.team===a.team||q.gk)continue;const u=((q.x-a.x)*dx+(q.z-a.z)*dz)/l;if(u<.5||u>l-.1)continue;r=max(r,clamp(1-(abs((q.x-a.x)*dz-(q.z-a.z)*dx)/l-.2)/(w+u*.03)))}return r}
function release(p){p.chg=0;const k=B.holder===p;p.st='kick';p.t=0;p.did=false;p.pow=p.pow??.45;p.first=!k;const gx=dir(p.team)*GX;p.aimF=atan2(gx-p.x,(p.tz??ZC)-p.z);p.kf=angD(p.aimF,p.face)>0?1:-1;if(R()<.6)p.kf=-1}
function startCharge(p,I){p.chg=.0001;p.pow=null}
function shoot(p){const D=dir(p.team),gx=D*GX,d=dGoal(p),c=contest(p),sk=skill(p,d),q=p.pow,g=keeper(1-p.team);
  let tz=p.tz;if(tz==null)tz=ZC+(g.z>ZC+.05?-1:g.z<ZC-.05?1:R()<.5?-1:1)*(GW-.42);
  const good=abs(q-LEN)<.09,er=(.20+d*.095)*(1.35-sk)*(1+c*1.1)*(good?.45:1)*(hot(p)?.5:1)*(p.first?1.25:1)*(human(p)?.8:lv(p).err);
  tz+=(R()+R()-1)*er*1.7;let ty=lerp(.12,1.72,ease(q*1.05))+max(0,q-.88)*7+(R()+R()-1)*er*1.0;ty=max(BR,ty);
  const v=(13+q*10+sk*2)*(hot(p)?1.15:1),dx=gx-B.x,dz=tz-B.z,l=hypot(dx,dz)||1,T=l/v*(1+l*.006);
  B.state='free';B.holder=null;B.t=0;B.kicker=p;B.to=null;B.cu=good&&d>5?(R()<.5?-1:1)*(4+R()*5):0;
  B.vx=dx/T;B.vz=dz/T;const px=-dz/l,pz=dx/l;B.vx-=px*B.cu*T/2;B.vz-=pz*B.cu*T/2;B.vy=(ty-B.y)/T+G*T/2;
  B.shot={by:p,team:p.team,d,tz,ty,on:abs(tz-ZC)<GW&&ty<GH,good,seen:false};p.stat.sh++;if(B.shot.on)p.stat.on++;p.noCatch=.5;S.call=0;
  fx.sound('kick',.5+q*.5);if(human(p))fx.toast(good?'제대로 맞았습니다':q>.88?'너무 강했습니다':q<.25?'약했습니다':c>.5?'압박 속 슛':'슛',0,true);if(q>.55)hit(.03,.22)}
function pass(p,to,lob){if(!to)return;const l0=dist(p,to),v=clamp(7.5+l0*.75,9,15),lead=l0/v*.85,tx=clamp(to.x+to.vx*lead,-GX+.6,GX-.6),tz=clamp(to.z+to.vz*lead,ZA+.5,ZB-.5),dx=tx-B.x,dz=tz-B.z,l=hypot(dx,dz)||1,e=(R()+R()-1)*.05*(1.5-p.ch.drb/14);
  B.state='free';B.holder=null;B.t=0;B.kicker=p;B.shot=null;B.cu=0;B.to=to;const cs=cos(e),sn=sin(e),ux=dx/l*cs-dz/l*sn,uz=dx/l*sn+dz/l*cs;
  if(lob){const T=clamp(l/9.5,.55,1.25);B.vx=ux*l/T*1.02;B.vz=uz*l/T*1.02;B.vy=G*T/2+(.3-B.y)/T}else{B.vx=ux*v;B.vz=uz*v;B.vy=p.gk?1:.3}
  p.noCatch=.45;p.stat.pas++;S.lastPass={from:p,to,t:S.t};fx.sound('kick',.35);if(S.mode==='play'&&opt.ctrl==='ball'&&p.team===0&&!to.gk)S.ctrl=to}
function pickMate(p,mx,mz){const l=hypot(mx,mz);return mates(p).filter(q=>!q.gk).sort((a,b)=>f(b)-f(a))[0];function f(q){const d=dist(p,q)||1;return l>.2?((q.x-p.x)*mx+(q.z-p.z)*mz)/(d*l)*1.6-laneRisk(p,q)*.35-d*.02:passVal(p,q)}}
const shotQ=(p,sx=p.x,sz=p.z)=>{const D=dir(p.team),dx=D*GX-sx,d=hypot(dx,sz-ZC),an=clamp(abs(dx)/(d||1)*1.25-.15),k=(d>8?p.ch.three:d>4.5?p.ch.mid:p.ch.ins)/10;return clamp((1.18-d/12.5)*an*(.55+k*.55))};
const passVal=(p,q)=>(q.x-p.x)*dir(p.team)*.055+min(4,openness(q))*.12-laneRisk(p,q)*1.15+shotQ(q)*.75-max(0,dist(p,q)-9)*.05;
function stun(p,t){if(p.gk)return;p.st='stun';p.t=0;p.stunT=t;p.vx*=.4;p.vz*=.4;p.chg=0}
function skillMove(p,mx,mz){if(p.cd>0||p.stam<.12)return;let l=hypot(mx,mz);const D=dir(p.team);if(l<.2){mx=D;mz=0;l=1}mx/=l;mz/=l;
  const fc=[sin(p.face),cos(p.face)],dt_=fc[0]*mx+fc[1]*mz,back=dt_<-.3,q=foes(p).filter(q=>!q.gk).sort((a,b)=>dist(p,a)-dist(p,b))[0];
  p.mv=back?'cut':p.rhythm>0?'spin':R()<.55?'over':'cut';if(!back&&dt_>.8&&q&&dist(p,q)<2.6){const s=R()<.5?-1:1,a=.85*s;[mx,mz]=[mx*cos(a)-mz*sin(a),mx*sin(a)+mz*cos(a)]}
  Object.assign(p,{st:'drib',t:0,cd:.55,dx:mx,dz:mz,f0:atan2(mx,mz),dur:{over:.36,cut:.32,spin:.5}[p.mv],rhythm:1.0,hs:fc[1]*mx-fc[0]*mz>0?1:-1});p.stam-=.12;fx.sound('squeak');fx.puff(p.x,p.z);
  if(q&&dist(p,q)<1.9&&!['stun','slide'].includes(q.st)&&R()<.08+p.ch.drb*.036-q.ch.stl*.012+(p.mv==='spin'?.1:0)+(q.st==='poke'?.35:0)+(human(p)?.08:0)){stun(q,.95);addHype(p,.14);hit(.05,.18);fx.cut(p,{over:'헛다리',cut:'방향 전환',spin:'마르세유 턴'}[p.mv])}}

function moveP(p,I,dt,has){let l=hypot(I.mx,I.mz),mx=I.mx,mz=I.mz;if(l>1){mx/=l;mz/=l;l=1}
  const spr=I.sprint&&l>.3&&p.stam>.02&&!p.chg;p.spr=spr;p.stam=clamp(p.stam+(spr?-.13:.1)*dt*(hot(p)?.3:1));
  const v=(3.9+p.ch.spd*.2)*(spr?1.34:1)*(has?.93:1)*(p.chg?.72:1)*(hot(p)?1.1:1)*(human(p)?1.05:lv(p).spd),k=l>.05?(has?9:11):13;p.vx=damp(p.vx,mx*v,k,dt);p.vz=damp(p.vz,mz*v,k,dt);
  const f=l>.12&&!(p.gk||I.watch)?atan2(mx,mz):has?p.face:atan2(B.x-p.x,B.z-p.z);p.face+=angD(p.face,f)*(1-exp(-(human(p)?15:11)*dt))}
const act=(I,a)=>I[a]?(I.done&&I.done(a),true):false;
function upd(p,I,dt){p.t+=dt;p.cd=max(0,p.cd-dt);p.noCatch=max(0,p.noCatch-dt);p.rhythm=max(0,p.rhythm-dt);p.land=max(0,p.land-dt);const has=B.holder===p,H=human(p);
  switch(p.st){
  case'move':{if(p.gk&&has){p.st='gkhold';p.t=0;break}moveP(p,I,dt,has);if(S.phase!=='live')break;
    const near=!has&&!B.holder&&hypot(B.x-p.x,B.z-p.z)<1.25&&B.y<1&&p.noCatch<=0;
    if(p.chg>0){p.chg+=dt;p.pow=clamp(p.chg/CHG);p.tz=H?(abs(I.mz)>.25?ZC+sign_(I.mz)*(GW-.38):abs(I.mx)>.25?null:null):p.tz;if(!has&&!near&&p.chg>.9){p.chg=0;break}
      if(H?(I.up&&act(I,'up'))||p.pow>=1:p.pow>=p.aiPow)release(p);break}
    if(has||near){if(act(I,'shoot')){startCharge(p,I);if(!H){p.tz=null;p.aiPow=I.pow??.6}break}
      if(act(I,'pass')){p.to=I.to||pickMate(p,I.mx,I.mz);p.lob=I.lob||H&&I.sprint;p.st='pass';p.t=0;p.did=false;p.kf=R()<.7?-1:1;p.first=!has;p.aimF=atan2(p.to.x-p.x,p.to.z-p.z);break}
      if(has&&(act(I,'spec')||I.act&&act(I,'act'))){skillMove(p,I.mx,I.mz);break}}
    else{if(I.shoot&&B.y>.9&&B.y<2.7&&hypot(B.x-p.x,B.z-p.z)<1.7){act(I,'shoot');p.st='head';p.t=0;p.vy=2.9;p.did=false;break}
      if(I.act&&S.poss!==p.team&&p.cd<=0){act(I,'act');const b=B.holder||B;p.face=atan2(b.x-p.x,b.z-p.z);p.tried=false;p.t=0;if(I.sprint&&hypot(p.vx,p.vz)>3.5){p.st='slide';p.dx=sin(p.face);p.dz=cos(p.face);fx.sound('slide');fx.puff(p.x,p.z)}else p.st='poke'}}
    break}
  case'kick':case'pass':{const T=p.st==='kick'?.2:.15,E=p.st==='kick'?.56:.4;p.face+=angD(p.face,p.aimF)*(1-exp(-22*dt));const s=p.did?5:3;p.vx=damp(p.vx,0,s,dt);p.vz=damp(p.vz,0,s,dt);
    if(!p.did&&p.t>=T){p.did=true;if(B.holder===p||!B.holder&&hypot(B.x-p.x,B.z-p.z)<1.5&&B.y<1.3){if(p.st==='kick')shoot(p);else pass(p,p.to,p.lob)}}
    if(p.t>E){p.st='move';p.t=0;p.tz=null}break}
  case'drib':{const u=p.t/p.dur,v={over:5.6,cut:5.4,spin:5}[p.mv]*(u<.7?1:.75);p.vx=damp(p.vx,p.dx*v,16,dt);p.vz=damp(p.vz,p.dz*v,16,dt);p.face=p.mv==='spin'?p.f0+p.hs*2*PI*ease(u):p.face+angD(p.face,p.f0)*(1-exp(-13*dt));if(u>=1){p.st='move';p.t=0;p.face=p.f0;p.cd=.1}break}
  case'poke':{const v=p.t<.18?4.4:.5;p.vx=damp(p.vx,sin(p.face)*v,13,dt);p.vz=damp(p.vz,cos(p.face)*v,13,dt);if(!p.tried&&p.t>.1){p.tried=true;tackle(p,1.25,.27)}if(p.t>.42){p.st='move';p.cd=.5}break}
  case'slide':{const v=p.t<.5?7.2-p.t*7:max(0,2-p.t*3);p.vx=p.dx*v;p.vz=p.dz*v;if(!p.tried&&p.t>.08&&p.t<.5&&tackle(p,1.15,.55,true))p.tried=true;if(p.t>.95){p.st='move';p.cd=.7}break}
  case'head':{p.vy-=G*dt;p.y=max(0,p.y+p.vy*dt);p.vx*=.98;p.vz*=.98;const h=1.86*p.scale+p.y;if(!p.did&&hypot(B.x-p.x,B.z-p.z)<.62&&abs(B.y-h)<.42&&!B.holder){p.did=true;const D=dir(p.team);p.pow=.5;p.first=true;p.tz=null;if(dGoal(p)<8){shoot(p);const s=.62;B.vx*=s;B.vz*=s;B.vy=B.vy*s+.4}else loose(D*7,1.5,(R()-.5)*5);p.noCatch=.4}
    if(p.t>.15&&p.y<=0){p.st='move';p.land=.2;p.cd=.2}break}
  case'stun':p.vx=damp(p.vx,0,5,dt);p.vz=damp(p.vz,0,5,dt);if(p.t>p.stunT)p.st='move';break;
  case'gkhold':p.vx=p.vz=0;p.face+=angD(p.face,dir(p.team)*PI/2)*(1-exp(-8*dt));if(!has){p.st='move';break}
    if(p.t>.55&&(I.throw||p.t>1.7)){p.st='gkthrow';p.t=0;p.did=false;const o=mates(p),want=I.throw&&hypot(I.mx,I.mz)>.2;p.to=want?pickMate(p,I.mx,I.mz):o.sort((a,b)=>passVal(p,b)-passVal(p,a))[0];p.aimF=atan2(p.to.x-p.x,p.to.z-p.z)}break;
  case'gkthrow':p.face+=angD(p.face,p.aimF)*(1-exp(-14*dt));if(!p.did&&p.t>.24){p.did=true;if(has){pass(p,p.to,laneRisk(p,p.to)>.35||dist(p,p.to)>8)}}if(p.t>.55){p.st='move';p.t=0}break;
  case'dive':{const v=p.t<p.tr+.1?p.dv:p.dv*max(0,1-(p.t-p.tr-.1)*3);p.vz=v;p.vx=0;if(p.t>1.05){p.st='move';p.t=0}break}
  case'save':p.vx=damp(p.vx,0,10,dt);p.vz=damp(p.vz,clamp((p.sz-p.z)*7,-3.5,3.5),12,dt);if(p.t>.55){p.st='move';p.t=0}break}
  p.x+=p.vx*dt;p.z+=p.vz*dt;p.x=clamp(p.x,-GX+.28,GX-.28);p.z=clamp(p.z,ZA+.35,ZB-.35)}
function tackle(p,r,k,sl){const c=B.holder,b=c||B,fx_=p.x+sin(p.face)*(sl?.7:.45),fz=p.z+cos(p.face)*(sl?.7:.45);if(hypot(B.x-fx_,B.z-fz)>r*(sl?.8:.75)||B.y>.8)return false;if(!c){if(sl){loose(p.dx*6,1,p.dz*6);B.kicker=p;return true}return false}
  if(c.team===p.team||c.gk)return false;const pr=k-.06+p.ch.stl*.035-c.ch.drb*.025+(human(p)?.1:0)-(hot(c)?.3:0)-(human(c)?.05:0);if(R()>(c.st==='drib'?.08:pr)){p.cd=.8;return false}
  fx.sound('block');B.kicker=p;c.noCatch=.55;if(sl){loose(p.dx*5+(R()-.5)*4,1.2,p.dz*5+(R()-.5)*4);stun(c,.75);p.stat.stl++;addHype(p,.14);hit(.06,.25);fx.burst(B.x,.2,B.z)}
  else if(R()<.55)gain(p,'stl');else loose((R()-.5)*7+sin(p.face)*2,.6,(R()-.5)*7+cos(p.face)*2);return true}

/* 공 */
function ballAt(p){const v=hypot(p.vx,p.vz),k=p.scale;if(p.gk)return[p.x+sin(p.face)*.34*k,1.12*k,p.z+cos(p.face)*.34*k];
  let f=.40+.05*v*abs(sin(p.drib)),s=.05*p.hs;if(p.st==='drib'){const u=clamp(p.t/p.dur);if(p.mv==='spin'){f=.34;s=0}else if(p.mv==='over'){f=.5;s=.0}else{f=.42;s=p.hs*.22*sin(u*PI)}}else if(p.st==='kick'||p.st==='pass'){f=.46;s=p.kf*.14}
  const S_=sin(p.face),C=cos(p.face);return[p.x+(s*C+f*S_)*k,BR,p.z+(-s*S_+f*C)*k]}
function ballStep(dt){B.vy-=G*dt;const sp=hypot(B.vx,B.vy,B.vz),dr=1-min(.2,.0085*sp*dt);B.vx*=dr;B.vz*=dr;
  if(B.cu){const h=hypot(B.vx,B.vz)||1;B.vx+=-B.vz/h*B.cu*dt;B.vz+=B.vx/h*B.cu*dt;B.cu*=1-dt*.8}
  const px=B.x;B.x+=B.vx*dt;B.y+=B.vy*dt;B.z+=B.vz*dt;
  if(B.y<BR){B.y=BR;if(B.vy<-1.1){fx.sound('bounce',min(1,-B.vy/8));B.vy*=-.6;B.vx*=.93;B.vz*=.93}else{B.vy=0;const h=hypot(B.vx,B.vz);if(h>0){const k=max(0,h-(1.5+h*.18)*dt)/h;B.vx*=k;B.vz*=k}}}
  const ax=abs(B.x),sx=sign_(B.x),dz=B.z-ZC;
  // 골대
  if(ax>GX-.4&&ax<GX+.25){for(const s of[-1,1]){const ex=B.x-sx*GX,ez=dz-s*GW,d=hypot(ex,ez),m=BR+.05;if(d<m&&B.y<GH+.1){const nx=ex/d,nz=ez/d,vn=B.vx*nx+B.vz*nz;B.x+=nx*(m-d);B.z+=nz*(m-d);if(vn<0){B.vx-=1.7*vn*nx;B.vz-=1.7*vn*nz;post_(vn)}}}
    if(abs(dz)<GW){const ex=B.x-sx*GX,ey=B.y-GH,d=hypot(ex,ey),m=BR+.05;if(d<m){const nx=ex/d,ny=ey/d,vn=B.vx*nx+B.vy*ny;B.x+=nx*(m-d);B.y+=ny*(m-d);if(vn<0){B.vx-=1.7*vn*nx;B.vy-=1.7*vn*ny;post_(vn)}}}}
  const inM=abs(dz)<GW&&B.y<GH;
  if(ax>GX+BR&&inM&&(abs(px)<=GX+BR)&&S.phase==='live')goal(sx>0?0:1);
  if(ax>GX+BR*.5&&inM||B.inNet){if(ax>GX+BR)B.inNet=true;if(B.inNet){if(ax<GX+BR*.3)B.inNet=false;const d=GX+GD-BR-max(0,B.y-.2)*.28;if(ax>d){B.x=sx*d;B.vx*=-.12;B.vz*=.4;S.net=1;S.netS=sx}if(abs(dz)>GW-BR){B.z=ZC+sign_(dz)*(GW-BR);B.vz*=-.2}if(B.y>GH-BR){B.y=GH-BR;B.vy*=-.2}}}
  else{if(ax>GX-BR&&!(abs(dz)<GW-BR*.3&&B.y<GH)){if(ax<GX+.4||1){B.x=sx*(GX-BR);if(abs(B.vx)>2)fx.sound('board',min(1,abs(B.vx)/14));B.vx*=-.62;B.vz*=.92;B.shot=null}}
    if(B.z<ZA+BR){B.z=ZA+BR;if(abs(B.vz)>2)fx.sound('board',min(1,abs(B.vz)/14));B.vz*=-.7}if(B.z>ZB-BR){B.z=ZB-BR;if(abs(B.vz)>2)fx.sound('board',min(1,abs(B.vz)/14));B.vz*=-.7}}
  if(B.y>6){B.y=6;B.vy*=-.3}}
function post_(vn){if(vn<-2){fx.sound('rim',min(1,-vn/10));S.shake=max(S.shake,.35);if(B.shot&&S.phase==='live')fx.toast('골대',B.shot.team)}}
function goal(t){const s=B.shot?.by||B.kicker,p=s&&s.team===t?s:null;S.score[t]++;S.lastTeam=t;S.scorer=p||outs(t).sort((a,b)=>dist(a,B)-dist(b,B))[0];if(p){p.stat.pts++;const a=S.lastPass;if(a&&a.to===p&&S.t-a.t<5&&a.from!==p){a.from.stat.ast++;addHype(a.from,.12)}addHype(p,.3)}
  S.goalSide=dir(t);setP('dead');fx.sound('net');fx.sound('cheer');hit(.1,.6);if(p)fx.cut(p,p.st==='head'?'헤딩골':B.shot&&B.shot.d>8.5?'중거리골':'골');else fx.toast('자책골',t);for(const q of P)q.chg=0}
function ballUpd(dt){B.t+=dt;
  if(B.state==='held'){const p=B.holder,v=hypot(p.vx,p.vz),o=p.drib;p.drib+=dt*(3+v*1.5);if(floor(o/PI)!==floor(p.drib/PI)&&v>1&&!p.gk)fx.sound('touch');const[x,y,z]=ballAt(p),k=1-exp(-(p.gk?16:19)*dt),ox=B.x,oz=B.z;B.x=clamp(lerp(B.x,x,k),-GX+BR,GX-BR);B.z=clamp(lerp(B.z,z,k),ZA+BR,ZB-BR);B.y=lerp(B.y,y,k);B.vx=(B.x-ox)/dt;B.vz=(B.z-oz)/dt;B.vy=0;return}
  for(let i=0;i<4;i++)ballStep(dt/4);if(S.phase!=='live')return;keepers();if(B.state==='held')return;
  const sp=hypot(B.vx,B.vy,B.vz);if(B.shot&&(sp<6||B.t>2))B.shot=null;let best=null,bd=9;
  for(const p of P){if(p.noCatch>0||p.gk&&B.shot&&B.shot.team!==p.team||['stun','kick','pass','head','slide','dive','gkthrow','save'].includes(p.st))continue;const d=hypot(p.x-B.x,p.z-B.z),mine=B.kicker&&B.kicker.team===p.team;
    if(p.gk){if(d<.75&&B.y<2.2&&sp<13&&d<bd){best=p;bd=d}continue}
    if(B.y<1.15&&d<(mine?.7:.42)){if(B.shot&&!mine&&sp>9||!mine&&sp>13){ // 몸으로 막음
        if(B.t<.03)continue;if(R()<.55+p.ch.blk*.03){const s=-dir(B.kicker.team);B.vx=s*(1.5+R()*3);B.vz=(R()-.5)*7;B.vy=1+R()*2;p.stat.stl++;fx.sound('block');if(B.shot)fx.toast('막았습니다',p.team);B.shot=null;B.kicker=p;B.t=0;B.cu=0;p.noCatch=.12}else p.noCatch=.3;return}
      if(B.shot&&mine)continue;if(d<bd){bd=d;best=p}}
    else if(B.y<1.7&&d<.42&&sp<11&&!B.shot){B.vx*=.25;B.vz*=.25;B.vy=min(B.vy,0)-.5;p.noCatch=.12;B.kicker=p}}
  if(best)gain(best,B.kicker&&B.kicker.team!==best.team&&B.to&&B.t<1.2&&!best.gk?'stl':'pass')}

/* 골키퍼: 슛을 보고 반응 시간 뒤 몸을 던짐. 닿으면 잡거나 쳐냄 */
function keepers(){for(const t of[0,1]){const p=keeper(t),gx=own(t),D=dir(t),to=(gx-B.x)*-D;if(!p||B.holder)continue;const vx=B.vx*-D;
  if(B.shot&&B.shot.team!==t&&vx>5&&['move','save'].includes(p.st)){const q=B.shot,T=(p.x-B.x)*-D/vx;if(T>0){q.rt=q.rt??(lv(p).react*.62+R()*.07-(p.ch.blk-8)*.015);if(B.t>q.rt&&!q.seen){q.seen=true;const z=B.z+B.vz*T+(R()+R()-1)*.16,y=max(BR,B.y+B.vy*T-G*T*T/2),dz=z-p.z;q.sv=[z,y];
      if(abs(z-ZC)<GW+.5&&y<GH+.5){if(abs(dz)<.5&&y<2){p.st='save';p.t=0;p.sz=z;p.sy=y}else{p.st='dive';p.t=0;p.ds=sign_(dz);p.sy=min(y,2.1);p.tr=clamp(T,.16,.5);p.dv=clamp((abs(dz)-.85*p.scale)/p.tr,0,4.2+p.ch.blk*.22)*p.ds}}}}}
  const ex=(B.x-p.x)*D;if(abs(ex)<.42&&p.noCatch<=0&&B.shot&&B.shot.team!==t){const s=p.st==='dive'?p.ds:sign_(B.z-p.z),a=(B.z-p.z)*s,u=p.st==='dive'?ease(p.t/max(.12,p.tr)):0,rc=(.42+u*.75)*p.scale,y0=p.st==='dive'?lerp(1,p.sy,clamp(a/1.1)):p.st==='save'?p.sy:.9;
    if(a>-.4&&a<rc+.1&&abs(B.y-y0)<(p.st==='dive'?.42:p.st==='save'?.6:.85)){const sp=hypot(B.vx,B.vy,B.vz);p.stat.sav++;p.noCatch=.18;fx.sound('block');addHype(p,.2);const by=B.shot.by;if(R()<(p.st==='dive'?.38:.72)-(sp-15)*.03){p.noCatch=0;const pt=p.t,st=p.st;gain(p,'save');if(st==='dive'){p.st='dive';p.t=pt}}else{B.vx=D*(2+R()*4);B.vz=s*(2+R()*4.5);B.vy=1.2+R()*2.2;B.shot=null;B.kicker=p;B.t=0;B.cu=0}hit(.06,.4);if(R()<.5)fx.cut(p,'선방');else fx.toast('선방',t)}}}}

/* AI */
const go=(I,p,x,z,near=.25,sp=false)=>{x=clamp(x,-GX+.5,GX-.5);z=clamp(z,ZA+.5,ZB-.5);const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz);if(d<near)p.ai.stay=true;if(p.ai.stay&&d<near+.4)return;p.ai.stay=false;const k=min(1,d/.8);I.mx=dx/d*k;I.mz=dz/d*k;I.sprint=sp&&d>1.5};
function lead(p){ // 굴러가는 공을 만날 지점
  let x=B.x,z=B.z,vx=B.vx,vz=B.vz;const v=4.8+p.ch.spd*.2;for(let t=0;t<1.6;t+=.1){if(hypot(x-p.x,z-p.z)<v*t+.4)break;x+=vx*.1;z+=vz*.1;const h=hypot(vx,vz)||1,k=max(0,h-(1.5+h*.18)*.1)/h;vx*=k;vz*=k;if(abs(x)>GX-.2){x=sign_(x)*(GX-.2);vx*=-.6}if(z<ZA+.2||z>ZB-.2){z=clamp(z,ZA+.2,ZB-.2);vz*=-.6}}return[x,z]}
function thinkGK(p,I){const D=dir(p.team),gx=own(p.team);if(B.holder===p){I.throw=S.mode==='play'&&p.team===0?false:p.t>.8&&openness(p)>1;return I}
  const db=hypot(B.x-gx,B.z-ZC);if(!B.holder&&!B.shot&&hypot(B.vx,B.vz)<9&&db<4.2){const[x,z]=lead(p),me=hypot(x-p.x,z-p.z),o=min(...foes(p).map(q=>hypot(q.x-x,q.z-z)));if(me<o+.3){go(I,p,x,z,.05,true);return I}}
  const out=B.holder&&B.holder.team!==p.team&&db<4.5?clamp(2.3-db*.25,.7,1.9):clamp(db*.12,.5,1.5),dx=B.x-gx,dz=B.z-ZC,l=hypot(dx,dz)||1;go(I,p,gx+D*max(.35,abs(dx/l)*out),ZC+clamp(dz/l*out*1.25,-GW+.25,GW-.25),.1);I.watch=true;return I}
function think(p,dt){const I={mx:0,mz:0},A=p.ai,L=lv(p),D=dir(p.team);A.tick-=dt;A.spotT-=dt;if(S.phase!=='live')return I;if(p.gk)return thinkGK(p,I);
  if(B.holder===p)return carrier(p,I,A,L);
  if(!B.holder){const o=outs(p.team),f=q=>{const[x,z]=lead(q);return hypot(q.x-x,q.z-z)-(B.to===q?2:0)-(human(q)?.4:0)},rk=o.map(q=>[q,f(q)]).sort((a,b)=>a[1]-b[1]).findIndex(a=>a[0]===p);
    if(!(B.shot&&B.shot.team===p.team&&B.t<.4)&&(rk===0||B.to===p||rk===1&&S.poss!==p.team&&dist(p,B)<4)){const[x,z]=lead(p);go(I,p,x,z,.05,true);
      if(A.tick<=0&&hypot(B.x-p.x,B.z-p.z)<1.1){A.tick=.3;if(B.y<.9&&shotQ(p)>.5&&R()<.55){I.shoot=true;I.pow=.5+R()*.25}else if(B.y>1.2&&B.y<2.5&&dGoal(p)<6)I.shoot=true}
      return I}}
  if(S.poss===p.team){if(A.spotT<=0){A.spotT=.9+R()*1.1;const h=B.holder||B,bx=h.x*D,off=p.ch.rank===2?[3,6.5]:p.ch.rank===1?[0,4]:[-3.2,1.5];let bs=-9;
      for(let i=0;i<9;i++){const X=clamp(bx+lerp(off[0],off[1],R()),-8,9.2)*D,Z=ZA+1.2+R()*(ZB-ZA-2.4),q={x:X,z:Z,team:p.team,ch:p.ch};let s=min(3.5,openness(q))*.35-laneRisk(h.ch?h:{...B,team:p.team},q)*1.3+shotQ(p,X,Z)*.8-hypot(X-p.x,Z-p.z)*.07+R()*.25;for(const m of mates(p))if(!m.gk)s-=clamp(1-hypot(X-(m===h?m.x:m.ai.sx),Z-(m===h?m.z:m.ai.sz))/3.4)*1.2;if(s>bs){bs=s;A.sx=X;A.sz=Z}}}
    go(I,p,A.sx,A.sz,.35,A.spotT>.5);return I}
  // 수비: 한 명은 공 압박, 나머지는 골문 쪽에서 대인 방어
  const h=B.holder||B,def=outs(p.team),gx=own(p.team),press=def.filter(q=>q.st!=='stun').sort((a,b)=>dist(a,h)+max(0,(a.x-h.x)*D)*.8-dist(b,h)-max(0,(b.x-h.x)*D)*.8)[0];
  if(p===press){const l=hypot(gx-h.x,ZC-h.z)||1,gap=dist(p,h)>2.4?.7:.42;go(I,p,h.x+(h.vx||0)*.16+(gx-h.x)/l*gap,h.z+(h.vz||0)*.16+(ZC-h.z)/l*gap,.05,dist(p,h)>1.8);
    if(B.holder&&!B.holder.gk&&A.tick<=0&&dist(p,h)<1.25){A.tick=.32;if(R()<L.tackle*.26)I.act=true;else if(R()<L.tackle*.07&&hypot(p.vx,p.vz)>3.6){I.act=true;I.sprint=true}}}
  else{const rest=def.filter(q=>q!==press&&!human(q)),th=foes(p).filter(q=>!q.gk&&q!==h).sort((a,b)=>hypot(a.x-gx,a.z-ZC)-hypot(b.x-gx,b.z-ZC)),i=rest.indexOf(p),t=rest.length>1&&th.length>1?(dist(rest[0],th[0])+dist(rest[1],th[1])<=dist(rest[0],th[1])+dist(rest[1],th[0])?th[i]:th[1-i]):th[max(0,i)]||h;
    const l=hypot(gx-t.x,ZC-t.z)||1,g=clamp(.8+dist(t,h)*.12,1,2),wx=t.x+(gx-t.x)/l*g,wz=t.z+(ZC-t.z)/l*g;go(I,p,lerp(wx,(h.x+gx)/2,.18),lerp(wz,h.z,.14),.2,dist(p,{x:wx,z:wz})>2.5);I.watch=dist(p,{x:wx,z:wz})<1.2}
  return I}
function carrier(p,I,A,L){const D=dir(p.team),d=dGoal(p),f=foes(p).filter(q=>!q.gk).sort((a,b)=>dist(p,a)-dist(p,b))[0],near=dist(p,f);
  if(S.call>0&&p.team===0&&S.ctrl!==p&&laneRisk(p,S.ctrl)<.7){S.call=0;I.pass=true;I.to=S.ctrl;return I}
  if(p.chg>0){I.mx=D*.6;return I}
  if(A.tick<=0){A.tick=L.think*(.8+R()*.5);const goalP={x:D*GX,z:ZC},q=shotQ(p)*(1-.62*laneRisk(p,goalP,.5));
    if(q>.46&&R()<.35+q*.6||d<4.2&&q>.25||d<9&&R()<q*.10){I.shoot=true;I.pow=clamp(LEN+(R()+R()-1)*.24*L.err-(d<5?.12:0),.3,.97);return I}
    const best=mates(p).filter(m=>!m.gk).map(m=>({m,s:passVal(p,m)})).sort((a,b)=>b.s-a.s)[0],me=.18+shotQ(p)*.6-(near<1.3?.4:0)-(near<2&&(f.x-p.x)*D>0?.15:0);if(best&&best.s>me&&R()<.55+(near<1.5?.3:0)){I.pass=true;I.to=best.m;I.lob=laneRisk(p,best.m)>.55&&dist(p,best.m)>4;return I}
    if(near<1.9&&(f.x-p.x)*D>-.3&&p.cd<=0&&R()<.07+p.ch.drb*.022)I.spec=true;if(R()<.12)A.side*=-1}
  let ux=D*GX*.86-p.x,uz=ZC+A.side*(d>7?2.4:.6)-p.z,l=hypot(ux,uz)||1;ux/=l;uz/=l;for(const q of foes(p)){const dx=p.x-q.x,dz=p.z-q.z,e=hypot(dx,dz)||1;if(e<2.6&&!q.gk){const w=(2.6-e)*.62,s=dz*ux-dx*uz>0?1:-1;ux+=dx/e*w*.5-uz*s*-w*.0;uz+=dz/e*w*1.15}}
  if(p.z<ZA+1)uz+=.7;if(p.z>ZB-1)uz-=.7;I.mx=ux;I.mz=uz;I.sprint=p.stam>.35&&near>2.2;return I}

/* 사람 입력: 0.2초 버퍼 */
const KEY={mx:0,mz:0,sprint:false,q:{}};
function humanIntent(){const I={mx:KEY.mx,mz:KEY.mz,sprint:KEY.sprint,done(a){delete KEY.q[a];this[a]=false}};for(const a in KEY.q){if(S.t-KEY.q[a]>(a==='up'?1.2:.2))delete KEY.q[a];else I[a]=true}return I}
function doSwitch(){const c=nearestHome(B.x+B.vx*.3-1,B.z+B.vz*.3,S.ctrl);if(c)S.ctrl=c}
function endGame(){setP('over');S.slow=1;fx.sound('whistle');fx.over()}
function step(dt){S.t+=dt;S.pt+=dt;S.call=max(0,S.call-dt);S.hypeT=max(0,S.hypeT-dt);S.net=max(0,S.net-dt*1.2);S.shake=max(0,S.shake-dt*2);
  if(S.phase==='reset'){const left=max(.05,1.5-S.pt);for(const p of P){const dx=p.gx-p.x,dz=p.gz-p.z,d=hypot(dx,dz);p.st='move';p.t+=dt;p.y=max(0,p.y-3*dt);if(d>.05){const v=min(d/left*1.15,9);p.vx=damp(p.vx,dx/d*v,12,dt);p.vz=damp(p.vz,dz/d*v,12,dt);p.x+=p.vx*dt;p.z+=p.vz*dt}else{p.vx*=.8;p.vz*=.8}p.face+=angD(p.face,d>.6?atan2(dx,dz):atan2(B.x-p.x+dir(p.team)*.01,B.z-p.z))*.15}
    KEY.q={};if(S.pt>=1.5){setP('live');fx.sound('go');gain(S.kick)}return}
  if(S.phase==='over'){for(const p of P){p.vx=p.vz=0;p.t+=dt;p.y=max(0,p.y-3*dt);p.st='move'}return}
  const H=S.mode==='play'?humanIntent():null;
  if(H&&S.phase==='live'){const c=S.ctrl,g=B.holder&&B.holder.gk&&B.holder.team===0?B.holder:null;
    if(H.pass&&g){act(H,'pass');g.want={mx:H.mx,mz:H.mz}}
    else if(H.pass&&B.holder!==c&&!(hypot(B.x-c.x,B.z-c.z)<1.25&&!B.holder)){act(H,'pass');if(opt.ctrl==='ball'){if(S.poss===1||!B.holder)doSwitch()}else if(S.poss===0)S.call=1}
    if(H.hype&&S.hype>=1){act(H,'hype');S.hype=0;S.hypeT=9;fx.cut(c,'기세 폭발');fx.sound('cheer')}}
  for(const p of P){let I=human(p)?H:think(p,dt);if(p.gk&&p.want&&B.holder===p){I={...p.want,throw:true};if(p.st!=='gkhold')p.want=null}else if(p.gk&&B.holder!==p)p.want=null;if(S.phase==='dead'){I={mx:0,mz:0};if(p.team===S.lastTeam&&S.scorer&&p!==S.scorer&&!p.gk&&S.pt>.4)go(I,p,S.scorer.x,S.scorer.z,1.3)}upd(p,I,dt)}
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz)||.01,m=(a.ch.w+b.ch.w)*.29;if(d<m){const k=(m-d)/d/2;a.x-=dx*k;a.z-=dz*k;b.x+=dx*k;b.z+=dz*k}}
  ballUpd(dt);
  if(S.phase==='live'){S.clock=max(0,S.clock-dt);if(S.clock<=0&&!S.ot&&!B.shot){if(S.score[0]===S.score[1]){S.ot=true;fx.toast('연장, 먼저 넣으면 승리',0,true)}else endGame()}}
  else if(S.phase==='dead'&&S.pt>2.6){B.inNet=false;if(S.ot||S.clock<=0){if(S.score[0]!==S.score[1])return endGame();S.ot=true}startReset(1-S.lastTeam)}}
function autoGame(a,b){const s0={...S},b0={...B},p0=P;newGame(a,b,'sim');for(let i=0;i<60*1500&&S.phase!=='over';i++){S.stop=0;step(1/60)}const r=S.score.slice();if(r[0]===r[1])r[R()<.5?0:1]++;Object.assign(S,s0);Object.assign(B,b0);P=p0;return{a,b,score:r,win:r[0]>r[1]?a:b}}

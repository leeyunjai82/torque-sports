'use strict';
/* 농구 화면: 카메라 자리, 손에 쥔 공, 점수판, 도움말 */
const ACT=[['hype','W','U'],['spec','Space','Space'],['sprint','Shift','Shift'],['act','A','J'],['pass','S','K'],['shoot','D','L']];
function gameCam(h,c,nar){
  if(opt.cam==='tv'){wP.set(clamp(h.x*.35,-2.4,2.4),nar?6.6:5.4,nar?17:15.4);wL.set(clamp(h.x*.42,-2.6,2.6),1.2,2.8)}
  else{const fz=B.state==='held'?h.z:lerp(c.z,h.z,.5),fx_=lerp(c.x,h.x,.6),z=clamp(fz+(nar?8:6.3),8.9,nar?18:16.2);wP.set(fx_*.86,clamp(2.5+(z-8.9)*.16,2.5,3.8)+(nar?.9:0),z);wL.set(lerp(fx_,0,.42),lerp(1.15,2.05,clamp(1.15-fz/9)),lerp(fz,0,.55))}
  if(S.scorer&&S.scorer.st==='dunk'&&S.phase==='dead'){wP.set(2.3,1.5,4.3);wL.set(0,2.35,0)}
}
function gameStart(){cP.set(0,3.4,16.5);cL.set(0,1.6,3);wasHeld=null;bOff.set(0,0,0)}
let wasHeld=null;
function ballView(dt){const p=B.holder,i=P.indexOf(p);let held=null;
  if(p&&F[i]){const f=F[i],r=BR*.96;
    if(p.st==='move'||p.st==='drib'){handW(f,1,h1);handW(f,0,h2);const h=p.hs>0?h2:h1,w=p.st==='move'?.9:.35;held=h1.clone().set(lerp(B.x,h.x,w),B.y,lerp(B.z,h.z,w));if(p.st==='move'&&B.y>h.y-BR*1.05)held.y=h.y-BR*1.02}
    else{palmW(f,1,h1,r);palmW(f,0,h2,r);held=h1.clone().lerp(h2,twoHand(p)*.5)}}
  const raw=V(B.x,B.y,B.z),cur=held||raw,key=held?(p.st==='move'||p.st==='drib'?'d':'h')+i:'f'+B.state;
  if(key!==wasHeld){if(wasHeld!==null&&!(B.state==='dead'&&wasHeld==='fshot'))bOff.copy(bShow).sub(cur);if(bOff.length()>1.6)bOff.set(0,0,0);wasHeld=key}bOff.multiplyScalar(exp(-13*dt));bShow.copy(cur).add(bOff);bShow.y=max(BR,bShow.y);ball.position.copy(bShow);
  const v=hypot(B.vx,B.vz);ball.rotation.x+=(held?5:B.state==='pass'?16:-8-v)*dt;ball.rotation.z+=dt*.6}
function gameDraw(dt){
    net.scale.y=1+sin(S.net*14)*.3*S.net;net.rotation.z=sin(S.net*11)*.12*S.net;net.rotation.x=sin(S.net*9)*.08*S.net;
    land.visible=B.state==='loose'&&B.y>1.1&&S.phase==='live';if(land.visible){const w=predict(1.6);land.position.set(w.x,.015,w.z);land.scale.setScalar(1+w.t*.7)}}

function hud(){if(S.mode!=='play')return;const c=S.ctrl,has=B.holder===c,off=S.poss===0,w=opt.keys==='wasd';
  put_('s0',$('#s0'),S.score[0]);put_('s1',$('#s1'),S.score[1]);const t=Math.ceil(S.clock);put_('ck',$('#clock'),S.ot?'연장':(t/60|0)+':'+String(t%60).padStart(2,'0'));const sh=max(0,Math.ceil(S.shot));put_('sh',$('#shot'),sh);$('#shot').classList.toggle('hot',sh<=5);
  put_('mn',$('#mname'),c.ch.n);put_('mp',$('#mpos'),c.ch.mk+' · '+c.ch.pos);$('#stam i').style.transform=`scaleX(${c.stam})`;$('#hype i').style.transform=`scaleX(${S.hypeT>0?S.hypeT/9:S.hype})`;
  const name={hype:'기세',spec:'돌파',sprint:'질주',act:off?'페이크':'스틸',pass:has?'패스':opt.ctrl!=='ball'?(off?'패스 요청':'패스'):'선수 전환',shoot:has?'슛':B.state==='held'&&!off?'블록':'리바운드'};
  for(const a of ACT){put_('k'+a[0],btn[a[0]].firstChild,a[w?2:1]);put_('l'+a[0],btn[a[0]].lastChild,name[a[0]])}
  btn.hype.classList.toggle('off',S.hype<1);btn.spec.classList.toggle('off',!has);btn.act.classList.toggle('off',off&&!has);
  let tip='';if(S.phase==='live'){if(off&&!S.cleared)tip='공을 3점 라인 밖으로 빼 주세요';else if(B.state==='loose')tip='흰 원으로 가서 점프하면 리바운드';else if(has&&S.t<18)tip=touch?'슛을 누르고 있다가 막대의 초록 칸에서 떼세요':`${w?'L':'D'}를 누르고 있다가 막대의 초록 칸에서 떼세요`;else if(has&&S.t<32)tip='질주하면서 패스하면 골밑 센터에게 앨리웁';else if(S.hype>=1)tip='기세가 가득 찼습니다'}
  put_('tip',$('#tip'),tip);$('#tip').hidden=!tip;
  const m=$('#meter'),on=c.st==='shoot'&&has;m.hidden=!on;if(on){_s.set(c.x,c.y+c.ch.h*.62,c.z).project(cam);m.style.transform=`translate(${(_s.x*.5+.5)*innerWidth+58}px,${(-_s.y*.5+.5)*innerHeight-54}px)`;m.querySelector('i').style.height=clamp(c.t/SHOTMAX)*100+'%';const u=m.querySelector('u');u.style.bottom=(IDEAL-.045)/SHOTMAX*100+'%';u.style.height=.09/SHOTMAX*100+'%'}}
const gameHelp=k=>`<dl><dt>${opt.keys==='wasd'?'WASD':'방향키'}</dt><dd>이동. ${k[2]}를 함께 누르면 질주</dd><dt>${k[5]}</dt><dd>누르고 있다가 떼면 슛. 달리면서 골밑이면 레이업·덩크. 수비는 블록·리바운드</dd><dt>${k[4]}</dt><dd>방향을 잡고 패스. 질주 중이면 앨리웁. 수비는 선수 전환</dd><dt>${k[3]}</dt><dd>공격은 슛 페이크, 수비는 스틸</dd><dt>${k[1]}</dt><dd>크로스오버. 연속으로 누르면 스핀, 뒤로 누르면 스텝백</dd><dt>${k[0]}</dt><dd>기세가 차면 9초 동안 능력 상승</dd><dt>C</dt><dd>시점 바꾸기</dd></dl>`;
const gameValue=p=>p.stat.pts+p.stat.reb*.8+p.stat.ast+p.stat.stl*1.4+p.stat.blk*1.4;
const gameTable=()=>`<table><thead><tr><th>선수</th><th>득점</th><th>야투</th><th>리바운드</th><th>도움</th><th>스틸</th><th>블록</th></tr></thead><tbody>${P.map(p=>{const s=p.stat;return `<tr class="t${p.team}"><td>${p.ch.n}</td><td>${s.pts}</td><td>${s.fgm}/${s.fga}</td><td>${s.reb}</td><td>${s.ast}</td><td>${s.stl}</td><td>${s.blk}</td></tr>`}).join('')}</tbody></table>`;

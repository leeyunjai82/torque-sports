'use strict';
/* 풋살 화면: 카메라 자리, 공 표시, 점수판, 도움말 */
const ACT=[['hype','W','U'],['spec','Space','Space'],['sprint','Shift','Shift'],['act','A','J'],['pass','S','K'],['shoot','D','L']];
function gameCam(h,c,nar){const b=S.phase==='dead'&&S.scorer?S.scorer:B;
  if(S.phase==='dead'&&S.scorer&&S.pt>.7&&S.pt<2.5){const d=S.goalSide;wP.set(S.scorer.x-d*3.6,1.6,S.scorer.z+3.4);wL.set(S.scorer.x,1.15,S.scorer.z);return}
  if(opt.cam==='tv'){wP.set(clamp(b.x*.9,-9.2,9.2),nar?8:5.5,nar?19:14.6);wL.set(clamp(b.x*.92,-9.6,9.6),.5,lerp(ZC-.3,b.z,.22))}
  else{const x=clamp(lerp(c.x,b.x,.35)-5.4,-13.6,7),z=lerp(c.z,b.z,.4);wP.set(x,nar?4.4:3.1,z*.8+ZC*.2);wL.set(max(x+6,lerp(c.x,b.x,.6)+2.2),.9,lerp(z,ZC,.25))}}
let bRot=new T.Quaternion,lbx=0,lbz=0;const _ax=V(),_q=new T.Quaternion;
function gameStart(){cP.set(0,6.4,19);cL.set(0,.6,3);bOff.set(0,0,0);lbx=0;lbz=ZC}
function ballView(dt){const p=B.holder;if(p&&p.gk&&/gkhold|gkthrow|dive|save/.test(p.st)){const f=F[P.indexOf(p)];palmW(f,1,h1,BR);palmW(f,0,h2,BR);const one=p.st==='gkthrow'?ease(p.t/.16):0;h1.lerp(h2,.5*(1-one));const k=1-exp(-22*dt);bShow.lerp(h1,B.t<.05?.3:k);B.x=bShow.x;B.y=max(BR,bShow.y);B.z=bShow.z}else bShow.set(B.x,B.y,B.z);
  ball.position.copy(bShow);const dx=bShow.x-lbx,dz=bShow.z-lbz,d=hypot(dx,dz);if(d>1e-5&&d<2){_ax.set(dz/d,0,-dx/d);bRot.premultiply(_q.setFromAxisAngle(_ax,d/BR*(B.y>BR*2?.35:1)));ball.quaternion.copy(bRot)}lbx=bShow.x;lbz=bShow.z}
function gameDraw(){netStep();land.visible=!B.holder&&B.y>1.2&&S.phase==='live';if(land.visible){const t=(B.vy+sqrt(B.vy*B.vy+2*G*B.y))/G;land.position.set(clamp(B.x+B.vx*t,-GX,GX),.015,clamp(B.z+B.vz*t,ZA,ZB))}}
function hud(){if(S.mode!=='play')return;const c=S.ctrl,has=B.holder===c,off=S.poss===0,w=opt.keys==='wasd',gk=B.holder&&B.holder.gk&&B.holder.team===0,near=!B.holder&&hypot(B.x-c.x,B.z-c.z)<2;
  put_('s0',$('#s0'),S.score[0]);put_('s1',$('#s1'),S.score[1]);const t=Math.ceil(S.clock);put_('ck',$('#clock'),S.ot?'연장':(t/60|0)+':'+String(t%60).padStart(2,'0'));
  put_('mn',$('#mname'),c.ch.n);put_('mp',$('#mpos'),c.ch.mk+' · '+['피보','아라','픽소'][2-c.ch.rank]);$('#stam i').style.transform=`scaleX(${c.stam})`;$('#hype i').style.transform=`scaleX(${S.hypeT>0?S.hypeT/9:S.hype})`;
  const name={hype:'기세',spec:'개인기',sprint:'질주',act:off?'개인기':'태클',pass:gk?'골키퍼 던지기':has?'패스':opt.ctrl!=='ball'?(off?'패스 요청':'패스'):'선수 전환',shoot:B.y>1&&near?'헤딩':'슛'};
  for(const a of ACT){put_('k'+a[0],btn[a[0]].firstChild,a[w?2:1]);put_('l'+a[0],btn[a[0]].lastChild,name[a[0]])}
  btn.hype.classList.toggle('off',S.hype<1);btn.spec.classList.toggle('off',!has);btn.act.classList.toggle('off',off&&!has);btn.shoot.classList.toggle('off',!has&&!near);
  let tip='';if(S.phase==='live'){const q=touch?'슛을':`${w?'L':'D'}를`;if(gk)tip='방향을 잡고 패스를 누르면 골키퍼가 던집니다';else if(has&&S.t<22)tip=q+' 누르고 있다가 초록 칸에서 떼세요. 위아래 방향이 골문 구석입니다';else if(!off&&S.t<34)tip='질주하면서 태클하면 슬라이딩';else if(has&&S.t<44)tip='질주하면서 패스하면 띄워 보냅니다';else if(S.hype>=1)tip='기세가 가득 찼습니다'}
  put_('tip',$('#tip'),tip);$('#tip').hidden=!tip;
  const m=$('#meter'),on=c.chg>0;m.hidden=!on;if(on){_s.set(c.x,c.y+c.ch.h*.62,c.z).project(cam);m.style.transform=`translate(${(_s.x*.5+.5)*innerWidth+44}px,${(-_s.y*.5+.5)*innerHeight-54}px)`;m.querySelector('i').style.height=clamp(c.chg/CHG)*100+'%';const u=m.querySelector('u');u.style.bottom=(LEN-.09)*100+'%';u.style.height='18%'}}
const gameHelp=k=>`<dl><dt>${opt.keys==='wasd'?'WASD':'방향키'}</dt><dd>이동. ${k[2]}를 함께 누르면 질주</dd><dt>${k[5]}</dt><dd>누르고 있다가 떼면 슛. 위아래 방향으로 골문 구석을 고릅니다. 뜬 공 근처에서는 헤딩</dd><dt>${k[4]}</dt><dd>방향을 잡고 패스. 질주 중이면 띄운 패스. 수비는 선수 전환</dd><dt>${k[3]}</dt><dd>수비는 태클, 질주 중이면 슬라이딩</dd><dt>${k[1]}</dt><dd>헛다리, 방향 전환. 연속으로 누르면 마르세유 턴</dd><dt>${k[0]}</dt><dd>기세가 차면 9초 동안 능력 상승</dd><dt>C</dt><dd>시점 바꾸기</dd></dl><p>벽에 맞은 공은 튕겨 나와 계속 진행됩니다.</p>`;
const gameValue=p=>p.stat.pts*4+p.stat.ast*2.4+p.stat.stl*.25+p.stat.sav*.55+p.stat.on*.3;
const gameTable=()=>`<table><thead><tr><th>선수</th><th>골</th><th>유효/슛</th><th>도움</th><th>패스</th><th>가로채기</th><th>선방</th></tr></thead><tbody>${P.map(p=>{const s=p.stat;return `<tr class="t${p.team}"><td>${p.ch.n}</td><td>${s.pts}</td><td>${s.on}/${s.sh}</td><td>${s.ast}</td><td>${s.pas}</td><td>${s.stl}</td><td>${p.gk?s.sav:'-'}</td></tr>`}).join('')}</tbody></table>`;

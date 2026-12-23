'use strict';
/* 화면 흐름: 팀 보기(메뉴) · 경기 · 토너먼트 · 카메라 · 입력 */
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
try{const o=JSON.parse(localStorage.getItem('torque3x3')||'{}');for(const k in opt)if(typeof o[k]===typeof opt[k])opt[k]=o[k];if(o.cam)opt.cam=o.cam}catch{}
const fixTeams=()=>{if(!teamOf(opt.team))opt.team='dock';if(!teamOf(opt.opp)||opt.opp===opt.team)opt.opp=TEAMS.find(t=>t.id!==opt.team&&t.s!==teamOf(opt.team).s).id;if(!['ball','p0','p1','p2'].includes(opt.ctrl))opt.ctrl='ball'};fixTeams();opt.cam=opt.cam||'chase';
const save=()=>{try{localStorage.setItem('torque3x3',JSON.stringify(opt))}catch{}};
const cache={},fig=ch=>cache[ch.id]||(cache[ch.id]=ch.hm?person(ch):robot(ch));
let F=[],lineup=[],CUP=null;const orb={y:.0,p:.11,d:6.4,ty:0,tp:.11,td:6.4,x:0,h:1.02,tx:0,th:1.02};
function clearFigs(){for(const k in cache)scene.remove(cache[k].root)}
function place(f){f.cur=null;f.qp=f.pd=f.el=f.fa=null;if(!f.human)f.q.set(f.q0);f.key='';f.aF=f.aS=f.sx=f.sz=f.wF=0;scene.add(f.root);return f}
/* 네 팀을 한 화면에: 가로 화면은 한 줄, 세로 화면은 두 줄 */
const tall=()=>innerWidth<innerHeight,spot=k=>tall()?[[-1.12,1.12][k%2],k<2?3.7:6.1]:[(k-1.5)*2.52,5.2];
function setLineup(){clearFigs();lineup=TEAMS.flatMap((t,k)=>t.m.map((c,i)=>{const ch=CH.find(q=>q.id===c),p=mkPlayer(ch,0),[x,z]=spot(k),on=t.id===opt.team;Object.assign(p,{x:x+[-.68,0,.68][[1,0,2][i]]*(tall()?.82:1),z:z+[.0,-.28,-.42][i]+(on&&!tall()?.75:0),face:-x*.05,md:'menu',sel:1});return{p,k,f:place(fig(ch))}}))}

/* 카메라 */
const cP=V(0,3,14),cL=V(0,1.4,2),wP=V(),wL=V();let cF_=42;
function camera(dt){
  if(S.mode==='menu'){const k=1-exp(-6*dt);orb.y=lerp(orb.y,orb.ty,k);orb.p=lerp(orb.p,orb.tp,k);orb.d=lerp(orb.d,orb.td,k);orb.x=lerp(orb.x,orb.tx,k);orb.h=lerp(orb.h,orb.th,k);
    const ph=$('#panel').offsetHeight,H=innerHeight,vis=max(.3,1-ph/H),hw=tall()?2.15:5.2,need=hw/(cam.aspect*Math.tan(21*PI/180)),d=max(tall()?orb.d:4,need,(tall()?1.75:1.25)/(vis*Math.tan(21*PI/180)));
    cP.set(orb.x+sin(orb.y)*cos(orb.p)*d,orb.h+sin(orb.p)*d,5.3+cos(orb.y)*cos(orb.p)*d);cP.y=max(.25,cP.y);cL.set(orb.x,orb.h,5.3);cF_=42;cam.setViewOffset(innerWidth,H,0,ph/2-6,innerWidth,H)}
  else{if(cam.view&&cam.view.enabled)cam.clearViewOffset();const h=B.holder||B,c=S.ctrl||h,nar=cam.aspect<1,sl=S.slowT>0;
    if(opt.cam==='free'){orb.y=lerp(orb.y,orb.ty,1-exp(-10*dt));orb.p=lerp(orb.p,orb.tp,1-exp(-10*dt));orb.d=lerp(orb.d,orb.td,1-exp(-10*dt));wL.set(c.x,1.15,c.z);wP.set(c.x+sin(orb.y)*cos(orb.p)*orb.d,max(.3,1.15+sin(orb.p)*orb.d),c.z+cos(orb.y)*cos(orb.p)*orb.d)}
    else if(opt.cam==='tv'){wP.set(clamp(h.x*.35,-2.4,2.4),nar?6.6:5.4,nar?17:15.4);wL.set(clamp(h.x*.42,-2.6,2.6),1.2,2.8)}
    else{const fz=B.state==='held'?h.z:lerp(c.z,h.z,.5),fx_=lerp(c.x,h.x,.6),z=clamp(fz+(nar?8:6.3),8.9,nar?18:16.2);wP.set(fx_*.86,clamp(2.5+(z-8.9)*.16,2.5,3.8)+(nar?.9:0),z);wL.set(lerp(fx_,0,.42),lerp(1.15,2.05,clamp(1.15-fz/9)),lerp(fz,0,.55))}
    if(S.scorer&&S.scorer.st==='dunk'&&S.phase==='dead'&&opt.cam!=='free'){wP.set(2.3,1.5,4.3);wL.set(0,2.35,0)}
    const k=S.phase==='dead'?4.6:opt.cam==='chase'?4.2:3.2;cP.lerp(wP,1-exp(-k*dt));cL.lerp(wL,1-exp(-(k+1)*dt));cF_=damp(cF_,(nar?58:46)+(c.spr?3:0),4,dt)}
  cam.position.copy(cP);if(!calm&&S.shake>0&&S.mode==='play'){const a=S.shake*.09;cam.position.x+=(R()-.5)*a;cam.position.y+=(R()-.5)*a}
  if(cam.fov!==cF_){cam.fov=cF_;cam.updateProjectionMatrix()}cam.lookAt(cL)}

/* 그리기 */
const h1=V(),h2=V(),bOff=V(),bShow=V();let wasHeld=null;
function ballView(dt){const p=B.holder,i=P.indexOf(p);let held=null;
  if(p&&F[i]){const f=F[i];handW(f,1,h1);handW(f,0,h2);const gap=h1.distanceTo(h2),one=p.st==='layup'&&p.t>.24||p.st==='dunk'&&p.dv!==1;
    if(p.st==='move'||p.st==='drib'){const h=p.hs>0?h2:h1,w=p.st==='move'?.9:.35;held=h1.clone().set(lerp(B.x,h.x,w),B.y,lerp(B.z,h.z,w));if(p.st==='move'&&B.y>h.y-BR*1.05)held.y=h.y-BR*1.02}
    else if(one){held=h1.clone();held.y+=BR*.72;held.x+=sin(p.face)*BR*.35;held.z+=cos(p.face)*BR*.35}
    else{held=gap<.62?h1.clone().add(h2).multiplyScalar(.5):h1.clone();held.x+=sin(p.face)*BR*.25;held.z+=cos(p.face)*BR*.25;if(p.st==='shoot')held.y+=BR*.45}}
  const raw=V(B.x,B.y,B.z),cur=held||raw,key=held?(p.st==='move'||p.st==='drib'?'d':'h')+i:'f'+B.state;
  if(key!==wasHeld){if(wasHeld!==null&&!(B.state==='dead'&&wasHeld==='fshot'))bOff.copy(bShow).sub(cur);if(bOff.length()>1.6)bOff.set(0,0,0);wasHeld=key}bOff.multiplyScalar(exp(-13*dt));bShow.copy(cur).add(bOff);bShow.y=max(BR,bShow.y);ball.position.copy(bShow);
  const v=hypot(B.vx,B.vz);ball.rotation.x+=(held?5:B.state==='pass'?16:-8-v)*dt;ball.rotation.z+=dt*.6}
function draw(dt){
  const sd=dt*S.slow;let all;
  if(S.mode==='menu'){S.t+=dt;for(const q of lineup)animate(q.p,q.f,dt);all=lineup.map(q=>[q.p,q.f]);const on=lineup.find(q=>q.p.ch.id===teamOf(opt.team).m[0]).p;ball.position.set(on.x+.36,BR,on.z+.3);ring.visible=true;ring.position.set(spot(TEAMS.indexOf(teamOf(opt.team)))[0],.014,on.z-.2);ring.scale.set(tall()?1.9:2.5,1.5,1);tri.visible=land.visible=false}
  else{P.forEach((p,i)=>animate(p,F[i],sd));all=P.map((p,i)=>[p,F[i]]);ballView(sd);
    net.scale.y=1+sin(S.net*14)*.3*S.net;net.rotation.z=sin(S.net*11)*.12*S.net;net.rotation.x=sin(S.net*9)*.08*S.net;
    const c=S.ctrl;ring.visible=tri.visible=!!c&&S.phase!=='over';if(c){ring.position.set(c.x,.014,c.z);ring.scale.setScalar(S.hypeT>0?1.15+sin(S.t*9)*.1:1);tri.position.set(c.x,c.y+c.ch.h+.3+sin(S.t*5)*.03,c.z);tri.rotation.y=S.t*2}
    land.visible=B.state==='loose'&&B.y>1.1&&S.phase==='live';if(land.visible){const w=predict(1.6);land.position.set(w.x,.015,w.z);land.scale.setScalar(1+w.t*.7)}}
  // 발·공 접지 그림자
  let k=0;for(const[p,f]of all)for(const q of f.feet){h1.set(...q);f.root.localToWorld(h1);const e=blobs[k++],a=clamp(1-(h1.y-(f.human?f.ah:f.R.ah)*f.k)*2.2);e.position.set(h1.x+sin(p.face)*.04,.011,h1.z+cos(p.face)*.04);e.rotation.z=p.face;e.scale.set(.3,.42,1);e.material.opacity=.62*a}
  for(let j=k;j<24;j++)blobs[j].material.opacity=0;
  const e=blobs[24];e.position.set(ball.position.x,.011,ball.position.z);e.scale.setScalar(.34);e.material.opacity=.55*clamp(1-ball.position.y*.8);
  fxStep(dt);camera(dt);present()}

/* 화면 정보 */
const touch=matchMedia('(pointer:coarse)').matches;if(touch)document.body.classList.add('touch');
const toastEl=$('#toast'),cutEl=$('#cut');
fx.toast=(s,t,sm)=>{if(!s||S.mode!=='play')return;toastEl.textContent=s;toastEl.className=sm?'sm':'';void toastEl.offsetWidth;toastEl.classList.add('on')};
fx.cut=(p,s)=>{if(S.mode!=='play')return;cutEl.className='t'+p.team;cutEl.children[0].textContent=p.ch.mk+' '+p.ch.n;cutEl.children[1].textContent=s;void cutEl.offsetWidth;cutEl.classList.add('on');if(!calm)S.slowT=.5};
const ACT=[['hype','W','U'],['spec','Space','Space'],['sprint','Shift','Shift'],['act','A','J'],['pass','S','K'],['shoot','D','L']];
$('#acts').innerHTML=ACT.map(a=>`<button data-a="${a[0]}" class="${a[0]==='shoot'?'main':''}" tabindex="-1"><kbd></kbd><span></span></button>`).join('');
const btn=Object.fromEntries([...document.querySelectorAll('#acts button')].map(b=>[b.dataset.a,b])),last={},put_=(k,el,v)=>{if(last[k]!==v){last[k]=v;el.textContent=v}},_s=V();
function hud(){if(S.mode!=='play')return;const c=S.ctrl,has=B.holder===c,off=S.poss===0,w=opt.keys==='wasd';
  put_('s0',$('#s0'),S.score[0]);put_('s1',$('#s1'),S.score[1]);const t=Math.ceil(S.clock);put_('ck',$('#clock'),S.ot?'연장':(t/60|0)+':'+String(t%60).padStart(2,'0'));const sh=max(0,Math.ceil(S.shot));put_('sh',$('#shot'),sh);$('#shot').classList.toggle('hot',sh<=5);
  put_('mn',$('#mname'),c.ch.n);put_('mp',$('#mpos'),c.ch.mk+' · '+c.ch.pos);$('#stam i').style.transform=`scaleX(${c.stam})`;$('#hype i').style.transform=`scaleX(${S.hypeT>0?S.hypeT/9:S.hype})`;
  const name={hype:'기세',spec:'돌파',sprint:'질주',act:off?'페이크':'스틸',pass:has?'패스':opt.ctrl!=='ball'?(off?'패스 요청':'패스'):'선수 전환',shoot:has?'슛':B.state==='held'&&!off?'블록':'리바운드'};
  for(const a of ACT){put_('k'+a[0],btn[a[0]].firstChild,a[w?2:1]);put_('l'+a[0],btn[a[0]].lastChild,name[a[0]])}
  btn.hype.classList.toggle('off',S.hype<1);btn.spec.classList.toggle('off',!has);btn.act.classList.toggle('off',off&&!has);
  let tip='';if(S.phase==='live'){if(off&&!S.cleared)tip='공을 3점 라인 밖으로 빼 주세요';else if(B.state==='loose')tip='흰 원으로 가서 점프하면 리바운드';else if(has&&S.t<18)tip=touch?'슛을 누르고 있다가 막대의 초록 칸에서 떼세요':`${w?'L':'D'}를 누르고 있다가 막대의 초록 칸에서 떼세요`;else if(has&&S.t<32)tip='질주하면서 패스하면 골밑 센터에게 앨리웁';else if(S.hype>=1)tip='기세가 가득 찼습니다'}
  put_('tip',$('#tip'),tip);$('#tip').hidden=!tip;
  const m=$('#meter'),on=c.st==='shoot'&&has;m.hidden=!on;if(on){_s.set(c.x,c.y+c.ch.h*.62,c.z).project(cam);m.style.transform=`translate(${(_s.x*.5+.5)*innerWidth+58}px,${(-_s.y*.5+.5)*innerHeight-54}px)`;m.querySelector('i').style.height=clamp(c.t/SHOTMAX)*100+'%';const u=m.querySelector('u');u.style.bottom=(IDEAL-.045)/SHOTMAX*100+'%';u.style.height=.09/SHOTMAX*100+'%'}}

/* 입력 */
const down=new Set,MAP={arrow:{KeyD:'shoot',KeyS:'pass',KeyA:'act',KeyW:'hype',Space:'spec'},wasd:{KeyL:'shoot',KeyK:'pass',KeyJ:'act',KeyU:'hype',Space:'spec'}};let stickV=null;const IN={x:0,y:0};
function axes(){const h=(...k)=>k.some(c=>down.has(c)),w=opt.keys==='wasd';IN.x=(h('ArrowRight')||w&&h('KeyD')?1:0)-(h('ArrowLeft')||w&&h('KeyA')?1:0);IN.y=(h('ArrowDown')||w&&h('KeyS')?1:0)-(h('ArrowUp')||w&&h('KeyW')?1:0);KEY.sprint=h('ShiftLeft','ShiftRight','tSprint');if(stickV){IN.x=stickV[0];IN.y=stickV[1];KEY.sprint=KEY.sprint||hypot(...stickV)>.97}}
function aim(){const dx=cL.x-cP.x,dz=cL.z-cP.z,l=hypot(dx,dz)||1,fxx=dx/l,fz=dz/l;KEY.mx=-fz*IN.x-fxx*IN.y;KEY.mz=fxx*IN.x-fz*IN.y}
const press=a=>{KEY.q[a]=S.t;if(a==='shoot')delete KEY.q.up;btn[a]?.classList.add('dn')},lift=a=>{if(a==='shoot')KEY.q.up=S.t;btn[a]?.classList.remove('dn')};
const CAMS=[['chase','추격'],['tv','중계'],['free','자유']];
function nextCam(){const i=(CAMS.findIndex(c=>c[0]===opt.cam)+1)%3;opt.cam=CAMS[i][0];if(opt.cam==='free'){orb.y=orb.ty=0;orb.tp=orb.p=.28;orb.td=orb.d=6.5}$('#b-cam').textContent='시점 '+CAMS[i][1];save();fx.toast(opt.cam==='free'?'화면을 끌어서 돌려 보세요':CAMS[i][1]+' 시점',0,true)}
addEventListener('keydown',e=>{if(S.mode!=='play'||!$('#sheet').hidden){if(e.code==='Escape'&&paused)pause(false);return}
  if(/^(Arrow|Space|Shift)/.test(e.code))e.preventDefault();if(e.repeat)return;if(e.code==='Escape'||e.code==='KeyP')return pause(true);if(e.code==='KeyM')return snd();if(e.code==='KeyC')return nextCam();down.add(e.code);axes();const a=MAP[opt.keys][e.code];if(a)press(a)});
addEventListener('keyup',e=>{down.delete(e.code);axes();const a=MAP[opt.keys][e.code];if(a&&S.mode==='play')lift(a)});
addEventListener('blur',()=>{down.clear();axes();if(S.mode==='play'&&S.phase!=='over'&&$('#sheet').hidden&&!window.GAME.test)pause(true)});
for(const b of Object.values(btn)){const a=b.dataset.a;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(a==='sprint'){down.add('tSprint');axes()}else press(a)});for(const n of['pointerup','pointercancel'])b.addEventListener(n,()=>{if(a==='sprint'){down.delete('tSprint');axes()}else lift(a)})}
{const st=$('#stick'),n=st.firstElementChild,mv=e=>{const r=st.getBoundingClientRect(),k=r.width/2;let x=(e.clientX-r.left-k)/k*1.4,y=(e.clientY-r.top-k)/k*1.4;const l=hypot(x,y);if(l>1){x/=l;y/=l}stickV=[x,y];n.style.transform=`translate(${x*36}px,${y*36}px)`;axes()};
 st.addEventListener('pointerdown',e=>{st.setPointerCapture(e.pointerId);mv(e)});st.addEventListener('pointermove',e=>{if(stickV)mv(e)});for(const k of['pointerup','pointercancel'])st.addEventListener(k,()=>{stickV=null;n.style.transform='';axes()})}
{const v=$('#view');let d=null,moved=0;v.addEventListener('pointerdown',e=>{moved=0;d=[e.clientX,e.clientY];v.setPointerCapture(e.pointerId)});v.addEventListener('pointermove',e=>{if(!d||S.mode==='play'&&opt.cam!=='free')return;moved+=abs(e.clientX-d[0])+abs(e.clientY-d[1]);orb.ty-=(e.clientX-d[0])*.007;orb.tp=clamp(orb.tp+(e.clientY-d[1])*.005,-.05,1.25);d=[e.clientX,e.clientY]});v.addEventListener('click',e=>{if(S.mode!=='menu'||moved>8)return;let best=0,bd=1e9;for(const q of lineup){h1.set(q.p.x,1.2,q.p.z).project(cam);const g=hypot((h1.x*.5+.5)*innerWidth-e.clientX,((-h1.y*.5+.5)*innerHeight-e.clientY)*.6);if(g<bd){bd=g;best=q.k}}chooseTeam(TEAMS[best].id)});for(const k of['pointerup','pointercancel'])v.addEventListener(k,()=>d=null);v.addEventListener('wheel',e=>{e.preventDefault();orb.td=clamp(orb.td*(1+e.deltaY*.001),1.6,14)},{passive:false})}
function snd(){mute=!mute;$('#b-snd').textContent=mute?'소리 켜기':'소리 끄기'}
$('#b-snd').onclick=e=>{snd();e.currentTarget.blur()};$('#b-cam').onclick=e=>{nextCam();e.currentTarget.blur()};$('#b-pause').onclick=()=>pause(true);

/* 메뉴 · 결과 */
let paused=false;const sheet=$('#sheet'),box=sheet.firstElementChild,nmOf=id=>teamOf(id).n;
const OPT={cup:[['한 경기',0],['4강 토너먼트',1]],opp:null,ctrl:null,diff:[['동네',0],['구 대표',1],['전설',2]],sky:[['아레나','match'],['쇼타임','show'],['해안 거리','coast'],['도심 야경','city']],len:[['2분',120],['3분',180],['5분',300]],keys:[['방향키+ASD','arrow'],['WASD+JKL','wasd']]};
const choices=k=>k==='opp'?TEAMS.filter(t=>t.id!==opt.team).map(t=>[t.n,t.id]):k==='ctrl'?[['공 따라 전환','ball'],...teamOf(opt.team).m.map((i,n)=>[CH.find(c=>c.id===i).n+'만','p'+n])]:OPT[k];
function pause(on){if(on===paused||S.phase==='over')return;paused=on;sheet.hidden=!on;if(on){const k=ACT.map(a=>a[opt.keys==='wasd'?2:1]);
  box.innerHTML=`<h2>일시정지</h2><dl><dt>${opt.keys==='wasd'?'WASD':'방향키'}</dt><dd>이동. ${k[2]}를 함께 누르면 질주</dd><dt>${k[5]}</dt><dd>누르고 있다가 떼면 슛. 달리면서 골밑이면 레이업·덩크. 수비는 블록·리바운드</dd><dt>${k[4]}</dt><dd>방향을 잡고 패스. 질주 중이면 앨리웁. 수비는 선수 전환</dd><dt>${k[3]}</dt><dd>공격은 슛 페이크, 수비는 스틸</dd><dt>${k[1]}</dt><dd>크로스오버. 연속으로 누르면 스핀, 뒤로 누르면 스텝백</dd><dt>${k[0]}</dt><dd>기세가 차면 9초 동안 능력 상승</dd><dt>C</dt><dd>시점 바꾸기</dd></dl><div class="btns"><button class="p" id="r-go">계속하기</button><button id="r-out">${CUP?'토너먼트 그만두기':'팀 고르기로'}</button></div>`;$('#r-go').onclick=()=>pause(false);$('#r-out').onclick=toMenu;$('#r-go').focus()}}
/* 4강: 내 경기는 직접, 반대편 준결승은 시뮬레이션 */
function newCup(){const o=TEAMS.map(t=>t.id).filter(i=>i!==opt.team).sort(()=>R()-.5);CUP={r:0,semi:[{a:opt.team,b:o[0]},{a:o[1],b:o[2]}],fin:null}}
const cupRow=(t,g)=>`<tr><td>${t}</td><td${g&&g.win===g.a?' class="w"':''}>${g?nmOf(g.a):'-'}</td><td>${g&&g.score?g.score.join(' : '):'대'}</td><td${g&&g.win===g.b?' class="w"':''}>${g?nmOf(g.b):'-'}</td></tr>`;
const cupTable=()=>`<table class="cup"><tbody>${cupRow('준결승',CUP.semi[0])}${cupRow('준결승',CUP.semi[1])}${CUP.fin?cupRow('결승',CUP.fin):''}</tbody></table>`;
fx.over=()=>setTimeout(()=>{if(S.phase!=='over'||S.mode!=='play')return;const sc=S.score.slice(),w=sc[0]>sc[1],val=p=>p.stat.pts+p.stat.reb*.8+p.stat.ast+p.stat.stl*1.4+p.stat.blk*1.4,mv=P.filter(p=>p.team===(w?0:1)).sort((a,b)=>val(b)-val(a))[0];
  const tab=`<table><thead><tr><th>선수</th><th>득점</th><th>야투</th><th>리바운드</th><th>도움</th><th>스틸</th><th>블록</th></tr></thead><tbody>${P.map(p=>{const s=p.stat;return `<tr class="t${p.team}"><td>${p.ch.n}</td><td>${s.pts}</td><td>${s.fgm}/${s.fga}</td><td>${s.reb}</td><td>${s.ast}</td><td>${s.stl}</td><td>${s.blk}</td></tr>`}).join('')}</tbody></table>`;
  let head=w?'이겼습니다':'졌습니다',go='한 판 더',next=()=>play(),cup='';
  if(CUP){const g=CUP.r?CUP.fin:CUP.semi[0];Object.assign(g,{score:sc,win:w?g.a:g.b});if(!CUP.r)Object.assign(CUP.semi[1],autoGame(CUP.semi[1].a,CUP.semi[1].b));
    if(!CUP.r&&w){CUP.fin={a:opt.team,b:CUP.semi[1].win};head='결승 진출';go='결승 시작';next=()=>{CUP.r=1;play()}}
    else{if(!CUP.r)CUP.fin=autoGame(CUP.semi[0].win,CUP.semi[1].win);head=CUP.r&&w?'우승':CUP.r?'준우승':'4강 탈락';go='다시 도전';next=()=>{newCup();play()}}cup=cupTable()}
  box.innerHTML=`<h2>${head} ${sc[0]} : ${sc[1]}</h2><p>최우수 선수는 ${mv.ch.mk} ${mv.ch.n}입니다.</p>${cup}${tab}<div class="btns"><button class="p" id="r-re">${go}</button><button id="r-out">팀 고르기로</button></div>`;sheet.hidden=false;$('#r-re').onclick=next;$('#r-out').onclick=toMenu},1500);
function play(){audio();AC?.resume?.();paused=false;sheet.hidden=true;$('#menu').hidden=true;$('#hud').hidden=false;document.activeElement?.blur();KEY.q={};down.clear();axes();save();S.t=0;S.slowT=0;
  const b=CUP?(CUP.r?CUP.fin.b:CUP.semi[0].b):opt.opp;newGame(opt.team,b,'play',opt.ctrl==='ball'?0:+opt.ctrl[1]);S.teams.forEach((t,i)=>document.body.style.setProperty('--c'+i,t.c));$('#n0').textContent=S.teams[0].n;$('#n1').textContent=S.teams[1].n;
  clearFigs();F=P.map(p=>place(fig(p.ch)));cP.set(0,3.4,16.5);cL.set(0,1.6,3);wasHeld=null;bOff.set(0,0,0);$('#b-cam').textContent='시점 '+CAMS.find(c=>c[0]===opt.cam)[1];if(opt.cam==='free'){orb.ty=0;orb.tp=.28;orb.td=6.5}fx.sound('whistle');if(CUP)fx.toast(CUP.r?'결승':'준결승',0)}
function toMenu(){CUP=null;paused=false;sheet.hidden=true;$('#menu').hidden=false;$('#hud').hidden=true;S.mode='menu';S.phase='live';S.shake=0;Object.assign(orb,{ty:0,tp:.11,td:6.4,th:1.02});orb.tx=orb.x=0;orb.tp=orb.p=tall()?.3:.11;setLineup();roster()}
function roster(){$('#roster').innerHTML=TEAMS.map(t=>`<button data-c="${t.id}" aria-pressed="${opt.team===t.id}" style="--t:${t.c}"><small>${t.s}</small><b>${t.n}</b><span>${t.m.map(i=>CH.find(c=>c.id===i).n).join(' · ')}</span></button>`).join('');$('#go').textContent=opt.cup?'토너먼트 시작':'경기 시작';$('#pickmsg').textContent=opt.cup?'준결승 상대는 추첨입니다':`${nmOf(opt.team)} 대 ${nmOf(opt.opp)}`;$('#o-opp').parentElement.hidden=!!opt.cup}
function chooseTeam(id){const old=opt.team;opt.team=id;if(opt.opp===id)opt.opp=old!==id?old:'';fixTeams();setLineup();segs();roster();save()}
$('#roster').onclick=e=>{const b=e.target.closest('button');if(b){chooseTeam(b.dataset.c);$(`[data-c=${b.dataset.c}]`).focus()}};
function segs(){for(const k in OPT){const el=$('#o-'+k),c=choices(k);el.innerHTML=c.map(([n,v],i)=>`<button data-i="${i}" aria-pressed="${opt[k]===v}">${n}</button>`).join('');el.onclick=e=>{const b=e.target.closest('button');if(!b)return;opt[k]=c[b.dataset.i][1];if(k==='sky')setSky(opt.sky);save();segs();roster();el.children[b.dataset.i].focus()}}}
$('#go').onclick=()=>{if(opt.cup)newCup();else CUP=null;play()};

/* 반복 */
let prev=0,acc=0,ft=16,fn=0;
function frame(now){requestAnimationFrame(frame);if(window.GAME.test)return;const raw=now-prev,dt=min(.05,raw/1000||0);prev=now;if(paused||document.hidden)return;
  if(raw<200){ft=lerp(ft,raw,.04);if(++fn>110&&ft>27&&Q.level>0){Q.level--;fn=0;ft=16;refl.on.value=Q.level>0?1:0;size()}}
  if(S.mode==='play'){if(S.stop>0){S.stop-=dt}else{S.slowT=max(0,(S.slowT||0)-dt);S.slow=S.slowT>0?.42:1;aim();acc+=dt*S.slow;while(acc>=1/60){step(1/60);acc-=1/60}}draw(S.stop>0?0:dt);hud()}else draw(dt)}
function boot(){initStage($('#view'));size();setSky(SKY[opt.sky]?opt.sky:(opt.sky='coast'));addEventListener('resize',()=>{size();if(S.mode==='menu')toMenu()});segs();toMenu();$('#load').hidden=true;Object.assign(window.GAME,{ready:true});requestAnimationFrame(frame)}
window.GAME={test:!!window.STILL,S,B,get P(){return P},get F(){return F},get CUP(){return CUP},step,draw,hud,play,opt,KEY,newGame,autoGame,setSky,size,orb,Q,refl,toMenu,aim,camera,cP,cL,lineup:()=>lineup};
(async()=>{const bar=$('#load i'),tx=$('#load span'),ALL=15.35e6;let got=0;const add=n=>{got+=n;bar.style.transform=`scaleX(${min(1,got/ALL)})`;tx.textContent=`선수 모델 받는 중 ${(got/1e6).toFixed(1)} MB`};
  try{await Promise.all([loadRobots(add),loadPeople(add),Promise.race([Promise.all(['700 40px "IBM Plex Sans KR"','700 40px "Saira Condensed"'].map(f=>document.fonts.load(f,'토크TORQUE0'))),new Promise(r=>setTimeout(r,2500))]).catch(()=>{})]);
  tx.textContent='코트 준비 중';await new Promise(r=>setTimeout(r,30));boot()}catch(e){tx.textContent='불러오지 못했습니다. 새로고침해 주세요.';console.error(e)}})();

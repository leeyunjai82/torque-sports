'use strict';
/* 자세 생성: CMU 모션캡처 클립 + 절차적 동작을 관성 블렌딩으로 이어 붙임 */
let MO,MK;
const _smp={};
function sample(F,x,wrap){const n=F.length,i=floor(x),t=x-i,a=F[wrap?((i%n)+n)%n:clamp(i,0,n-1)],b=F[wrap?((i+1)%n+n)%n:clamp(i+1,0,n-1)],o=new Array(MK.length);for(let k=0;k<o.length;k++)o[k]=a[k]+(b[k]-a[k])*t;return o}
const loopAt=(n,ph)=>sample(MO.c[n].f,ph*MO.c[n].f.length,true),clipAt=(n,t)=>{const c=MO.c[n];return sample(c.f,clamp(t/c.T)*(c.f.length-1),false)};
function put(o,s,w,stride,skip){for(let i=0;i<MK.length;i++){const k=MK[i];if(skip&&skip.test(k))continue;let v=s[i];if(stride!==1&&(k==='lfz'||k==='rfz'))v*=stride;o[k]=lerp(o[k],v,w)}}
const V_=0;
/* 자세 값: 골반 이동·회전, 상체, 양손, 양발, 머리, 손목 */
const K_=['hx','hy','hz','hp','hr','hw','lx','ty','rz','lhx','lhy','lhz','rhx','rhy','rhz','lfx','lfy','lfz','lfp','rfx','rfy','rfz','rfp','nx','ny','wl','wr','lfw','rfw','lex','ley','lez','rex','rey','rez','lkx','lky','lkz','rkx','rky','rkz'],KN=K_.length,Kx=Object.fromEntries(K_.map((k,i)=>[k,i]));
let mode=p=>{if(p.st!=='move')return p.st+(p.mv&&p.st==='drib'?p.mv:'')+(p.st==='shoot'&&B.holder!==p?'f':'')+(p.st==='dunk'&&B.holder!==p&&!(p.oop&&p.t<OT)?'h':'');
  if(S.phase==='dead'&&S.pt>.25||S.phase==='over')return S.phase+(p.team===(S.phase==='dead'?S.lastTeam:S.score[0]>S.score[1]?0:1)?'W':'L');
  return B.holder===p?'ball':S.poss!==p.team&&S.phase==='live'&&!p.spr?'def':'free'};
function pose(p,f,dt,md){
  const k_=1-exp(-9*dt);f.sx=(f.sx||0)+(p.vx-(f.sx||0))*k_;f.sz=(f.sz||0)+(p.vz-(f.sz||0))*k_;const sF=sin(p.face),cF=cos(p.face),v=hypot(f.sx,f.sz)/p.scale,fw=(f.sx*sF+f.sz*cF)/p.scale,sd=(f.sx*cF-f.sz*sF)/p.scale,A=ease((v-.45)/1.2),t=p.t,h=p.hs,wide=md==='def'?.27:md==='ball'?.19:.12;
  const o={hx:0,hy:-.015,hz:0,hp:0,hr:0,hw:0,lx:.04,ty:0,rz:0,lhx:.27,lhy:.82,lhz:.07,rhx:-.27,rhy:.82,rhz:.07,lfx:wide,lfy:0,lfz:.03,lfp:0,rfx:-wide,rfy:0,rfz:-.03,rfp:0,nx:0,ny:0,wl:.1,wr:.1,lfw:.16,rfw:-.16,lex:.5,ley:-.5,lez:-.6,rex:-.5,rey:-.5,rez:-.6,lkx:.18,lky:0,lkz:1,rkx:-.18,rky:0,rkz:1},Set=q=>Object.assign(o,q);
  const crouch=md==='def'?.17:md==='ball'?.12:.03;
  /* 걸음: 디딘 발은 이동 속도만큼 정확히 뒤로 흘려 미끄러짐을 없앰 */
  f.wF=damp(f.wF||0,v>.5&&fw/v>.55&&md!=='def'?1:0,8,dt);const fwd_=f.wF>.02,wr_=ease((v-1.7)/2.4);
  const cv=fwd_?lerp(MO.c.walkb.v,MO.c.run.v,wr_):0,cT=lerp(MO.c.walkb.T,.625,wr_),rate=cv?clamp(v/cv,.8,1.5):1;
  const TT=cv?cT/rate:lerp(.82,.52,clamp(v/6.5)),st=lerp(.6,.35,clamp(v/6.5));f.ph=(f.ph+dt/TT)%1;
  const R_=v*st*TT/2,dx=v>.01?sd/v:0,dz=v>.01?fw/v:1,nar=lerp(wide,md==='def'?.2:.065,A*clamp(v/5));
  for(const[s,F]of[[1,'l'],[-1,'r']]){const u=(f.ph+(s>0?0:.5))%1;let k,y=0,pt;
    if(u<st){const q=u/st;k=1-2*q;pt=q<.2?-.25*(1-q*5)*clamp(v/5):q>.6?(q-.6)*1.6:0;y=q>.6?(q-.6)*.16:0}
    else{const q=(u-st)/(1-st),e=ease(q);k=-1+2*e;y=sin(q*PI)*(.07+.05*v)*(1.35-.7*q)+.064*(1-q);pt=lerp(1.05,-.3,q)*clamp(v/4,.3,1)}
    o[F+'fx']=lerp(o[F+'fx'],s*nar+dx*k*R_,A);o[F+'fz']=lerp(o[F+'fz'],dz*k*R_+(fw>0?.02*v:0)-.02,A);o[F+'fy']=y*A;o[F+'fp']=pt*A*(fw<-.5?-.4:1)}
  const w2=2*PI*f.ph,sw=sin(w2+PI*(.5-st))*A,bob=cos(2*w2-PI*2*st)*.028*A,br=sin(S.t*2.1+p.ch.h*40);
  Set({hy:-crouch-.045*A-bob+br*.004*(1-A),hx:sin(w2)*.012*A,hr:sin(w2+PI*(.5-st))*.045*A,hw:-sw*.2,ty:sw*.42,lx:.04+clamp(fw,-3,7)*.026+crouch*.5,rz:-sd*.015});
  const run=clamp(v/5)*A,amp=.12+.05*v;
  Set({lhx:lerp(.27,.235,run)-max(0,-sw)*.09,lhy:lerp(.82,1.1,run)+max(0,-sw)*.2*run+br*.006,lhz:lerp(.07,.05,run)-sw*amp,rhx:-lerp(.27,.235,run)+max(0,sw)*.09,rhy:lerp(.82,1.1,run)+max(0,sw)*.2*run+br*.006,rhz:lerp(.07,.05,run)+sw*amp});
  o.nx=-o.lx*.7+.02;
  if(md==='free'&&A<.5){const q=sin(S.t*.7+p.ch.h*30)*.03;o.hx+=q;o.hr+=q*.8}
  if(md==='def')Set({lhx:.43,lhy:1.02,lhz:.42,rhx:-.4,rhy:1.14,rhz:.42,wl:-.5,wr:-.7,lx:.2,nx:0});
  const bl=[(B.x-p.x)*cF-(B.z-p.z)*sF,B.y-p.y,(B.x-p.x)*sF+(B.z-p.z)*cF].map(q=>q/p.scale),H=h>0?'l':'r',O=h>0?'r':'l',on=(K,x,y,z)=>{o[K+'hx']=x;o[K+'hy']=y;o[K+'hz']=z};
  const HB=.122,grab=()=>{on('r',bl[0]-HB,bl[1]-.01,bl[2]-.01);on('l',bl[0]+HB,bl[1]-.01,bl[2]-.01)},one=()=>{let n=palm(p,md,-1)[0];const l=hypot(...n);on('r',bl[0]-n[0]/l*HB,bl[1]-n[1]/l*HB,bl[2]-n[2]/l*HB)},
    carry=(y,z)=>{const w=twoHand(p);one();const r=[o.rhx,o.rhy,o.rhz];on('l',lerp(.36,bl[0]+HB,w),lerp(y,bl[1]-.01,w),lerp(z,bl[2]-.01,w));on('r',lerp(r[0],bl[0]-HB,w),lerp(r[1],bl[1]-.01,w),lerp(r[2],bl[2]-.01,w))};
  if(md==='ball'){on(H,bl[0]*1.02,clamp(bl[1]+.13,.72,1.16),bl[2]-.02);o['w'+H]=.55-clamp(bl[1])*.5;on(O,h*-.4,1.1-abs(sw)*.05,.3-h*sw*.1);o.lx+=.07;o.nx=-o.lx*.85;o.ty+=h*-.14}
  if(cv){const st_=v/(cv*rate),k=A*f.wF,W=loopAt('walkb',f.ph),N=loopAt(md==='ball'?'runb':'run',f.ph);for(let i=0;i<MK.length;i++)W[i]=lerp(W[i],N[i],wr_);
    const ar=ease((v-2)/3)*.8;put(o,W,k,st_,/^[lr]h|^[lr]e|^lx$|^hp$|^nx$|^ny$/);const g=n=>W[MK.indexOf(n)];o.lx=lerp(o.lx,.06+(g('lx')+g('hp'))*.42,k);o.hp=0;
    for(const q of['lhx','lhy','lhz','rhx','rhy','rhz'])o[q]=lerp(o[q],g(q),k*ar)
    if(md==='free')o.hy=lerp(o.hy,-.022-bob*.6,k*(1-wr_)*.85)}
  if(md==='ball'){on(H,bl[0]*1.02,clamp(bl[1]+.13,.7,1.2),bl[2]-.02);o['w'+H]=.55-clamp(bl[1])*.5}
  if(p.land>0){const q=sin(p.land/.2*PI);o.hy-=.16*q;o.lx+=.16*q}
  switch(p.st){
  case'shoot':{const g=ease(t/.12)*(1-ease((t-.12)/.12)),u=ease((t-LIFT)/.2),fo=md==='shootf',dn=clamp((p.t-.72)/.25);
    Set({hy:-.24*g+.02*u,hz:-.04*g,lx:.3*g-.07*u+(fo?.04:0),ty:-.16*u,nx:-.24*g-.12*u,hw:0,hr:0,rz:0,hx:0});
    if(p.y<=.01)Set({lfx:.13,lfy:u*.02,lfz:.02,lfp:u*.5,rfx:-.12,rfy:u*.02,rfz:.1,rfp:u*.5});else Set({lfx:.11,lfy:.0,lfz:-.12*u,lfp:.95*(1-dn),rfx:-.1,rfy:-.01,rfz:-.02,rfp:.85*(1-dn)});
    if(!fo){one();on('l',bl[0]+HB,bl[1],bl[2]);o.wr=-1.1;o.wl=-.3}else{const q=ease(t-.62>0?(t-.62)*4:0);on('r',-.06,lerp(2.13,1.3,q),lerp(.36,.32,q));o.wr=lerp(1.25,.3,q);on('l',.16,lerp(1.92,1.15,q),.3)}break}
  case'fake':grab();Set({hy:-.2+.12*sin(clamp(t/.5)*PI),lx:.2,nx:-.25});break;
  case'layup':{const u=ease(t/.2);if(B.holder===p){carry(lerp(1.1,1.45,u),.3);o.wr=-.9}else{on('r',-.1,2.12,.34);o.wr=.7;on('l',.34,1.4,.3)}
    Set({hy:.02,lx:-.04,ty:.3,rz:.1,nx:-.35,lfx:.1,lfy:lerp(0,-.02,u),lfz:-.3*u,lfp:.95,rfx:-.12,rfy:.42*u,rfz:.16*u,rfp:.45});if(p.t>.55)Set({rfy:.05,rfz:.04,lfz:-.05,lfp:.3,rfp:.2});break}
  case'dunk':{const TT_=p.oop?OT:DT,a=clamp((t-(p.oop?.3:0))/(TT_-(p.oop?.3:0))),u=ease(a*2.4),c=ease((a-.7)*3.6),hang=md==='dunkh';
    if(p.oop&&t<.3)break;
    if(!hang){if(p.dv===1||p.oop&&B.holder!==p){if(B.holder===p)grab();else{on('r',-.1,2.0,.2);on('l',.14,2.0,.22)}}else{carry(lerp(1.2,1.55,u)-c*.35,lerp(.3,.36,u));o.wr=lerp(-.4,.9,c)}
      Set({hy:0,lx:-.2*u+.62*c,ty:(p.dv===0||p.dv===3?-.55*u:-.25*u)*(1-c),nx:-.25-.1*c,rz:0,hp:-.12*u+.3*c,lfx:.15,lfy:.5*u-.1*c,lfz:lerp(0,.16,u)-.3*c,lfp:.85,rfx:-.16,rfy:.18*u,rfz:-.34*u,rfp:1.2,hw:p.dv===3?-2*PI*ease(a)+(a>=1?2*PI:0):0});if(p.dv===3&&a>=.999)o.hw=0}
    else{const q=S.hang?S.hang/.42:0,s=sin((1-q)*PI*1.4)*q;on('r',-.10,1.92,.42);if(p.dv===1)on('l',.12,1.92,.42);else on('l',.36,1.05,.2);
      if(q)Set({hy:-.03,lx:.12,hp:-.32*s,nx:-.2,lfx:.14,lfy:.3,lfz:.3*s-.12,lfp:.8,rfx:-.14,rfy:.18,rfz:.4*s-.05,rfp:.9,wr:1.3});else{on('r',-.3,1.25,.28);on('l',.32,1.2,.2);Set({hy:-.02,lx:.1,lfy:.02,lfz:.05,lfp:.35,rfy:.0,rfz:-.1,rfp:.5})}}break}
  case'jump':{const u=ease(t/.14),q=clamp((t-.2)/.18);
    if(B.holder===p){grab();o.lx=.12}else if(p.why==='blk'){on('r',lerp(-.24,-.08,q),2.12,lerp(-.12,.44,ease(q)));on('l',.42,1.5,.18);o.wr=lerp(-.7,.8,q);o.lx=lerp(-.14,.12,q);o.ty=lerp(-.35,.35,q)}else{on('r',-.12,2.13,.2);on('l',.14,2.12,.2);o.wl=o.wr=-.3}
    Set({hy:.01,nx:-.38,lfx:.14,lfy:.1*u,lfz:-.2*u,lfp:.9,rfx:-.13,rfy:.24*u,rfz:-.1*u,rfp:.8,hw:0,hr:0});break}
  case'steal':{const u=ease(t/.13),e=1-ease((t-.28)/.16);on('r',lerp(-.4,.12,u),.92,lerp(.1,.66,u*e+.2*(1-e)));on('l',.46,1.12,-.12);
    Set({hy:-.27*u*e-.06,hz:.12*u*e,lx:.5*u*e+.1,ty:.55*u*e,nx:-.4,lfx:.15,lfz:-.36*u*e,lfy:.03,lfp:.6*u,rfx:-.17,rfz:.46*u*e,rfy:0,rfp:0,wr:-.3});break}
  case'pass':{const u=ease(t/.09),e=ease((t-.14)/.12),y=p.lob?1.98:1.27;on('r',-.1-.05*u,lerp(y,1.1,e),lerp(.24,.58,u)-.25*e);on('l',.1+.05*u,lerp(y,1.1,e),lerp(.24,.58,u)-.25*e);
    Set({hy:-.13,lx:.24,nx:-.18,ty:0,rfx:-.14,rfz:.3*u,lfx:.13,lfz:-.16,lfp:.5*u,rfy:0,lfy:.02,rfp:0,wl:-.5,wr:-.5});break}
  case'drib':{const u=clamp(t/p.dur),q=sin(u*PI);on('r',.0,1.0,.3);on('l',.0,1.0,.3);
    if(p.mv==='step'){on(H,bl[0],clamp(bl[1]+.13,.7,1.1),bl[2]);on(O,-h*.42,1.2,.34);Set({hy:-.16-.12*q,lx:.1-.12*q,hz:-.05*q})}
    else if(p.mv==='spin'){on(H,bl[0]+h*.06,bl[1]+.1,bl[2]);on(O,bl[0]-h*.14,bl[1]+.02,bl[2]);Set({hy:-.24*q-.08,lx:.3*q+.1,rz:h*.12*q})}
    else{const s=u<.5?-h:h,near=s>0?'l':'r',far=s>0?'r':'l';on(near,bl[0],clamp(bl[1]+.12,.62,1.05),bl[2]);on(far,-s*.42,1.05,p.mv==='behind'?-.12:.34);Set({hy:-.3*q-.1,lx:.32*q+.16,rz:-h*.28*q,ty:h*.35*cos(u*PI),hx:h*.1*q});o.nx=-.35}
    if(p.mv!=='spin'){const a=h>0?'r':'l';o[a+'fx']+=-h*.2*q}break}
  case'stun':{const T_=p.stunT,u=ease(t/.3),r=1-ease((t-T_+.3)/.3),q=u*r,w=sin(t*26)*(1-u)*.12;on('l',.42,lerp(1.2,.24,q),lerp(.1,-.34,q));on('r',-.42,lerp(1.3,.24,q),lerp(.1,-.36,q));
    Set({hy:-.76*q,hz:-.34*q,hp:-.12*q,lx:-.36*q+w,rz:w,nx:.32*q+.1,ny:sin(t*9)*.3*q,lfx:.2,lfy:0,lfz:.36*q+w,lfp:-.45*q,rfx:-.2,rfy:0,rfz:.2*q-w,rfp:-.1*q,wl:-1.1*q,wr:-1.1*q});break}}
  {const c=p.st==='shoot'?['shoot',t]:p.st==='layup'?['layup',t]:p.st==='fake'?['fake',t]:p.st==='drib'&&p.mv!=='step'?[p.mv==='spin'?(h>0?'spinL':'spinR'):h>0?'crossL':'crossR',t*(p.mv==='spin'?1:MO.c.crossL.T/p.dur)]:null;
    if(c){const S1=clipAt(c[0],c[1]);put(o,S1,1,1,/^lx$|^hp$|^nx$/);{const g=n=>S1[MK.indexOf(n)],tl=g('lx')+g('hp');o.hp=0;o.lx=tl*(tl>0?.55:1)};if(p.st==='shoot'){if(B.holder===p){one();on('l',bl[0]+HB,bl[1],bl[2])}o.wr=t<IDEAL?-1:lerp(1.2,.2,ease((t-.7)*4));o.wl=-.3}if(p.st==='layup'&&B.holder===p)carry(lerp(1.1,1.4,ease(t/.3)),.28);if(p.st==='fake')grab();if(p.st==='drib'){on(H,bl[0],clamp(bl[1]+.12,.6,1.1),bl[2]);if(B.holder===p&&t<p.dur*.5){const q=h>0?'r':'l';on(H,h*.3,.95,.35);on(q,bl[0],clamp(bl[1]+.12,.6,1.1),bl[2])}}}}
  o.nx=-(o.lx+o.hp)*.85+(p.st==='shoot'||p.st==='layup'||p.st==='dunk'||p.st==='jump'?-.22:md==='ball'?.05:0);
  if(md==='deadW'||md==='overW'){const q=S.pt*5.4,j=abs(sin(q)),W_=p.ch.win;Set({lx:0,ty:0,hw:0,hr:0});
    if(W_===0){on('r',-.2,1.62+j*.42,.24);on('l',.24,1.0,.16);Set({hy:-.1*(1-j),nx:-.2,rz:.06})}
    else if(W_===1){on('r',-.24,1.18+j*.12,.3);on('l',.28,.92,.08);Set({hy:-.05*(1-j),nx:-.1,lfx:.17,rfx:-.17,lx:.03})}
    else{on('l',.55,1.58+.05*j,.16);on('r',-.55,1.58+.05*j,.16);Set({hy:-.13*j,lx:-.14,nx:-.3,lfx:.24,rfx:-.24})}}
  if(md==='deadL'||md==='overL'){on('l',.17,1.02,.02);on('r',-.17,1.02,.02);Set({lx:.24,nx:.32,hy:-.04,ny:.1*sin(S.pt*2)})}
  if(md==='menu')menuPose(p,o,on,Set,br);
  return o}
function menuPose(p,o,on,Set,br){const id=p.ch.id,s=p.sel;Set({hy:-.012,lx:0,ty:0,nx:0,hx:.03,hr:.05,lfx:.17,lfz:.02,rfx:-.1,rfz:.05});
  if(!s){on('l',.27,.84,.05);on('r',-.27,.84,.05);Set({nx:.12});return}
  if(id==='r1'){on('r',-.33,.93,.02);on('l',.3,.86,.06);Set({hx:-.03,hr:-.05,ny:.12})}
  if(id==='x2'){on('r',-.2,1.0,.03);on('l',.24,1.5,.2);Set({hx:-.05,hr:-.1,rz:.08,ny:.18,wl:-.6})}
  if(id==='h2'){on('l',.31,.9,.05);on('r',-.31,.9,.05);Set({lx:-.03,lfx:.19,rfx:-.17,nx:-.02})}
  if(id==='g1'){on('l',.2,.93,.09);on('r',-.2,.93,.09);Set({lx:.1,hr:.08,hx:.05,nx:.03,ny:-.15})}
  if(id==='k1'){on('r',-.3,.9,.08);on('l',.3,.88,.04);Set({ty:.12,rfz:-.08,lfz:.1})}
  if(id==='leo'){on('r',-.2,1.02,.1);on('l',.26,.9,.08);Set({hx:.03,ny:-.12,wr:.2})}
  if(id==='maya'){on('r',-.19,1.0,.06);on('l',.2,1.0,.06);Set({hr:.05,hx:.03})}
  if(id==='bruno'){on('l',-.1,1.22,.27);on('r',.1,1.27,.3);Set({lfx:.2,rfx:-.2,lx:-.03})}
  if(id==='kane'){on('l',.21,.93,.1);on('r',-.21,.93,.1);Set({lx:.05,ny:.12})}
  if(id==='tk'){on('r',-.3,.88,.06);on('l',.3,.88,.06);Set({nx:-.03,ny:.12})}
  o.lx+=br*.012}


/* 공을 두 손으로 모아 쥔 정도: 처음엔 양손, 올라가며 한 손 */
const twoHand=p=>{if(p.st==='layup')return 1-ease((p.t-.16)/.1);if(p.st==='dunk')return p.dv===1||p.oop?1:1-ease((p.t-.13)/.1);return p.st==='shoot'?0:1};
/* 손바닥 방향(n)과 손가락 방향(d): x 왼쪽, y 위, z 앞. sg는 왼손 1, 오른손 -1 */
function palm(p,md,sg){const has=B.holder===p,right=sg<0;
  if(md==='ball'&&(p.hs>0)===(sg>0))return[[0,-1,.12],[0,-.12,1]];
  switch(p.st){
   case'shoot':return right?(has?[[.08,.7,.7],[0,.7,-.7]]:[[0,-.75,.6],[0,.1,1]]):has?[[-1,0,.1],[0,.9,.4]]:[[-1,.1,.25],[0,1,.25]];
   case'layup':if(has&&twoHand(p)>.5)return[[-sg,0,.1],[0,.6,.8]];return right?(has?[[.05,.8,.6],[0,.6,-.8]]:[[0,-.5,.8],[0,.8,.5]]):[[-.5,0,.8],[0,.8,.5]];
   case'dunk':{if(has&&twoHand(p)>.5&&p.dv!==1&&!p.oop)return[[-sg,0,.1],[0,.6,.8]];const T_=p.oop?OT:DT,c=ease((p.t/T_-.62)*3.2);if(right||p.dv===1||p.oop)return[[p.dv===1||p.oop?-.75*sg*(1-c*.4):0,lerp(.35,-.8,c),lerp(.95,.6,c)],[0,lerp(.95,.6,c),lerp(-.35,.8,c)]];return[[-.6,-.4,.3],null]}
   case'jump':return p.why==='blk'&&!has?[[-.1*sg,-.1,1],[0,1,.1]]:[[-.75*sg,.1,.55],[0,1,.15]];
   case'pass':return[[-.45*sg,0,.9],[0,.75,.6]];
   case'fake':return[[-.9*sg,.1,.35],[0,.9,.4]];
   case'steal':return right?[[.4,.7,.3],[.1,-.1,1]]:[[-.4,-.7,.2],null];
   case'drib':return[[0,-1,.1],[0,-.2,1]];
   case'stun':return[[0,-1,0],[.3*sg,-.2,-1]]}
  if(md==='def'||md==='ball')return[[-.4*sg,.05,.9],[.1*sg,.72,.65]];
  if(md==='deadW'||md==='overW')return[[-.4*sg,0,.8],null];
  return[[-1*sg,0,-.05],null]}

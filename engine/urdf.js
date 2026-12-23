'use strict';
/* 공식 URDF 로봇: 링크 트리, 정기구학, 관절 제한을 지키는 감쇠 최소자승 IK */
let ROB,RBUF;
const inv3=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]];
const mul3=(a,b)=>{const o=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[i*3+j]=a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j];return o};
const mv3=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]];
const add3=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub3=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len3=a=>hypot(a[0],a[1],a[2]);
const axis3=(a,t)=>{const[x,y,z]=a,c=cos(t),s=sin(t),C=1-c;return[c+x*x*C,x*y*C-z*s,x*z*C+y*s,y*x*C+z*s,c+y*y*C,y*z*C-x*s,z*x*C-y*s,z*y*C+x*s,c+z*z*C]};
const I3=[1,0,0,0,1,0,0,0,1];
/* 게임 좌표(x 왼쪽, y 위, z 앞) ↔ URDF 좌표(x 앞, y 왼쪽, z 위) */
const toU=v=>[v[2],v[0],v[1]],PM=[0,0,1,1,0,0,0,1,0],PMi=inv3(PM);
const rotG=(x,y,z)=>mul3(mul3(axis3([0,1,0],y),axis3([1,0,0],x)),axis3([0,0,1],z)),gToU=m=>mul3(mul3(PM,m),PMi);
const blendR=(a,b,t)=>{const r=mul3(b,inv3(a)),ang=Math.acos(clamp((r[0]+r[4]+r[8]-1)/2,-1,1));if(ang<1e-4)return a;const s=2*sin(ang),ax=[(r[7]-r[5])/s,(r[2]-r[6])/s,(r[3]-r[1])/s];return mul3(axis3(ax,ang*t),a)};

async function loadRobots(add){
  const g=async f=>{const r=await fetch('../data/'+f);if(!r.ok)throw new Error(f);const rd=r.body.getReader(),ps=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ps.push(value);n+=value.length;add(value.length)}const o=new Uint8Array(n);let k=0;for(const p of ps){o.set(p,k);k+=p.length}return o},dec=new TextDecoder,[a,b,c]=await Promise.all([g('robots.json'),g('mocap.json'),g('robots.bin')]);
  ROB=JSON.parse(dec.decode(a));MO=JSON.parse(dec.decode(b));MK=MO.k;RBUF=c.buffer;
  for(const id in ROB)prep(ROB[id],id)}
function fk(R,q,bp,bR,pos,rot,only){for(let i=0;i<R.bones.length;i++){if(only&&!only[i])continue;const b=R.bones[i],pp=b.p<0?bp:pos[b.p],pr=b.p<0?bR:rot[b.p];pos[i]=add3(pp,mv3(pr,b.x));rot[i]=mul3(mul3(pr,b.R),axis3(b.a,q[i]))}}
function prep(R,id){
  const N=R.bones.length,B_=R.bones,isL=n=>/left_|_l$/.test(n),up=i=>{const o=[];while(i>=0){o.unshift(i);i=B_[i].p}return o};
  R.geo=[];R.verts={};
  for(const[b,nv,s,o,on,oc,oi,ni,w]of R.mesh){const p=new Int16Array(RBUF,o,nv*3),n=new Int8Array(RBUF,on,nv*3),c=new Uint8Array(RBUF,oc,nv),P_=new Float32Array(nv*3);for(let i=0;i<nv*3;i++)P_[i]=p[i]*s;R.verts[b]=P_;
    const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P_,3));g.setAttribute('normal',new T.BufferAttribute(n,3,true));g.setIndex(new T.BufferAttribute(w===2?new Uint16Array(RBUF,oi,ni):new Uint32Array(RBUF,oi,ni),1));g.computeBoundingSphere();R.geo.push({b,g,c})}
  const find=(re,l)=>B_.map((b,i)=>re.test(b.n)&&isL(b.n)===l?i:-1).filter(i=>i>=0),pos=[],rot=[],q0=new Float32Array(N);fk(R,q0,[0,0,0],I3,pos,rot);
  R.leg=[true,false].map(l=>find(/hip|knee|ankle/,l));R.waist=B_.map((b,i)=>/waist/.test(b.n)?i:-1).filter(i=>i>=0);R.torso=R.waist.length?R.waist.at(-1):-1;
  R.arm=[true,false].map(l=>find(/shoulder|elbow|wrist/,l));R.head=B_.map((b,i)=>/head/.test(b.n)?[i,/yaw/.test(b.n)]:0).filter(Boolean);
  const D=(a,b)=>len3(sub3(a,b));R.Lleg=0;const L=R.leg[0],kn=L.findIndex(i=>/knee/.test(B_[i].n)),th=L[2];
  R.kn=kn;R.Lth=D(pos[L[1]],pos[L[kn]]);R.Lleg=D(pos[L[1]],pos[L[kn]])+D(pos[L[kn]],pos[L.at(-1)]);R.hipHalf=pos[L[2]][1];R.hipC=[pos[L[1]][0],0,pos[L[1]][2]];
  const fv=R.verts[L.at(-1)];let mz=0;for(let i=2;i<fv.length;i+=3)mz=min(mz,fv[i]);R.ah=-mz;
  R.sh=R.arm.map(a=>a[1]);R.el=R.arm.map(a=>a.findIndex(i=>/elbow/.test(B_[i].n)));
  R.hand=R.arm.map(a=>{const v=R.verts[a.at(-1)];let best=0,t=[.1,0,0];for(let i=0;i<v.length;i+=3){const d=v[i]**2+v[i+1]**2+v[i+2]**2;if(d>best){best=d;t=[v[i],v[i+1],v[i+2]]}}return t.map(x=>x*.8)});
  // 영점 자세에서 손바닥은 몸 안쪽을 향함
  R.palm=R.arm.map((a,s)=>mv3(inv3(rot[a.at(-1)]),[0,s?1:-1,0]));R.fing=R.hand.map((h,s)=>{const l=len3(h),d=h.map(x=>x/l),n=R.palm[s],k=d[0]*n[0]+d[1]*n[1]+d[2]*n[2],q=sub3(d,n.map(x=>x*k)),w=len3(q);return q.map(x=>x/w)});
  R.bend=B_.map(()=>false);R.arm.forEach((a,s)=>{const fd=mv3(rot[a.at(-1)],R.fing[s]);for(const i of a)if(/wrist/.test(B_[i].n)){const x=mv3(rot[i],B_[i].a);R.bend[i]=abs(x[0]*fd[0]+x[1]*fd[1]+x[2]*fd[2])<.5}});
  const a=R.arm[0],hw=add3(pos[a.at(-1)],mv3(rot[a.at(-1)],R.hand[0]));R.Larm=D(pos[a[1]],pos[a[R.el[0]]])+D(pos[a[R.el[0]]],hw);
  let top=-9,bot=9;for(const m of R.geo){const v=R.verts[m.b],p=m.b<0?[0,0,0]:pos[m.b],r=m.b<0?I3:rot[m.b];for(let i=0;i<v.length;i+=9){const z=p[2]+r[6]*v[i]+r[7]*v[i+1]+r[8]*v[i+2];top=max(top,z);bot=min(bot,z)}}
  R.H=top-bot;R.id=id;R.kl=R.Lleg/.875;R.ka=R.Larm/.64;R.verts=null}
/* 도색: 판금은 팀 색 두 가지, 구동부는 금속·검정. pbr.z=-1 은 셰이더에서 줄무늬와 까짐을 넣을 판금 표시 */
function colors(R,tm){const col=h=>new T.Color(h);
  return R.geo.map(({b,c})=>{const n=c.length,C=new Float32Array(n*3),Q=new Float32Array(n*3),nm=b<0?'pelvis':R.bones[b].n,sub=/shoulder_roll|shoulder_yaw|hip_yaw|hip_roll|ankle|pelvis/.test(nm);
    const ps=R.pal.map(p=>{const l=(p[0]+p[1]+p[2])/3,sat=max(...p)-min(...p);let shell=l>.55&&sat<.12;if(R.id==='tk')shell=b<0||/hip_yaw|knee|shoulder_yaw|shoulder_roll/.test(nm);
      if(shell)return[col(sub?tm.sub:tm.shell),.52,.05,-1];if(sat>.3)return[col(tm.line),.5,.1,-1];if(l>.3)return[col('#6f7378'),.42,1,0];return[col('#17181a'),.6,.2,0]});
    for(let i=0;i<n;i++){const[k,r,m,z]=ps[c[i]];C[i*3]=k.r;C[i*3+1]=k.g;C[i*3+2]=k.b;Q[i*3]=r;Q[i*3+1]=m;Q[i*3+2]=z}return[new T.BufferAttribute(C,3),new T.BufferAttribute(Q,3)]})}
function robot(ch){let tm=TEAMS.find(t=>t.m.includes(ch.id)||t.gk===ch.id);if(tm.gk===ch.id)tm={...tm,id:tm.id+'k',shell:tm.gkc||'#8f9a2c',sub:'#1b1d20'};const mat=surfOf(tm);
  const R=ROB[ch.rob||ch.id],f={R,root:new T.Group,base:new T.Group,g:[],q:new Float32Array(R.bones.length),pos:[],rot:[]};f.k=ch.h/R.H;f.root.scale.setScalar(f.k);f.root.add(f.base);f.base.matrixAutoUpdate=false;
  R.bones.forEach((b,i)=>{const g=new T.Group;g.matrixAutoUpdate=false;f.root.add(g);f.g.push(g)});const col=colors(R,tm);
  R.geo.forEach(({b,g},i)=>{const q=g.clone();q.index=g.index;q.attributes.position=g.attributes.position;q.attributes.normal=g.attributes.normal;q.setAttribute('color',col[i][0]);q.setAttribute('pbr',col[i][1]);const m=new T.Mesh(q,mat);m.castShadow=m.receiveShadow=true;(b<0?f.base:f.g[b]).add(m)});
  R.bones.forEach((b,i)=>{f.q[i]=clamp(/knee/.test(b.n)?.5:/hip_pitch|ankle_pitch/.test(b.n)?-.25:/elbow/.test(b.n)?(-b.lo>b.hi?-.7:.6):/shoulder_roll/.test(b.n)?(/left|_l$/.test(b.n)?.25:-.25):0,b.lo,b.hi)});f.q0=f.q.slice();
  f.off=new Float32Array(KN);f.ov=new Float32Array(KN);f.key='';f.ph=R_();f.lx=f.lz=0;f.hand=[[0,0,0],[0,0,0]];return f}
const R_=Math.random;
/* 연립방정식 (대칭 양정치) */
function solve(A,b,n){for(let i=0;i<n;i++){for(let j=i;j<n;j++){let s=A[j*n+i];for(let k=0;k<i;k++)s-=A[i*n+k]*A[j*n+k];if(i===j)A[i*n+i]=sqrt(max(s,1e-9));else A[j*n+i]=s/A[i*n+i]}}
  for(let i=0;i<n;i++){let s=b[i];for(let k=0;k<i;k++)s-=A[i*n+k]*b[k];b[i]=s/A[i*n+i]}for(let i=n-1;i>=0;i--){let s=b[i];for(let k=i+1;k<n;k++)s-=A[k*n+i]*b[k];b[i]=s/A[i*n+i]}return b}
/* 작업: {i: 뼈 번호, l: 뼈 기준 점, p: 목표 위치, R: 목표 자세, w: 가중치} */
function dls(f,ch,tasks,bp,bR,it,reg){const R=f.R,n=ch.length,{pos,rot,q}=f;
  for(let s=0;s<it;s++){
    for(const i of ch){const b=R.bones[i],pp=b.p<0?bp:pos[b.p],pr=b.p<0?bR:rot[b.p];pos[i]=add3(pp,mv3(pr,b.x));rot[i]=mul3(mul3(pr,b.R),axis3(b.a,q[i]))}
    const A=new Float64Array(n*n),g=new Float64Array(n);
    const row=(J,e,w)=>{for(let a=0;a<n;a++){g[a]+=w*J[a]*e;for(let b=0;b<=a;b++)A[a*n+b]+=w*J[a]*J[b]}};
    for(const t of tasks){const k=ch.indexOf(t.i),P_=t.l?add3(pos[t.i],mv3(rot[t.i],t.l)):pos[t.i],ax=ch.map((i,a)=>a<=k?mv3(rot[i],R.bones[i].a):null);
      if(t.p){let e=sub3(t.p,P_);const l=len3(e);if(l>.25)e=e.map(x=>x*.25/l);const Jv=ax.map((x,a)=>x?crs(x,sub3(P_,pos[ch[a]])):[0,0,0]);for(let c=0;c<3;c++)row(Jv.map(v=>v[c]),e[c],t.w)}
      if(t.v){const cv=mv3(rot[t.i],t.v),e=sub3(t.to,cv),Jv=ax.map(x=>x?crs(x,cv):[0,0,0]);for(let c=0;c<3;c++)row(Jv.map(v=>v[c]),e[c],t.wv)}
      if(t.R){const D=mul3(t.R,inv3(rot[t.i])),e=[(D[7]-D[5])/2,(D[2]-D[6])/2,(D[3]-D[1])/2];for(let c=0;c<3;c++)row(ax.map(x=>x?x[c]:0),e[c],t.wr)}}
    for(let a=0;a<n;a++){const bd=R.bend[ch[a]]?.012:0;A[a*n+a]+=reg+bd;g[a]+=reg*.35*(f.q0[ch[a]]-q[ch[a]])-bd*q[ch[a]]}
    solve(A,g,n);for(let a=0;a<n;a++){const b=R.bones[ch[a]];q[ch[a]]=clamp(q[ch[a]]+clamp(g[a],-.6,.6),b.lo,b.hi)}}
  for(const i of ch){const b=R.bones[i],pp=b.p<0?bp:pos[b.p],pr=b.p<0?bR:rot[b.p];pos[i]=add3(pp,mv3(pr,b.x));rot[i]=mul3(mul3(pr,b.R),axis3(b.a,q[i]))}}
function applyRig(p,f,c,dt){
  const R=f.R,g=k=>c[Kx[k]],kl=R.kl,nW=R.waist.length,fresh=!f.qp,qp=f.qp||(f.qp=f.q.slice()),cap=(ch,w)=>{if(!fresh&&dt>0){const m=w*dt;for(const i of ch)f.q[i]=clamp(f.q[i],qp[i]-m,qp[i]+m)}for(const i of ch)qp[i]=f.q[i]},chain=(ch,bp,bR)=>{for(const i of ch){const b=R.bones[i],pp=b.p<0?bp:f.pos[b.p],pr=b.p<0?bR:f.rot[b.p];f.pos[i]=add3(pp,mv3(pr,b.x));f.rot[i]=mul3(mul3(pr,b.R),axis3(b.a,f.q[i]))}};
  const Pg=rotG(g('hp')+g('lx')*.28,g('hw'),g('hr')),Qg=rotG(g('lx')*.72,g('ty'),g('rz')-g('hr')),Cg=mul3(Pg,Qg);
  const bR=gToU(nW>=2?Pg:blendR(Pg,Cg,nW?.55:.7)),cR=gToU(Cg);
  const hip=[g('hz')*kl,g('hx')*kl,R.ah+(.96+g('hy')-.085)*kl*.99],bp=sub3(hip,mv3(bR,R.hipC));f.bp=bp;f.bR=bR;
  if(nW)dls(f,R.waist,[{i:R.torso,R:cR,wr:1}],bp,bR,3,.004);if(nW){cap(R.waist,9);chain(R.waist,bp,bR)}
  const tp=nW?f.pos[R.torso]:bp,tR=nW?f.rot[R.torso]:bR;
  /* 다리: 무릎이 앞을 향하도록 무릎 위치까지 지정해서 풂 */
  R.leg.forEach((ch,s)=>{const k=s?'r':'l',sg=s?-1:1,t=[g(k+'fz')*kl,g(k+'fx')*kl+sg*max(0,R.hipHalf-.088*kl)*.8,R.ah+max(-.01,g(k+'fy'))*kl];
    const b0=R.bones[ch[0]],hj=add3(add3(bp,mv3(bR,b0.x)),mv3(mul3(bR,b0.R),R.bones[ch[1]].x)),v=sub3(t,hj);let l=len3(v);const mx=R.Lleg*.992;if(l>mx){for(let i=0;i<3;i++)t[i]=hj[i]+v[i]*mx/l;l=mx}
    const d=sub3(t,hj).map(x=>x/l),A=R.Lth,C=R.Lleg-A,po=mv3(bR,toU([clamp(g(k+'kx'),-.3,.3)*.5+sg*.06,0,1])),dt_=po[0]*d[0]+po[1]*d[1]+po[2]*d[2],pp=sub3(po,d.map(x=>x*dt_)),pl=len3(pp)||1,ca=clamp((A*A+l*l-C*C)/(2*A*l),-1,1),sa=sqrt(1-ca*ca),kp=add3(hj,add3(d.map(x=>x*A*ca),pp.map(x=>x/pl*A*sa)));
    const kn=ch[R.kn],yaw=clamp(g(k+'fw'),-.3,.3),task=[{i:ch.at(-1),p:t,w:8},{i:kn,p:kp,w:3},{i:ch.at(-1),R:gToU(rotG(g(k+'fp'),yaw,0)),wr:.12}];
    dls(f,ch,task,bp,bR,fresh?40:9,.004);
    if(len3(sub3(t,f.pos[ch.at(-1)]))>.05*R.Lleg){const keep=ch.map(i=>f.q[i]),e0=len3(sub3(t,f.pos[ch.at(-1)]));for(const i of ch)f.q[i]=f.q0[i];dls(f,ch,task,bp,bR,30,.004);if(len3(sub3(t,f.pos[ch.at(-1)]))>e0)ch.forEach((i,j)=>f.q[i]=keep[j])}
    cap(ch,30);chain(ch,bp,bR);(f.tg||(f.tg=[]))[s]=t});
  // 사람 리그의 어깨→손 벡터를 로봇 팔 길이로 옮김
  const rb=[g('hx'),.98+g('hy'),g('hz')];
  R.arm.forEach((ch,s)=>{const k=s?'r':'l',sg=s?-1:1,rs=add3(add3(rb,mv3(Pg,[0,.05,0])),mv3(Cg,[sg*.198,.37,0])),d=toU(sub3([g(k+'hx'),g(k+'hy'),g(k+'hz')],rs).map(x=>x*R.ka));
    const b0=R.bones[ch[0]],s0=add3(tp,mv3(tR,b0.x)),r0=mul3(tR,b0.R),b1=R.bones[ch[1]],S_=add3(s0,mv3(r0,b1.x)),l=len3(d),mx=R.Larm*.985,t=add3(S_,l>mx?d.map(x=>x*mx/l):d);
    const h=sqrt(max(0,(R.Larm/2)**2-min(l,mx)**2/4)),po=mv3(tR,toU([g(k+'ex'),g(k+'ey'),g(k+'ez')])),dn=d.map(x=>x/(l||1)),dq=po[0]*dn[0]+po[1]*dn[1]+po[2]*dn[2],pr_=sub3(po,dn.map(x=>x*dq)),el_=f.el||(f.el=[]),kE=fresh?1:1-exp(-9*dt),pp=el_[s]=(el_[s]||pr_).map((x,i)=>lerp(x,pr_[i],kE)),pl=len3(pp)||1,e=add3(add3(S_,d.map(x=>x*.48)),pp.map(x=>x/pl*h));
    f.pos[R.torso]=tp;f.rot[R.torso]=tR;
    const nm=v=>{const q=len3(v)||1;return v.map(x=>x/q)},W=palm(p,f.key,sg),st=f.pd||(f.pd=[[],[]]),kf=fresh?1:1-exp(-13*dt);st[s][0]=nm((st[s][0]||W[0]).map((x,i)=>lerp(x,W[0][i],kf)));const fa=sub3(t,e),tgF=W[1]?nm(W[1]):(()=>{const q=nm(fa);return[q[1],q[2],q[0]]})();st[s][1]=nm((st[s][1]||tgF).map((x,i)=>lerp(x,tgF[i],kf)));
    let nU=toU(st[s][0]);const dU=nm(toU(st[s][1])),kk=nU[0]*dU[0]+nU[1]*dU[1]+nU[2]*dU[2],n2=sub3(nU,dU.map(x=>x*kk));if(len3(n2)>.15)nU=nm(n2);const hd_=ch.at(-1);
    dls(f,ch,[{i:hd_,l:R.hand[s],p:t,w:6},{i:ch[R.el[s]],p:e,w:.8},{i:hd_,v:R.palm[s],to:nU,wv:.03},{i:hd_,v:R.fing[s],to:dU,wv:W[1]?.018:.006}],nW?tp:bp,nW?tR:bR,fresh?40:8,.02);cap(ch,p.st==='move'?13:19);chain(ch,nW?tp:bp,nW?tR:bR);
    const w=ch.at(-1);f.hand[s]=add3(f.pos[w],mv3(f.rot[w],R.hand[s]));{const n=mv3(f.rot[w],R.palm[s]);(f.pal||(f.pal=[]))[s]=[n[1],n[2],n[0]]}});
  for(const[i,y]of R.head){const b=R.bones[i];f.q[i]=clamp(clamp(y?g('ny')-g('ty')*.7:g('nx'),b.lo,b.hi),qp[i]-(fresh?9:8*dt),qp[i]+(fresh?9:8*dt));qp[i]=f.q[i];const pp=b.p<0?bp:f.pos[b.p],pr=b.p<0?bR:f.rot[b.p];f.pos[i]=add3(pp,mv3(pr,b.x));f.rot[i]=mul3(mul3(pr,b.R),axis3(b.a,f.q[i]))}
  f.feet=R.leg.map(l=>{const q=f.pos[l.at(-1)];return[q[1],q[2],q[0]]});
  const setM=(o,x,r)=>{const m=o.matrix.elements,A=mul3(PMi,r),t=[x[1],x[2],x[0]];m[0]=A[0];m[1]=A[3];m[2]=A[6];m[3]=0;m[4]=A[1];m[5]=A[4];m[6]=A[7];m[7]=0;m[8]=A[2];m[9]=A[5];m[10]=A[8];m[11]=0;m[12]=t[0];m[13]=t[1];m[14]=t[2];m[15]=1;o.matrixWorldNeedsUpdate=true};
  setM(f.base,bp,bR);f.g.forEach((o,i)=>setM(o,f.pos[i],f.rot[i]))}
function animate(p,f,dt){
  const md=p.md||mode(p),o=pose(p,f,dt,md);
  if(!f.cur){f.cur=new Float32Array(KN);f.vel=new Float32Array(KN);K_.forEach((k,i)=>f.cur[i]=o[k])}
  if(md!==f.key){f.key=md;K_.forEach((k,i)=>{f.off[i]=f.cur[i]-o[k];f.ov[i]=clamp(f.vel[i]*.5,-6,6)})}
  const c=f.cur,n=max(1,Math.ceil(dt/.012)),h=dt/n;
  if(dt>0)for(let i=0;i<KN;i++){const leg=i>=Kx.lfx&&i<=Kx.rfp,k=leg?460:240,d=leg?43:31;for(let s=0;s<n;s++){f.ov[i]+=(-k*f.off[i]-d*f.ov[i])*h;f.off[i]+=f.ov[i]*h}const v=o[K_[i]]+f.off[i];f.vel[i]=(v-c[i])/dt;c[i]=v}
  const sF=sin(p.face),cF=cos(p.face),mvg=p.st==='move'||p.st==='drib';
  if(dt>0){const ax=clamp((p.vx-f.lx)/dt,-40,40),az=clamp((p.vz-f.lz)/dt,-40,40);f.lx=p.vx;f.lz=p.vz;f.aF=damp(f.aF||0,mvg?(ax*sF+az*cF)*.0028:0,7,dt);f.aS=damp(f.aS||0,mvg?(ax*cF-az*sF)*.0035:0,7,dt)}
  f.root.position.set(p.x,p.y,p.z);f.root.rotation.set(f.aF,p.face,-f.aS,'YXZ');(f.human?applyHuman:applyRig)(p,f,c,dt);f.root.updateMatrixWorld(true)}
/* 손바닥에 얹힌 공의 중심 */
const _pn=new T.Vector3,palmW=(f,s,out,r)=>{handW(f,s,out);_pn.set(...f.pal[s]).transformDirection(f.root.matrixWorld);return out.addScaledVector(_pn,r)};
const handW=(f,s,out)=>f.root.localToWorld(out.set(f.hand[s][1],f.hand[s][2],f.hand[s][0]));

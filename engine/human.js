'use strict';
/* 사람 선수: 스킨 메시 + 해석적 IK. 인체는 CC0, 얼굴·옷·장비는 이 게임용으로 제작 */
let PPL;
const DRESS={
 leo:{kit:'dock',num:3,shoe:['#e9e4d8','#7a1f2b'],chain:1},
 maya:{kit:'dock',num:11,shoe:['#7a1f2b','#efece4'],tint:'#6e5a50'},
 bruno:{kit:'dock',num:55,shoe:['#1c1d20','#e9e4d8'],head:'bandana',hc:'#7a1f2b',chain:1},
 jun:{kit:'hill',num:7,shoe:['#e9e4d8','#c08a1e'],tint:'#b0a8a6'},
 kane:{kit:'hill',num:21,shoe:['#23262a','#c08a1e'],tint:'#b89a82'},
 omar:{kit:'hill',num:44,shoe:['#c08a1e','#1c1d20'],head:'band',hc:'#1c1d20'}};
Object.assign(DRESS,{nico:{kit:'dgk',num:1,shoe:['#1c1d20','#c7d23a'],tint:'#a08268'},teo:{kit:'hgk',num:1,shoe:['#e9e4d8','#2f7f86'],tint:'#c0b8b4'}});
const KIT={dgk:{c:'#5d6b2a',d:'#3f4a1b',t:'#ece6d2',w:'DOCKSIDE',b:'#1d1e22',s:'#5d6b2a'},hgk:{c:'#256a72',d:'#174b52',t:'#ece6d2',w:'HILLTOP',b:'#1b1c1f',s:'#256a72'},dock:{c:'#6d1f29',d:'#4a141c',t:'#e9e1cf',w:'DOCKSIDE',b:'#1d1e22',s:'#e9e1cf'},hill:{c:'#b5821f',d:'#7d5812',t:'#1a1b1e',w:'HILLTOP',b:'#2c3529',s:'#b5821f'}};
async function loadPeople(add,sets=['people']){PPL={b:null,p:{},t:{}};for(const s of sets)await loadSet(add,s)}
async function loadSet(add,set){const u='../data/people/',g=async f=>{const r=await fetch(u+f);if(!r.ok)throw new Error(f);const b=await r.arrayBuffer();add(b.byteLength);return b},[j,b]=await Promise.all([g(set+'.json'),g(set+'.bin')]);const D_=JSON.parse(new TextDecoder().decode(j));PPL.b=D_.b;for(const k in D_.p)D_.p[k].buf=b;Object.assign(PPL.p,D_.p);
  const names=new Set(Object.keys(D_.p));for(const k in D_.p)for(const t of Object.values(D_.p[k].tex))if(t&&!PPL.t[t])names.add(t);
  await Promise.all([...names].map(async k=>{const i=await createImageBitmap(new Blob([await g(k+'.webp')],{type:'image/webp'}),{imageOrientation:'flipY',premultiplyAlpha:'none'}),t=new T.Texture(i);t.flipY=false;t.encoding=T.sRGBEncoding;t.anisotropy=8;t.needsUpdate=true;PPL.t[k]=t}))}
const weave=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,64,64);for(let y=0;y<64;y+=8)for(let x=(y/8%2)*4;x<64;x+=8){g.fillStyle='#303030';g.beginPath();g.arc(x+4,y+4,1.7,0,7);g.fill();g.fillStyle='#b8b8b8';g.fillRect(x,y,8,1)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(34,34);return t})();
function worn(g,w,h,n=1){for(let i=0;i<420*n;i++){g.fillStyle=R()<.5?'rgba(0,0,0,.022)':'rgba(255,255,255,.014)';g.beginPath();g.ellipse(R()*w,R()*h,6+R()*46,4+R()*26,R()*3,0,7);g.fill()}for(let i=0;i<16*n;i++){g.strokeStyle='rgba(0,0,0,.07)';g.lineWidth=3+R()*7;g.beginPath();const x=R()*w,y=R()*h;g.moveTo(x,y);g.quadraticCurveTo(x+(R()-.5)*160,y+60,x+(R()-.5)*220,y+130+R()*90);g.stroke()}}
/* 앞(왼쪽 절반)·뒤(오른쪽 절반) 옷감 그림 */
function topTex(id,style){const d=DRESS[id],k=KIT[d.kit];return canvasTex(1024,512,(g,w,h)=>{g.fillStyle=k.c;g.fillRect(0,0,w,h);const F_='"Saira Condensed","Arial Narrow",sans-serif';
  for(const o of[0,512]){const c=o+256;if(style==='tee'){g.fillStyle=k.t;g.fillRect(o,h*.70,512,h*.035)}else{g.fillStyle=k.d;for(const s of[-1,1]){g.beginPath();g.moveTo(c+s*150,h);g.lineTo(c+s*215,h);g.lineTo(c+s*215,0);g.lineTo(c+s*128,0);g.fill()}g.fillStyle=k.t;for(const s of[-1,1])g.fillRect(c+s*139-3,0,5,h)}
    if(style==='hood'&&!o){g.fillStyle=k.d;g.beginPath();g.moveTo(c-86,h*.94);g.lineTo(c+86,h*.94);g.lineTo(c+60,h*.7);g.lineTo(c-60,h*.7);g.fill();g.strokeStyle=k.t;g.lineWidth=4;for(const s of[-1,1]){g.beginPath();g.moveTo(c+s*18,h*.1);g.quadraticCurveTo(c+s*28,h*.24,c+s*20,h*.36);g.stroke()}}
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=k.t;g.font='700 47px '+F_;if(!(style==='hood'&&!o))g.fillText(k.w,c,h*.33);else g.fillText(k.w,c,h*.44);g.font=`700 ${o?168:style==='hood'?96:138}px `+F_;g.fillText(d.num,c,h*(style==='hood'&&!o?.57:o?.58:.55))}
  worn(g,w,h)})}
function botTex(id){const k=KIT[DRESS[id].kit];return canvasTex(1024,512,(g,w,h)=>{g.fillStyle=k.b;g.fillRect(0,0,w,h);g.fillStyle=k.s;for(const x of[14,474,526,986])g.fillRect(x,0,18,h);worn(g,w,h,1.3)})}
const flesh=t=>{const m=new T.MeshPhysicalMaterial({map:t,bumpMap:t,bumpScale:.0011,roughness:.56,metalness:0,clearcoat:.06,clearcoatRoughness:.6});m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');s.fragmentShader='varying vec3 vO;\n'+NOISE+'\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float pr=n3(vO*900.),ps=n3(vO*46.);float roughnessFactor=clamp(roughness+(pr-.5)*.07-(ps-.45)*.16,.34,1.);').replace('#include <output_fragment>','float nv=clamp(dot(normalize(vViewPosition),normal),0.,1.);outgoingLight+=diffuseColor.rgb*vec3(.3,.09,.05)*(pow(1.-nv,2.4)*.55+.05);\n#include <output_fragment>')};return m};

function person(ch){
  const id=ch.id,H=PPL.p[id],PBUF=H.buf,D=DRESS[id],J=H.J,B_=PPL.b,f={human:true,H,root:new T.Group,bn:{},hand:[[0,0,0],[0,0,0]],feet:[[0,0,0],[0,0,0]]};f.k=ch.h;f.root.scale.setScalar(ch.h);
  const bones=B_.map(n=>{const b=new T.Bone;b.matrixAutoUpdate=false;f.root.add(b);f.bn[n]=b;return b}),lim=(o,c)=>{const d=nrm(sub3(c,o)),y=d.map(x=>-x),z0=[0,0,1],k=z0[0]*y[0]+z0[1]*y[1]+z0[2]*y[2],z=nrm(sub3(z0,y.map(x=>x*k))),x=crs(y,z);return[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]]};
  const bind={};for(const n of B_){const s=n.at(-1),k=n.slice(0,2);bind[n]=k==='up'?lim(J[n],J['fo'+s]):k==='fo'||k==='tw'?lim(J['fo'+s],J['ha'+s]):k==='ha'&&n.length===3?lim(J[n],J['he'+s]):k==='th'?lim(J[n],J['sh'+s]):k==='sh'?lim(J[n],J['ft'+s]):I3}
  const inv=B_.map(n=>{const m=new T.Matrix4;setR(m,J[n],bind[n]);return m.invert()}),sk=new T.Skeleton(bones,inv);
  const strand=(k,r,c)=>new T.MeshStandardMaterial({map:PPL.t[H.tex[k]],color:c||'#ffffff',roughness:r,side:T.DoubleSide,...(k==='hair'?{alphaTest:.3,alphaToCoverage:true}:{transparent:true,depthWrite:false})});
  const mats={skin:()=>flesh(PPL.t[id]),top:()=>std('#fff',.86,0,{map:topTex(id,ch.top),bumpMap:weave,bumpScale:.0009,side:T.DoubleSide}),bot:()=>std('#fff',.9,0,{map:botTex(id),bumpMap:weave,bumpScale:.0007,side:T.DoubleSide}),hat:()=>std(D.hc,.86,0,{bumpMap:weave,bumpScale:.0006,side:T.DoubleSide}),hair:()=>strand('hair',.78,D.tint||'#ffffff'),brow:()=>strand('brow',.85,'#8a7468'),lash:()=>strand('lash',.7,'#222'),
    eye:()=>{const m=new T.MeshPhysicalMaterial({map:PPL.t[H.tex.eye],color:'#cfc8c4',roughness:.25,clearcoat:1,clearcoatRoughness:.02,alphaTest:.5});return m}};
  for(const[n,nv,s,op,on,ou,oi,ow,ot,nt]of H.m){const g=new T.BufferGeometry,p=new Int16Array(PBUF,op,nv*3),P_=new Float32Array(nv*3);for(let i=0;i<nv*3;i++)P_[i]=p[i]*s;g.setAttribute('position',new T.BufferAttribute(P_,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(PBUF,on,nv*3),3,true));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(PBUF,ou,nv*2),2,true));g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(PBUF,oi,nv*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(PBUF,ow,nv*4),4,true));g.setIndex(new T.BufferAttribute(nv>65535?new Uint32Array(PBUF,ot,nt):new Uint16Array(PBUF,ot,nt),1));
    const m=new T.SkinnedMesh(g,mats[n]());m.castShadow=!/eye|lash|brow/.test(n);m.receiveShadow=true;m.frustumCulled=false;m.bind(sk,new T.Matrix4);f.root.add(m)}
  gear(f,H,D);
  const L=(a,b)=>len3(sub3(J[a],J[b]));f.Lth=L('thL','shL');f.Lsh=L('shL','ftL');f.Lup=L('upL','foL');f.Lfo=L('foL','haL');f.Lha=L('haL','heL')*1.12;f.ah=J.ftL[1]+.006;f.kl=(f.Lth+f.Lsh)/.88;f.ka=(f.Lup+f.Lfo+f.Lha)/.64;f.hh=abs(J.thL[0]);
  f.off=new Float32Array(KN);f.ov=new Float32Array(KN);f.key='';f.ph=R();f.lx=f.lz=0;return f}
const nrm=v=>{const l=len3(v)||1;return[v[0]/l,v[1]/l,v[2]/l]};
function setR(m,p,r){const e=m.elements;e[0]=r[0];e[1]=r[3];e[2]=r[6];e[3]=0;e[4]=r[1];e[5]=r[4];e[6]=r[7];e[7]=0;e[8]=r[2];e[9]=r[5];e[10]=r[8];e[11]=0;e[12]=p[0];e[13]=p[1];e[14]=p[2];e[15]=1}

/* 신발·모자·장신구 */
function gear(f,H,D){const J=H.J,u=1/1.9,ah=J.ftL[1]+.006,[up_,sole]=D.shoe,M=(c,r=.55)=>std(c,r,0,{bumpMap:bumpT,bumpScale:.0012});
  const shoe=M(up_),sl=M(sole,.7),dk=M('#17181a',.8),sock=M('#e6e2d8',.95),put=(b,g,m,x=0,y=0,z=0,rot=[0,0,0],s=1)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);a.rotation.set(...rot);Array.isArray(s)?a.scale.set(...s):a.scale.setScalar(s);a.castShadow=a.receiveShadow=true;f.bn[b].add(a);return a};
  for(const s of'LR'){const b='ft'+s,k=u*1.0,g=new T.Group;g.scale.set(k,ah/.087,k);f.bn[b].add(g);const q=(geo,m,x=0,y=0,z=0,rot=[0,0,0])=>{const a=new T.Mesh(geo,m);a.position.set(x,y,z);a.rotation.set(...rot);a.castShadow=a.receiveShadow=true;g.add(a)};
    q(loft([[-.105,.03,.012,0,.064],[-.088,.05,.022,0,.066,3],[.02,.05,.021,0,.066,3],[.11,.06,.021,0,.066,3],[.19,.046,.019,0,.063,2.8],[.21,.02,.01,0,.058]],24),sl,0,0,0,[PI/2,0,0]);q(loft([[-.106,.025,.004,0,.084],[-.086,.05,.006,0,.084,3],[.11,.06,.006,0,.084,3],[.2,.034,.004,0,.08]],20),dk,0,0,0,[PI/2,0,0]);
    q(loft([[-.096,.02,.034,0,.012],[-.08,.046,.062,0,-.002,2.5],[-.01,.048,.068,0,-.006,2.5],[.07,.053,.05,0,.014,2.4],[.14,.051,.034,0,.03,2.4],[.186,.034,.022,0,.04]],24),shoe,0,0,0,[PI/2,0,0]);q(loft([[-.03,.048,.066,0,-.015],[.04,.047,.058,0,-.02],[.082,.049,.058,0,-.022],[.086,.038,.044,0,-.022]],22),shoe);
    q(rbox(.042,.012,.09,.005),sl,0,.03,.067,[.62,0,0]);for(let i=0;i<4;i++)q(rbox(.056,.006,.009,.003),sl,0,.045-i*.017,.046+i*.022,[.62,0,0]);for(const e of[-1,1])q(rbox(.006,.02,.11,.003),sl,e*.051,-.012,.004,[-.3,0,e*.04])}
  for(const s of'LR'){put('sh'+s,loft([[0,.021,.023,0,-.003],[.012,.0225,.025,0,-.003],[.048,.024,.028,0,-.006],[.05,.018,.02,0,-.006]],18),sock,0,-len3(sub3(J['sh'+s],J['ft'+s]))-.004,0)}
  const[lo,hi]=H.head,c=J.hed,w=(hi[0]-lo[0])/2,top=hi[1]-c[1],dz=(hi[2]+lo[2])/2-c[2],d=(hi[2]-lo[2])/2,ey=H.eye[1]-c[1],hm=M(D.hc,.9),rw=w*.93,rd=d*.90,zc=dz-.004;
  hm.side=T.DoubleSide;const fz=H.eye[2]-c[2];
  if(D.head==='cap'||D.head==='back'){const b=D.head==='back'?-1:1,y0=ey+(b>0?.031:.012),br=new T.Shape;br.absellipse(0,0,rw*.92,.046,0,PI);const bg=new T.ExtrudeGeometry(br,{depth:.0025,bevelEnabled:true,bevelSize:.0012,bevelThickness:.001,bevelSegments:2,curveSegments:26}),p=bg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/rw;p.setZ(i,p.getZ(i)+x*x*.010)}bg.computeVertexNormals();put('hed',bg,hm,0,y0,b>0?fz-.006:zc-rd*.93,[b>0?PI/2+.12:-PI/2-.25,0,0])}
  if(D.head==='bucket')put('hed',loft([[-.017,rw*1.52,rd*1.46,0,0],[-.015,rw*1.55,rd*1.49,0,0],[-.002,rw*1.28,rd*1.27,0,0],[.008,rw*1.10,rd*1.11,0,0]],36),hm,0,ey+.028,zc+.002,[-.06,0,0]);
  if(D.head==='bandana')for(const s of[-1,1])put('hed',new T.TubeGeometry(new T.CatmullRomCurve3([V(0,ey+.004,zc-rd*.98),V(s*.012,ey-.008,zc-rd-.012),V(s*.02,ey-.04,zc-rd-.014)]),10,.0048,8),hm);
  if(D.pony){const m=std('#241814',.55,0,{bumpMap:bumpT,bumpScale:.004}),cv=new T.CatmullRomCurve3([V(0,ey+.02,zc-rd*.94),V(0,ey+.022,zc-rd-.03),V(.004,ey-.03,zc-rd-.045),V(.0,ey-.1,zc-rd-.03)]),g=new T.TubeGeometry(cv,24,.021,12),p=g.attributes.position;for(let i=0;i<=24;i++){const o=cv.getPointAt(i/24),k=(.55+.75*sin(min(1,i/24*1.5)*PI*.62))*(1-(i/24)**4*.92);for(let j=0;j<=12;j++){const n=i*13+j;p.setXYZ(n,o.x+(p.getX(n)-o.x)*k,o.y+(p.getY(n)-o.y)*k,o.z+(p.getZ(n)-o.z)*k)}}g.computeVertexNormals();put('hed',g,m);put('hed',tor(.013,.004),hm,0,ey+.02,zc-rd-.012,[0,0,0])}
  if(D.chain){const o=J.che,n=sub3(J.nek,o),pts=[];for(let i=0;i<=30;i++){const a=i/30*2*PI;pts.push(V(sin(a)*.036,n[1]+.004-(.5-.5*cos(a))*.052,n[2]+.004+(-cos(a)*.034+.006)+(.5-.5*cos(a))*.036))}put('che',new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),90,.0017,8,true),std('#d8b25a',.24,1));put('che',rbox(.011,.015,.004,.002),std('#d8b25a',.24,1),0,n[1]-.054,n[2]+.082)}}

/* 관절 두 개짜리 팔다리 */
const colm=(x,y,z)=>[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]],dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
function two(S_,t,pole,a,b,sg){let d=sub3(t,S_),l=len3(d);const L=clamp(l,abs(a-b)+.004,(a+b)*.998);d=nrm(d);const A=Math.acos(clamp((a*a+L*L-b*b)/(2*a*L),-1,1)),p=nrm(sub3(pole,d.map(x=>x*dot3(pole,d)))),ca=cos(A),sa=sin(A),y=[0,1,2].map(i=>-(d[i]*ca+p[i]*sa)),z=[0,1,2].map(i=>(p[i]*ca-d[i]*sa)*sg),R1=colm(crs(y,z),y,z),R2=mul3(R1,axis3([1,0,0],sg*(PI-Math.acos(clamp((a*a+b*b-L*L)/(2*a*b),-1,1)))));
  const m=add3(S_,y.map(x=>-x*a)),e=add3(m,[-R2[1]*b,-R2[4]*b,-R2[7]*b]);return{R1,R2,m,e}}
function applyHuman(p,f,c,dt){const g=k=>c[Kx[k]],J=f.H.J,kl=f.kl,set=(n,x,r)=>setR(f.bn[n].matrix,x,r),fr=!f.pd;
  const P_=rotG(g('hp')+g('lx')*.28,g('hw'),g('hr')),C=mul3(P_,rotG(g('lx')*.72,g('ty'),g('rz')-g('hr'))),Sp=blendR(P_,C,.5),pel=[g('hx')*kl,f.ah+(.96+g('hy')-.085)*kl*.996,g('hz')*kl];
  const spi=add3(pel,mv3(P_,sub3(J.spi,J.pel))),che=add3(spi,mv3(Sp,sub3(J.che,J.spi))),Hd=mul3(C,rotG(g('nx'),g('ny')-g('ty')*.7,-g('rz')*.6)),Nk=blendR(C,Hd,.45),nek=add3(che,mv3(C,sub3(J.nek,J.che))),hed=add3(nek,mv3(Nk,sub3(J.hed,J.nek)));
  set('pel',pel,P_);set('spi',spi,Sp);set('che',che,C);set('nek',nek,Nk);set('hed',hed,Hd);
  ['L','R'].forEach((s,i)=>{const sg=i?-1:1,k=i?'r':'l',hj=add3(pel,mv3(P_,sub3(J['th'+s],J.pel))),t=[g(k+'fx')*kl+sg*max(0,f.hh-.088*kl)*.8,f.ah+max(-.004,g(k+'fy'))*kl,g(k+'fz')*kl],q=two(hj,t,mv3(P_,[clamp(g(k+'kx'),-.3,.3)*.5+sg*.07,0,1]),f.Lth,f.Lsh,1);set('th'+s,hj,q.R1);set('sh'+s,q.m,q.R2);
    const F_=rotG(g(k+'fp'),clamp(g(k+'fw'),-.35,.35)+g('hw')*(p.st==='dunk'?1:0),0);set('ft'+s,q.e,F_);f.feet[i]=q.e});
  const rb=[g('hx'),.98+g('hy'),g('hz')];f.pd=f.pd||[[],[]];f.el=f.el||[];
  ['L','R'].forEach((s,i)=>{const sg=i?-1:1,k=i?'r':'l',rs=add3(add3(rb,mv3(P_,[0,.05,0])),mv3(C,[sg*.198,.37,0])),d=sub3([g(k+'hx'),g(k+'hy'),g(k+'hz')],rs).map(x=>x*f.ka),lift=clamp(d[1]/(f.Lup+f.Lfo)+.1)*.028;
    const S_=add3(che,mv3(C,add3(sub3(J['up'+s],J.che),[-sg*lift*.5,lift,0]))),t=add3(S_,d),W_=palm(p,f.key,sg),kf=fr?1:1-exp(-13*dt),pd=f.pd[i];pd[0]=nrm(mix3(pd[0]||W_[0],W_[0],kf));const fa=nrm(f.fa&&f.fa[i]||d),dt_=W_[1]?nrm(W_[1]):fa;pd[1]=nrm(mix3(pd[1]||dt_,dt_,kf));
    let dF=nrm(mix3(fa,pd[1],.62));const wr=sub3(t,dF.map(x=>x*f.Lha)),po=mv3(C,[g(k+'ex'),g(k+'ey'),g(k+'ez')]),dn=nrm(sub3(wr,S_)),pp=sub3(po,dn.map(x=>x*dot3(po,dn))),kE=fr?1:1-exp(-10*dt);f.el[i]=mix3(f.el[i]||pp,pp,kE);
    const q=two(S_,wr,f.el[i],f.Lup,f.Lfo,-1);set('up'+s,S_,q.R1);set('fo'+s,q.m,q.R2);const ax=[-q.R2[1],-q.R2[4],-q.R2[7]];(f.fa||(f.fa=[]))[i]=ax;const bend=Math.acos(clamp(dot3(ax,dF),-1,1));if(bend>.95)dF=nrm(mix3(ax,dF,.95/bend));
    const y=dF.map(x=>-x);let n=sub3(pd[0],dF.map(x=>x*dot3(pd[0],dF)));if(len3(n)<.12)n=[-sg*1,0,.2];n=nrm(n);const x=n.map(v=>-sg*v),z=crs(x,y),Hh=colm(x,y,z);
    const fx_=[q.R2[0],q.R2[3],q.R2[6]],fz=[q.R2[2],q.R2[5],q.R2[8]],a=atan2(dot3(x,fz),dot3(x,fx_)),tw=clamp(-a,-2.2,2.2);set('tw'+s,add3(q.m,ax.map(v=>v*f.Lfo*.5)),mul3(q.R2,axis3([0,1,0],tw*.55)));set('ha'+s,q.e,Hh);const h=add3(add3(q.e,dF.map(v=>v*f.Lha*.92)),n.map(v=>v*.013));f.hand[i]=[h[2],h[0],h[1]];(f.pal||(f.pal=[]))[i]=n})}

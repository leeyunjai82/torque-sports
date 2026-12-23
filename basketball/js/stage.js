'use strict';
/* 렌더러, 아레나, 조명, 마루 반사, 후처리 */
let gl;const scene=new T.Scene,cam=new T.PerspectiveCamera(42,1,.1,900);let world=new T.Group;scene.add(world);const PLACE={};
const Q={level:2,dpr:1.5};
/* 타일링 노이즈 텍스처 */
function noiseField(n,oct,seed=1){const a=new Float32Array(n*n);let amp=1,tot=0;const rnd=(x,y,s)=>{let h=(x*374761393+y*668265263+s*1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967295};
  for(const f of oct){for(let y=0;y<n;y++){const v=y/n*f,yi=floor(v),t=v-yi,ty=t*t*(3-2*t);for(let x=0;x<n;x++){const u=x/n*f,xi=floor(u),q=u-xi,tx=q*q*(3-2*q),x1=(xi+1)%f,y1=(yi+1)%f;a[y*n+x]+=amp*lerp(lerp(rnd(xi,yi,seed+f),rnd(x1,yi,seed+f),tx),lerp(rnd(xi,y1,seed+f),rnd(x1,y1,seed+f),tx),ty)}}tot+=amp;amp*=.62}
  for(let i=0;i<a.length;i++)a[i]/=tot;return a}
const N1=noiseField(512,[4,9,21,47,111,256],3),N2=noiseField(512,[2,5,11,23],8);
const dataTex=(fn,srgb,rep=1)=>{const d=new Uint8Array(512*512*4);for(let i=0;i<512*512;i++){const c=fn(i);d[i*4]=c[0];d[i*4+1]=c[1];d[i*4+2]=c[2];d[i*4+3]=255}const t=new T.DataTexture(d,512,512);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(srgb)t.encoding=T.sRGBEncoding;t.repeat.set(rep,rep);t.needsUpdate=true;return t};
const bumpT=dataTex(i=>{const v=clamp(N1[i]*1.5-.25)*255;return[v,v,v]});
const concT=dataTex(i=>{const v=lerp(.62,1,clamp(N1[i]*1.3-.1))*lerp(.72,1,clamp(N2[i]*1.8-.4))*235;return[v,v*.985,v*.955]},true);
const std=(c,r,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const conc=(rep=2,c='#a8a59d')=>{const a=concT.clone(),b=bumpT.clone();a.needsUpdate=b.needsUpdate=true;a.repeat.set(rep,rep);b.repeat.set(rep,rep);return std(c,.9,0,{map:a,bumpMap:b,bumpScale:.02})};
const add=(g,m,x=0,y=0,z=0,rot=[0,0,0],par=world,sh=true)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);a.rotation.set(...rot);a.castShadow=sh;a.receiveShadow=true;par.add(a);return a};
const steel=std('#8d949c',.38,1),galv=std('#aab1b5',.45,.9,{bumpMap:bumpT,bumpScale:.002}),black=std('#15171a',.5,.3),paintR=std('#c8300d',.35,.1);

/* 바닥: 단풍나무 마루 */
const FX=17,FA=-9,FB=17,PX=matchMedia('(pointer:coarse)').matches?2048:4096,PZ=Math.round(PX*26/34),PK=PX/(FX*2),X=x=>(x+FX)*PK,Zz=z=>(z-FA)*PK;
function floorTex(){return canvasTex(PX,PZ,(g,w,h)=>{
  const pw=.083*PK,tone=[[204,158,104],[214,170,116],[195,148,95],[221,180,128],[208,162,110],[188,140,88]];
  for(let x=0,i=0;x<w;x+=pw,i++){let y=-R()*PK*1.4;while(y<h){const l=(.7+R()*1.5)*PK,c=tone[R()*6|0],k=.93+R()*.12;g.fillStyle=`rgb(${c.map(v=>v*k|0)})`;g.fillRect(x,y,pw+1,l);
    g.lineWidth=.7;for(let q=0;q<5;q++){g.strokeStyle=`rgba(${R()<.6?'120,76,36':'240,206,156'},${.08+R()*.14})`;const gx=x+R()*pw,b=(R()-.5)*pw*.8;g.beginPath();g.moveTo(gx,y);g.bezierCurveTo(gx+b,y+l*.3,gx-b,y+l*.7,gx+b*.4,y+l);g.stroke()}
    g.fillStyle='rgba(70,40,16,.5)';g.fillRect(x,y,pw,1);y+=l}g.fillStyle='rgba(70,40,16,.34)';g.fillRect(x,0,1,h)}
  const court=()=>{g.beginPath();g.rect(X(-CX),Zz(Z0),CX*2*PK,(Z1-Z0)*PK)},arc=r=>{g.beginPath();g.moveTo(X(-r),Zz(Z0));g.lineTo(X(-r),Zz(0));g.arc(X(0),Zz(0),r*PK,PI,0,true);g.lineTo(X(r),Zz(Z0))};
  // 코트 바깥: 무광 차콜 도장
  g.fillStyle='#1b1d20';g.beginPath();g.rect(0,0,w,h);g.rect(X(CX),Zz(Z0),-CX*2*PK,(Z1-Z0)*PK);g.fill('evenodd');
  g.save();court();g.clip();g.fillStyle='rgba(27,29,32,.94)';g.fillRect(X(-2.45),Zz(Z0),4.9*PK,(4.6-Z0)*PK);
  g.fillStyle='rgba(120,72,30,.2)';arc(ARC);g.fill();g.restore();
  g.strokeStyle='#f4f2ec';g.lineWidth=.05*PK;court();g.stroke();g.strokeRect(X(-2.45),Zz(Z0),4.9*PK,(4.6-Z0)*PK);g.beginPath();g.arc(X(0),Zz(4.6),1.8*PK,0,PI);g.stroke();g.setLineDash([.32*PK,.28*PK]);g.beginPath();g.arc(X(0),Zz(4.6),1.8*PK,PI,0);g.stroke();g.setLineDash([]);
  arc(ARC);g.stroke();g.beginPath();g.arc(X(0),Zz(0),1.25*PK,0,PI);g.stroke();for(const q of[-1,1])for(const z of[1.1,2,2.9,3.8]){g.fillStyle='#f4f2ec';g.fillRect(X(q*2.45)+(q<0?-.16*PK:0),Zz(z),.16*PK,.05*PK)}
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f4f2ec';g.font=`700 ${.62*PK}px "Saira Condensed","Arial Narrow",sans-serif`;g.save();g.translate(X(0),Zz(3.35));g.fillText('TORQUE',0,0);g.restore();
  g.fillStyle='rgba(27,29,32,.9)';g.font=`700 ${1.25*PK}px "Saira Condensed","Arial Narrow",sans-serif`;g.fillText('TORQUE 3x3',X(0),Zz(8.75));
  g.fillStyle='#f4f2ec';g.font=`700 ${.5*PK}px "Saira Condensed","Arial Narrow",sans-serif`;for(const q of[-1,1]){g.save();g.translate(X(q*7.95),Zz(4.6));g.rotate(-q*PI/2);g.fillText('STREET BASKETBALL',0,0);g.restore()}
  // 신발 자국과 잔흠집
  for(let i=0;i<260;i++){g.strokeStyle=`rgba(30,22,16,${.05+R()*.08})`;g.lineWidth=1+R()*2.5;g.beginPath();g.arc(X((R()-.5)*13),Zz(R()*9-1),(.1+R()*.5)*PK,R()*7,R()*7+.4);g.stroke()}})}
/* 야외 코트: 아스팔트 위 도장 */
function outdoorTex(o){return canvasTex(PX,PZ,(g,w,h)=>{const u=PX/4096;
  g.fillStyle=o.base;g.fillRect(0,0,w,h);
  const court=()=>{g.beginPath();g.rect(X(-CX),Zz(Z0),CX*2*PK,(Z1-Z0)*PK)},arc=q=>{g.beginPath();g.moveTo(X(-q),Zz(Z0));g.lineTo(X(-q),Zz(0));g.arc(X(0),Zz(0),q*PK,PI,0,true);g.lineTo(X(q),Zz(Z0))};
  g.fillStyle=o.out;g.fillRect(X(-8.6),Zz(-3.1),17.2*PK,14.6*PK);g.fillStyle=o.court;court();g.fill();g.save();court();g.clip();g.fillStyle=o.inner;arc(ARC);g.fill();g.fillStyle=o.key;g.fillRect(X(-2.45),Zz(Z0),4.9*PK,(4.6-Z0)*PK);g.beginPath();g.arc(X(0),Zz(4.6),1.8*PK,0,PI);g.fill();g.restore();
  g.strokeStyle='#e9e7df';g.lineWidth=.05*PK;court();g.stroke();g.strokeRect(X(-2.45),Zz(Z0),4.9*PK,(4.6-Z0)*PK);g.beginPath();g.arc(X(0),Zz(4.6),1.8*PK,0,PI);g.stroke();arc(ARC);g.stroke();g.beginPath();g.arc(X(0),Zz(0),1.25*PK,0,PI);g.stroke();
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(233,231,223,.92)';g.font=`700 ${1.15*PK}px "Saira Condensed","Arial Narrow",sans-serif`;g.fillText('TORQUE 3x3',X(0),Zz(8.75));
  // 골재 입자, 마모, 균열
  for(let i=0;i<70000;i++){const v=R();g.fillStyle=v<.5?`rgba(20,20,22,${.08+R()*.2})`:`rgba(255,250,240,${.04+R()*.13})`;const z=(1+R()*2.4)*u;g.fillRect(R()*w,R()*h,z,z)}
  for(let i=0;i<2600;i++){const a=R()*7,q=(R()**.6)*7.2;g.fillStyle=`rgba(96,96,98,${.1+R()*.22})`;g.beginPath();g.ellipse(X(cos(a)*q),Zz(3.5+sin(a)*q*.75),(2+R()*7)*u,(1+R()*4)*u,R()*3,0,7);g.fill()}
  for(let i=0;i<13;i++){let x=R()*w,y=R()*h,a=R()*7;for(const[c,l]of[['rgba(24,24,26,.75)',2.6]]){g.strokeStyle=c;g.lineWidth=l*u;g.beginPath();g.moveTo(x,y);for(let k=0;k<44;k++){a+=(R()-.5)*.95;x+=cos(a)*24*u;y+=sin(a)*24*u;g.lineTo(x,y)}g.stroke()}}
  for(let i=0;i<170;i++){g.strokeStyle=`rgba(14,14,16,${.06+R()*.12})`;g.lineWidth=(3+R()*6)*u;g.beginPath();g.arc(X((R()-.5)*12),Zz(R()*8),(.15+R()*.6)*PK,R()*7,R()*7+.5);g.stroke()}
  for(let i=0;i<22;i++){const x=R()*w,y=R()*h,q=(.4+R()*1.6)*PK,k=g.createRadialGradient(x,y,0,x,y,q);k.addColorStop(0,'rgba(24,20,16,.2)');k.addColorStop(1,'rgba(24,20,16,0)');g.fillStyle=k;g.fillRect(x-q,y-q,q*2,q*2)}})}
const FLOORS={arena:floorTex,coast:()=>outdoorTex({base:'#8d8a83',out:'#3f6f74',court:'#2f6b86',inner:'#3b7c96',key:'#b5583a'}),city:()=>outdoorTex({base:'#34373b',out:'#23292d',court:'#1d3a40',inner:'#254a50',key:'#23262b'})},floorCache={};
const refl={rgh:{value:0},wood:{value:1},wet:{value:0},cam:new T.PerspectiveCamera,m:new T.Matrix4,on:{value:1},tex:{value:null},gloss:{value:1}};
let floorMesh;
function makeFloor(){const nT=dataTex(i=>[N1[i]*255,N2[i]*255,0]),m=new T.MeshStandardMaterial({map:floorTex(),roughness:.38,metalness:0});
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,{rTex:refl.tex,rMat:{value:refl.m},rOn:refl.on,nT:{value:nT},gls:refl.gloss,rgh:refl.rgh,wood:refl.wood,wet:refl.wet});
    q.vertexShader='uniform mat4 rMat;varying vec4 vR;varying vec3 vW;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 wp_=modelMatrix*vec4(position,1.);vW=wp_.xyz;vR=rMat*wp_;');
    q.fragmentShader='uniform sampler2D rTex,nT;uniform float rOn,gls,rgh,wood,wet;varying vec4 vR;varying vec3 vW;\n'+q.fragmentShader
     .replace('#include <roughnessmap_fragment>','float fine=texture2D(nT,vW.xz*.31).r,big=texture2D(nT,vW.xz*.045).g;float pud=smoothstep(.52,.62,big+(fine-.5)*.07)*wet;float roughnessFactor=clamp(mix(.3+rgh+(fine-.5)*.16+(big-.5)*.18,.06,pud),.05,1.);diffuseColor.rgb*=1.-.42*wet*(.45+.55*pud);')
     .replace('#include <output_fragment>',`if(rOn>.5){vec2 q=vR.xy/vR.w;float cs=clamp(dot(normalize(vViewPosition),normal),0.,1.),fr=.045+.955*pow(1.-cs,5.);float pl=fract(vW.x/.083)-.5;vec2 j=vec2(pl*.0022*wood,(fine-.5)*.006*(1.-pud));
       vec3 rc=vec3(0.);float tw=0.;for(int i=0;i<13;i++){float fi=float(i)-6.;float wt=exp(-fi*fi*.07);vec2 o=vec2(fract(float(i)*.618)-.5,fi*.42)*(.0012+roughnessFactor*.014);rc+=wt*min(texture2D(rTex,q+j+o).rgb,vec3(5.));tw+=wt;}rc/=tw;outgoingLight=outgoingLight*(1.-fr*.75)+rc*(fr+.055*wood+.06*pud)*gls*(1.-smoothstep(.45,.95,roughnessFactor));}\n#include <output_fragment>`)};
  floorMesh=add(new T.PlaneGeometry(FX*2,FB-FA),m,0,0,(FA+FB)/2,[-PI/2,0,0],scene,false);}

/* 골대 */
const net=new T.Group;let boardGlass;
function makeHoop(){const h=new T.Group;world.add(h);
  add(rbox(.2,3.1,.2,.012),std('#1d2126',.42,.4),0,1.55,-2.05,[0,0,0],h);add(rbox(.62,.035,.62,.008),steel,0,.018,-2.05,[0,0,0],h);for(const a of[-1,1])for(const b of[-1,1])add(cyl(.022,.05,.004,6),steel,a*.24,.05,-2.05+b*.24,[0,0,0],h);
  add(rbox(.24,1.5,.26,.03),std('#1d1f23',.62),0,1.0,-2.02,[0,0,0],h);
  for(const s of[-1,1]){add(rbox(.05,.05,1.5,.006),std('#1d2126',.42,.4),s*.16,3.05,-1.32,[.0,0,0],h);add(rbox(.045,.045,1.62,.006),std('#1d2126',.42,.4),s*.16,3.42,-1.36,[-.42,0,0],h);add(rbox(.04,.95,.04,.005),steel,s*.3,3.42,-.57,[0,0,0],h)}
  add(rbox(.7,.05,.05,.006),steel,0,3.05,-.6,[0,0,0],h);add(rbox(.7,.05,.05,.006),steel,0,3.8,-.6,[0,0,0],h);
  boardGlass=add(rbox(1.8,1.1,.03,.004),new T.MeshPhysicalMaterial({color:'#c6d6da',roughness:.06,metalness:0,transparent:true,opacity:.24,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.6}),0,3.42,-.5,[0,0,0],h,false);
  const wht=std('#f1f1ec',.5),fr=(w,hh,t,x,y,z,m)=>{for(const s of[-1,1]){add(new T.BoxGeometry(w,t,.012),m,x,y+s*(hh/2-t/2),z,[0,0,0],h,false);add(new T.BoxGeometry(t,hh,.012),m,x+s*(w/2-t/2),y,z,[0,0,0],h,false)}};fr(1.8,1.1,.05,0,3.42,-.482,wht);fr(.6,.46,.05,0,3.36,-.482,wht);
  for(const s of[-1,1]){add(rbox(.05,1.16,.07,.01),black,s*.915,3.42,-.5,[0,0,0],h)}add(rbox(1.88,.06,.08,.02),std('#e04a12',.6),0,2.86,-.5,[0,0,0],h);
  const rm=std('#d9420f',.36,.55);add(new T.TorusGeometry(RIM.r,.0105,14,60),rm,0,RIM.y,0,[PI/2,0,0],h);add(new T.TorusGeometry(RIM.r+.012,.006,8,60),rm,0,RIM.y-.028,0,[PI/2,0,0],h);add(rbox(.2,.02,.2,.004),rm,0,RIM.y-.01,-.36,[0,0,0],h);add(rbox(.18,.13,.015,.004),rm,0,RIM.y-.05,-.462,[0,0,0],h);for(const s of[-1,1])add(cyl(.008,.27,.002,10),rm,s*.07,RIM.y-.055,-.35,[PI/2-.38,0,0],h);
  net.position.set(0,RIM.y-.02,0);h.add(net);const nm=std('#ebe8df',.95),Nn=12,at=(i,u)=>{const r=lerp(RIM.r,.115,u**.75),a=i/Nn*2*PI;return V(cos(a)*r,-u*.45,sin(a)*r)};
  for(let i=0;i<Nn;i++){add(tor(.012,.003),galv,cos(i/Nn*2*PI)*RIM.r,.0,sin(i/Nn*2*PI)*RIM.r,[0,-i/Nn*2*PI,0],net,false);for(const s of[1,-1])add(new T.TubeGeometry(new T.CatmullRomCurve3([...Array(9)].map((_,j)=>at(i+s*j*.25,j/8))),16,.0042,5),nm,0,0,0,[0,0,0],net)}}

/* 아레나: LED 전광판, 광고 보드, 관중석, 트러스 조명 */
const cars=[],beams=[],crowd={m:[],d:[]},led={};
const ledTex=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return{c,g:c.getContext('2d'),t,w,h}};
const ledMat=(t,k)=>{const m=new T.MeshBasicMaterial({map:t,color:new T.Color(k,k,k)});return m};
/* 대형 화면: 점수와 남은 시간, 방금 득점한 로봇 */
const ledC=t=>{const c=new T.Color(S.teams[t].c),h={};c.getHSL(h);return'#'+c.setHSL(h.h,min(1,h.s*1.15),max(.58,h.l)).getHexString()};
function drawLed(){const L=led.main;if(!L)return;const g=L.g,w=L.w,h=L.h,on=S.mode==='play',key=[on,S.score[0],S.score[1],Math.ceil(S.clock),S.ot,S.phase==='dead'?S.scorer?.ch.n:''].join();if(key===L.key)return;L.key=key;
  const F_=(s,z)=>`700 ${z}px "Saira Condensed","Arial Narrow",sans-serif`;g.fillStyle='#07080a';g.fillRect(0,0,w,h);g.textBaseline='middle';
  for(let i=0;i<26;i++){g.fillStyle=`rgba(224,74,18,${.05+.012*i})`;g.beginPath();const x=w*.03+i*w*.0385;g.moveTo(x,h);g.lineTo(x+h*.62,0);g.lineTo(x+h*.62+5+i*.5,0);g.lineTo(x+5+i*.5,h);g.fill()}
  g.fillStyle='rgba(7,8,10,.62)';g.fillRect(0,0,w,h);g.textAlign='center';
  if(!on){g.fillStyle='#f4f2ec';g.font=F_('',h*.62);g.fillText('TORQUE 3x3',w/2,h*.5);g.font=F_('',h*.1);g.fillStyle='#ff6a2b';g.fillText('STREET BASKETBALL',w/2,h*.88)}
  else if(S.phase==='dead'&&S.scorer){g.fillStyle=ledC(S.scorer.team);g.font=F_('',h*.58);g.fillText(S.scorer.ch.n.toUpperCase(),w/2,h*.45);g.fillStyle='#f4f2ec';g.font=F_('',h*.2);g.fillText('+'+B.pts,w/2,h*.83)}
  else{g.font=F_('',h*.74);g.fillStyle=ledC(0);g.fillText(S.score[0],w*.23,h*.5);g.fillStyle=ledC(1);g.fillText(S.score[1],w*.77,h*.5);const t=Math.ceil(S.clock);g.fillStyle='#f4f2ec';g.font=F_('',h*.34);g.fillText(S.ot?'OT':(t/60|0)+':'+String(t%60).padStart(2,'0'),w/2,h*.44);g.font=F_('',h*.11);g.fillStyle='#8f969d';g.fillText('TORQUE 3x3',w/2,h*.74)}
  // LED 화소 격자
  g.fillStyle='rgba(0,0,0,.3)';for(let x=0;x<w;x+=4)g.fillRect(x,0,1,h);for(let y=0;y<h;y+=4)g.fillRect(0,y,w,1);L.t.needsUpdate=true}
function makeCity(){
  const blk=std('#0e0f11',.72,.2),panel=std('#1a1c1f',.82,0,{bumpMap:bumpT,bumpScale:.004}),alu=std('#8b9198',.36,1),dark=std('#26292d',.5,.6);
  add(new T.PlaneGeometry(120,120),std('#131416',.9),0,-.03,0,[-PI/2,0,0],world,false);
  // 정면 LED 월
  led.main=ledTex(1536,512);add(rbox(15.6,5.5,.4,.06),blk,0,7.0,-13.4);led.wall=add(new T.PlaneGeometry(15,5),ledMat(led.main.t,1.55),0,7.0,-13.18,[0,0,0],world,false);
  const wl=new T.PointLight('#ffb38a',22,18,2);wl.position.set(0,5.4,-10.4);world.add(wl);
  // 코트 둘레 LED 보드
  const bd=ledTex(2048,96),g=bd.g;g.fillStyle='#08090b';g.fillRect(0,0,2048,96);g.textBaseline='middle';g.font='700 66px "Saira Condensed","Arial Narrow",sans-serif';for(let i=0;i<4;i++){g.fillStyle='#f4f2ec';g.fillText('TORQUE 3x3',i*512+20,50);g.fillStyle='#ff5a1c';g.fillRect(i*512+318,24,120,48);g.fillStyle='#08090b';g.font='700 38px "Saira Condensed","Arial Narrow",sans-serif';g.fillText('LIVE',i*512+346,50);g.font='700 66px "Saira Condensed","Arial Narrow",sans-serif'}bd.t.wrapS=T.RepeatWrapping;led.board=bd;
  const board=(x,z,w,ry)=>{const q=new T.Group;q.position.set(x,0,z);q.rotation.y=ry;world.add(q);add(rbox(w,.86,.16,.03),blk,0,.45,-.09,[0,0,0],q);const t=bd.t.clone();t.needsUpdate=true;t.repeat.set(w/16,1);(led.b||(led.b=[])).push(t);add(new T.PlaneGeometry(w-.08,.72),ledMat(t,1.35),0,.46,0,[0,0,0],q,false);add(rbox(w,.05,.24,.02),dark,0,.9,-.08,[0,0,0],q)};
  board(0,-3.5,17.4,0);board(-9.0,2.6,11.6,PI/2);board(9.0,2.6,11.6,-PI/2);
  // 계단식 관중석
  const seats=[],ppl=[],row=(x,z,ry,n,r)=>{for(let i=0;i<r;i++){const c=cos(ry),q=sin(ry),d=i*.95,cx=x-q*d,cz=z-c*d,y=.45+i*.42;add(new T.BoxGeometry(n*.62+1.2,y+.0,.95),panel,cx,y/2,cz,[0,ry,0],world,false);add(new T.BoxGeometry(n*.62+1.2,.025,.03),stepM,cx+q*.47,y+.0,cz+c*.47,[0,ry,0],world,false);
    for(let k=0;k<n;k++){const u=(k-(n-1)/2)*.62;if(k%13===6)continue;const px=cx+c*u,pz=cz-q*u;seats.push([px,y,pz,ry]);if(R()<.86)ppl.push([px,y,pz,ry])}}};
  const stepM=new T.MeshBasicMaterial({color:new T.Color(.5,.3,.16)});
  row(-11.4,3.2,PI/2,25,8);row(11.4,3.2,-PI/2,25,8);row(0,-6.0,0,30,5);
  const O=new T.Object3D,inst=(geo,mat,list,f)=>{const m=new T.InstancedMesh(geo,mat,list.length);list.forEach((p,i)=>{f(p,i);O.updateMatrix();m.setMatrixAt(i,O.matrix)});m.receiveShadow=true;world.add(m);return m};
  inst(rbox(.5,.46,.07,.025),std('#2b2e33',.7),seats,p=>{O.position.set(p[0]-sin(p[3])*.2,p[1]+.62,p[2]-cos(p[3])*.2);O.rotation.set(-.14,p[3],0,'YXZ');O.scale.setScalar(1)});inst(rbox(.48,.08,.44,.03),std('#2b2e33',.7),seats,p=>{O.position.set(p[0],p[1]+.42,p[2]);O.rotation.set(0,p[3],0)});
  // 관중: 앉은 사람 (어두운 객석이라 단순 형태)
  const body=loft([[0,.17,.13,0,0,2.6],[.2,.17,.125,0,-.01,2.4],[.4,.2,.12,0,-.02,2.4],[.5,.12,.08,0,-.02],[.54,.05,.05,0,-.02]],14,2),legs=rbox(.32,.13,.46,.06),head=new T.SphereGeometry(.105,14,12),cl=['#34383f','#4c4038','#59616b','#7b2f1c','#23364a','#8a8579','#2d3a33','#a39a8c'],sk=['#c99874','#e0b493','#8d5d40','#d8a684'],pm=std('#ffffff',.85);
  crowd.p=ppl.map(p=>[...p,R()*7,.9+R()*.16]);const mk=(geo,cs)=>{const m=new T.InstancedMesh(geo,pm,ppl.length);for(let i=0;i<ppl.length;i++)m.setColorAt(i,new T.Color(cs[R()*cs.length|0]));world.add(m);m.instanceMatrix.setUsage(T.DynamicDrawUsage);return m};crowd.m=[mk(body,cl),mk(legs,['#1c1f25','#272b33','#3a3430']),mk(head,sk),mk(new T.SphereGeometry(.115,12,8,0,2*PI,0,PI*.55),['#17130f','#2b1d14','#3d2a1c','#101114'])];crowdStep(0,1);
  // 벽: 세로 흡음 패널과 간접 조명
  for(const[x,z,ry,w]of[[-21,0,PI/2,44],[21,0,-PI/2,44],[0,-14.4,0,44]]){const n=Math.round(w/1.1);for(let i=0;i<n;i++){const u=(i-(n-1)/2)*1.1;add(rbox(1.02,13,.18,.02),panel,x+cos(ry)*u,6.5,z-sin(ry)*u,[0,ry,0],world,false)}for(let i=0;i<n;i+=5){const u=(i-(n-1)/2)*1.1+.55;add(new T.PlaneGeometry(.045,12.4),new T.MeshBasicMaterial({color:new T.Color(1.5,.78,.42)}),x+cos(ry)*u+sin(ry)*.12,6.5,z-sin(ry)*u+cos(ry)*.12,[0,ry,0],world,false)}}
  add(new T.PlaneGeometry(60,60),std('#0b0c0e',.95),0,13.2,0,[PI/2,0,0],world,false);
  // 트러스
  const bars=[],truss=(x,y,z,len,ry)=>{const c=cos(ry),q=sin(ry),P_=(u,a,b)=>V(x+c*u-q*b,y+a,z-q*u-c*b);for(const a of[-.22,.22])for(const b of[-.22,.22])bars.push([P_(-len/2,a,b),P_(len/2,a,b),.026]);const n=Math.round(len/.5);for(let i=0;i<n;i++){const u=-len/2+i*len/n,v=u+len/n,f=i%2?1:-1;for(const e of[-.22,.22]){bars.push([P_(u,-.22*f,e),P_(v,.22*f,e),.011]);bars.push([P_(u,e,-.22*f),P_(v,e,.22*f),.011])}}};
  truss(-7.4,10.4,2.4,23,PI/2);truss(7.4,10.4,2.4,23,PI/2);truss(0,10.4,8.6,20,0);truss(0,10.4,-4.6,20,0);const bm=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,8),alu,bars.length);bars.forEach(([a,b,r],i)=>{const d=b.clone().sub(a),l=d.length();O.position.copy(a).add(b).multiplyScalar(.5);O.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());O.scale.set(r,l,r);O.updateMatrix();bm.setMatrixAt(i,O.matrix)});O.scale.setScalar(1);world.add(bm);
  // 조명 기구
  const lens=new T.MeshBasicMaterial({color:new T.Color(12,11.2,10)});for(const[x,z]of[[-7.4,8.6],[7.4,8.6],[-7.4,-4.6],[7.4,-4.6],[-7.4,2],[7.4,2],[-3,8.6],[3,8.6],[-3,-4.6],[3,-4.6]]){const q=new T.Group;q.position.set(x,9.95,z);q.lookAt(x*.1,0,3+z*.12);world.add(q);add(cyl(.2,.42,.03),blk,0,0,0,RZ,q);add(cyl(.215,.05,.01),dark,0,0,.2,RZ,q);add(new T.CircleGeometry(.165,28),lens,0,0,.227,[0,0,0],q,false);
    const c=new T.Mesh(new T.ConeGeometry(1.9,9,36,1,true),coneM());c.geometry.translate(0,-4.5,0);c.rotation.x=-PI/2;c.position.z=.2;q.add(c);beams.push(c)}
  // 기술석
  add(rbox(4.6,.05,.75,.01),dark,-6.4,.78,-2.6+-.0,[0,0,0],world);for(const x of[-8.4,-4.4])add(rbox(.06,.76,.6,.01),dark,x,.38,-2.6);for(const x of[-7.6,-6.2,-5])add(rbox(.52,.33,.025,.008),blk,x,1.0,-2.62,[-.12,0,0])}
const coneM=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:beamU,vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying vec3 n,v;uniform float k;void main(){float a=pow(u.y,2.4)*pow(abs(dot(normalize(n),normalize(v))),1.7)*k;if(!(a<1.))a=0.;gl_FragColor=vec4(vec3(1.,.95,.88)*a,a);}'});
const beamU={k:{value:.05}};
let crowdT=0;function crowdStep(dt,force){crowdT-=dt;if(!force&&crowdT>0)return;crowdT=.05;const up=S.mode==='play'&&(S.phase==='dead'||S.phase==='over'),M=new T.Matrix4,Qn=new T.Quaternion,E_=new T.Euler,sc=V(),ps=V();
  crowd.p.forEach((p,i)=>{const[x,y,z,ry,ph,s]=p,j=up?max(0,sin(S.t*9+ph))*.2:0,st=up&&i%3===0?.34:0,sw=sin(S.t*.8+ph)*.03;Qn.setFromEuler(E_.set(up?-.05:.06,ry+sw*2,sw));sc.setScalar(s);const f=V(sin(ry),0,cos(ry));
    crowd.m[0].setMatrixAt(i,M.compose(ps.set(x,y+.46+st+j,z),Qn,sc));crowd.m[2].setMatrixAt(i,M.compose(ps.set(x+f.x*.02,y+.46+(.66)*s+st+j,z+f.z*.02),Qn,sc));crowd.m[3].setMatrixAt(i,M.compose(ps.set(x-f.x*.012,y+.46+(.675)*s+st+j,z-f.z*.012),Qn,sc));
    if(force||up||p.was){Qn.setFromEuler(E_.set(st?PI/2.3:0,ry,0,'YXZ'));crowd.m[1].setMatrixAt(i,M.compose(ps.set(x+f.x*(st?.02:.2),y+.5+(st?-.02:0)+j*.6,z+f.z*(st?.02:.2)),Qn,sc))}p.was=up});crowd.m.forEach(m=>m.instanceMatrix.needsUpdate=true)}
const keyL=new T.SpotLight('#fff1df',900,44,.74,.6,2),fillL=new T.SpotLight('#e6eeff',520,44,.78,.7,2),backA=new T.SpotLight('#dfe9ff',620,40,.74,.6,2),backB=new T.SpotLight('#ffd9b8',420,40,.74,.6,2),hemi=new T.HemisphereLight('#aab4c4','#5a4630',.4);
const sky={u:{a:{value:new T.Color},b:{value:new T.Color},c:{value:new T.Color},sd:{value:V(0,1,0)},sc:{value:new T.Color},cl:{value:0}}},sunL=new T.DirectionalLight('#ffe2b8',0);
/* 조명 연출 */
const SKY={coast:{place:'coast',key:0,fill:0,back:0,backB:0,h:1.7,hc:'#bcd6f2',hg:'#a08a70',beam:0,env:.8,gloss:.5,rgh:.42,sun:4.6,sunc:'#ffd9a6',dir:[-.62,.62,.12],a:'#2a6fc0',b:'#83b9e4',c:'#f4dcc0',cl:1,fog:'#d9d6cf',fd:.0021,ex:1.12,sat:1.12,tint:[1.05,1.0,.94]},city:{place:'city',key:640,fill:420,back:460,backB:460,h:.42,hc:'#7d93bd',hg:'#4a3a34',beam:.028,env:1.25,gloss:1.15,rgh:.26,wet:1,a:'#070c18',b:'#131d33',c:'#4d4146',cl:0,fog:'#1a2233',fd:.0042,ex:1.5,sat:1.08,tint:[1,1,1.03]},match:{key:900,fill:560,back:560,backB:420,h:.62,beam:.03,env:1.15,gloss:1},show:{key:560,fill:70,back:760,backB:640,h:.13,beam:.085,env:.75,gloss:1.15},warm:{key:820,fill:240,back:300,backB:760,h:.36,beam:.055,env:1,gloss:1.05,kc:'#ffd3a1',fc:'#ffe0c4'}};
let envRT,shadowLite=[];
function makeLights(){for(const[l,x,y,z]of[[keyL,-7.4,9.7,8.6],[fillL,7.4,9.7,8.6],[backA,7.4,9.7,-4.6],[backB,-7.4,9.7,-4.6]]){l.position.set(x,y,z);l.target.position.set(0,.6,l===backA||l===backB?4.5:2.4);scene.add(l,l.target)}
  keyL.castShadow=true;keyL.shadow.mapSize.set(2048,2048);keyL.shadow.bias=-.0002;keyL.shadow.normalBias=.012;keyL.shadow.radius=3.2;keyL.shadow.camera.near=3;keyL.shadow.camera.far=26;scene.add(hemi);
  scene.add(sunL,sunL.target);sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);Object.assign(sunL.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:90});sunL.shadow.bias=-.0003;sunL.shadow.normalBias=.025;
  const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:sky.u,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform vec3 a,b,c,sd,sc;uniform float cl;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   float fb(vec2 p){float s=0.,k=.5;for(int i=0;i<6;i++){s+=k*n(p);p=p*2.03+7.1;k*=.5;}return s;}void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 k=mix(c,b,1.-exp(-y*7.));k=mix(k,a,1.-exp(-y*1.9));float s=max(dot(v,sd),0.);k+=sc*(pow(s,6.)*.16+pow(s,60.)*.5);
   if(cl>0.&&v.y>.015){vec2 p=v.xz/(v.y+.09);float f=fb(p*.85),q=smoothstep(.5,.78,f)*smoothstep(.015,.14,v.y)*cl;float lit=clamp(1.15-(fb(p*.85+sd.xz*.22)-f)*3.2-f*.45,.35,1.3);k=mix(k,mix(b*.75,vec3(1.)+sc*.35,lit*.7)*(.65+.6*lit),q*.88);}
   k+=sc*16.*smoothstep(.99955,.9998,s)*step(.001,cl);gl_FragColor=vec4(k,1.);}`});scene.add(new T.Mesh(new T.SphereGeometry(800,48,24),m));
}
let curK;function setSky(n){const k=curK=SKY[n]||SKY.match,pl=k.place||'arena';for(const q in PLACE)PLACE[q].visible=q===pl;
  floorMesh.material.map=floorCache[pl]||(floorCache[pl]=FLOORS[pl]());floorMesh.material.needsUpdate=true;refl.rgh.value=k.rgh||0;refl.wood.value=pl==='arena'?1:0;refl.wet.value=k.wet||0;
  for(const c of'abc')sky.u[c].value.set(k[c]||'#050607');sky.u.cl.value=k.cl||0;sky.u.sc.value.set(k.sunc||'#000');if(k.dir){sky.u.sd.value.set(...k.dir).normalize();sunL.position.copy(sky.u.sd.value).multiplyScalar(42).add(V(0,0,3.5));sunL.target.position.set(0,0,3.5)}
  sunL.visible=!!k.sun;sunL.intensity=k.sun||0;sunL.color.set(k.sunc||'#fff');for(const[l,i]of[[keyL,k.key],[fillL,k.fill],[backA,k.back],[backB,k.backB]]){l.intensity=i;l.visible=i>0}
  keyL.color.set(k.kc||'#fff1df');fillL.color.set(k.fc||'#e6eeff');hemi.intensity=k.h;hemi.color.set(k.hc||'#aab4c4');hemi.groundColor.set(k.hg||'#5a4630');beamU.k.value=k.beam;refl.gloss.value=k.gloss;scene.fog=new T.FogExp2(k.fog||'#0b0c0f',k.fd||.009);
  mF.uniforms.ex.value=k.ex||1.5;mF.uniforms.sat.value=k.sat||1;mF.uniforms.tn.value.set(...(k.tint||[1,1,1]));drawLed();
  // 실제 장면을 큐브맵으로 구워 금속·도장에 비치게 함
  scene.environment=null;const pm=new T.PMREMGenerator(gl),hid=dyn.filter(o=>o.visible);hid.forEach(o=>o.visible=false);refl.on.value=0;scene.position.y=-1.6;scene.updateMatrixWorld(true);envRT?.dispose();envRT=pm.fromScene(scene,.02,.1,400);scene.position.y=0;scene.updateMatrixWorld(true);hid.forEach(o=>o.visible=true);scene.environment=envRT.texture;refl.on.value=Q.level>0?1:0;envI=k.env;scene.traverse(o=>{for(const m of[].concat(o.material||[]))if('envMapIntensity'in m&&!m.fixEnv)m.envMapIntensity=envI*(m===boardGlass.material?1.6:1)});pm.dispose()}
let envI=1;const dyn=[];

/* 공 · 표시 · 접지 그림자 */
let ball,ring,land,tri,trail=[],blobs=[],sparks,puffs=[];
const softT=canvasTex(128,128,(g)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.45,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)},false);
function makeProps(){const bt=canvasTex(1024,512,(g,w,h)=>{g.fillStyle='#b8541f';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=R()<.5?'#a3471866':'#c9632a66';g.fillRect(R()*w,R()*h,2,2)}g.strokeStyle='#140c09';g.lineWidth=9;g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);for(const x of[0,w/2,w]){g.moveTo(x,0);g.lineTo(x,h)}g.stroke();for(const x of[w/4,w*.75]){g.beginPath();g.ellipse(x,h/2,w*.115,h*.36,0,0,7);g.stroke()}}),bb=canvasTex(1024,512,(g,w,h)=>{g.fillStyle='#888';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=7)for(let x=(y/7%2)*4;x<w;x+=8){g.fillStyle='#fff';g.beginPath();g.arc(x,y,2.4,0,7);g.fill()}g.strokeStyle='#000';g.lineWidth=11;g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);for(const x of[0,w/2,w]){g.moveTo(x,0);g.lineTo(x,h)}g.stroke();for(const x of[w/4,w*.75]){g.beginPath();g.ellipse(x,h/2,w*.115,h*.36,0,0,7);g.stroke()}},false);
  ball=add(new T.SphereGeometry(BR,48,32),std('#ffffff',.72,0,{map:bt,bumpMap:bb,bumpScale:.0016}),0,0,0,[0,0,0],scene);
  const flat=(g,c,o,map)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color:c,map,transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-PI/2;m.position.y=.012;scene.add(m);dyn.push(m);return m};
  ring=flat(new T.RingGeometry(.46,.48,72),new T.Color(1.5,.42,.1),.95);land=flat(new T.RingGeometry(.26,.31,48),new T.Color(2,2,2),.9);
  tri=new T.Mesh(new T.ConeGeometry(.05,.085,4),new T.MeshBasicMaterial({color:new T.Color(1.7,.5,.14)}));tri.rotation.x=PI;scene.add(tri);
  for(let i=0;i<25;i++)blobs.push(flat(new T.PlaneGeometry(1,1),'#000000',.5,softT));
  for(let i=0;i<10;i++){const m=new T.Sprite(new T.SpriteMaterial({map:softT,color:'#b9b3a8',transparent:true,opacity:0,depthWrite:false}));m.life=0;scene.add(m);puffs.push(m)}
  const N=60,g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*6),3));sparks=new T.LineSegments(g,new T.LineBasicMaterial({color:new T.Color(6,3.4,1.2),transparent:true}));sparks.frustumCulled=false;sparks.d=[...Array(N)].map(()=>({p:V(0,-9,0),v:V(),l:0}));scene.add(sparks);dyn.push(ball,tri,sparks,...puffs)}
fx.puff=(x,z)=>{for(let k=0;k<2;k++){const m=puffs.find(q=>q.life<=0);if(m){m.life=1;m.position.set(x+(R()-.5)*.3,.08,z+(R()-.5)*.3)}}};
fx.burst=(x,y,z)=>{let k=26;for(const s of sparks.d)if(s.l<=0&&k-->0){s.p.set(x,y,z);s.v.set((R()-.5)*7,(R()-.2)*5,(R()-.5)*7);s.l=.25+R()*.35}};
function fxStep(dt){for(const m of puffs)if(m.life>0){m.life-=dt*2.6;m.scale.setScalar(.25+(1-m.life)*.7);m.position.y+=dt*.25;m.material.opacity=max(0,m.life)*.16}
  const a=sparks.geometry.attributes.position;sparks.d.forEach((s,i)=>{if(s.l>0){s.l-=dt;s.v.y-=9*dt;s.p.addScaledVector(s.v,dt);if(s.p.y<.02){s.p.y=.02;s.v.y*=-.4}}else s.p.y=-9;a.setXYZ(i*2,s.p.x,s.p.y,s.p.z);a.setXYZ(i*2+1,s.p.x-s.v.x*.022,s.p.y-s.v.y*.022,s.p.z-s.v.z*.022)});a.needsUpdate=true;
  if(PLACE.arena.visible){drawLed();crowdStep(dt);for(const t of led.b)t.offset.x=(t.offset.x+dt*.03)%1}else placeStep(dt)}

/* 후처리: 빛 번짐, 필름 톤, 비네트 */
const post={cam:new T.OrthographicCamera(-1,1,1,-1,0,1),sc:new T.Scene,q:null};
const sh=(u,f)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;'+f});
const mB=sh({t:{value:null},k:{value:1}},'uniform sampler2D t;uniform float k;void main(){vec3 c=min(texture2D(t,u).rgb,vec3(12.));if(!(c.r+c.g+c.b<1e3))c=vec3(0.);float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*mix(1.,smoothstep(1.1,3.,l),k),1.);}'),
 mG=sh({t:{value:null},d:{value:new T.Vector2}},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}'),
 mF=sh({t:{value:null},b1:{value:null},b2:{value:null},s:{value:0},r:{value:new T.Vector2},ex:{value:1.5},sat:{value:1},tn:{value:V(1,1,1)}},`uniform float ex,sat;uniform vec3 tn;uniform sampler2D t,b1,b2;uniform float s;uniform vec2 r;vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081;return clamp(a/b*mat3(1.60475,-.53108,-.07367,-.10208,1.10813,-.00605,-.00327,-.07276,1.07602),0.,1.);}
 void main(){vec3 c=texture2D(t,u).rgb+texture2D(b1,u).rgb*.22+texture2D(b2,u).rgb*.2;vec2 q=u-.5;c*=1.-dot(q,q)*.75;c=aces(c*tn*ex);float lu=dot(c,vec3(.2126,.7152,.0722));c=clamp(mix(vec3(lu),c,sat),0.,1.);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.41667))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy+s,vec2(12.98,78.23)))*43758.5)-.5)*.022;gl_FragColor=vec4(c,1.);}`);
let RT={};
function size(){const w=max(2,innerWidth),h=max(2,innerHeight),d=[1,1.25,1.75][Q.level];gl.setPixelRatio(min(devicePixelRatio||1,d));gl.setSize(w,h,false);const W=gl.domElement.width,H=gl.domElement.height;for(const k in RT)RT[k].dispose();
  const mk=(a,b,s=0)=>new T.WebGLRenderTarget(max(2,a|0),max(2,b|0),{type:T.HalfFloatType,samples:s,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  RT={m:mk(W,H,Q.level?4:0),a:mk(W/4,H/4),b:mk(W/4,H/4),c:mk(W/12,H/12),d:mk(W/12,H/12),r:mk(W*(Q.level>1?.6:.4),H*(Q.level>1?.6:.4))};refl.tex.value=RT.r.texture;cam.aspect=w/h;cam.updateProjectionMatrix()}
function fsPass(m,to){post.q.material=m;gl.setRenderTarget(to);gl.render(post.sc,post.cam)}
const _r=V(),_t2=V(),_up=V();
function present(){
  cam.updateMatrixWorld();if(refl.on.value){const c=refl.cam;c.projectionMatrix.copy(cam.projectionMatrix);c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);c.position.set(cam.position.x,-cam.position.y,cam.position.z);cam.getWorldDirection(_t2);_r.set(_t2.x,-_t2.y,_t2.z).add(c.position);_up.set(0,1,0).applyQuaternion(cam.quaternion);c.up.set(-_up.x,_up.y,-_up.z).multiplyScalar(-1).negate();c.up.set(_up.x,-_up.y,_up.z).negate();c.lookAt(_r);c.updateMatrixWorld();
    refl.m.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    floorMesh.visible=false;const hid=[ring,land,...blobs].filter(o=>o.visible);hid.forEach(o=>o.visible=false);const au=gl.shadowMap.autoUpdate;gl.setRenderTarget(RT.r);gl.clear();gl.render(scene,c);gl.shadowMap.autoUpdate=false;floorMesh.visible=true;hid.forEach(o=>o.visible=true);gl.setRenderTarget(RT.m);gl.clear();gl.render(scene,cam);gl.shadowMap.autoUpdate=au}
  else{gl.setRenderTarget(RT.m);gl.clear();gl.render(scene,cam)}
  mB.uniforms.t.value=RT.m.texture;mB.uniforms.k.value=1;fsPass(mB,RT.a);const g=(s,d,x,y)=>{mG.uniforms.t.value=s.texture;mG.uniforms.d.value.set(x/s.width,y/s.height);fsPass(mG,d)};g(RT.a,RT.b,1,0);g(RT.b,RT.a,0,1);mB.uniforms.t.value=RT.a.texture;mB.uniforms.k.value=0;fsPass(mB,RT.c);g(RT.c,RT.d,1,0);g(RT.d,RT.c,0,1);g(RT.c,RT.d,2,0);g(RT.d,RT.c,0,2);
  Object.assign(mF.uniforms,{});mF.uniforms.t.value=RT.m.texture;mF.uniforms.b1.value=RT.a.texture;mF.uniforms.b2.value=RT.c.texture;mF.uniforms.s.value=(S.t*60%97)|0;fsPass(mF,null)}
function initStage(canvas){gl=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});gl.physicallyCorrectLights=true;gl.outputEncoding=T.LinearEncoding;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;post.q=new T.Mesh(new T.PlaneGeometry(2,2),mB);post.q.frustumCulled=false;post.sc.add(post.q);makeFloor();makeHoop();makeLights();const root=world;for(const[n,f]of[['arena',makeCity],['coast',makeCoast],['city',makeTowers]]){world=PLACE[n]=new T.Group;root.add(world);f()}world=root;makeProps()}

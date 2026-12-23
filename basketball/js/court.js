'use strict';
/* 농구 코트: 바닥 도장, 골대, 공 */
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


function basketBall(){const bt=canvasTex(1024,512,(g,w,h)=>{g.fillStyle='#b8541f';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=R()<.5?'#a3471866':'#c9632a66';g.fillRect(R()*w,R()*h,2,2)}g.strokeStyle='#140c09';g.lineWidth=9;g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);for(const x of[0,w/2,w]){g.moveTo(x,0);g.lineTo(x,h)}g.stroke();for(const x of[w/4,w*.75]){g.beginPath();g.ellipse(x,h/2,w*.115,h*.36,0,0,7);g.stroke()}}),bb=canvasTex(1024,512,(g,w,h)=>{g.fillStyle='#888';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=7)for(let x=(y/7%2)*4;x<w;x+=8){g.fillStyle='#fff';g.beginPath();g.arc(x,y,2.4,0,7);g.fill()}g.strokeStyle='#000';g.lineWidth=11;g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);for(const x of[0,w/2,w]){g.moveTo(x,0);g.lineTo(x,h)}g.stroke();for(const x of[w/4,w*.75]){g.beginPath();g.ellipse(x,h/2,w*.115,h*.36,0,0,7);g.stroke()}},false);return[bt,bb]}
const SPORT={key:'torque3x3',bytes:15.4e6,title:'TORQUE 3x3',sub:'STREET BASKETBALL',half:9,near:8.8,make(){makeHoop();boardGlass.material.userData.envK=1.6},ball:basketBall,
 floors:{arena:floorTex,coast:()=>outdoorTex({base:'#8d8a83',out:'#3f6f74',court:'#2f6b86',inner:'#3b7c96',key:'#b5583a'}),city:()=>outdoorTex({base:'#34373b',out:'#23292d',court:'#1d3a40',inner:'#254a50',key:'#23262b'})}};

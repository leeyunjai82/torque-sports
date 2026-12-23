'use strict';
/* 풋살 동작: 공통 달리기 위에 차기, 태클, 다이빙, 볼 다루기를 얹음 */
const MIRX=/^(hx|hr|hw|ty|rz|ny|lhx|rhx|lfx|rfx|lfw|rfw|lex|rex|lkx|rkx)$/;
function clipF(n,t,left){const a=clipAt(n,t),o={};MK.forEach((k,i)=>o[k]=a[i]);if(!left)return o;const m={};for(const k in o){const q=/^[lr](h|f|e|k)/.test(k)&&k!=='lx'?(k[0]==='l'?'r':'l')+k.slice(1):k;m[q]=MIRX.test(k)?-o[k]:o[k]}return m}
const pose0=pose;
mode=p=>{if(p.st!=='move')return p.st+(p.st==='drib'?p.mv:'')+(p.st==='gkthrow'?(p.did?'2':''):'');if(S.phase==='dead'&&S.pt>.35||S.phase==='over')return S.phase+(p.team===(S.phase==='dead'?S.lastTeam:S.score[0]>S.score[1]?0:1)?'W':'L');if(p.gk)return'gk';return p.chg>0?'wind':S.poss!==p.team&&S.phase==='live'&&hypot(p.vx,p.vz)<3&&dist(p,B)<3?'mark':'free'};
pose=function(p,f,dt,md){
  if(md==='menu'||/^(dead|over)/.test(md))return pose0(p,f,dt,md);
  const st=p.st,t=p.t;p.st='move';const o=pose0(p,f,dt,'free');p.st=st;
  const Set=q=>Object.assign(o,q),on=(K,x,y,z)=>{o[K+'hx']=x;o[K+'hy']=y;o[K+'hz']=z},v=hypot(p.vx,p.vz)/p.scale,br=sin(S.t*2.2+p.ch.h*40),K_1=p.kf>0;
  // 팔을 몸에서 조금 벌려 균형을 잡음
  if(st==='move'){const w=md==='mark'?.12:md==='wind'?.08:.03;o.lhx+=w;o.rhx-=w;if(md==='mark')Set({hy:o.hy-.10,lx:o.lx+.12,lfx:o.lfx+.05,rfx:o.rfx-.05,nx:-.1});
    if(B.holder===p&&!p.gk)o.nx=clamp(.42-v*.05,.1,.42)-o.lx*.6;
    if(md==='wind'){const q=clamp(p.chg/CHG);o.lx+=.08+.1*q;o.ty+=(K_1?1:-1)*.25*q;o.nx=.1}
    if(md==='gk'){on('l',.42,.98+br*.01,.34);on('r',-.42,.98-br*.01,.34);Set({hy:o.hy-.13,lx:.24,nx:-.12,wl:-.5,wr:-.5});if(v<.8)Set({lfx:.24,rfx:-.24,lfz:.03,rfz:-.03})}}
  switch(st){
  case'kick':case'pass':{const c=clipF(st==='kick'?'kick':'kickp',t,K_1);for(const k in c)if(k in o)o[k]=c[k];const tl=c.lx+c.hp;o.hp=c.hp*.25;o.lx=tl*(tl>0?.8:1)+.05;o.hx+=(K_1?-1:1)*.12*sin(clamp(t/.4)*PI);o.nx=.25;
    if(p.pow&&st==='kick'){const q=.75+p.pow*.4;for(const k of['lfy','rfy'])o[k]*=q}break}
  case'drib':{const u=clamp(t/p.dur),q=sin(u*PI),h=p.hs;if(p.mv==='spin'){const c=clipF(h>0?'spinL':'spinR',t,false);for(const k in c)if(/f[xyzp]$|^h[xyz]$/.test(k)&&k in o)o[k]=c[k];on('l',.5,1.12,.1);on('r',-.5,1.12,.1);Set({lx:.12,nx:.2})}
    else if(p.mv==='over'){const a=u*PI*1.25,K=h>0?'l':'r';o[K+'fx']=h*(.02+.30*sin(a));o[K+'fz']=.42*sin(u*PI)+.05;o[K+'fy']=.16*q;o[K+'fp']=.2;Set({hy:-.14*q-.03,rz:h*.2*q,hx:h*.09*q,ty:-h*.3*q,lx:.18,nx:.25});on('l',.5,1.1,.12);on('r',-.5,1.1,.12)}
    else{Set({hy:-.18*q-.03,rz:-h*.3*q,hr:-h*.12*q,hx:-h*.08*q,lx:.2,ty:h*.3*q,nx:.2});on('l',.52,1.08+h*.12*q,.1);on('r',-.52,1.08-h*.12*q,.1)}break}
  case'poke':{const u=ease(t/.13)*(1-ease((t-.26)/.16));Set({hy:-.15*u-.03,hz:.06*u,lx:.22*u+.06,rfz:.62*u,rfy:.07*u,rfx:-.06,rfp:-.25*u,lfz:-.24*u,lfx:.13,lfp:.5*u,nx:.2});on('l',.46,1.08,.22*u);on('r',-.5,1.05,-.12);break}
  case'slide':{const u=ease(t/.16),r=1-ease((t-.68)/.26),q=u*r;Set({hy:-.70*q,hz:-.18*q,hp:-.42*q,lx:-.28*q,rz:-.12*q,ty:.2*q,hr:-.1*q,nx:.45*q,rfx:-.08,rfz:.62*q,rfy:.05,rfp:-.35*q,lfx:.2,lfz:lerp(0,.12,q),lfy:.05*q,lfp:.35*q,lkx:.3});on('l',lerp(.3,.36,q),lerp(.9,.22,q),lerp(.1,-.42,q));on('r',lerp(-.3,-.52,q),lerp(.9,.72,q),lerp(.1,.05,q));break}
  case'head':{const u=ease(t/.16),c=ease((t-.2)/.12);Set({hy:.01,lx:lerp(-.22*u,.42,c),nx:lerp(-.2*u,.3,c),lfx:.12,lfy:.08*u,lfz:-.30*u,lfp:.9,rfx:-.12,rfy:.14*u,rfz:-.2*u,rfp:.9});on('l',.52,1.3-c*.25,.16);on('r',-.52,1.3-c*.25,.16);break}
  case'stun':{const u=ease(t/.28),r=1-ease((t-p.stunT+.3)/.3),q=u*r;Set({hy:-.70*q,hz:-.3*q,hp:-.12*q,lx:-.3*q,nx:.3*q,lfx:.2,lfy:0,lfz:.36*q,lfp:-.4*q,rfx:-.2,rfy:0,rfz:.2*q,rfp:-.1*q});on('l',.42,lerp(1.1,.26,q),lerp(.1,-.36,q));on('r',-.42,lerp(1.1,.26,q),lerp(.1,-.38,q));break}
  case'save':{const u=ease(t/.1),y=clamp((p.sy||1)/p.scale,.12,2.05),low=y<.7?1-y/.7:0;on('l',.1,y+.04,.42);on('r',-.1,y+.04,.42);Set({hy:-.42*low*u-.06,lx:.1+.75*low*u,nx:-.1,lfx:.16,rfx:-.16,lfz:0,rfz:0});break}
  case'dive':{const s=-p.ds*sin(p.face)>0?1:-1,y=clamp((p.sy||.6)/p.scale,.15,2),hi=clamp((y-.5)/1.3),u=ease(t/max(.16,p.tr)),l=ease((t-p.tr-.05)/.22),g=1-ease((t-.86)/.2),th=lerp(PI/2,lerp(.22,.62,hi),u)*(1-l)+.1*l,T_=lerp(PI/2,th,g),cx=s*cos(T_),cy=sin(T_),py=lerp(lerp(.94,lerp(.36,.92,hi),u),.2,l),Y=lerp(.94,py,g),X=s*.22*u*g;
    Set({hx:X,hy:Y-.98,hz:0,hr:-s*(PI/2-T_),hp:0,hw:0,lx:.05,ty:0,rz:0,nx:0,ny:0});const ft=(K,sg,d)=>{o[K+'fx']=X-cx*d+sg*.09*cy;o[K+'fy']=max(.0,Y-.09-cy*d+sg*.0);o[K+'fz']=sg*s>0?.10:-.12;o[K+'fp']=.7*u*g};ft('l',1,.80);ft('r',-1,.72);
    const hx=X+cx*1.08,hy=lerp(max(.12,Y+cy*1.0),lerp(1.05,y,u),(1-l)*g);on('l',hx+.06*cy,hy+.07,.2);on('r',hx-.06*cy,hy-.02,.2);break}
  case'gkhold':on('l',.12,1.1,.32);on('r',-.12,1.1,.32);Set({lx:.08,hy:-.02,nx:0});break;
  case'gkthrow':{const a=ease(t/.16),b=ease((t-.18)/.12);on('r',lerp(-.34,-.12,b),lerp(lerp(1.1,1.72,a),1.25,b),lerp(lerp(.2,-.36,a),.62,b));on('l',.4,1.25-b*.3,.35*(1-b));Set({ty:lerp(-.5*a,.45,b),lx:lerp(-.1*a,.3,b),lfz:.3*a,lfx:.12,rfz:-.28*a,rfx:-.12,rfp:.5*a});break}}
  return o};
const palm0=palm;
palm=function(p,md,sg){switch(p.st){case'dive':{const s=-p.ds*sin(p.face)>0?1:-1;return[[0,.1,1],[s*.8,.6,0]]}case'save':return[[0,0,1],(p.sy||1)<.8?[0,-1,.3]:[0,1,.2]];case'gkhold':return[[-sg,0,.05],[0,.45,.9]];case'gkthrow':return sg<0?(p.did?[[0,-.5,.8],[0,.3,1]]:[[0,.4,.9],[0,.9,-.3]]):[[-.6*sg,0,.6],null];case'slide':case'stun':return[[0,-1,0],[.4*sg,-.1,-1]]}
  if(md==='menu'||/^(dead|over)/.test(md))return palm0(p,md,sg);if(md==='gk')return[[-.25*sg,.05,1],[0,.9,.35]];return[[-1*sg,-.1,-.05],null]};

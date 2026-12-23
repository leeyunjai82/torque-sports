'use strict';
/* 공용 재질과 형상 도구. 로봇 재질(색·거칠기·금속성·발광)은 정점 속성으로 구분합니다. */
if(THREE.ColorManagement){THREE.ColorManagement.legacyMode=false;THREE.ColorManagement.enabled=true}
/* 깨진 값(NaN)이 반사맵과 번짐 효과로 퍼지지 않도록 모든 재질에서 차단 */
THREE.ShaderChunk.output_fragment+='\nif(!(abs(gl_FragColor.r)+abs(gl_FragColor.g)+abs(gl_FragColor.b)<1e4))gl_FragColor=vec4(0.,0.,0.,1.);';
const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),_m=new T.Matrix4,_c=new T.Color;
const canvasTex=(w,h,fn,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};
/* 표면 재질: 미세 긁힘·먼지를 셰이더에서 더함 */
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const surfCache={};
function surfOf(tm){if(surfCache[tm.id])return surfCache[tm.id];const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1}),ac={value:new T.Color(tm.line)},sb={value:new T.Color(tm.sub)};m.customProgramCacheKey=()=>'robot';
  m.onBeforeCompile=s=>{s.uniforms.uA=ac;s.uniforms.uS=sb;
  s.vertexShader='attribute vec3 pbr;varying vec3 vP;varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=pbr;vO=position;');
  s.fragmentShader='uniform vec3 uA,uS;varying vec3 vP;varying vec3 vO;\n'+NOISE+'\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
float nA=n3(vO*38.),nB=n3(vO*vec3(420.,60.,420.)),nC=n3(vO*9.),chip=0.;float dirt=smoothstep(.5,.92,nA*.5+nC*.6);
if(vP.z<-.5){float q=vO.z+vO.y*.35;float st=fract(q*3.1+.18);float band=smoothstep(0.,.006,st-.5)*smoothstep(0.,.006,.60-st)+smoothstep(0.,.006,st-.625)*smoothstep(0.,.006,.65-st);diffuseColor.rgb=mix(diffuseColor.rgb,uA,band*.95);
 float c1=n3(vO*vec3(70.,70.,26.)+3.),c2=n3(vO*260.);chip=smoothstep(.875,.90,c1*.66+c2*.40);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.10,.105),chip*.7);diffuseColor.rgb*=.86+.24*n3(vO*5.);}
diffuseColor.rgb*=mix(1.,.5,dirt*.6);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vP.x+(nB-.5)*.16+dirt*.25-chip*.12,.05,1.);')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(vP.y,.7,chip);')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor.rgb*max(vP.z,0.);')};return surfCache[tm.id]=m}

function loft(rings,seg=24,sub=3){
  const cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),RR=[],at=i=>rings[clamp(i,0,rings.length-1)],val=(r,k)=>r[k]??(k===5?2:0);
  for(let i=0;i<rings.length-1;i++)for(let s=0;s<sub;s++)RR.push([0,1,2,3,4,5].map(k=>cr(val(at(i-1),k),val(at(i),k),val(at(i+1),k),val(at(i+2),k),s/sub)));RR.push([0,1,2,3,4,5].map(k=>val(rings.at(-1),k)));
  const pos=[],uv=[],idx=[],y0=RR[0][0],y1=RR.at(-1)[0],W=seg+1,pw=(v,n)=>Math.sign(v)*abs(v)**(2/n);
  for(const r of RR)for(let j=0;j<=seg;j++){const a=j/seg*2*PI;pos.push(r[3]-pw(sin(a),r[5])*max(.0005,r[1]),r[0],r[4]-pw(cos(a),r[5])*max(.0005,r[2]));uv.push(j/seg,(r[0]-y0)/(y1-y0||1))}
  const up=y1>y0;for(let i=0;i<RR.length-1;i++)for(let j=0;j<seg;j++){const a=i*W+j,b=a+W;up?idx.push(a,a+1,b,b,a+1,b+1):idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  let n=g.attributes.normal;const p=g.attributes.position,mi=floor(RR.length/2),m=mi*W+floor(seg/4);
  if((p.getX(m)-RR[mi][3])*n.getX(m)+(p.getZ(m)-RR[mi][4])*n.getZ(m)<0){for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]];g.setIndex(idx);g.computeVertexNormals();n=g.attributes.normal}
  for(let i=0;i<RR.length;i++){const a=i*W,b=a+seg,v=V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}
  return g}
const memo={},once=(k,f)=>memo[k]||(memo[k]=f());
/* 모서리를 깎은 상자 */
const rbox=(w,h,d,r=.008)=>once(`b${w},${h},${d},${r}`,()=>{const g=new T.BoxGeometry(1,1,1,5,5,5),p=g.attributes.position,n=g.attributes.normal;r=min(r,w/2,h/2,d/2);
  const mp=(t,s)=>{const i=Math.round((t+.5)*5),e=s/2;return[-e,-e+r*.35,-e+r,e-r,e-r*.35,e][i]};
  for(let i=0;i<p.count;i++){const a=[mp(p.getX(i),w),mp(p.getY(i),h),mp(p.getZ(i),d)],c=[clamp(a[0],r-w/2,w/2-r),clamp(a[1],r-h/2,h/2-r),clamp(a[2],r-d/2,d/2-r)],v=V(a[0]-c[0],a[1]-c[1],a[2]-c[2]);if(v.lengthSq()<1e-12)v.fromBufferAttribute(n,i);v.normalize();p.setXYZ(i,c[0]+v.x*r,c[1]+v.y*r,c[2]+v.z*r);n.setXYZ(i,v.x,v.y,v.z)}return g});
/* 회전체 부품. axis: 'x' | 'y' | 'z' */
const cyl=(r,l,b=.004,seg=26)=>once(`c${r},${l},${b},${seg}`,()=>{const e=l/2,q=.0006,g=new T.LatheGeometry([[0,-e],[r-b-q,-e],[r-b,-e],[r,-e+b],[r,-e+b+q],[r,e-b-q],[r,e-b],[r-b,e],[r-b-q,e],[0,e]].map(a=>new T.Vector2(max(0,a[0]),a[1])),seg);return g});
const RX=[0,0,PI/2],RZ=[PI/2,0,0],RY=[0,0,0];
const tube=(pts,r)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),14,r,7,false);
const tor=(r,t,a=2*PI)=>once(`t${r},${t},${a}`,()=>new T.TorusGeometry(r,t,10,30,a)),ball_=r=>once('s'+r,()=>new T.SphereGeometry(r,26,18));


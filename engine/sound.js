'use strict';
/* ───────── 소리 (전부 합성) ───────── */
let AC,out,mute=false;
function audio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext);out=AC.createGain();out.gain.value=.55;out.connect(AC.destination);music()}catch{}}
let NB;function noise(t,d,f,q,g,type='bandpass'){NB||(()=>{NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=R()*2-1})();
  const s=AC.createBufferSource(),b=AC.createBiquadFilter(),v=AC.createGain();s.buffer=NB;b.type=type;b.frequency.value=f;b.Q.value=q;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(v).connect(out);s.start(t,R());s.stop(t+d)}
function tone(t,d,f0,f1,g,type='sine'){const o=AC.createOscillator(),v=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v).connect(out);o.start(t);o.stop(t+d)}
fx.sound=(n,v=1)=>{if(!AC||mute||S.mode!=='play')return;const t=AC.currentTime;
  ({bounce(){tone(t,.12,190,80,.5*v);noise(t,.04,900,1,.12*v)},swish(){noise(t,.34,3800,.7,.5)},rim(){tone(t,.3,520,500,.22*v,'triangle');tone(t,.22,1290,1270,.1*v)},board(){tone(t,.12,240,150,.35,'triangle');noise(t,.05,700,1,.2)},
   servo(){tone(t,.1,320+R()*120,620,.02,'sawtooth')},squeak(){tone(t,.09,1500,2300,.04,'sawtooth')},pass(){noise(t,.1,1400,1,.2)},block(){noise(t,.12,500,.8,.7);tone(t,.14,160,70,.5)},dunk(){tone(t,.4,120,45,.9);tone(t,.5,410,380,.3,'triangle');noise(t,.25,300,.6,.6)},
   cheer(){for(let i=0;i<5;i++)noise(t+i*.09,.7,700+i*260,1.2,.1)},whistle(){for(let i=0;i<3;i++)tone(t+i*.12,.11,2350,2500,.1,'square')},go(){tone(t,.12,660,660,.12,'triangle')},
   kick(){tone(t,.09,150,62,.75*v);noise(t,.05,1500,.8,.4*v)},touch(){noise(t,.03,700,1,.09)},slide(){noise(t,.38,1100,.5,.3)},net(){noise(t,.4,2600,.6,.45)}})[n]?.()};
function music(){ // 직접 만든 16스텝 루프
  let i=0,next=AC.currentTime+.1;const sp=60/88/4,bass=[38,0,0,0,38,0,41,0,0,45,0,0,43,0,41,0],pl=[62,0,0,65,0,0,69,0,0,0,67,0,65,0,0,60],mf=m=>440*2**((m-69)/12);
  setInterval(()=>{if(AC.state!=='running')return;if(next<AC.currentTime)next=AC.currentTime+.05;
    while(next<AC.currentTime+.25){const k=i%16,b=(i/16|0)%8,t=next+(k%2?sp*.18:0);
      if(!mute&&S.phase!=='over'){const sh=[0,0,-4,-2][b>>1];if(k===0||k===7||k===10)tone(t,.16,120,46,.32);if(k===4||k===12)noise(t,.13,1900,.7,.13);if(k%2===0)noise(t,.03,8000,1,.035,'highpass');
        if(bass[k])tone(t,.2,mf(bass[k]+sh),mf(bass[k]+sh),.16,'triangle');if(b%2&&pl[(k+b)%16])tone(t,.16,mf(pl[(k+b)%16]+sh),mf(pl[(k+b)%16]+sh),.028,'square')}
      i++;next+=sp}},80)}



/* ===================== sound, all made here ===================== */
let AC,master,muted=store.get('mute',false),noiseB;
function audio(){if(AC){AC.resume();return}try{AC=new AudioContext();master=AC.createDynamicsCompressor();const g=AC.createGain();g.gain.value=.5;master.connect(g).connect(AC.destination);noiseB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch{AC=null}}
const tone=(f,f2,t,v,type='sine',at=0)=>{if(!AC||muted||v<.003)return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+Math.max(0,at);o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),n+t);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(v,n+.008);g.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(g).connect(master);o.start(n);o.stop(n+t+.02)};
const hiss=(f,f2,t,v,at=0,q=1.2)=>{if(!AC||muted)return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain(),n=AC.currentTime+Math.max(0,at);s.buffer=noiseB;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,n);b.frequency.exponentialRampToValueAtTime(f2,n+t);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+t);s.connect(b).connect(g).connect(master);s.start(n,Math.random()*.5);s.stop(n+t)};
const PENTA=[0,2,4,7,9],note=i=>261.6*2**((PENTA[((i%5)+5)%5]+12*Math.floor(i/5))/12);
const CHORD=[[0,4,7],[-3,0,4],[5,9,12],[7,11,14]],hz=n=>261.6*2**(n/12);
const snd={
  // the heartbeat carries the music: bass on the beat, a plucked chord between beats
  beat(h,n){const c=CHORD[(n>>2)%4],b=hz(c[0]-24);tone(95,44,.18,.75);tone(b*(n%2?1.5:1),b*(n%2?1.5:1),.24,.26,'triangle');for(const k of c)tone(hz(k),hz(k),.13,.055+.03*h,'triangle',.27);hiss(7000,6000,.04,.07+.12*h,.27);
    if(h>.3){const m=note([5,7,8,7,6,4,5,3][n%8]);tone(m,m,.2,.06+.05*h,'square',n%3===2?.27:0)}if(n%2)hiss(1900,1300,.09,.12+.2*h)},
  step(i,at){const n=i>>1,bar=(n>>2)%4,c=CHORD[bar],b=hz(c[0]-24);if(i%2===0){tone(110,42,.17,n%2?.35:.9,'sine',at);tone(b,b,.26,.3,'triangle',at);if(n%2)hiss(1900,1300,.1,.32,at)}else{for(const k of c)tone(hz(k),hz(k),.1,.06,'triangle',at);hiss(7500,6500,.035,.16,at)}},
  key(p,good){tone(hz(p+12),hz(p+12),.26,good?.26:.16,'triangle');tone(hz(p+24),hz(p+24),.18,good?.1:.04,'sine')},
  eat(c,g){const i=Math.min(c-1,14);tone(note(i),note(i)*1.01,.16,.28,'triangle');tone(460,140,.12,.36);if(g)tone(note(i)*2,note(i)*2,.22,.14,'sine',.04)},
  lunge(t){hiss(t?600:400,t?2600:900,.16,.3)},full(){tone(170,110,.18,.3,'square')},hurt(){tone(300,90,.3,.35,'sawtooth');hiss(900,200,.2,.35)},bump(){tone(190,120,.12,.3)},
  net(){hiss(400,5000,.4,.55);tone(200,900,.3,.25,'triangle')},vac(){hiss(300,1600,.5,.5,0,3);tone(120,420,.6,.25,'sawtooth')},dart(){for(let i=0;i<3;i++)tone(900+i*200,400,.12,.15,'triangle',i*.05)},slash(){hiss(5000,1200,.12,.55);tone(1300,500,.08,.12,'square')},
  cure(){[4,6,9].forEach((n,i)=>tone(note(n),note(n),.2,.18,'triangle',i*.05))},pop(){tone(220,60,.3,.5,'square');hiss(1200,200,.3,.6)},boss(){tone(140,70,.4,.4,'sawtooth')},
  boom(k=1){tone(130,34,.5*k+.1,.85*k);hiss(420,70,.4,.6*k,0,.8)},cast(){hiss(300,5200,.34,.5,0,1.6);tone(110,440,.3,.3,'sawtooth');[0,4,7,12].forEach((n,i)=>tone(hz(n+12),hz(n+12),.32,.16,'triangle',.28+i*.03));tone(90,36,.5,.8,'sine',.3)},rank(i){[0,4,7,12,16].slice(0,2+Math.min(3,i)).forEach((n,j)=>tone(hz(n+12+i),hz(n+12+i),.24,.15,'square',j*.045))},
  cool(){[7,9,11].forEach((n,i)=>tone(note(n),note(n),.25,.16,'sine',i*.06))},warn(){tone(880,880,.1,.2,'square')},lose(){[4,2,0].forEach((n,i)=>tone(note(n)/2,note(n)/2,.45,.3,'triangle',i*.2))},win(){[0,2,4,5,7,9,10].forEach((n,i)=>tone(note(n+2),note(n+2),.35,.24,'triangle',i*.1))},tick(){tone(700,900,.07,.15,'triangle')},
};

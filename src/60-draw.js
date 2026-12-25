
/* ===================== HUD ===================== */
let sayT=0;function say(t,s){$('say').textContent=t;$('say').classList.add('on');sayT=s}
const pops=Array.from({length:12},()=>{const e=document.createElement('div');e.className='pop';$('hud').append(e);return{e,t:0}});let popI=0;
const marks=sacs.map(()=>{const e=document.createElement('div');e.className='mark';e.textContent='!';e.hidden=true;$('hud').append(e);return e});
const v3=V();
function pop(t,x,y,u,c){const p=pops[popI=(popI+1)%12],d=u-S.s;bend(d,bo);v3.set(x+bo.x,y+bo.y+.6,-Math.max(d,-2)).project(cam);p.x=clamp((v3.x*.5+.5)*innerWidth,90,innerWidth-90);p.y=clamp((-v3.y*.5+.5)*innerHeight,150,innerHeight-130);p.t=.8;p.e.textContent=t;p.e.style.color=c}
const el={hp:$('hp').firstChild,bar:$('bar').firstChild,goal:$('goal').querySelector('i'),flush:$('flush'),eyes:$('eyes').firstChild,mouth:$('mouth'),sweat:$('sweat'),burn:$('burn'),hurt:$('hurt')};
const last={};const set=(k,v,f)=>{if(last[k]!==v){last[k]=v;f(v)}};
function hudInit(){for(const k in last)delete last[k];const h=H();$('skname').textContent=h.skill;$('skico').innerHTML=ICON[h.id];$('gname').textContent={vessel:'ถึงปากแผล',lung:'กำจัดไวรัส',gut:'ลึกเข้าไป',brain:'เพลง'}[ST().id];for(const p of pops){p.t=0;p.e.style.opacity=0}portraitBox()}
function hud(dt){
  const z=zoneOf(S.T);
  set('hp',Math.round(S.hp),v=>{el.hp.style.transform=`scaleX(${v/100})`;el.hp.style.background=v<35?'#ff4b5c':v<65?'#ffc93c':'#2ccdb8'});
  set('T',S.T.toFixed(1),v=>{$('tnum').textContent=v+'°';el.bar.style.transform=`scaleX(${1-clamp((S.T-37)/5,0,1)})`});
  set('z',z,v=>{$('zone').textContent=ZNAME[v];el.sweat.setAttribute('opacity',v>1?1:0)});
  set('goal',Math.round(S.prog*200),v=>el.goal.style.transform=`scaleX(${v/200})`);
  if(S.boss)set('gn',S.boss.dead?2:1,()=>{$('gname').textContent='ราชาซัลโม';el.goal.style.background='#ef2f45'});else set('gn',0,()=>el.goal.style.background='#a06be8');
  set('pts',S.score,v=>$('pts').textContent=v.toLocaleString());set('mul',mult(),v=>$('mult').textContent='คูณ '+(+v.toFixed(1)));
  set('c',S.combo,v=>{$('combo').classList.toggle('on',v>1);if(v>1){$('cnum').textContent=v;$('combo').style.color=v>=75?'#ff9ac2':v>=50?'#ff9d7d':v>=30?'#ffb84d':v>=20?'#ffe04a':v>=10?'#8fffe9':'#fff'}});S.bump=Math.max(0,(S.bump||0)-dt*6);$('cnum').style.transform=`scale(${(1+.45*S.bump+Math.min(.35,S.combo/200)).toFixed(3)})`;
  set('b',Math.round(S.charge/H().need*24),v=>{$('chg').style.transform=`scaleX(${v/24})`;$('sk').classList.toggle('ready',v>=24)});
  set('fl',(clamp((S.T-37.6)/3.6,0,1)*.6).toFixed(2),v=>el.flush.setAttribute('opacity',v));
  set('mood',S.hp<35||z>3?2:S.hp<70||z>2?1:0,v=>{el.eyes.setAttribute('d',['M23 36v3M41 36v3','M20 38h6M38 38h6','M20 35l6 6m0-6l-6 6M38 35l6 6m0-6l-6 6'][v]);el.mouth.setAttribute('d',['M27 45q5 5 10 0','M27 47h10','M26 49q3-5 6-1t6-1'][v])});
  el.burn.style.opacity=clamp((S.T-40)/1.4,0,1)*(.65+.35*Math.sin(S.beat*TAU));el.hurt.style.opacity=Math.max(0,(+el.hurt.style.opacity||0)-dt*2.4);
  $('dim').style.opacity=S.slash||S.warpT>0?.38*Math.min(1,fxLevel()):0;
  if(sayT>0&&(sayT-=dt)<=0)$('say').classList.remove('on');
  for(const p of pops)if(p.t>0){p.t-=dt;const k=1-p.t/.8;p.e.style.opacity=p.t<=0?0:1-k*k*k;p.e.style.transform=`translate(${p.x}px,${p.y-k*46}px) translate(-50%,-50%) scale(${1+.35*Math.max(0,1-k*6)})`}
}

/* ===================== drawing ===================== */
let clock=0,camX=0,camY=0,camU=0,pbox=null,vox=0,voy=0;
const a3=V(),b3=V(),pA=V(),lA=V(),pB=V(),lB=V(),tmpC=C('#fff');
function size(){gl.setPixelRatio(dpr);gl.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;portraitBox()}
function portraitBox(){const r=$('cam').getBoundingClientRect();pbox=r.width?r:null}
addEventListener('resize',size);
const world=(x,y,u,o)=>{bend(u-S.s,bo);return o.set(x+bo.x,y+bo.y,-(u-S.s))};

function drawHero(dt,play){
  const st=ST(),h=H(),m=hero.cur,Hh=clamp((S.T-37)/4,0,1),arena=st.mode==='arena',menu=!play,win=S.mode==='win'||S.mode==='over'&&S.res?.won,sad=S.mode==='over'&&!S.res?.won;
  const dash=play&&(S.dash||S.slash||S.vac>0&&0)?1:0;S.gulp=Math.max(0,S.gulp-dt*4.5);S.spin=Math.max(0,S.spin-dt*1.7);S.st=damp(S.st||0,dash,dash?26:11,dt);S.vk=damp(S.vk||0,S.vac>0?1:0,10,dt);
  const hop=st.mode==='beat'&&play?Math.sin(S.hop*Math.PI)*.55:0,dance=win?Math.abs(Math.sin(clock*7))*.5:0,idle=menu?Math.sin(clock*2.2)*.07:0;
  hero.root.position.set(S.x,S.y+hop+dance+idle,-S.pz);
  S.fat=damp(S.fat||0,play?S.charge/h.need:0,8,dt);const full=S.fat,b=.035*Math.sin(S.beat*TAU),z=h.size*(1+full*.13+S.gulp*.14+S.vk*.55+(S.warpT>0&&S.exprT>0&&S.expr==='fierce'?.18:0)),q=S.st*.24;
  hero.skin.scale.set(z*(1-q+b),z*(1-q-b+dance*.12),z*(1+q*2));
  const e=S.spin,sp=(e>0?ease(1-e):0)*TAU;
  if(menu)hero.skin.rotation.set(.03*Math.sin(clock*1.3),Math.sin(clock*.8)*.28+(S.turn||0),.06*Math.sin(clock*1.7));
  else if(arena)hero.skin.rotation.set(0,(win||sad?Math.PI:S.head)+sp,.1*Math.sin(clock*12)*clamp(Math.hypot(S.vx,S.vu)/8,0,1));
  else hero.skin.rotation.set(clamp(S.vy*.03,-.5,.5),clamp(-S.vx*.03,-.5,.5)+sp,clamp(-S.vx*.04,-.6,.6));
  S.turn=damp(S.turn||0,0,4,dt);
  const f=Math.sin(clock*(menu?3:9+Hh*10)),run=arena?Math.hypot(S.vx,S.vu||0)/9:.6;
  m.flop.rotation.set(.3*S.st+.05*f+clamp(-S.vy*.015,-.2,.2),0,clamp(S.vx*.02,-.25,.25)+.03*f);
  m.arms.forEach((a,i)=>{const s=i?1:-1;a.rotation.set(-1.25*S.st-.3,0,s*(win?2.5+.3*f:.75+.28*f+S.vk*.8))});
  m.feet.forEach((a,i)=>{const s=i?1:-1;a.position.y=-.95+(menu?0:.13*Math.max(0,Math.sin(clock*13+i*Math.PI))*run);a.position.z=-.06+.2*Math.sin(clock*13+i*Math.PI)*run*(menu?0:1);a.rotation.x=arena?0:.35});
  let md=S.exprT>0?S.expr:'';if(!md)md=(clock%3.6)<.13?'blink':S.vac>0?'eat':S.T>40&&play?'hot':win?'happy':'idle';hero.face(md);
  tmpC.set('#ffffff').lerp(b3c,Hh*.6*(play?1:0));m.mat.color.copy(tmpC);
  hero.root.visible=!(play&&S.inv>0&&!S.slash&&S.vac<=0&&Math.sin(clock*42)>.45);
  glow.visible=play;glow.material.uniforms.k.value=(S.zone===1?.5:clamp((S.T-38.6)/2,0,.8))*(.75+.25*Math.sin(S.beat*TAU));if(arena)glow.rotation.x=-.9;else glow.rotation.x=0;
  // ribbons: a chain of points that lags behind
  hero.skin.updateWorldMatrix(true,false);
  for(const r of m.ribbons){a3.copy(r.at).applyMatrix4(hero.skin.matrixWorld);const P=r.g.attributes.position;r.p[0].copy(a3);
    for(let k=1;k<r.n;k++){const p=r.p[k],q=r.p[k-1];if(!(p.distanceToSquared(q)<60))p.copy(q);
      if(arena||menu||win)p.y-=dt*3.2,p.x+=Math.sin(clock*3+k*.6)*dt*.5+(menu?dt*1.6:0),p.z+=menu?dt*2.6:0;else p.z+=dt*(9+S.st*16),p.x+=Math.sin(clock*11-k*.7)*dt*1.5,p.y+=Math.sin(clock*9-k*.6)*dt*.9;
      b3.copy(p).sub(q);const l=b3.length()||1;p.copy(q).addScaledVector(b3,r.seg/l)}
    for(let k=0;k<r.n;k++){const p=r.p[k],q=r.p[Math.max(0,k-1)],n=r.p[Math.min(r.n-1,k+1)];b3.copy(n).sub(q);const l=Math.hypot(b3.x,b3.z);let sx=1,sz=0;if(l>.05){sx=b3.z/l;sz=-b3.x/l}const w=r.w*(1-.35*k/r.n);P.setXYZ(k*2,p.x-sx*w,p.y,p.z-sz*w);P.setXYZ(k*2+1,p.x+sx*w,p.y,p.z+sz*w)}
    P.needsUpdate=true;r.m.visible=hero.root.visible}
}
const b3c=C('#ffb9a3');

function draw(dt){
  clock+=dt;const s=S.s,st=ST(),front=S.mode==='title'||S.mode==='pick'||S.mode==='map',play=!front,arena=play&&st.mode==='arena',beat=play&&st.mode==='beat',ended=S.mode==='win'||S.mode==='over';
  CV.x=cx(s);CV.y=cy(s);CV.dx=dx(s);CV.dy=dy(s);
  const Hh=clamp((S.T-37)/4,0,1),gold=play?clamp((S.T-37.8)/.5,0,1)*(1-.55*clamp((S.T-39)/.8,0,1)):0,hot=play?clamp((S.T-39.6)/1.1,0,1):0,ph=S.beat%1,air=AIR[scenery];
  fog.set(air[0]).lerp(tmpC.set(air[1]),gold).lerp(tmpC.set(air[2]),hot);scene.background=fog;
  wallU.uS.value=s;wallU.uC.value.set(CV.x,CV.y,CV.dx,CV.dy);wallU.uBack.value=lerp(-125,-14,Math.min(1,S.camT*1.05));wallU.uHeat.value=damp(wallU.uHeat.value,Math.max(gold*.5,hot),4,dt);
  wallU.uPulse.value.set(-8+S.pulseT*120,calm?.4:Math.max(0,1-S.pulseT*1.1)*(1+Hh*.5));S.sick=Math.max(0,(S.sick||0)-dt*2);wallU.uSick.value=S.sick*.5+(play?(1-S.hp/100)*.25:0);
  if(play&&S.cut)wallU.uCut.value.set(S.cut.a,S.cut.u);else wallU.uCut.value.y=-9999;
  S.shockD=(S.shockD??999)+dt*95;S.shockK=Math.max(0,(S.shockK||0)-dt*1.25);wallU.uShock.value.set(S.shockD-2,S.shockK);S.kick=Math.max(0,(S.kick||0)-dt*2.8*(.4+(S.kick||0)));
  bank.begin();
  // germs, all facing the player
  for(const g of play&&!(ended&&!arena)?germs:[]){if(!g.alive)continue;const d=g.u-s;if(d>125)continue;const T=TY[g.type],k=T.draw||g.type,z=(T.sc||1)*(1+.06*Math.sin(S.beat*TAU+g.ph))*(g===S.target?1.1:1)*(g.flash>0?1.15:1),w=.16*Math.sin(clock*3+g.ph),pan=play&&!arena?clamp(1-(d-4)/18,0,1)*.1*Math.sin(clock*34+g.ph):0;
    if(arena)bank.put(k,g.x,g.y,d,-.75,w*.6,w+(T.big?0:.12*Math.sin(clock*9+g.ph)),z);
    else if(beat){const near=clamp(1-d/16,0,1);bank.put(k,g.x,g.y,d,0,w,w,z)}
    else bank.put(k,g.x,g.y,d,(g.y-S.y)*.02,(S.x-g.x)*.05+w,w+pan,z)}
  if(beat&&!ended)for(const n of song){if(n.done)continue;const d=n.b*STEP+S.s0-s;if(d>120)break;if(d<-6)continue;const z=1+.1*Math.max(0,1-S.beat%1*3);if(n.k==='star')bank.put('star',LANES[n.l],.05+.2*Math.sin(clock*6+n.b),d,0,0,.25*Math.sin(clock*4+n.b),z*.95);else bank.put('je',LANES[n.l],.05,d,0,0,.14*Math.sin(clock*5+n.b),z)}
  if(!arena&&!beat)for(const o of obs){const d=o.u-s;if(d>120||d<-8||o.dead)continue;const q=o.hit>0?1+.25*Math.sin(o.hit*30):1,z=o.kind==='bub'?1+.08*Math.sin(clock*9):o.sc*(o.kind==='rbc'?1.15:.82);bank.put(o.kind,o.x,o.y,d,o.rx+.22*Math.sin(clock*.9+o.sc*9),o.ry+.25*Math.sin(o.ph||0),.35*Math.sin(clock*.7+o.sc*40),z*q,z/q,z)}
  for(const p of play?picks:[]){if(p.got)continue;const d=p.u-s;if(d>120||d<-6)continue;if(p.kind==='good')bank.put('good',p.x,p.y+.15*Math.sin(clock*3),d,0,.3*Math.sin(clock*2),.2*Math.sin(clock*2.6),1.15);else{const fl=arena?-Math.PI/2:0;bank.put('ring',p.x,p.y,d,fl,0,0,1+.06*Math.sin(clock*6));for(let k=0;k<7;k++){const a=k/7*TAU+clock*1.6,X=Math.cos(a)*1.75,Y=Math.sin(a)*1.75;bank.put('drop',p.x+X,p.y+(arena?.3:Y),arena?d+Y:d,0,0,0,1+.3*Math.sin(clock*5+k))}}}
  for(const g of play?gates:[]){const d=g.u-s;if(d>120||d<-10)continue;const q=1+.035*Math.sin(clock*3+g.ph);bank.put('gate',g.x*.8,g.y*.8,d,0,0,0,q,q,.9)}
  if(scenery==='gut')for(const v of villi){let d=((v.u-s)%112+112)%112-8;const w=.16*Math.sin(clock*2.4+v.p);bank.put('villi',Math.cos(v.a)*6.35,Math.sin(v.a)*6.35,d,.2+w*.5,0,v.a+Math.PI/2+w,v.s)}
  if(scenery==='brain')for(const v of neurons){let d=((v.u-s*.55)%190+190)%190-14;bank.put('neuron',v.x,v.y,d,.1*Math.sin(clock+v.p),v.x>0?-.35:.35,.15*Math.sin(clock*.8+v.p),v.s*(1+.05*Math.max(0,1-ph*3)))}
  for(const q of darts){a3.set(q.vx,q.vy,-q.vu).normalize();const r=reg.dart;if(r.i<r.n){world(q.x,q.y,q.u,mp);mq.setFromUnitVectors(b3.set(0,0,1),a3);ms.setScalar(1.25);mt.compose(mp,mq,ms);r.body.setMatrixAt(r.i++,mt)}}
  for(const q of shots)bank.put('bub',q.x,q.y,q.u-s,0,0,clock*9,.62);
  for(const c of cuts){if(c.a[2]<hu()+.6&&!arena)world(S.x,S.y,hu()+.6,a3);else world(...c.a,a3);world(...c.b,b3);if(a3.distanceTo(b3)>.2)bank.beam('cut',a3.clone(),b3.clone(),.42*c.t/.28)}
  if(S.vac>0||S.vk>.05)for(let i=0;i<7;i++){const k=1-((clock*1.7+i/7)%1);if(arena)bank.put('hoop',S.x,S.y-.7+k*.2,S.pz-s,-Math.PI/2,0,0,(1+k*10)*S.vk);else bank.put('hoop',S.x*(1-k*.4),S.y*(1-k*.4),1+k*22,0,0,0,(.7+k*5)*S.vk)}
  const vis=play?(S.adv||0):9;
  if(scenery==='lung'){for(const f of flow){f.x+=(S.wind||0)*3.2*dt;if(Math.abs(f.x)>17){f.x=-Math.sign(f.x)*17;f.z=Math.random()*30-15}bank.put('streak',f.x,f.y,-f.z,0,Math.PI/2,0,1.1,1.1,Math.abs(S.wind||0)*.7+.1)}}
  else{const len=clamp((vis-12)*.12,.3,6);for(const f of flow){f.d-=vis*1.15*dt;if(f.d<-7){f.d+=96;f.a=Math.random()*TAU;f.r=1.6+Math.random()*4}bank.put('streak',Math.cos(f.a)*f.r*(beat?2.6:1),Math.sin(f.a)*f.r*(beat?1.8:1),f.d,0,0,0,1,1,len)}}
  bank.end();
  // lung room
  if(scenery==='lung'){const w=Math.sin(S.br||0);lungFloor.pts.forEach((p,i)=>{const z=p[2]*(1+.045*w+.02*Math.sin(clock*1.6+i));ms.set(z,z,z);mt.compose(mp.set(p[0],-1.25,p[1]),mq.identity(),ms);lungFloor.m.setMatrixAt(i,mt)});lungFloor.m.instanceMatrix.needsUpdate=true;
    let i=0;const sh=(x,u,r)=>{if(i<60){mq.setFromEuler(me.set(-Math.PI/2,0,0));mt.compose(mp.set(x,1.22,-u),mq,ms.set(r,r,r));shade.setMatrixAt(i++,mt)}};sh(S.x,S.pz,.95);for(const g of germs)if(g.alive)sh(g.x,g.u,.75*(TY[g.type].sc||1));for(const a of sacs)sh(a.x,a.u,a.state==='flat'?1.9:1.65);shade.count=i;shade.instanceMatrix.needsUpdate=true;
    for(const a of sacs){const sick=a.state==='sick',flat=a.state==='flat',b=1+.05*w+a.sq*.22,sw=sick?1+a.t*.32+.05*Math.sin(clock*(9+a.t*22)):1,y=flat?.42:sw*b;a.g.scale.set(flat?1.2:sw*(b-a.sq*.1),y,flat?1.2:sw*(b-a.sq*.1));a.g.position.y=flat?1.75:2.5+(sw-1)*1.2;a.g.rotation.z=sick?.05*Math.sin(clock*24):0;a.mat.color.set(flat?'#cdb7c9':sick?'#c79bff':'#ffd3dc');a.f.material.map=sacTex[a.state];a.ring.visible=sick;if(sick){a.ring.scale.setScalar(1.35-a.t*.5);a.ring.material.color.set(a.t>.6?'#ff3d5e':'#a04be0')}}}
  if(scenery==='brain'){laneU.uBeat.value=ph;laneU.uHit.value.set(...(S.lit||[0,0,0]));pads.forEach((p,i)=>{p.g.visible=!ended;const l=S.lit?.[i]||0;p.g.scale.setScalar(1+l*.3+.07*Math.max(0,1-ph*4));p.a.material.color.set(l>.1?'#ffe27a':'#ffffff')})}
  // point at sick air sacs that are off screen
  marks.forEach((e,i)=>{const a=sacs[i];let on=arena&&S.mode==='play'&&a.state==='sick';if(on){v3.set(a.x,a.y,-a.u).project(cam);const X=v3.x*(v3.z>1?-1:1),Y=v3.y*(v3.z>1?-1:1);on=Math.abs(X)>.93||Math.abs(Y)>.86;if(on)e.style.transform=`translate(${clamp((X*.5+.5)*innerWidth,38,innerWidth-38)}px,${clamp((.5-Y*.5)*innerHeight,150,innerHeight-120)}px) translate(-50%,-50%) scale(${1+.15*Math.sin(clock*12)})`}e.hidden=!on});
  // boss
  boss.g.visible=!!S.boss&&play&&!(S.boss.gone);if(S.boss){const b=S.boss;bend(b.d,bo);boss.g.position.set(b.x+bo.x,b.y+bo.y+.9,-b.d);boss.g.rotation.set(0,(S.x-b.x)*.04+.15*Math.sin(clock*2),.12*Math.sin(clock*3)+(b.hit>0?(b.dead?.45:.2)*Math.sin(clock*60):0));boss.g.scale.setScalar(2.3*(1+.05*Math.sin(S.beat*TAU)+b.hit*.5+(b.dead?(1.5-b.end)*.25:0)));boss.face.material.map=b.hit>0?boss.tex.b:boss.tex.a}
  // particles
  {const P=pg.attributes.position,Z=pg.attributes.size;for(let k=0;k<PN;k++){if(pt.life[k]<=0){Z.array[k]=0;continue}pt.life[k]-=dt;const fr=Math.exp(-2.4*dt);pt.vx[k]*=fr;pt.vy[k]*=fr;pt.x[k]+=pt.vx[k]*dt;pt.y[k]+=pt.vy[k]*dt;pt.u[k]+=pt.vu[k]*dt;const d=pt.u[k]-s;bend(d,bo);P.setXYZ(k,pt.x[k]+bo.x,pt.y[k]+bo.y,-d);Z.array[k]=psz[k]*Math.min(1,pt.life[k]/pt.max[k]*1.6)}P.needsUpdate=Z.needsUpdate=true}
  drawHero(dt,play);drawFx(dt);
  {const L=play&&!ended?fxLevel():0,want=clamp((S.st||0)*.55*(S.slash?1.7:1)+Math.max(0,(S.adv||0)-30)*.012*(beat||arena?0:1)+(S.kick||0)*.75+(S.warpT>0?.5:0)+(S.vac>0?.35:0),0,1)*L;S.lk=damp(S.lk||0,want,want>(S.lk||0)?22:7,dt);lines.visible=S.lk>.02;const U=lines.material.uniforms;U.uK.value=Math.min(1,S.lk);U.uT.value=clock;U.uA.value=cam.aspect;U.uIn.value=arena?.62:.5;U.uC.value.set(S.warpT>0||S.slash||S.vac>0?HCOL[H().id]:'#ffffff').lerp(tmpC.set('#ffffff'),.55)}
  // aim ring
  const g=S.mode==='play'&&S.target;aim.visible=!!g;if(g){world(g.x,g.y,g.u,aim.position);const T=TY[g.type],q=(T.sc||(T.big?1.4:1))*(g.type==='sac'?1.45:1),good=boom();aim.scale.setScalar(q);aim.quaternion.copy(cam.quaternion);aimOut.scale.setScalar(1+(1-ph)*.95);aimIn.material.color.set(good?'#ffe04a':'#ffffff');aimOut.material.color.copy(aimIn.material.color)}
  // web
  web.visible=!!S.net;if(S.net){const n=S.net;if(arena){web.position.set(S.x,S.y-.6,-S.pz);web.rotation.set(-Math.PI/2,0,web.rotation.z+dt*2);web.scale.setScalar(n.d)}else{bend(n.d,bo);const k=Math.max(0,1-n.d/25);web.position.set(n.x*k+bo.x,n.y*k+bo.y,-n.d);web.rotation.set(0,0,web.rotation.z+dt*2);web.scale.setScalar(Math.min(7,2+n.d*.32))}}
  // camera
  const wide=cam.aspect>1.05,endv=S.mode==='win'||S.mode==='over';S.camT=damp(S.camT,play&&!endv?1:0,play&&!endv?4.4:4,dt);const k=ease(clamp(S.camT,0,1));
  camX=damp(camX,S.x,9,dt);camY=damp(camY,S.y,9,dt);camU=damp(camU,S.pz,5,dt);S.shake=Math.max(0,S.shake-dt*1.6);const sh=calm?0:S.shake*S.shake*1.3,jx=(Math.random()-.5)*sh,jy=(Math.random()-.5)*sh;
  const fd=S.mode==='title'?(wide?4.9:7):(wide?5.6:S.mode==='over'?9.6:8.6)*(H().id==='mac'?1.14:1);let fv;
  if(arena){pA.set(S.x,S.y+.5,-S.pz+fd+.6);lA.set(S.x,S.y+.1,-S.pz);const far=wide?1:1.7;pB.set(camX*.6,AIRY+18.5*far,-camU*.5+13*far);lB.set(camX*.6,.3,-camU*.5-.6);cam.position.lerpVectors(pA,pB,k);a3.lerpVectors(lA,lB,k);cam.position.x+=jx;cam.position.y+=jy;cam.up.set(0,1,0);cam.lookAt(a3);fv=lerp(46,50+(calm?0:(S.kick||0)*5-(S.warpT>0?6:0)),k)}
  else{const a=lerp(Math.PI*.94,0,k),dist=lerp(fd,beat?8.6*(cam.aspect<.8?2.05:wide?1:1.25):6.9*(cam.aspect<.8?1.3:1),k);
    cam.position.set(camX*(beat?.35:.72)*k+S.x*(1-k)+Math.sin(a)*dist+jx,camY*.72*k+S.y*(1-k)+lerp(.35,beat?(cam.aspect<.8?7:4.6):2.9,k)+jy,Math.cos(a)*dist);
    bend(16,bo);cam.lookAt(lerp(S.x,camX*(beat?.35:.8)+bo.x*.55,k),lerp(S.y+.12,camY*.8+bo.y*.55+(beat?-1:0),k),lerp(0,-16,k));if(!calm&&!beat)cam.rotateZ(-S.vx*.0035*k);fv=lerp(46,((beat?58:66)+(calm?0:Hh*(beat?4:13)+(S.st||0)*7+(S.kick||0)*9)),k)}
  cam.fov=damp(cam.fov,fv*(play?lerp(1,tune.fov,k):1),9,dt);
  const ox=S.mode==='title'?(wide?-.17:0):S.mode==='pick'||S.mode==='over'?(wide?.2:0):0,oy=wide?0:S.mode==='title'?.12:S.mode==='pick'?.27:S.mode==='over'?.29:0;
  vox=damp(vox,ox,6,dt);voy=damp(voy,oy,6,dt);if(Math.abs(vox)+Math.abs(voy)>.002)cam.setViewOffset(innerWidth,innerHeight,vox*innerWidth,voy*innerHeight,innerWidth,innerHeight);else{cam.clearViewOffset()}cam.updateProjectionMatrix();
  sun.position.set(cam.position.x+3,cam.position.y+7,cam.position.z+4*(k>.5?1:Math.sign(cam.position.z+S.pz||1)));sun.target=hero.root;
  gl.setViewport(0,0,innerWidth,innerHeight);gl.setScissorTest(false);gl.clear();gl.render(scene,cam);
  // face camera
  if(pbox&&(S.mode==='play'||S.mode==='pause')){const vis=hero.root.visible;hero.root.visible=true;const hd=arena?S.head:0,fx=-Math.sin(hd),fz=-Math.cos(hd),z=H().size,p=hero.root.position;
    cam2.position.set(p.x+fx*6.9*z,p.y+.6*z,p.z+fz*6.9*z);cam2.lookAt(p.x,p.y+.3*z,p.z);disc.position.set(p.x-fx*2.2*z,p.y+.05*z,p.z-fz*2.2*z);disc.quaternion.copy(cam2.quaternion);disc.scale.setScalar(1.3*z);disc.material.color.set(H().bg);rim2.position.copy(disc.position);rim2.quaternion.copy(disc.quaternion);rim2.scale.copy(disc.scale);
    sun.position.set(cam2.position.x+2,cam2.position.y+5,cam2.position.z);scene.background=null;const y=innerHeight-pbox.bottom;gl.setViewport(pbox.left,y,pbox.width,pbox.height);gl.setScissor(pbox.left,y,pbox.width,pbox.height);gl.setScissorTest(true);gl.clearDepth();gl.render(scene,cam2);gl.setScissorTest(false);hero.root.visible=vis}
}

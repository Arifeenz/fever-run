
/* ===================== menus ===================== */
const ICON={
  neu:'<path d="M16 3v26M3 16h26M7 7l18 18M25 7 7 25"/><path d="M16 9l5 2 2 5-2 5-5 2-5-2-2-5 2-5z"/><path d="M16 4l8.5 3.500L28 16l-3.500 8.500L16 28l-8.500-3.500L4 16l3.500-8.500z"/>',
  mac:'<path d="M5 9c7-6 15-6 22 0M8 14c5-4 11-4 16 0M11 19c3-2.500 7-2.500 10 0"/><circle cx="16" cy="26" r="3" fill="#ff6f7d"/>',
  bee:'<path d="M16 29V16M16 16L7 6M16 16l9-10"/><circle cx="6" cy="5" r="2.600" fill="#ffc93c"/><circle cx="26" cy="5" r="2.600" fill="#ffc93c"/><path d="M11 5L6 11M21 5l5 6"/>',
  nk:'<path d="M4 28L25 7l3-4-1 6L8 29z" fill="#fff6b0"/><path d="M6 20l6 6M3 10h9M9 4h7M21 26h8"/>'};
const STAR='<svg viewBox="0 0 24 24" class="@"><path d="M12 2.500l2.900 6.100 6.600.900-4.800 4.600 1.200 6.600L12 17.500l-5.900 3.200 1.200-6.600L2.500 9.500l6.600-.900z"/></svg>';
const seen={},nextOf=(k,a)=>{seen[k]=seen[k]===undefined?(Math.random()*a.length|0):(seen[k]+1)%a.length;return a[seen[k]]};
const starRow=n=>[1,2,3].map(i=>STAR.replace('@',i<=n?'on':'')).join('');
const ORGAN={
  vessel:'<path d="M4 34c10-2 12-22 24-22s10 6 16 4" fill="none" stroke="#4b1f3d" stroke-width="15" stroke-linecap="round"/><path d="M4 34c10-2 12-22 24-22s10 6 16 4" fill="none" stroke="#ff6470" stroke-width="10" stroke-linecap="round"/><g transform="rotate(-38 26 30)"><rect x="12" y="24" width="28" height="12" rx="6" fill="#ffd9b8" stroke="#4b1f3d" stroke-width="2.500"/><rect x="21" y="25.500" width="10" height="9" fill="#fff3e0"/></g>',
  lung:'<g stroke="#4b1f3d" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"><path d="M21 16C10 14 4 26 5 38c0 6 14 5 16-1z" fill="#ff9db3"/><path d="M27 16c11-2 17 10 16 22 0 6-14 5-16-1z" fill="#ff9db3"/><path d="M24 5v12M24 17l-7 9M24 17l7 9" fill="none"/></g>',
  gut:'<path d="M9 12h26a5 5 0 0 1 0 11H14a5 5 0 0 0 0 11h24" fill="none" stroke="#4b1f3d" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 12h26a5 5 0 0 1 0 11H14a5 5 0 0 0 0 11h24" fill="none" stroke="#ffb27a" stroke-width="7.500" stroke-linecap="round" stroke-linejoin="round"/>',
  brain:'<g stroke="#4b1f3d" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"><path d="M23 9c-5-5-13-1-13 5-6 2-6 10-2 13-1 7 6 11 10 9 2 3 5 2 5 0zM25 9c5-5 13-1 13 5 6 2 6 10 2 13 1 7-6 11-10 9-2 3-5 2-5 0z" fill="#d3b0ff"/><path d="M15 18c3 0 5 2 5 5M33 18c-3 0-5 2-5 5M13 28c3-2 5-1 6 1M35 28c-3-2-5-1-6 1" fill="none"/></g>'};
function show(){const m=S.mode;$('title').hidden=m!=='title';$('pick').hidden=m!=='pick';$('map').hidden=m!=='map';$('hud').hidden=!(m==='play'||m==='pause'||m==='win');$('pause').hidden=m!=='pause';$('over').hidden=true}
function go(m){S.mode=m;if(m==='title'||m==='pick'||m==='map'){if(scenery!=='vessel')setPlace('vessel');S.x=S.y=S.pz=S.vx=S.vy=S.vu=0;S.head=0;S.T=37;S.exprT=0;S.boss=null;S.st=0}show();if(m==='pick')drawPick();if(m==='map')drawMap()}
for(const [i,h] of HEROES.entries()){const b=document.createElement('button');b.id='hero-'+h.id;b.setAttribute('aria-label',h.name+' '+h.kind);
  b.append(canvasFace(g=>{g.save();g.scale(1.02,1.02);ell(g,0,10,112,106,HERO_DEF[h.id].inkc);ell(g,0,10,104,98,HERO_DEF[h.id].skin);g.save();g.translate(0,14);g.scale(.84,.84);heroFace(h.id,'idle')(g);g.restore();g.restore()}));
  b.onclick=()=>{if(S.hero!==i){S.hero=i;store.set('hero',i);hero.set(i);S.turn=TAU;mood('happy',.8);audio();snd.eat(i*2+1,true)}drawPick()};$('faces').append(b)}
function drawPick(){const h=H();[...$('faces').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===S.hero));$('hname').textContent=h.name;$('hkind').textContent=h.kind;
  $('hstats').innerHTML=['ความเร็ว','พลังสกิล','ระยะงับ','ความอึด'].map((n,i)=>`<span>${n}</span><div role="img" aria-label="${h.stats[i]} จาก 5">${[1,2,3,4,5].map(k=>`<i class="${k<=h.stats[i]?'on':''}"></i>`).join('')}</div>`).join('');
  $('hico').innerHTML=ICON[h.id];$('hskill').textContent='สกิล '+h.skill;$('htext').textContent=h.text;$('perk').textContent=h.perk;$('hfact').textContent=nextOf('h'+h.id,h.facts)}
for(const [i,s] of STAGES.entries()){const b=document.createElement('button');b.className='spot';b.id='spot-'+s.id;b.setAttribute('aria-label',s.name+' ที่'+s.organ);b.style.left=s.at[0]+'%';b.style.top=s.at[1]+'%';b.innerHTML=`<svg viewBox="0 0 48 48">${ORGAN[s.id]}</svg><em></em>`;b.onclick=()=>{S.stage=i;audio();snd.tick();drawMap()};$('spots').append(b)}
function drawMap(){const s=ST();[...$('spots').children].forEach((b,i)=>{b.setAttribute('aria-pressed',i===S.stage);b.querySelector('em').innerHTML=starRow(S.best[STAGES[i].id]?.stars||0)});
  $('sname').textContent=s.name;$('swhere').textContent='โจมตีที่'+s.organ;$('how').innerHTML=`<b>${s.how[0]}</b>${s.how[1]}`;$('real').textContent=nextOf(s.id,s.facts);const b=S.best[s.id];$('sstars').textContent=b?.score?'คะแนนสูงสุด '+b.score.toLocaleString():''}
function results(){const r=S.res,st=ST();$('hud').hidden=true;$('over').hidden=false;
  $('why').textContent=r.won?({vessel:'ถึงปากแผลแล้ว!',lung:'ปอดปลอดภัย!',gut:'ล้มราชาซัลโมได้!',brain:'สมองปลอดโปร่ง!'}[st.id]):r.why==='hot'?'ไข้สูงเกินไปแล้ว!':'ร่างกายไม่ไหวแล้ว';
  $('ostars').innerHTML=starRow(r.stars);
  $('tip').textContent=r.won?(r.stars===3?'สมบูรณ์แบบ เจ้าของร่างขอบคุณมาก':st.mode==='beat'?'งับให้แม่นขึ้นอีกนิดจะได้ดาวเพิ่ม':'รักษาพลังเจ้าของร่างให้เหลือเยอะ ๆ จะได้ดาวเพิ่ม'):r.why==='hot'?'คุมไข้ให้อยู่ช่วง 38-39° จะได้แต้มดีสุด ใช้สกิลหรือเก็บห่วงฟ้าเพื่อลดไข้ ชีวิตจริงถ้าไข้สูงมากต้องไปหาหมอ':{vessel:'งับให้ต่อเนื่อง แล้วใช้สกิลเก็บฝูง',lung:'ช่วยน้องเซลล์สีม่วงก่อน ไวรัสจะได้ไม่แตกหน่อเพิ่ม',gut:'ลอดรูกลางห่วงให้ได้ และหลบฟองเขียวของบอส',brain:'กดตอนไวรัสถึงวงแหวนพอดี ไม่ต้องรีบ'}[st.id];
  $('stats').innerHTML=[[S.score.toLocaleString(),r.rec?'คะแนน (สถิติใหม่)':'คะแนน'],[S.maxCombo,'คอมโบยาวสุด'],st.mode==='beat'?[Math.round(r.acc*100)+'%','ความแม่น']:[S.eaten,'เชื้อที่กิน'],st.mode==='arena'?[S.cured,'เซลล์ที่ช่วยไว้']:[Math.round(S.time)+' วิ','เวลา']].map(a=>`<div><b>${a[0]}</b><span>${a[1]}</span></div>`).join('');
  $('care').innerHTML=r.won?'<b>ดูแลตัวเอง</b>':'<b>รู้ไหม</b>';$('care').append(r.won?st.care:nextOf('fever',FEVER));
  const next=r.won&&S.stage<STAGES.length-1;$('again').textContent=r.won?(next?'ด่านต่อไป':'เลือกด่าน'):'ลองใหม่';$('retry').hidden=!r.won;$('omap').hidden=r.won&&!next;$('again').onclick=()=>{audio();if(!r.won)reset();else if(next){S.stage++;go('map')}else go('map')};$('again').focus({preventScroll:true})}

let back='play';
function pause(on){if(on&&S.mode==='play'){back='play';S.mode='pause';show();$('resume').focus({preventScroll:true})}else if(!on&&S.mode==='pause'){S.mode=back;show();canvas.focus()}}
if(touch)$('skkey').textContent='แตะเมื่อพร้อม';
const play=()=>{audio();reset();canvas.focus()};
$('more').onclick=()=>{$('real').textContent=nextOf(ST().id,ST().facts)};const info=on=>{$('info').hidden=!on;(on?$('infox'):$('toinfo')).focus({preventScroll:true})};$('toinfo').onclick=()=>info(true);$('infox').onclick=()=>info(false);
function warnBoss(){if(calm)return;$('warnb').hidden=false;replay($('warnb'),'on');S.warnT=1.7;snd.warn();setTimeout(()=>snd.warn(),260);setTimeout(()=>snd.warn(),520);flash('#ff3d5e',.3)}
function confetti(){const n=calm?0:Math.round(46*fxLevel()),P=['#ff6f7d','#ffc93c','#2ccdb8','#a06be8','#8fe3ff','#ffffff'];$('conf').innerHTML=Array.from({length:n},(_,i)=>`<i style="left:${Math.random()*100}%;background:${P[i%6]};--d:${(Math.random()*.7).toFixed(2)}s;--t:${(1.9+Math.random()*1.3).toFixed(2)}s;--x:${(Math.random()*160-80).toFixed(0)}px;--r:${(Math.random()*900-450).toFixed(0)}deg;width:${8+Math.random()*8}px"></i>`).join('');setTimeout(()=>$('conf').innerHTML='',4200)}
$('start').onclick=()=>{audio();snd.tick();go('pick')};$('tomap').onclick=()=>{snd.tick();go('map')};$('totitle').onclick=()=>go('title');$('topick').onclick=()=>go('pick');$('play').onclick=play;$('retry').onclick=play;$('omap').onclick=()=>go('map');
$('resume').onclick=()=>pause(false);$('quit').onclick=()=>go('map');$('bpause').onclick=()=>pause(true);
const mute=()=>{$('waves').style.opacity=muted?0:1};mute();$('bsound').onclick=()=>{muted=!muted;store.set('mute',muted);mute();canvas.focus()};
function sliders(){$('tune').innerHTML=TUNES.map(t=>`<label class="row" for="t-${t[0]}"><span>${t[1]}</span><output id="o-${t[0]}">${Math.round(tune[t[0]]*100)}%</output><input type="range" id="t-${t[0]}" min="${t[2]}" max="${t[3]}" step="${t[4]}" value="${tune[t[0]]}"></label>`).join('');for(const t of TUNES)$('t-'+t[0]).oninput=e=>{tune[t[0]]=+e.target.value;$('o-'+t[0]).textContent=Math.round(tune[t[0]]*100)+'%';store.set('tune',tune)}}sliders();
$('reset').onclick=()=>{for(const t of TUNES)tune[t[0]]=t[5];store.set('tune',tune);sliders()};
$('copy').onclick=async()=>{const t=`ค่าที่ชอบ (${H().name} ด่าน${ST().organ}): `+TUNES.map(t=>`${t[1]} ${Math.round(tune[t[0]]*100)}%`).join(', ')+` | เล่น ${S.rounds} รอบ | `+STAGES.map(s=>`${s.organ} ${S.best[s.id]?.stars||0} ดาว`).join(', ');try{await navigator.clipboard.writeText(t);$('copy').textContent='คัดลอกแล้ว'}catch{$('copy').textContent='คัดลอกไม่ได้'}setTimeout(()=>$('copy').textContent='คัดลอกค่า',1500)};

/* ===================== input ===================== */
const third=x=>clamp(Math.floor(x/innerWidth*3),0,2);
const aimAt=e=>{const m=Math.min(innerWidth,innerHeight)*.42;inp.mx=(e.clientX-innerWidth/2)/m;inp.my=-(e.clientY-innerHeight/2)/m;inp.cx=e.clientX;inp.cy=e.clientY};
function floorPoint(){if(inp.cx===undefined)return;a3.set(inp.cx/innerWidth*2-1,1-inp.cy/innerHeight*2,.5).unproject(cam).sub(cam.position);const t=(AIRY-cam.position.y)/a3.y;if(t>0){S.fx=cam.position.x+a3.x*t;S.fu=-(cam.position.z+a3.z*t)}}
const fingers=new Map();
canvas.addEventListener('pointerdown',e=>{e.preventDefault();canvas.focus({preventScroll:true});if(S.mode!=='play')return;const beat=ST().mode==='beat';
  if(e.pointerType==='touch'){inp.mode='touch';if(beat){press(third(e.clientX));return}fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:e.timeStamp,m:0});if(fingers.size>1)bite();return}
  inp.mode='mouse';aimAt(e);if(e.button===2)skill();else if(e.button===0)beat?press(third(e.clientX)):bite()});
addEventListener('pointermove',e=>{if(e.pointerType==='touch'){const f=fingers.get(e.pointerId);if(!f)return;const x=e.clientX-f.x,y=e.clientY-f.y;f.m+=Math.hypot(x,y);f.x=e.clientX;f.y=e.clientY;
    if(ST().mode==='arena'){if([...fingers.keys()][0]!==e.pointerId)return;const X=f.x-f.x0,Y=f.y-f.y0,l=Math.hypot(X,Y),mx=54;if(l>mx){f.x0=f.x-X/l*mx;f.y0=f.y-Y/l*mx}inp.jx=clamp(X/mx,-1,1);inp.jy=clamp(-Y/mx,-1,1)}
    else{const k=11/Math.min(innerWidth,innerHeight)*tune.steer*1.15;S.tx+=x*k;S.ty-=y*k}}
  else{aimAt(e);if(inp.mode!=='mouse'&&Math.hypot(e.movementX,e.movementY)>2)inp.mode='mouse'}});
const lift=e=>{const f=fingers.get(e.pointerId);if(!f)return;fingers.delete(e.pointerId);if(!fingers.size)inp.jx=inp.jy=0;if(e.type==='pointerup'&&f.m<14&&e.timeStamp-f.t<450&&!fingers.size)bite()};
addEventListener('pointerup',lift);addEventListener('pointercancel',lift);addEventListener('contextmenu',e=>e.preventDefault());
$('sk').addEventListener('pointerdown',e=>{e.preventDefault();skill()});$('sk').addEventListener('click',e=>{if(e.detail===0)skill()});
const LKEY={KeyA:0,KeyS:1,KeyD:2,ArrowLeft:0,ArrowDown:1,ArrowUp:1,ArrowRight:2,KeyJ:0,KeyK:1,KeyL:2,Digit1:0,Digit2:1,Digit3:2};
addEventListener('keydown',e=>{
  if((e.code==='Escape'||e.code==='KeyP')&&(S.mode==='play'||S.mode==='pause')){pause(S.mode==='play');return}
  if(e.target.tagName==='INPUT')return;const onB=e.target.tagName==='BUTTON';
  if(S.mode==='play'&&['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&!(onB&&e.code==='Space'))e.preventDefault();
  if(e.repeat)return;keys[e.code]=true;if(S.mode!=='play')return;
  if(e.code.startsWith('Shift')||e.code==='KeyE'){skill();return}
  if(ST().mode==='beat'){if(e.code in LKEY)press(LKEY[e.code]);else if(e.code==='Space'&&!onB)press(S.lane);return}
  if((e.code==='Space'&&!onB)||e.code==='KeyJ')bite()});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;fingers.clear();inp.jx=inp.jy=0;if(S.mode==='play')pause(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(S.mode==='play')pause(true);AC?.suspend()}else AC?.resume()});

/* ===================== loop, with sharpness that adapts to the graphics chip ===================== */
let prev=performance.now(),slowN=0,frames=0,manual=false;
/* effects on the page run on real time, whatever the game clock does */
function pageFx(dt){if(S.warpT>0)S.warpT-=dt;if(S.cutT>0&&(S.cutT-=dt)<=0)$('cutin').hidden=true;if(S.slamT>0&&(S.slamT-=dt)<=0)$('slam').classList.remove('on');if(S.flashV>0){S.flashV=Math.max(0,S.flashV-dt*2.6);$('flash').style.opacity=S.flashV}if(S.warnT>0&&(S.warnT-=dt)<=0)$('warnb').hidden=true}
function step(dt){pageFx(dt);if(S.warpT>0&&S.mode==='play'&&ST().mode!=='beat')dt*=S.warpK;if(S.mode==='play'){if(ST().mode==='arena'&&inp.mode==='mouse')floorPoint();if(S.hit>0)S.hit-=dt;else for(let t=dt;t>1e-6&&S.mode==='play';t-=1/60)update(Math.min(t,1/60));hud(dt)}
  else if(S.mode==='win'||S.mode==='over'){S.v=(S.v||0)*Math.exp(-2.2*dt);S.adv=S.v;if(ST().mode!=='arena')S.s+=S.v*dt;S.beat+=dt*1.8;S.x=damp(S.x,0,2,dt);S.vx=S.vy=S.vu=0;if(ST().mode==='run')S.y=damp(S.y,0,2,dt);hud(dt)}
  else if(S.mode!=='pause'){S.s+=7*dt;S.beat+=dt*1.5;S.exprT=Math.max(0,S.exprT-dt)}}
function loop(now){if(manual)return;requestAnimationFrame(loop);const raw=(now-prev)/1000,dt=clamp(raw,0,.05);prev=now;if(document.hidden)return;
  if(S.mode==='map'){step(dt);return}if(S.mode!=='pause'){step(dt);draw(dt)}
  if(raw>0&&raw<.2){frames++;if(raw>1/45)slowN++;if(frames>90){if(slowN>45&&dpr>.75){dpr=Math.max(.75,dpr-.25);size()}frames=slowN=0}}}
size();setPlace('vessel');loose(10,14);
$('start').disabled=false;$('start').textContent='เริ่มเล่น';show();requestAnimationFrame(loop);
window.__fever={S,CFG,HEROES,STAGES,tune,inp,sacs,hero,get germs(){return germs},get obs(){return obs},get gates(){return gates},get picks(){return picks},get song(){return song},step,draw,update,bite,skill,press,reset,go,findTarget,germ,setSeed:v=>seed=v,manual(){manual=true},gl,camera:cam,mood,win,bossStart,fxs,slam,cutin};
</script>
</body>
</html>

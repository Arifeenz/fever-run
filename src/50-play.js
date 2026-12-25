
/* ===================== rules shared by every stage ===================== */
let germs=[],obs=[],picks=[],gates=[],darts=[],cuts=[],shots=[];
const keys={},inp={mode:touch?'touch':'mouse',mx:0,my:0,jx:0,jy:0};
const TY={coc:{r:.95,pts:10,col:'#ffbf3f'},clus:{r:1.9,pts:80,col:'#ffc23f',big:1},flu:{r:.95,pts:10,col:'#b98cff'},mega:{r:1.9,pts:90,col:'#b98cff',big:1,draw:'flu',sc:1.9},rod:{r:.95,pts:20,col:'#79dc7f'},je:{r:.95,pts:12,col:'#5ccfe0'},sac:{r:1.7,pts:30,col:'#ffd3dc'},boss:{r:2,pts:0,col:'#86df6a'}};
const zoneOf=T=>T<38?0:T<39?1:T<40?2:T<41?3:4, ZMUL=[1,3,2,1,1],ZNAME=['ปกติ','ร่างกายกำลังสู้ คูณ 3','ไข้สูง เริ่มเหนื่อย','ร้อนเกินไปแล้ว','อันตราย!'];
const heat=()=>clamp((S.T-37)/4,0,1.15), mult=()=>ZMUL[zoneOf(S.T)]*(1+Math.min(8,Math.floor(S.combo/5))*.25);
const mood=(m,t)=>{S.expr=m;S.exprT=t}, dmg=(n,why)=>{if(S.boss?.dead)return;n*=H().armor*ST().hard;S.hp-=n;S.lost[why]=(S.lost[why]||0)+n};
const addPts=p=>{p=Math.round(p*mult()*H().pts);S.score+=p;return p};
const canBig=()=>S.T>=38||H().id==='mac';
const once=(k,t,s=2)=>{if(!S.learn[k]){S.learn[k]=true;say(t,s)}};
const skillKey=()=>touch?'แตะปุ่มสกิล':'กด Shift';

/* Eating warms the body, but the hotter it is the less each bite adds. */
const warm=n=>{S.T+=n*tune.heat*H().heat*(ST().mode==='arena'?1.35:1)*(S.T<38?1.15:lerp(.85,.3,clamp((S.T-38)/2.4,0,1)))};
const charge=n=>{const f=S.charge>=H().need;S.charge=Math.min(H().need,S.charge+n);if(!f&&S.charge>=H().need){snd.cool();mood('happy',.5)}};
const ranks=()=>{const c=S.combo;S.bump=1;const r=RANKS[c]||(c>100&&c%25===0?[c+' คอมโบ!!!','#ffe04a']:null);if(r){const i=Object.keys(RANKS).indexOf(String(c));S.spin=1;mood('happy',.9);slam(r[0],r[1],c>=50);snd.rank(i<0?6:i);kick(.5+Math.min(.6,c/120));if(ST().mode!=='beat')burst(S.x,S.y,hu(),'#ff8fb0',16,8,.36,1);shock(r[1],1);if(c>=30)flash(r[1],.25)}};
/* A germ is gone: score, combo, heat and sparkle all happen here. */
function gobble(g,o={}){
  g.alive=false;const t=TY[g.type],good=o.good,big=t.big;S.combo++;S.comboT=CFG.comboHold*(ST().mode==='arena'?1.5:1);S.maxCombo=Math.max(S.maxCombo,S.combo);S.eaten++;
  warm((o.skill?CFG.heatNet:big?CFG.heatBig:CFG.heatEat)+(good?CFG.heatBeat:0));const beatS=ST().mode==='beat';S.hp=Math.min(100,S.hp+CFG.eatHeal*(beatS?.4:1));
  const p=addPts(t.pts*(good?1.5:1)*(o.x||1));if(!o.skill)charge(beatS?.5:big?2:1);
  S.gulp=1;mood(good?'happy':'eat',.24);S.shake=Math.max(S.shake,big?.5:.1);if(big&&!calm&&!o.skill)S.hit=.06;
  burst(g.x,g.y,o.skill?g.u:hu()+.8,t.col,big?30:11,big?10:7,big?.26:.17);
  if((S.popN=(S.popN||0)+1)%2||good||big)pop((good?'ตรงจังหวะ ':'')+'+'+p,g.x,g.y+.8,g.u,good?'#ffe27a':'#fff');
  if(!o.quiet)snd.eat(S.combo,good);
  if(S.boss&&g.type==='rod')shots.push({x:g.x,y:g.y,u:hu()+1,n:H().boss*(good?1.5:1)});
  if(!beatS)FXR.bite(g,good,big,o.skill);ranks()
}
function cure(a,quiet){a.state='ok';a.t=0;a.sq=1;S.combo++;S.comboT=CFG.comboHold*1.5;S.maxCombo=Math.max(S.maxCombo,S.combo);S.cured++;warm(CFG.heatEat);if(!quiet)charge(1);S.hp=Math.min(100,S.hp+2);pop('หายแล้ว! +'+addPts(30),a.x,a.y+2,a.u,'#ffd1dc');burst(a.x,a.y+1,a.u,'#ff8fb0',16,7,.36,1);if(!quiet)snd.cure();mood('happy',.5);FXR.cure(a);ranks()}
function hurt(x,y,u,n=CFG.touch){if(S.inv>0||S.slash)return;dmg(n,'touch');S.combo=0;S.inv=1.1;S.slow=.5;S.shake=.6;mood('hurt',.8);$('hurt').style.opacity=.9;burst(x,y,u,'#a86be8',14);FXR.hurt(x,y,u);warp(.09,.05);snd.hurt()}

/* ===================== biting ===================== */
const boom=()=>{const p=S.beat%1;return p<CFG.beatWindow||p>1-CFG.beatWindow};
function findTarget(){
  const h=H(),arena=ST().mode==='arena';let b=null,bs=1e9;
  if(arena){const rg=7.2*h.range*tune.range,ax=S.ax||0,au=S.au||0,al=Math.hypot(ax,au)||1;
    for(const g of [...germs,...sacs]){if(!g.alive||(g.type==='sac'&&g.state!=='sick'))continue;const X=g.x-S.x,U=g.u-S.pz,l=Math.hypot(X,U)-(TY[g.type].r-.9);if(l>rg)continue;const sc=l-2.6*((X*ax+U*au)/((Math.hypot(X,U)||1)*al))-(g.type==='sac'?1.5:0);if(sc<bs){bs=sc;b=g}}return b}
  const rg=CFG.biteRange*h.range*tune.range*(1+.25*heat());
  for(const g of germs){if(!g.alive||(TY[g.type].big&&!canBig()))continue;const d=g.u-S.s;if(d<.4||d>rg)continue;const l=Math.hypot(g.x-S.x,g.y-S.y);if(l>CFG.biteWide*h.wide+(TY[g.type].big?.8:0))continue;const sc=d+l*2.6;if(sc<bs){bs=sc;b=g}}
  return b;
}
function bite(){
  if(S.mode!=='play')return;if(ST().mode==='beat')return press(S.lane);
  if(S.dash||S.cd>0||S.slash){S.queue=.14;return}
  const t=findTarget(),good=boom();snd.lunge(!!t);
  if(t)S.dash={g:t,x:S.x,y:S.y,d0:t.u-S.s,good,t:.6};
  else{S.dash={t:CFG.missTime,ax:S.ax||0,au:S.au||0};S.cd=CFG.missTime+CFG.missWait*H().wait}
}
function strike(g,good,skill){ // the bite lands
  if(g.type==='sac'){if(g.state==='sick')cure(g);return}
  if(g.type==='boss'){bossHit(H().boss*(skill?1.5:1));return}
  if(g.hp>1){g.hp-=H().boss;if(g.hp>0){const X=g.x-S.x,U=g.u-hu(),l=Math.hypot(X,U)||1;g.kx=X/l*13;g.ku=U/l*13;g.flash=.25;snd.bump();fx('pow',g.x,g.y+.5,g.u,{s0:1.2,s1:3.2,c:'#ffd93b',t:.18,r:Math.random()*6});kick(.25);burst(g.x,g.y,g.u,TY[g.type].col,10);S.shake=.25;mood('eat',.2);pop('อีก '+Math.ceil(g.hp)+' ที',g.x,g.y+1.4,g.u,'#fff');return}}
  gobble(g,{good,skill});
}

/* ===================== the four skills ===================== */
function skill(){
  if(S.mode!=='play'||S.net||S.vac>0||S.slash||S.auto>0)return;
  const h=H(),n=5,mode=ST().mode;if(S.charge<h.need){say('กินอีก '+Math.ceil(h.need-S.charge)+' ตัว สกิลถึงจะพร้อม',1);snd.full();return}
  S.charge=0;S.skills++;S.learn.skill=true;S.shake=.3;FXR.cast();if(mode!=='beat')S.T=Math.max(37,S.T-CFG.coolSkill);
  if(mode==='beat'){S.auto=({neu:6,mac:8,bee:7,nk:5})[h.id];S.autoEnd=S.songB+S.auto;({neu:snd.net,mac:snd.vac,bee:snd.dart,nk:snd.slash})[h.id]();return}
  if(h.id==='neu'){S.net={d:1,n:0,x:S.x,y:S.y,p:n};snd.net();burst(S.x,S.y,hu()+1.5,'#bffcf3',22,11)}
  else if(h.id==='mac'){S.vac=3;S.vacN=0;snd.vac()}
  else if(h.id==='bee'){for(let i=0;i<4+n;i++){const a=i/(4+n)*TAU;darts.push({x:S.x,y:S.y,u:hu(),vx:Math.cos(a)*14,vy:mode==='arena'?2:Math.sin(a)*14,vu:mode==='arena'?Math.sin(a)*14:12,t:2.6,w:.12+i*.03})}snd.dart()}
  else{const list=[],arena=mode==='arena',all=[...germs.filter(g=>g.alive),...(arena?sacs.filter(a=>a.state==='sick'):[])].map(g=>[g,arena?Math.hypot(g.x-S.x,g.u-S.pz):g.u-S.s]).filter(a=>a[1]>(arena?-1:.5)&&a[1]<(arena?13:36)).sort((a,b)=>a[1]-b[1]).slice(0,4+n);
    for(const a of all)list.push(a[0]);if(S.boss)for(let i=0;i<3;i++)list.push(S.boss.ent);if(!list.length){S.charge=h.need;say('ไม่มีเชื้ออยู่ใกล้',.8);return}
    S.slash={list,i:0,t:0,x:S.x,y:S.y,pz:S.pz};S.inv=1.4}
}
function skillUpdate(dt){
  const arena=ST().mode==='arena';
  if(S.net){const n=S.net;n.d+=(arena?17:52)*dt;const rad=arena?n.d:Math.min(7,2+n.d*.32),end=arena?9.5:24+n.p*7;
    const hits=g=>arena?Math.hypot(g.x-n.x,g.u-S.pz)<rad+.5:g.u-S.s<n.d&&g.u-S.s>-1&&Math.hypot(g.x-n.x,g.y-n.y)<rad+1;
    for(const g of germs)if(g.alive&&hits(g)){if(g.hp>2){if(!g.netted){g.netted=n;g.hp-=2;g.flash=.3}continue}gobble(g,{skill:1,quiet:n.n%2});n.n++}
    if(arena)for(const a of sacs)if(a.state==='sick'&&hits(a))cure(a,n.n++);
    if(S.boss&&!n.b&&n.d>S.boss.d-4){n.b=1;bossHit(4);for(let i=shots.length;i--;);}
    for(const o of obs)if(o.kind==='bub'&&o.u-S.s<n.d){o.dead=1;burst(o.x,o.y,o.u,'#c8ec5a',6)}
    if(n.d>end){if(n.n>=4)say('รวบได้ '+n.n+' ตัว!',1);S.net=null}}
  if(S.vac>0){S.vac-=dt;mood('eat',.12);S.swirl=(S.swirl||0)-dt;if(S.swirl<=0){S.swirl=.03;const a=clock*9,r=arena?7:4.2;for(const q of [0,Math.PI])fx('spark',S.x+Math.cos(a+q)*r,S.y+(arena?.4:Math.sin(a+q)*r),hu()+(arena?Math.sin(a+q)*r:12),{s0:.9,s1:.3,c:q?'#ffffff':'#ffc23f',t:.34,vx:-Math.cos(a+q)*r*2.6-Math.sin(a+q)*6,vy:arena?0:-Math.sin(a+q)*r*2.6+Math.cos(a+q)*6,vu:arena?-Math.sin(a+q)*r*2.6+Math.cos(a+q)*6:-34,vr:8,dr:arena?0:1});if(Math.random()<.25)fx('ring',S.x,S.y,hu()+(arena?0:3),{s0:arena?8:5,s1:1,c:'#ffd98a',t:.35,in:1,flat:arena})}S.inv=Math.max(S.inv,.1);
    for(const g of germs){if(!g.alive)continue;const X=S.x-g.x,Y=S.y-g.y,U=hu()-g.u,l=Math.hypot(X,arena?0:Y,U);if(l>(arena?11:34)||(!arena&&U>1))continue;const k=(arena?15:34)*dt/Math.max(l,.4);g.x+=X*k*(arena?1:1.6);g.y+=Y*k*1.6;g.bx=g.x;g.by=g.y;g.u+=U*k;if(l<1.9){if(g.hp>1){g.hp-=dt*6;g.flash=.1;if(g.hp>1)continue}gobble(g,{skill:1,quiet:S.vacN++%2})}}
    if(arena)for(const a of sacs)if(a.state==='sick'&&Math.hypot(a.x-S.x,a.u-S.pz)<5)cure(a);
    for(const o of obs)if(o.kind==='bub'){const d=o.u-S.s;if(d<22){o.x=damp(o.x,S.x,5,dt);o.y=damp(o.y,S.y,5,dt);if(d<2){o.dead=1;if(S.boss)shots.push({x:S.x,y:S.y,u:hu()+1,n:1});S.gulp=1}}}
    if(S.vac<=0&&S.vacN>=4)say('ดูดเรียบ '+S.vacN+' ตัว!',1)}
  for(const q of darts){q.t-=dt;q.w-=dt;if(q.w<0){if(!q.g||!q.g.alive||(q.g.type==='sac'&&q.g.state!=='sick')){let b=null,bs=1e9;for(const g of [...germs,...(arena?sacs:[])]){if(!g.alive||g.aim>1||(g.type==='sac'&&g.state!=='sick'))continue;const l=Math.hypot(g.x-q.x,g.y-q.y,g.u-q.u);if((arena||g.u-S.s>1)&&l<(arena?16:46)&&l+(g.aim||0)*20<bs){bs=l+(g.aim||0)*20;b=g}}if(!b&&S.boss)b=S.boss.ent;q.g=b;if(b)b.aim=(b.aim||0)+1}
      if(q.g){const X=q.g.x-q.x,Y=q.g.y-q.y,U=q.g.u-q.u,l=Math.hypot(X,Y,U)||1,sp=(arena?24:34)+(arena?0:S.v);q.vx=damp(q.vx,X/l*sp,9,dt);q.vy=damp(q.vy,Y/l*sp,9,dt);q.vu=damp(q.vu,U/l*sp,9,dt);
        if(l<1.5+(q.g.type==='boss'?1.6:0)){q.t=0;q.g.aim=0;fx('circle',q.g.x,q.g.y,q.g.u,{s0:.8,s1:2.6,c:'#ffc93c',t:.4,vr:5,dr:arena?0:.8});if(q.g.type==='sac')cure(q.g);else if(q.g.type==='boss')bossHit(.9);else if(q.g.hp>1){q.g.hp-=1;q.g.flash=.2}else gobble(q.g,{skill:1,x:1.5})}}}
    q.x+=q.vx*dt;q.y+=q.vy*dt;q.u+=q.vu*dt;q.e=(q.e||0)-dt;if(q.e<=0){q.e=.03;fx('ghost',q.x,q.y,q.u,{s0:.42,s1:.05,c:'#ffd23f',a:.75,t:.3,dr:0})}}
  darts=darts.filter(q=>q.t>0);
  if(S.slash){const z=S.slash;z.t-=dt;if(z.t<=0){const g=z.list[z.i++];if(!g){S.slash=null;if(z.n>2){flash('#d9c8ff',.35);kick(.9);shock('#a884ff',1.3);S.shake=.5;snd.boom(.8);fx('ring',S.x,S.y,hu(),{s0:1,s1:9,c:'#c9b2ff',t:.45})}S.tx=S.x;S.ty=S.y;S.inv=Math.max(S.inv,.4)}else{z.t=.075;z.n=(z.n||0)+1;const far=g.type==='boss';if(g.alive||far){const a=[S.x,S.y,hu()];if(!far){S.x=g.x;if(arena){S.pz=g.u}else{S.y=g.y;S.s=Math.max(S.s,g.u-.4)}}cuts.push({a,b:[g.x,g.y,g.u],t:.28});for(const q of [.7,-.7])fx('slash',g.x,g.y,g.u,{s0:2,s1:5.6,c:'#b48cff',t:.3,r:q+Math.random()*.5,dr:arena?0:.6});snd.slash();strike(g.type==='mega'?Object.assign(g,{hp:g.hp-1}):g,false,1);if(g.type==='mega'&&g.alive&&g.hp<=0)gobble(g,{skill:1})}}}}
  for(const c of cuts)c.t-=dt;cuts=cuts.filter(c=>c.t>0);
}

/* ===================== run stages: the vessel and the gut ===================== */
const germ=(type,x,y,u,o={})=>{const g={type,x,y,bx:x,by:y,u,ph:R(0,6),alive:true,hp:1,...o};germs.push(g);return g};
const polar=(r,a)=>[Math.cos(a)*r,Math.sin(a)*r];
const FOOD=['rice','chili','broc'];
function loose(u,n){const gut=ST().id==='gut';for(let i=0;i<n;i++){const [x,y]=polar(R(3,5),R(0,TAU));obs.push({kind:gut?pick(FOOD):'rbc',x,y,u:u+R(0,26),rx:R(-.4,.4),ry:R(-.4,.4),w:R(-.5,.5),own:gut?R(0,2):R(1,4),sc:R(.9,1.12)})}}
const PAT={
  line(u,b){const a=R(0,TAU),t=R(-.35,.35),n=4+(rnd()*3|0);for(let i=0;i<n;i++){const [x,y]=polar(2.7,a+t*i);germ(b,x,y,u+i*6)}return n*6},
  helix(u,b){const a=R(0,TAU),k=rnd()<.5?.8:-.8;for(let i=0;i<7;i++){const [x,y]=polar(3.1,a+k*i);germ(b,x,y,u+i*4.6)}return 32},
  ring(u,b){for(let i=0;i<6;i++){const [x,y]=polar(2.9,i*1.047+.3);germ(b,x,y,u+i*.7)}return 10},
  wallof(u,b){const g=R(0,TAU);for(let i=0;i<13;i++){const a=i/13*TAU;if(Math.cos(a-g)>.62)continue;const [x,y]=polar(3.5,a);obs.push({kind:'rbc',x,y,u:u+R(-.6,.6),rx:0,ry:0,w:.3,own:0,sc:1.25})}obs.push({kind:'rbc',x:0,y:0,u,rx:0,ry:0,w:.4,own:0,sc:1.4});const [x,y]=polar(3.2,g);germ(b,x,y,u);germ(b,x*.8,y*.8,u+7);return 14},
  swim(u,b){for(let i=0;i<3;i++){const [x,y]=polar(R(1,3.4),R(0,TAU));germ('rod',x,y,u+i*8,{own:5,wig:R(1,1.9)})}return 24},
  big(u,b){const [x,y]=polar(R(.4,2),R(0,TAU));germ('clus',x,y,u+4);for(let i=0;i<3;i++){const [a,c]=polar(3.6,R(0,TAU));germ(b,a,c,u-4+i*6)}return 16},
  squeeze(u,b){const [x,y]=polar(R(.6,2.1),R(0,TAU));gates.push({x,y,u,ph:R(0,TAU)});germ(b,x,y,u-7);germ(b,x*.6,y*.6,u+7);return 12},
  buffet(u,b){for(let i=0;i<9;i++){const [x,y]=polar(R(.4,4),R(0,TAU));obs.push({kind:pick(FOOD),x,y,u:u+i*3.4,rx:R(-.4,.4),ry:R(-.4,.4),w:R(-.8,.8),own:0,sc:R(1,1.3)})}for(let i=0;i<4;i++){const [x,y]=polar(R(1,3.6),R(0,TAU));germ(b,x,y,u+3+i*7)}return 32},
  friend(u){const [x,y]=polar(R(1,3.2),R(0,TAU));picks.push({kind:'good',x,y,u:u+4});return 6},
};
function spawnRun(){const st=ST(),b=st.basic,gut=st.id==='gut';
  while(S.next<S.s+130&&!S.boss){const p=S.next,done=(p-S.s0)/st.goal;if(done>(gut?1:.97))return;
    let bag;if(gut){bag=['line','squeeze','swim'];if(done>.15)bag.push('buffet','squeeze','ring');if(done>.4)bag.push('helix','buffet','friend')}
    else{bag=['line','line','ring'];if(done>.1)bag.push('wallof','helix');if(done>.22)bag.push('swim');if(done>.3)bag.push('big','swim');if(done>.6)bag.push('big','wallof','ring')}
    let k=S.first?S.first.shift():pick(bag);if(S.first&&!S.first.length)S.first=null;
    const len=PAT[k](p,b);loose(p,gut?2+(rnd()*2|0):4+(rnd()*4|0));
    if(S.sinceRing++>=(S.T>39.6?1:4)){S.sinceRing=0;const [x,y]=polar(R(1.2,3.1),R(0,TAU));picks.push({kind:'ring',x,y,u:p+len+7})}
    S.next=p+len+lerp(24,12,clamp(done,0,1))}
}
function runUpdate(dt){
  const h=H(),st=ST(),Hh=heat(),prog=(S.s-S.s0)/st.goal;S.prog=S.boss?clamp(1-S.boss.hp/S.boss.max,0,1):clamp(prog,0,1);
  const want=CFG.baseSpeed*h.spd*tune.speed*(1+CFG.heatSpeed*Hh)*(S.slow>0?.5:1)*(S.boss?.85:1);S.v=damp(S.v,want,S.slow>0?14:3.5,dt);let adv=S.v;
  // the open cut pulls everything toward it
  S.wx=S.wy=0;if(st.id==='vessel'){const spots=[.3,.62,.93];if(S.hole===undefined||S.hole<spots.length&&!S.cut){const i=S.hole||0;if(prog>spots[i]-.09){S.cut={a:R(0,TAU),u:S.s0+st.goal*spots[i],n:i};S.hole=i+1;say('ระวังรอยแผล! มันกำลังดูดคุณออกไป',1.8)}else S.hole=i}
    if(S.cut){const d=S.cut.u-S.s,k=clamp(1-Math.abs(d)/62,0,1)**1.4;S.wx=Math.cos(S.cut.a)*k*4.4;S.wy=Math.sin(S.cut.a)*k*4.4;S.suck=k;
      for(const o of [...obs,...germs]){const q=S.cut.u-o.u;if(Math.abs(q)<14){const e=dt*2.4*(1-Math.abs(q)/14);o.x+=(Math.cos(S.cut.a)*7-o.x)*e;o.y+=(Math.sin(S.cut.a)*7-o.y)*e;if(o.bx!==undefined){o.bx=o.x;o.by=o.y}}}
      if(d<0&&!S.cut.done){S.cut.done=true;const e=Math.hypot(S.x-Math.cos(S.cut.a)*4.4,S.y-Math.sin(S.cut.a)*4.4);if(e<2.5){hurt(S.x,S.y,hu(),14);say('เกือบหลุดออกไปนอกร่างกาย!',1.4)}else{pop('รอด! +'+addPts(60),S.x,S.y+1,hu(),'#bff3ff');slam('รอด!','#bff3ff');kick(.8);snd.cool()}}
      if(d<-14){S.cut=null;S.suck=0}}}
  // steer
  const kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),ky=(keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0);
  if(kx||ky){inp.mode='keys';const l=Math.hypot(kx,ky);S.tx+=kx/l*13*tune.steer*dt;S.ty+=ky/l*13*tune.steer*dt}
  else if(inp.mode==='mouse'){S.tx=inp.mx*CFG.reach*1.15;S.ty=inp.my*CFG.reach*1.15}
  const lim=(o,a,b)=>{const l=Math.hypot(o[a],o[b]);if(l>CFG.reach){o[a]*=CFG.reach/l;o[b]*=CFG.reach/l}};lim(S,'tx','ty');
  const ox=S.x,oy=S.y,D=S.dash;
  if(S.slash)adv=S.v*.3;
  else if(D&&D.g){if(!D.g.alive)S.dash=null;else{adv+=CFG.dashSpeed;const d=D.g.u-S.s-adv*dt,k=clamp(1-d/Math.max(D.d0,1),0,1),e=k*(2-k);S.x=lerp(D.x,D.g.x,e);S.y=lerp(D.y,D.g.y,e);if(d<.9){strike(D.g,D.good);S.dash=null;if(inp.mode!=='mouse'){S.tx=S.x;S.ty=S.y}}}}
  else{if(D){adv+=20;if((D.t-=dt)<=0)S.dash=null}const k=10.5*tune.steer*(.7+.3*h.spd);S.x=damp(S.x,S.tx+S.wx,k,dt);S.y=damp(S.y,S.ty+S.wy,k,dt);lim(S,'x','y')}
  S.vx=damp(S.vx,(S.x-ox)/dt,12,dt);S.vy=damp(S.vy,(S.y-oy)/dt,12,dt);S.s+=adv*dt;S.adv=adv;const r=.66*h.size;
  for(const g of germs){if(!g.alive)continue;if(g.own)g.u-=g.own*dt;if(g.wig){g.x=g.bx+Math.sin(S.time*2.6+g.ph)*g.wig;g.y=g.by+Math.cos(S.time*2.1+g.ph)*g.wig*.6}
    if(g.to){g.bx=damp(g.bx,g.to[0],2.2,dt);g.by=damp(g.by,g.to[1],2.2,dt);g.x=g.bx;g.y=g.by}
    const d=g.u-S.s,l=Math.hypot(g.x-S.x,g.y-S.y);
    if(!S.dash&&!S.slash&&S.vac<=0&&S.inv<=0&&Math.abs(d)<.9&&l<r+TY[g.type].r*.72){hurt(g.x,g.y,g.u);g.alive=false;once('touch','ชนเฉย ๆ จะติดเชื้อ ต้องงับ!',1.6)}
    else if(d<-2.5){g.alive=false;dmg(TY[g.type].big?CFG.leakBig:CFG.leak,'leak');S.sick=1}}
  for(const o of obs){o.u+=(o.kind==='bub'?-6:o.own)*dt;o.ph=(o.ph||0)+o.w*dt;const d=o.u-S.s;
    if(Math.abs(d)<.85&&!o.hit&&!S.dash&&!S.slash){const l=Math.hypot(o.x-S.x,o.y-S.y);
      if(o.kind==='bub'){if(l<r+.72&&S.vac<=0){o.dead=1;hurt(o.x,o.y,o.u)}}
      else if(l<r+.88*o.sc){o.hit=.6;o.vx=(o.x-S.x)*6;o.vy=(o.y-S.y)*6;S.slow=Math.max(S.slow,.35);S.shake=Math.max(S.shake,.2);snd.bump();if(o.kind!=='rbc'){dmg(3,'touch');mood('hurt',.4)}}}
    if(o.hit>0){o.x+=o.vx*dt;o.y+=o.vy*dt;o.rx+=6*dt;o.u+=S.v*.7*dt;o.hit-=dt;if(o.hit<=0)o.hit=-1}}
  for(const g of gates){const d=g.u-S.s;if(d<0&&!g.done){g.done=1;if(Math.hypot(g.x-S.x,g.y-S.y)>2.5+(S.dash?.6:0)&&!S.slash){hurt(S.x,S.y,hu(),10);S.slow=.7;S.v*=.3;S.tx=g.x;S.ty=g.y;once('gate','ลำไส้บีบ! ต้องลอดตรงรูกลาง',1.6)}else{pop('ลอดได้! +'+addPts(25),S.x,S.y+1,hu(),'#ffe9c4');fx('ring',g.x,g.y,hu()+1,{s0:2,s1:7,c:'#ffb3c4',t:.4});kick(.3);snd.tick()}}}
  for(const p of picks){if(p.got||Math.abs(p.u-S.s)>1.4||Math.hypot(p.x-S.x,p.y-S.y)>2.1)continue;p.got=true;
    if(p.kind==='ring'){S.T=Math.max(37,S.T-.65);snd.cool();pop('เย็นลง',p.x,p.y+1,p.u,'#c4f3ff');shock('#8fe9ff',1);for(let i=0;i<2;i++)fx('ring',p.x,p.y,hu()+1,{s0:1,s1:5+i*3,c:'#8fe9ff',t:.5,w:i*.1});burst(p.x,p.y,p.u,'#8fe9ff',22,9)}
    else{S.hp=Math.min(100,S.hp+9);snd.cure();mood('happy',.7);pop('จุลินทรีย์ดีช่วยแล้ว',p.x,p.y+1,p.u,'#ffd1e2');burst(p.x,p.y,p.u,'#ff8fb0',18,8,.36,1)}}
  if(S.boss)bossUpdate(dt);
  else if(st.id==='gut'&&prog>=1&&!germs.some(g=>g.alive&&g.u>S.s+4))bossStart();
  else if(st.id==='vessel'&&prog>=1)win();
  if(S.time%1.5<dt){germs=germs.filter(g=>g.alive);obs=obs.filter(o=>!o.dead&&o.u-S.s>-9);picks=picks.filter(p=>!p.got&&p.u-S.s>-9);gates=gates.filter(g=>g.u-S.s>-12)}
  spawnRun();
}

/* boss: eat his little ones and they fly back at him */
function bossStart(){S.boss={hp:38,max:38,x:0,y:0,d:70,t:2.4,n:0,hit:0,ent:{type:'boss',alive:true,x:0,y:0,u:0}};obs=[];gates=[];warnBoss();setTimeout(()=>{if(S.mode==='play')say('งับลูกน้องมัน แล้วคายใส่บอส',2.6)},calm?0:1700);snd.boss();S.shake=.8}
function bossHit(n){const b=S.boss;if(!b||b.dead)return;b.hp-=n;b.hit=.3;S.shake=.3;snd.boss();burst(b.x,b.y,S.s+b.d-2,'#b8f08a',10,10,.3);FXR.boss(b,n);addPts(15);if(b.hp<=0){b.dead=1;b.end=1.5;b.boom=0;S.inv=9;S.slash=S.net=null;S.vac=0;darts=[];shots=[];obs=[];for(const g of germs)if(g.alive&&g.u-S.s>0){g.alive=false;FXR.bite(g,false,false,1)}warp(.5,.12);flash('#ffffff',.55);snd.boom(1);slam('เผด็จศึก!','#ffe04a',1)}}
function bossUpdate(dt){if(S.boss.dead){const b=S.boss;b.end-=dt;b.hit=.3;b.boom-=dt;if(b.boom<=0){b.boom=.15;FXR.finale(b)}if(b.end<=0&&!b.gone){b.gone=1;FXR.end(b);for(let i=0;i<6;i++)burst(b.x+R(-2,2),b.y+R(-2,2),S.s+b.d,['#ffc93c','#86df6a','#ff8fb0'][i%3],26,18,.42,i%2);win()}return}
  const b=S.boss,rage=b.hp<b.max/2;b.hit=Math.max(0,b.hit-dt);b.d=damp(b.d,27,1.6,dt);const w=S.time*(rage?1.15:.8);b.x=damp(b.x,Math.sin(w)*2.5,3,dt);b.y=damp(b.y,Math.sin(w*1.7+1)*1.6,3,dt);Object.assign(b.ent,{x:b.x,y:b.y,u:S.s+b.d});
  if((b.t-=dt)<=0){b.n++;const k=b.n%4,at=S.s+b.d-3;b.t=rage?1.25:1.7;
    if(k===1||k===2||rage&&k===3){const a=R(0,TAU),n=rage?4:3;for(let i=0;i<n;i++){const e=polar(R(1.4,3.4),a+i/n*TAU);germ('rod',b.x,b.y,at-i*4,{own:3,to:e,bx:b.x,by:b.y})}}
    if(k===3||k===0){const all=rnd()<.5;for(let i=0;i<(all?8:3);i++){const e=all?polar(3.4,i/8*TAU):[S.x+R(-1,1)*i,S.y+R(-1,1)*i];obs.push({kind:'bub',x:e[0],y:e[1],u:at-i*(all?0:5),rx:0,ry:0,w:1,own:0,sc:1})}}
    if(b.n%5===0){const [x,y]=polar(R(1,3),R(0,TAU));picks.push({kind:rnd()<.5||S.T>39.8?'ring':'good',x,y,u:at})}}
  for(const q of shots){q.u+=(S.v+52)*dt;const k=clamp((q.u-S.s)/b.d,0,1);q.x=lerp(q.x,b.x,k*.35);q.y=lerp(q.y,b.y,k*.35);if(q.u-S.s>b.d-2.5){q.dead=1;bossHit(q.n)}}shots=shots.filter(q=>!q.dead)}

/* ===================== lung stage: run anywhere, guard the air sacs ===================== */
const WAVES=[{n:16,gap:.85,hunt:.12,mega:0},{n:27,gap:.52,hunt:.22,mega:1},{n:38,gap:.38,hunt:.26,mega:2}];
const AIRY=2.1;
function arenaUpdate(dt){
  const h=H(),total=WAVES.reduce((a,w)=>a+w.n+w.mega,0);S.prog=S.down/total;S.adv=0;
  // breathing moves the whole room
  S.br+=dt*.62;const w=Math.sin(S.br);S.wind=w*2.6;if((w>0)!==S.brIn){S.brIn=w>0;if(S.time>3)say(S.brIn?'หายใจเข้า':'หายใจออก',.8)}
  const kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),ky=(keys.ArrowUp||keys.KeyW?1:0)-(keys.ArrowDown||keys.KeyS?1:0);
  let mx=0,mu=0;if(kx||ky){inp.mode='keys';const l=Math.hypot(kx,ky);mx=kx/l;mu=ky/l}
  else if(inp.mode==='touch'){mx=inp.jx;mu=inp.jy}
  else if(inp.mode==='mouse'&&S.fx!==undefined){const X=S.fx-S.x,U=S.fu-S.pz,l=Math.hypot(X,U);if(l>.5){const k=clamp(l/2.2,0,1)/l;mx=X*k;mu=U*k}}
  else if(inp.mode==='bot'){mx=inp.jx;mu=inp.jy}
  const ml=Math.hypot(mx,mu);if(ml>.1){S.ax=mx/ml;S.au=mu/ml}
  const sp=8.6*h.spd*tune.speed*(1+.55*heat())*(S.slow>0?.5:1),D=S.dash;let vx=S.vx,vu=S.vu||0;
  if(S.slash){vx=vu=0}
  else if(D){D.t-=dt;if(D.g){const X=D.g.x-S.x,U=D.g.u-S.pz,l=Math.hypot(X,U)||1;vx=X/l*40;vu=U/l*40;S.ax=X/l;S.au=U/l;if(!D.g.alive||(D.g.type==='sac'&&D.g.state!=='sick'))S.dash=null;else if(l<1.05+(TY[D.g.type].r-.9)){strike(D.g,D.good);S.dash=null;vx*=.25;vu*=.25}else if(D.t<=0)S.dash=null}else{vx=D.ax*24;vu=D.au*24;if(D.t<=0)S.dash=null}}
  else{const k=11*tune.steer;vx=damp(vx,mx*sp+S.wind*.5,k,dt);vu=damp(vu,mu*sp,k,dt)}
  S.vx=vx;S.vu=vu;S.x+=vx*dt;S.pz+=vu*dt;{const l=Math.hypot(S.x,S.pz);if(l>LUNG_R){S.x*=LUNG_R/l;S.pz*=LUNG_R/l}}
  for(const a of sacs){const X=S.x-a.x,U=S.pz-a.u,l=Math.hypot(X,U);if(l<2.2&&!D&&!S.slash){S.x=a.x+X/l*2.2;S.pz=a.u+U/l*2.2}}
  if(Math.hypot(vx,vu)>1.2){const t=Math.atan2(-vx,vu);let q=(t-S.head+Math.PI*3)%TAU-Math.PI;S.head+=q*(1-Math.exp(-13*dt))}
  // waves
  const W=WAVES[S.wave];
  if(W){if(S.left>0&&(S.tick-=dt)<=0){S.tick=W.gap*R(.7,1.3);const n=S.left<=W.n?1:0,mega=!n;S.left--;const a=R(0,TAU);germ(mega?'mega':'flu',Math.cos(a)*18,AIRY,Math.sin(a)*18,{hp:mega?4:1,hunt:mega||rnd()<W.hunt,sp:mega?2.1:R(3.2,4.2)+S.wave*.5})}
    else if(S.left<=0&&!germs.some(g=>g.alive)&&!sacs.some(a=>a.state==='sick')){S.wave++;if(!WAVES[S.wave]){win();return}S.left=WAVES[S.wave].n+WAVES[S.wave].mega;S.tick=2;S.hp=Math.min(100,S.hp+10);slam(S.wave===2?'ระลอกสุดท้าย!':'ระลอกที่ '+(S.wave+1),'#ffffff');for(let i=0;i<3;i++)fx('ring',S.x,1.7,S.pz,{s0:1,s1:14,c:['#ffffff','#ffb3cc','#8fe9ff'][i],t:.9,w:i*.12,flat:1});snd.cure();for(const a of sacs)if(a.state==='flat'){a.state='ok';a.sq=1}}}
  for(const g of germs){if(!g.alive)continue;g.flash=Math.max(0,(g.flash||0)-dt);
    let tx,tu;if(g.hunt){tx=S.x;tu=S.pz}else{if(!g.goal||g.goal.state!=='ok'){let b=null,bs=1e9;for(const a of sacs)if(a.state==='ok'){const l=Math.hypot(a.x-g.x,a.u-g.u)+(a.claim||0)*4;if(l<bs){bs=l;b=a}}g.goal=b}if(g.goal){tx=g.goal.x;tu=g.goal.u}else{tx=S.x;tu=S.pz}}
    const X=tx-g.x,U=tu-g.u,l=Math.hypot(X,U)||1,sway=Math.sin(S.time*2.4+g.ph)*.7;g.kx=(g.kx||0)*Math.exp(-5*dt);g.ku=(g.ku||0)*Math.exp(-5*dt);
    g.x+=((X/l-U/l*sway*.6)*g.sp+S.wind*.55+g.kx)*dt;g.u+=((U/l+X/l*sway*.6)*g.sp+g.ku)*dt;g.y=AIRY+.25*Math.sin(S.time*4+g.ph)+(g.type==='mega'?.6:0);
    if(!g.hunt&&g.goal&&Math.hypot(g.goal.x-g.x,g.goal.u-g.u)<2){const a=g.goal;if(a.state==='ok'){a.state='sick';a.t=0;a.bud=0;a.sq=1;g.alive=false;S.down++;burst(a.x,a.y+1,a.u,'#b98cff',12);snd.bump();once('sick','ไวรัสยึดเซลล์แล้ว! รีบงับน้องเซลล์สีม่วง',2.4)}}
    if(!S.dash&&!S.slash&&S.vac<=0&&S.inv<=0&&Math.hypot(g.x-S.x,g.u-S.pz)<.7*h.size+TY[g.type].r*.72){hurt(g.x,g.y,g.u);const k=16;S.vx=(S.x-g.x)*k;S.vu=(S.pz-g.u)*k;if(g.type==='flu'){g.alive=false;S.down++}}}
  // a virus inside turns the cell into a factory: new ones bud off, then the cell gives out
  for(const a of sacs){a.sq=Math.max(0,a.sq-dt*2.5);if(a.state==='sick'){a.t+=dt/6.5;if(a.bud<2&&a.t>(a.bud+1)*.36){a.bud++;a.sq=.8;const e=R(0,TAU);germ('flu',a.x+Math.cos(e)*2.4,AIRY,a.u+Math.sin(e)*2.4,{sp:R(2.6,3.3),kx:Math.cos(e)*8,ku:Math.sin(e)*8,hunt:rnd()<.3,extra:1});fx('ring',a.x,a.y,a.u,{s0:1,s1:4,c:'#b98cff',t:.35});fx('puff',a.x+Math.cos(e)*2,a.y,a.u+Math.sin(e)*2,{s0:.6,s1:1.5,c:'#d9bcff',t:.4});snd.bump()}if(a.t>=1){a.state='flat';a.sq=1;dmg(9,'leak');S.sick=1;S.shake=.6;snd.pop();say('น้องเซลล์หมดแรงแล้ว',1.3);for(let i=0;i<4;i++)fx('puff',a.x+R(-1.4,1.4),a.y+R(-.5,1),a.u+R(-1,1),{s0:.8,s1:2.2,c:'#cdb7c9',t:.6});for(let i=0;i<1;i++){const e=R(0,TAU);germ('flu',a.x+Math.cos(e)*2,AIRY,a.u+Math.sin(e)*2,{sp:R(2.6,3.3),kx:Math.cos(e)*9,ku:Math.sin(e)*9,hunt:rnd()<.3,extra:1})}burst(a.x,a.y,a.u,'#c77bff',30,13,.3)}}}
  if(S.T>39.5&&!picks.length&&(S.dropT=(S.dropT||0)+dt)>3){S.dropT=0;const e=R(0,TAU),r=R(3,10);picks.push({kind:'ring',x:Math.cos(e)*r*.5,y:AIRY,u:Math.sin(e)*r*.5})}
  for(const p of picks)if(!p.got&&Math.hypot(p.x-S.x,p.u-S.pz)<2){p.got=true;S.T=Math.max(37,S.T-.7);snd.cool();pop('เย็นลง',p.x,p.y+1,p.u,'#c4f3ff');burst(p.x,p.y,p.u,'#8fe9ff',22,9)}
  picks=picks.filter(p=>!p.got);for(const g of germs)if(!g.alive&&!g.counted){g.counted=1;if(!g.extra)S.downed=(S.downed||0)+1}germs=germs.filter(g=>g.alive);
  S.down=WAVES.slice(0,S.wave).reduce((a,w)=>a+w.n+w.mega,0)+(WAVES[S.wave]?WAVES[S.wave].n+WAVES[S.wave].mega-S.left-Math.min(germs.length,WAVES[S.wave].n+WAVES[S.wave].mega-S.left):0);
}

/* ===================== brain stage: three lanes, on the beat ===================== */
const BPS=112/60,STEP=8;let song=[];
function writeSong(){const n=[],M4=[[0,1,2,1],[1,0,1,2],[2,1,0,1],[0,2,1,2],[1,2,0,1],[2,0,1,0]];
  const run=(b0,len,step,spark=0)=>{let m=pick(M4);for(let i=0,b=b0;b<b0+len-1e-6;i++,b+=step){if(i%8===0)m=pick(M4);const l=m[i%4];n.push({b,l,k:'je'});if(rnd()<spark)n.push({b,l:(l+1+(rnd()*2|0))%3,k:'star'})}};
  const riff=(b0,len,pat,spark=0)=>{for(let b=b0;b<b0+len;b+=4){const m=pick(M4);pat.forEach((o,i)=>n.push({b:b+o,l:m[i%4],k:'je'}));if(rnd()<spark)n.push({b:b+3.5,l:rnd()*3|0,k:'star'})}};
  run(8,16,2);run(24,16,1);run(40,16,1,.35);riff(56,16,[0,1,1.5,2],.8);run(72,16,1,.55);riff(88,32,[0,.5,1,2,2.5,3],.4);run(120,8,.5);n.push({b:128,l:1,k:'je'});
  return n.sort((a,b)=>a.b-b.b).map(q=>({...q,p:CHORD[((q.b>>2)%4+4)%4][q.l]}))}
function press(l){
  if(S.mode!=='play')return;S.lane=l;S.lit[l]=1;S.hop=1;const w=.15*H().wide*tune.range*BPS;let b=null,bs=w;
  for(const n of song){if(n.done||n.l!==l)continue;const e=Math.abs(n.b-S.songB);if(n.b-S.songB>w)break;if(e<bs){bs=e;b=n}}
  if(!b){snd.lunge(false);return}
  if(b.k==='star'){b.done=true;dmg(6,'touch');S.combo=0;mood('hurt',.5);$('hurt').style.opacity=.7;snd.hurt();pop('อันนั้นสัญญาณดี!',LANES[l],1.6,hu(),'#ffe27a');return}
  noteHit(b,bs<.062*BPS);
}
function noteHit(n,perfect,auto){n.done=true;S.nHit++;if(perfect)S.onBeat++;S.lane=n.l;S.lit[n.l]=1;S.hop=1;snd.key(n.p,perfect);FXR.note(n.l,perfect,auto);if(perfect)kick(.12);gobble({type:'je',x:LANES[n.l],y:0,u:hu()+.4,alive:true},{quiet:1,skill:auto});if(!auto)pop(perfect?'เป๊ะ!':'ดี',LANES[n.l],1.9,hu(),perfect?'#ffe27a':'#fff')}
function beatUpdate(dt){
  S.songT+=dt;const b=S.songB=S.songT*BPS;S.beat=Math.max(0,b);S.s=S.s0+b*STEP;S.adv=S.v=STEP*BPS;S.prog=clamp(b/130,0,1);
  while(S.nextStep*.5/BPS-S.songT<.1){if(S.nextStep<260)snd.step(S.nextStep,S.nextStep*.5/BPS-S.songT);S.nextStep++}
  if(b>4&&S.count<3&&b>5+S.count){S.count++;say(['3','2','1'][S.count-1],.4);snd.tick()}
  const w=.17*H().wide*tune.range*BPS;
  for(const n of song){if(n.done)continue;if(n.b>b+1)break;if(S.auto>0&&n.k==='je'&&n.b<=b){noteHit(n,true,1);continue}if(b-n.b>w){n.done=true;S.nAll++;if(n.k==='je'){dmg(4.2,'leak');S.combo=0;S.sick=.8;mood('hurt',.3)}else{addPts(5);S.hp=Math.min(100,S.hp+1)}}}
  if(S.auto>0&&b>S.autoEnd)S.auto=0;
  for(let i=0;i<3;i++)S.lit[i]=Math.max(0,S.lit[i]-dt*5);S.hop=Math.max(0,S.hop-dt*5);
  const ox=S.x;S.x=damp(S.x,LANES[S.lane],24,dt);S.vx=damp(S.vx,(S.x-ox)/dt,12,dt);S.y=.1;S.T=Math.min(S.T,40.4);
  if(b>132)win();
}

/* ===================== start, update, finish ===================== */
function reset(){
  const st=ST();setPlace(st.id);
  Object.assign(S,{mode:'play',v:CFG.baseSpeed,x:0,y:st.mode==='arena'?AIRY:0,pz:0,vx:0,vy:0,vu:0,tx:0,ty:0,head:0,ax:0,au:1,T:37.2,hp:100,score:0,combo:0,comboT:0,maxCombo:0,eaten:0,onBeat:0,cured:0,skills:0,time:0,charge:0,dash:null,cd:0,queue:0,inv:0,slow:0,over:0,net:null,vac:0,slash:null,auto:0,spin:0,shake:0,hit:0,gulp:0,lost:{},prog:0,boss:null,cut:null,hole:undefined,suck:0,wx:0,wy:0,sick:0,zone:0,
    s:st.mode==='arena'?0:Math.ceil(S.s/STEP)*STEP,first:st.id==='vessel'?['line','line','ring','line']:st.id==='gut'?['line','squeeze','line']:null,sinceRing:0,target:null,
    wave:0,left:WAVES[0].n,tick:1.6,br:0,brIn:true,wind:0,down:0,fx:undefined,dropT:0,
    lane:1,lit:[0,0,0],hop:0,songT:0,songB:0,nextStep:0,count:0,nHit:0,nAll:0,beat:0});
  S.s0=S.s;S.next=S.s+48;germs=[];obs=[];picks=[];gates=[];darts=[];cuts=[];shots=[];for(const a of sacs){a.state='ok';a.t=0;a.sq=0}
  if(st.mode==='run'){loose(S.s+10,st.id==='gut'?5:12);spawnRun()}if(st.mode==='beat')song=writeSong();
  S.rounds++;store.set('rounds',S.rounds);fxs.length=0;Object.assign(S,{warpT:0,kick:0,shockK:0,bump:0,trail:0,zone:0});show();hudInit();setTimeout(()=>{if(S.mode==='play')slam('ลุย!','#ffc93c')},calm?0:250);
  say({vessel:touch?'ลากนิ้วว่าย แตะเพื่องับ':'ขยับเมาส์ว่าย คลิกเพื่องับ',lung:touch?'ลากนิ้วเพื่อวิ่ง แตะเพื่องับ':'ชี้เมาส์ให้วิ่งตาม คลิกเพื่องับ',gut:'ลอดรูกลางห่วงลำไส้ให้ได้',brain:touch?'แตะซ้าย กลาง ขวา ตามเลน':'กด A S D ตามเลน หรือคลิกที่เลนก็ได้'}[st.id],st.id==='brain'?3.4:2.6);
}
function finish(won){
  const st=ST(),acc=st.mode==='beat'?S.nHit/Math.max(1,song.filter(n=>n.k==='je').length):0,stars=!won?0:st.mode==='beat'?(acc>=.93?3:acc>=.8?2:1):(S.hp>=75?3:S.hp>=45?2:1);
  const old=S.best[st.id]||{score:0,stars:0},rec=S.score>old.score;S.best[st.id]={score:Math.max(old.score,S.score),stars:Math.max(old.stars,stars)};store.set('best2',S.best);
  S.res={won,stars,acc,rec};S.overAt=performance.now();
}
function win(){if(S.mode!=='play')return;S.mode='win';S.hp=Math.max(1,S.hp);S.dash=S.net=S.slash=null;S.vac=0;S.auto=0;finish(true);mood('happy',99);snd.win();confetti();slam('ผ่าน!','#ffe04a',1);kick(1);for(let i=0;i<3;i++)fx('ring',S.x,S.y,hu(),{s0:.5,s1:3.4+i*1.1,c:['#ffe04a','#ff8fb0','#8fffe9'][i],t:.6,w:i*.12});for(let i=0;i<4;i++)burst(S.x+R(-2,2),S.y+R(0,2),hu()+R(-1,1),['#ff8fb0','#ffc93c','#8fe3ff'][i%3],22,12,.4,1);setTimeout(()=>{if(S.mode==='win'){S.mode='over';results()}},calm?300:1500)}
function lose(why){S.mode='over';S.dash=S.net=S.slash=null;S.vac=0;finish(false);S.res.why=why;mood('hurt',99);S.shake=.8;fx('ring',S.x,S.y,hu(),{s0:1,s1:8,c:'#a04be0',t:.7});snd.lose();setTimeout(()=>{if(S.mode==='over')results()},calm?0:900)}

function update(dt){
  const st=ST();S.time+=dt;
  if(st.mode!=='beat'){const Hh=heat(),bps=(100+40*Hh)/60,b0=Math.floor(S.beat);S.beat+=dt*bps;S.pulseT+=dt;if(Math.floor(S.beat)>b0){S.pulseT=0;snd.beat(Hh,Math.floor(S.beat))}}else S.pulseT=(S.beat%1)/BPS;
  for(const k of ['cd','inv','slow','queue','exprT'])S[k]=Math.max(0,S[k]-dt);
  if(S.queue>0&&!S.dash&&S.cd<=0&&!S.slash){S.queue=0;bite()}
  if(S.combo&&st.mode!=='beat'&&(S.comboT-=dt)<=0)S.combo=0;
  st.mode==='run'?runUpdate(dt):st.mode==='arena'?arenaUpdate(dt):beatUpdate(dt);if(S.mode!=='play')return;
  skillUpdate(dt);if(S.mode!=='play')return;ambience(dt);
  S.T-=(CFG.coolBase+CFG.coolRise*(S.T-37))*(st.mode==='arena'?.75:1)*dt;S.T=clamp(S.T,37,42);
  const z=zoneOf(S.T);if(z>=2&&st.mode!=='beat')dmg((z===2?CFG.tired:CFG.over*(z>3?1.6:1))*dt,'heat');
  if(z===4){S.over+=dt;if(Math.floor(S.over*2)!==Math.floor((S.over-dt)*2))snd.warn()}else S.over=Math.max(0,S.over-dt*2);
  if(z!==S.zone){if(z===1&&S.zone<1){say(st.id==='vessel'&&H().id!=='mac'?'ร่างกายกำลังสู้! ตัวส้มยักษ์กินได้แล้ว':'ร่างกายกำลังสู้! คะแนนคูณ 3',1.5);shock('#ffe04a',.9);fx('ring',S.x,S.y,hu(),{s0:.5,s1:7,c:'#ffe04a',t:.5});kick(.5)}if(z===2&&S.zone<2)say('39° แล้ว ร่างกายเริ่มเหนื่อย ใช้สกิลช่วยลดไข้',1.8);if(z===4)say('ไข้สูงอันตราย! ใช้สกิล หรือเก็บห่วงฟ้า',2);S.zone=z}
  S.target=st.mode==='beat'?null:S.dash?.g||findTarget();
  if(S.rounds<=3){if(S.target)once('bite',touch?'วงขาวขึ้นแล้ว แตะเพื่องับ!':'วงขาวขึ้นแล้ว คลิกเพื่องับ!',1.8);if(S.charge>=H().need)once('skill','สกิลพร้อมแล้ว! '+skillKey(),1.8)}
  if(S.over>=CFG.knockTime)lose('hot');else if(S.hp<=0){S.hp=0;lose('hp')}
}

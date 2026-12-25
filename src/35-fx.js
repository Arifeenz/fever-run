
/* ===================== effects: cartoon impacts, rings, puffs and circles, all in one batch ===================== */
const FXN=190,fxs=[],FXK={glow:0,ring:1,pow:2,circle:3,pillar:4,slash:5,puff:6,spark:7,ghost:8};
const fxGeo=new THREE.InstancedBufferGeometry();{const p=new THREE.PlaneGeometry(2,2);fxGeo.setIndex(p.index);fxGeo.setAttribute('position',p.attributes.position)}
const fxA={iPos:new THREE.InstancedBufferAttribute(new Float32Array(FXN*3),3),iCol:new THREE.InstancedBufferAttribute(new Float32Array(FXN*4),4),iPar:new THREE.InstancedBufferAttribute(new Float32Array(FXN*4),4)};
for(const k in fxA){fxA[k].setUsage(THREE.DynamicDrawUsage);fxGeo.setAttribute(k,fxA[k])}
const fxMesh=new THREE.Mesh(fxGeo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uT:{value:0}},
vertexShader:`attribute vec3 iPos;attribute vec4 iCol,iPar;varying vec2 v;varying vec4 c;varying float k,age;
void main(){v=position.xy;c=iCol;k=mod(iPar.z,10.);age=iPar.w;float s=iPar.x,a=iPar.y;vec2 q=position.xy;if(k>3.5&&k<4.5)q*=vec2(.32,1.);if(k>4.5&&k<5.5)q*=vec2(1.,.16);
 q=mat2(cos(a),sin(a),-sin(a),cos(a))*q*s;vec4 m;
 if(iPar.z>9.5)m=viewMatrix*vec4(iPos+vec3(q.x,0.,q.y),1.);else{m=viewMatrix*vec4(iPos,1.);m.xy+=q;}
 gl_Position=projectionMatrix*m;}`,
fragmentShader:`varying vec2 v;varying vec4 c;varying float k,age;uniform float uT;
float st(float a,float n){return abs(fract(a*n/6.2831853)-.5)*2.;}
void main(){float r=length(v),a=atan(v.y,v.x),al=0.;vec3 col=c.rgb;float add=0.;
 if(k<.5){al=pow(max(0.,1.-r),2.);add=.75;}
 else if(k<1.5){float w=mix(.24,.03,age);float d=abs(r-(1.-w));al=smoothstep(w,w*.55,d);col=mix(c.rgb,vec3(1.),smoothstep(w*.6,0.,d)*.8);add=.25;}
 else if(k<2.5){float R=mix(.42,.96,pow(st(a+.3,9.),1.4))*(.92+.08*sin(a*5.));if(r>R)discard;al=1.;float q=r/R;col=q>.86?vec3(.29,.09,.24):q>.58?c.rgb:vec3(1.);}
 else if(k<3.5){float g=0.;g=max(g,smoothstep(.035,.015,abs(r-.94)));g=max(g,smoothstep(.02,.008,abs(r-.84)));g=max(g,smoothstep(.025,.01,abs(r-.42)));
  g=max(g,step(.84,r)*step(r,.94)*step(.55,st(a+uT,24.)));for(int i=0;i<2;i++){float b=a+uT*(i==0?-.8:1.1),n=1.0471976,h=cos(mod(b,n)-n*.5)*r;g=max(g,smoothstep(.026,.01,abs(h-(i==0?.68:.27))));}{float n=1.0471976,b=mod(a-uT*.8,n)-n*.5;vec2 q=vec2(cos(b),sin(b))*r-vec2(.58,0.);float e=length(q);g=max(g,smoothstep(.02,.008,abs(e-.085)));g=max(g,smoothstep(.045,.03,e));}al=g;col=mix(c.rgb,vec3(1.),.35);add=.35;}
 else if(k<4.5){float x=abs(v.x);al=smoothstep(1.,.1,x)*smoothstep(1.,-.6,v.y);col=mix(c.rgb,vec3(1.),smoothstep(.5,0.,x));add=.5;}
 else if(k<5.5){float w=1.-v.x*v.x,d=abs(v.y)/max(w,.001);if(d>1.)discard;al=1.;col=d>.78?c.rgb*.45:mix(vec3(1.),c.rgb,smoothstep(.25,.75,d));}
 else if(k<6.5){float d=min(min(length(v-vec2(-.34,-.1))-.44,length(v-vec2(.36,-.12))-.42),min(length(v-vec2(.02,.28))-.48,length(v-vec2(.05,-.36))-.4));d+=age*.42;if(d>0.)discard;al=1.;col=d>-.09?vec3(.45,.2,.38):mix(c.rgb,vec3(1.),smoothstep(-.12,-.4,d+v.x*.15-v.y*.2));}
 else if(k<7.5){float d=pow(abs(v.x),.55)+pow(abs(v.y),.55);if(d>1.)discard;al=1.;col=d>.86?c.rgb*.6:mix(vec3(1.),c.rgb,smoothstep(.3,.85,d));}
 else{al=smoothstep(1.,.86,r);col=mix(c.rgb,vec3(1.),.25);}
 al*=c.a;if(al<.004)discard;gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*al,al*(1.-add));
}`}));
fxMesh.frustumCulled=false;fxMesh.renderOrder=6;scene.add(fxMesh);
const fxLevel=()=>tune.fx*(calm?.35:1);
/* k kind, then place, then: s0→s1 size, c colour, t seconds, r angle, vr spin, a strength, flat on the floor, dr share of the player's speed it keeps */
function fx(k,x,y,u,o={}){if(fxLevel()<.05&&k!=='ghost')return;if(fxs.length>=FXN)fxs.shift();const c=C(o.c||'#ffffff');fxs.push({k:FXK[k]+(o.flat?10:0),x,y,u,s0:o.s0??1,s1:o.s1??2,r:o.r??0,vr:o.vr||0,cr:c.r,cg:c.g,cb:c.b,a:o.a??1,t:0,m:o.t||.3,w:o.w||0,dr:o.dr??.92,vx:o.vx||0,vy:o.vy||0,vu:o.vu||0,at:o.at,in:o.in||0})}
function drawFx(dt){let n=0;const adv=S.mode==='play'?(S.adv||0):0;fxMesh.material.uniforms.uT.value=clock;
  for(let i=fxs.length;i--;){const f=fxs[i];if(f.w>0){f.w-=dt;if(f.w>0)continue}f.t+=dt;if(f.t>=f.m){fxs.splice(i,1);continue}
    f.u+=(adv*f.dr+f.vu)*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=f.vr*dt;if(f.at==='hero'){f.x=S.x;f.y=S.y;f.u=hu()+(f.k===3?-.6:0)}
    const q=f.t/f.m,e=1-(1-q)*(1-q)*(1-q),d=f.u-S.s;if(d<-6||n>=FXN)continue;bend(d,bo);const fade=f.k%10===2||f.k%10===6?1:q<.55?1:1-(q-.55)/.45;
    fxA.iPos.setXYZ(n,f.x+bo.x,f.y+bo.y,-d);fxA.iCol.setXYZW(n,f.cr,f.cg,f.cb,f.a*fade*(f.k%10===2&&q>.75?0:1));fxA.iPar.setXYZW(n,Math.max(.01,lerp(f.s0,f.s1,f.in?q*q:e)),f.r,f.k,q);n++}
  fxGeo.instanceCount=n;for(const k in fxA)fxA[k].needsUpdate=true}

/* anime speed lines over the whole picture */
const lines=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{uK:{value:0},uT:{value:0},uC:{value:C('#ffffff')},uA:{value:1},uIn:{value:.52}},
  vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;uniform float uK,uT,uA,uIn;uniform vec3 uC;float h(float n){return fract(sin(n*78.233)*43758.5453);}
void main(){vec2 p=v*vec2(uA,1.)/max(1.,uA*.75);float r=length(p),a=atan(p.y,p.x)/6.2831853+.5,f=floor(uT*20.);float al=0.;
 for(int i=0;i<2;i++){float N=i==0?70.:130.,c=a*N,id=floor(c),n=h(id+f*17.3+float(i)*91.),w=abs(fract(c)-.5);float s=uIn+.4*h(id*1.7+f*3.1)*(1.4-uK);al=max(al,step(.66,n)*smoothstep(.5,.12,w/max(.05,(r-s)*1.6))*smoothstep(s,s+.12,r));}
 gl_FragColor=vec4(uC,al*uK);
 #include <colorspace_fragment>
}`}));lines.frustumCulled=false;lines.renderOrder=60;scene.add(lines);

/* a coloured shock running along the vessel wall */
const shock=(c,k=1)=>{S.shockD=0;S.shockK=k*Math.min(1.2,fxLevel());wallU.uShockC.value.set(c)};

/* ---- words and flashes on the page ---- */
let flashAt=0;
const flash=(c='#ffffff',k=.5)=>{const n=performance.now();if(calm||n-flashAt<380)return;flashAt=n;const e=$('flash');e.style.background=c;e.style.opacity=Math.min(.6,k*fxLevel());S.flashV=Math.min(.6,k*fxLevel())};
const replay=(e,cls)=>{e.classList.remove(cls);void e.offsetWidth;e.classList.add(cls)};
function slam(t,c='#ffc93c',big){const e=$('slam');e.textContent=t;e.style.color=c;e.style.fontSize=big?'clamp(54px,11vw,118px)':'clamp(38px,7vw,76px)';replay(e,'on');S.slamT=.95}
const RANKS={10:['เยี่ยม!','#8fffe9'],20:['เดือด!','#ffe04a'],30:['โหดจัด!','#ffb03b'],50:['สุดยอด!!','#ff7d5c'],75:['เทพเจ้า!!!','#ff6fa8'],100:['ตำนาน!!!!','#c99bff']};
const HCOL={neu:'#2ce0cb',mac:'#ffb52e',bee:'#5fb4ff',nk:'#a884ff'};
const cutArt={};
function cutin(){const h=H(),e=$('cutin');if(calm||fxLevel()<.05)return;
  if(!cutArt[h.id])cutArt[h.id]=canvasFace(g=>{ell(g,0,10,118,112,HERO_DEF[h.id].inkc);ell(g,0,10,110,104,HERO_DEF[h.id].skin);g.save();g.translate(0,12);g.scale(.92,.92);heroFace(h.id,'fierce')(g);g.restore()},512);
  const box=$('cutface');box.replaceChildren(cutArt[h.id]);$('cutname').textContent=h.skill;$('cutwho').textContent=h.name;e.style.setProperty('--hc',HCOL[h.id]);e.hidden=false;replay(e,'on');S.cutT=.78}
/* slow the world for a moment; never in the rhythm stage, where the music leads */
const warp=(t,k)=>{if(ST().mode==='beat'||calm)return;S.warpT=t*Math.min(1,fxLevel());S.warpK=k};
const kick=k=>{S.kick=Math.max(S.kick||0,k*Math.min(1.3,fxLevel()))};

/* ---- recipes ---- */
const FXR={
  bite(g,good,big,skill){const run=ST().mode!=='arena',u=skill?g.u:hu()+(run?1.4:0),x=g.x,y=g.y+(run?0:.4),c=TY[g.type].col;
    fx('pow',x,y,u,{s0:big?1.6:.9,s1:big?4.4:good?2.7:2,c:good?'#ffd93b':skill?HCOL[H().id]:'#ffb9cf',t:big?.24:.16,r:Math.random()*6});
    for(let i=0;i<(big?5:2);i++){const a=Math.random()*TAU,q=big?2:1.1;fx('puff',x+Math.cos(a)*q*.7,y+Math.sin(a)*q*.7,u,{s0:big?1.2:.7,s1:big?2:1.15,c,t:.36+Math.random()*.2,r:Math.random()*6,vx:Math.cos(a)*3.4,vy:Math.sin(a)*3.4})}
    if(good||big){fx('ring',x,y,u,{s0:.6,s1:big?7:4,c:good?'#ffe04a':'#ffffff',t:.36});for(let i=0;i<4;i++){const a=Math.random()*TAU;fx('spark',x,y,u,{s0:.75,s1:.1,c:'#ffe04a',t:.45,vx:Math.cos(a)*8,vy:Math.sin(a)*8,vr:5})}}
    if(big){shock(c,1);kick(.7);snd.boom(.7);flash('#fff6d0',.28)}},
  hurt(x,y,u){fx('pow',x,y,u,{s0:1.2,s1:3.4,c:'#c58bff',t:.22,r:Math.random()*6});fx('ring',x,y,u,{s0:.5,s1:4.5,c:'#a04be0',t:.35})},
  cure(a){fx('circle',a.x,1.7,a.u,{s0:1.4,s1:4.4,c:'#ff7fa8',t:.7,vr:2,flat:1});fx('ring',a.x,a.y,a.u,{s0:1,s1:5,c:'#ffd1e0',t:.45});for(let i=0;i<5;i++){const e=i/5*TAU;fx('spark',a.x+Math.cos(e)*1.6,a.y,a.u+Math.sin(e)*1.6,{s0:.9,s1:.1,c:'#ffb3cc',t:.6,vy:5,w:i*.03})}},
  cast(){const h=H(),c=HCOL[h.id],ar=ST().mode==='arena';cutin();warp(.4,.1);kick(1);flash(c,.32);shock(c,1.2);snd.cast();mood('fierce',.9);
    fx('circle',S.x,ar?1.6:S.y,hu(),{s0:.6,s1:ar?5.4:3.7,c,t:.75,a:.85,vr:2.4,flat:ar,at:ar?0:'hero'});for(let i=0;i<3;i++)fx('ring',S.x,S.y,hu(),{s0:.4,s1:5+i*2.6,c:i%2?'#ffffff':c,t:.5,w:i*.09,flat:ar&&i>0});
    for(let i=0;i<10;i++){const a=i/10*TAU;fx('spark',S.x,S.y,hu()+.5,{s0:1.1,s1:.1,c,t:.6,vx:Math.cos(a)*11,vy:Math.sin(a)*(ar?3:11),vu:ar?Math.sin(a)*11:0,vr:6})}},
  boss(b,n){const u=S.s+b.d-3,y=b.y+.9;fx('pow',b.x+R(-1,1),y+R(-1,1),u,{s0:1.6,s1:n>2?7:4.6,c:'#ffe04a',t:.2,r:Math.random()*6,dr:1});fx('ring',b.x,y,u,{s0:1,s1:n>2?10:6,c:'#ffffff',t:.4,dr:1});kick(.35);if(n>2){flash('#fff6d0',.3);warp(.12,.15)}},
  finale(b){const u=S.s+b.d-2,x=b.x+R(-3,3),y=b.y+.9+R(-2.4,2.4);fx('pow',x,y,u,{s0:1,s1:R(4,7),c:['#ffe04a','#ff8fb0','#8fffe9'][Math.random()*3|0],t:.26,r:Math.random()*6,dr:1});for(let i=0;i<3;i++)fx('puff',x+R(-1,1),y+R(-1,1),u,{s0:1,s1:2.6,c:'#c8f59a',t:.5,r:R(0,6),dr:1,vx:R(-4,4),vy:R(-4,4)});fx('ring',x,y,u,{s0:.6,s1:7,c:'#fff',t:.4,dr:1});S.shake=.7;snd.boom(.8)},
  end(b){const u=S.s+b.d-2;for(let i=0;i<4;i++)fx('ring',b.x,b.y+.9,u,{s0:1,s1:12+i*6,c:['#ffffff','#ffe04a','#ff8fb0','#8fffe9'][i],t:.8,w:i*.08,dr:1});fx('pow',b.x,b.y+.9,u,{s0:3,s1:14,c:'#ffe04a',t:.4,dr:1});flash('#ffffff',.6);kick(1.2);shock('#ffe04a',1.4);S.shake=1;snd.boom(1)},
  note(l,perfect,auto){const x=LANES[l],c=['#ff8ecb','#7fe0ff','#c3a1ff'][l];fx('pillar',x,2.2,hu(),{s0:perfect?4.2:2.6,s1:perfect?5.4:3,c:perfect?'#ffe04a':c,t:perfect?.34:.22,a:perfect?.8:.45,dr:1});fx('ring',x,0,hu(),{s0:1,s1:perfect?4.2:2.6,c:perfect?'#ffe04a':c,t:.32,dr:1});
    if(perfect||auto)for(let i=0;i<5;i++){const a=R(.3,2.8);fx('spark',x,.4,hu()+.5,{s0:.8,s1:.1,c:i%2?'#ffffff':c,t:.5,vx:Math.cos(a)*8,vy:Math.sin(a)*10,vr:6,dr:1})}},
};
/* things that glow all the time while the body fights well, or runs too hot */
let ember=0;
function ambience(dt){const ar=ST().mode==='arena',k=fxLevel(),pw=S.zone===1,hot=S.zone>=3;
  if(S.dash||S.slash){S.trail=(S.trail||0)-dt;if(S.trail<=0){S.trail=.016;fx('ghost',S.x,S.y,hu()-.3,{s0:.95*H().size,s1:.3,c:HCOL[H().id],a:.42,t:.26,dr:ar?0:.35});if(Math.random()<.5)fx('spark',S.x+R(-.7,.7),S.y+R(-.7,.7),hu(),{s0:.5,s1:.05,c:'#ffffff',t:.35,dr:ar?0:.3,vr:5})}}
  ember-=dt*(pw?15:hot?20:S.charge>=H().need?8:0)*k;while(ember<0){ember+=1;const a=Math.random()*TAU,r=1.05*H().size,c=pw?(Math.random()<.5?'#ffe04a':'#8fffe9'):hot?'#ff5a3a':HCOL[H().id];fx(hot?'puff':'spark',S.x+Math.cos(a)*r,S.y+Math.sin(a)*r*.7-.3,hu()+(ar?Math.sin(a)*r:R(-.3,.6)),{s0:hot?.35:.42,s1:hot?.75:.06,c:hot?'#ffd0c0':c,t:.6,vy:2.6,vx:Math.cos(a)*1.2,vr:3,dr:ar?0:.93})}
  if(ar&&Math.hypot(S.vx,S.vu)>5){S.dust=(S.dust||0)-dt;if(S.dust<=0){S.dust=.11;fx('puff',S.x-S.vx*.06,1.5,S.pz-S.vu*.06,{s0:.3,s1:.62,c:'#ffe6ec',t:.36,r:Math.random()*6,vy:1})}}
}


/* ===================== places ===================== */
const place={vessel:new THREE.Group(),lung:new THREE.Group(),brain:new THREE.Group()};
for(const k in place)scene.add(place[k]);

/* --- tunnel wall, shared by the vessel and the gut --- */
const wallTex=(()=>{ // red: little hearts, green: soft dots
  const N=512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,N,N);
  const wrap=(x,y,f)=>{for(const a of [-N,0,N])for(const b of [-N,0,N]){g.save();g.translate(x+a,y+b);f();g.restore()}};
  const pts=[];for(let i=0;i<60&&pts.length<11;i++){const p=[rnd()*N,rnd()*N];if(pts.every(q=>{const X=Math.min(Math.abs(p[0]-q[0]),N-Math.abs(p[0]-q[0])),Y=Math.min(Math.abs(p[1]-q[1]),N-Math.abs(p[1]-q[1]));return Math.hypot(X,Y)>120}))pts.push(p)}
  g.globalCompositeOperation='lighter';
  for(const [i,p] of pts.entries()){const s=i%3===0?25:17,a=(rnd()-.5)*.9;wrap(p[0],p[1],()=>{g.rotate(a);g.fillStyle='#f00';g.beginPath();g.moveTo(0,s*.95);g.bezierCurveTo(-s*1.7,-s*.1,-s*.95,-s*1.25,0,-s*.42);g.bezierCurveTo(s*.95,-s*1.25,s*1.7,-s*.1,0,s*.95);g.fill()})}
  for(let i=0;i<34;i++){const r=5+rnd()*8;wrap(rnd()*N,rnd()*N,()=>{g.fillStyle='#0f0';g.beginPath();g.arc(0,0,r,0,TAU);g.fill()})}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t})();
const wallU={uS:{value:0},uC:{value:new THREE.Vector4()},uT:{value:wallTex},uFog:{value:fog},uHeat:{value:0},uPulse:{value:new THREE.Vector2(999,0)},uTime:{value:0},uSick:{value:0},uBack:{value:-14},uGut:{value:0},uCut:{value:new THREE.Vector2(0,-999)},uShock:{value:new THREE.Vector2(999,0)},uShockC:{value:C('#ffffff')}};
const wall=new THREE.Mesh(new THREE.PlaneGeometry(1,1,72,120),new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:wallU,
vertexShader:`uniform float uS,uTime,uBack,uGut;uniform vec4 uC;uniform vec2 uPulse;varying vec3 vP,vN,vT,vB;varying vec2 vU;varying float vD;
float X(float u){return 8.*sin(u*.013)+3.*sin(u*.031+1.);}float Y(float u){return 6.*sin(u*.017+2.)+2.4*sin(u*.037);}
void main(){float a=uv.x*6.2831853,d=mix(uBack,165.,pow(uv.y,1.35)),w=uS+d;
 float r=6.*(1.12+.03*sin(2.*a+w*.05)+.03*sin(w*.13)*smoothstep(4.,16.,d)-(1.-uGut)*.03*cos(9.*a+.9*sin(w*.045)+.5*sin(w*.11+a*2.))-uGut*.05*cos(w*.9));
 r*=1.+uPulse.y*.075*exp(-pow((d-uPulse.x)/9.,2.));
 vec2 b=vec2(X(w)-uC.x-uC.z*d,Y(w)-uC.y-uC.w*d);
 vec3 p=vec3(cos(a)*r+b.x,sin(a)*r+b.y,-d);vN=vec3(-cos(a),-sin(a),0.);vT=vec3(-sin(a),cos(a),0.);vB=vec3(0.,0.,-1.);vP=p;vD=d;vU=vec2(uv.x*3.,w/7.5);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
fragmentShader:`uniform sampler2D uT;uniform vec3 uFog;uniform float uHeat,uTime,uSick,uS,uGut;uniform vec2 uPulse,uCut,uShock;uniform vec3 uShockC;varying vec3 vP,vN,vT,vB;varying vec2 vU;varying float vD;
float hash(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){vec4 t=texture2D(uT,vU);float a=vU.x*2.0943951,w=uS+vD;
 float ph=9.*a+.9*sin(w*.045)+.5*sin(w*.11+a*2.),fold=.5+.5*cos(ph),ring=.5+.5*cos(w*.9);
 float f1=mix(fold,ring,uGut);
 vec3 N=normalize(vN+vT*sin(ph)*.4*(1.-uGut)+vB*sin(w*.9)*.45*uGut);
 vec3 E=normalize(cameraPosition-vP),L=normalize(vec3(.3,1.,.55));
 float dif=.5+.5*dot(N,L);dif=smoothstep(.2,.62,dif); // two soft cartoon tones
 vec3 lo=mix(mix(vec3(.96,.25,.34),vec3(1.,.43,.4),uGut),vec3(.96,.24,.07),uHeat),hi=mix(mix(vec3(1.,.44,.47),vec3(1.,.7,.53),uGut),vec3(1.,.56,.24),uHeat);
 float band=smoothstep(.4,.6,.5+.5*sin(w*.62+.5*sin(a*2.)));
 vec3 col=mix(lo,hi,smoothstep(.12,.62,f1));col*=.92+.1*band*(1.-uGut);
 col=mix(col,vec3(1.,.74,.76),smoothstep(.35,.6,t.r)*.8*(1.-uGut));col=mix(col,mix(vec3(1.,.6,.63),vec3(1.,.78,.55),uGut),smoothstep(.35,.6,t.g)*.55);
 for(int k=0;k<2;k++){float o=float(k)*.5,i=floor(w/58.+o),cw=(i+.5-o)*58.,ca=hash(i+float(k)*7.3)*6.2831853;
  float da=abs(mod(a-ca+3.14159265,6.2831853)-3.14159265)*6.,q=length(vec2(da,(w-cw)*.8))/1.9;q=mix(q,9.,uGut);
  col=mix(col,vec3(1.,.72,.72),smoothstep(1.42,1.34,q));col=mix(col,mix(vec3(.55,.05,.17),vec3(.8,.14,.25),clamp(q*q,0.,1.)),smoothstep(1.04,1.,q));}
 {float da=abs(mod(a-uCut.x+3.14159265,6.2831853)-3.14159265)*6.,q=length(vec2(da*.62,(w-uCut.y)*.36))/1.25; // the cut: daylight outside
  q+=.09*sin(atan(da,(w-uCut.y)*.6)*7.);col=mix(col,vec3(.62,.03,.12),smoothstep(1.5,1.4,q));col=mix(col,mix(vec3(1.),vec3(.62,.88,1.),clamp(q,0.,1.)),smoothstep(1.06,1.,q));}
 col=mix(col,vec3(.66,.42,.86),uSick*.55);
 vec3 c=mix(col*vec3(.98,.82,.88),col,dif)+vec3(1.,.95,.9)*smoothstep(.93,.97,dot(N,normalize(L+E)))*.12;
 c+=vec3(1.,.5,.45)*uPulse.y*.14*exp(-pow((vD-uPulse.x)/9.,2.));
 {float q=abs(vD-uShock.x);c=mix(c,uShockC,smoothstep(3.4,1.2,q)*min(1.,uShock.y));c=mix(c,vec3(1.),smoothstep(1.3,.5,q)*min(1.,uShock.y));}
 float f=smoothstep(22.,105.,abs(vD));c=mix(c,uFog,f*f*.35+f*.65);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`}));
wall.frustumCulled=false;place.vessel.add(wall);
const villi=Array.from({length:190},()=>({a:R(0,TAU),u:R(0,112),s:R(.7,1.25),p:R(0,TAU)}));

/* --- lung: a meadow of air sacs under a bright sky --- */
const LUNG_R=12.5;
const lungFloor=(()=>{const pts=[];for(let j=-11;j<=11;j++)for(let i=-11;i<=11;i++){const x=(i+(j&1)*.5)*3.3,z=j*2.86;if(Math.hypot(x,z)<34)pts.push([x,z,R(.92,1.16),rnd()])}
  const m=new THREE.InstancedMesh(new THREE.SphereGeometry(2.05,18,9,0,TAU,0,Math.PI/2),toon({color:'#ffffff'},'#fff2f2',.5,2),pts.length);const pal=['#ffb3c4','#ffc7cf','#ffbfd9','#ffa9bb','#ffd0c4'];
  pts.forEach((p,i)=>m.setColorAt(i,C(pal[p[3]*5|0])));m.frustumCulled=false;place.lung.add(m);return{m,pts}})();
{const p=[];for(let i=0;i<9;i++){const a=i/9*TAU+.3,r=30;const x=Math.cos(a)*r,z=Math.sin(a)*r,h=9+4*(i%3);p.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(x,-3,z),V(x*1.04,h*.5,z*1.04),V(x*.96,h,z*.96),V(x*1.16,h+7,z*1.16)]),18,1.5-.2*(i%3),12),'#ff9db3'],[ball(2.6,3),'#ffc9d6',M(x*.86,h*.55,z*.9)],[ball(1.9,3),'#ffb8ca',M(x*.84-2,h*.4,z*.84)],[ball(1.6,3),'#ffdbe3',M(x*.86+1.6,h*.78,z*.88)])}
 const far=new THREE.Mesh(build(p),toon({vertexColors:true}));place.lung.add(far);
 const edge=new THREE.Mesh(tor(LUNG_R+1.1,.16,8,80),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75}));edge.rotation.x=Math.PI/2;edge.position.y=1.45;place.lung.add(edge)}
const sacTex={ok:faceTex(FACES.sac),sick:faceTex(FACES.sick),flat:faceTex(FACES.flat)};
const sacs=Array.from({length:6},(_,i)=>{const a=i/6*TAU+Math.PI/6,g=new THREE.Group(),mat=toon({color:'#ffd3dc'},'#ffffff',.55,2),b=new THREE.Mesh(ball(1.7,4),mat),o=new THREE.Mesh(b.geometry,ink('#b5406a',.07)),f=new THREE.Mesh(patch(1.73,1.35,.18),faceMat(sacTex.ok));
  f.rotation.x=-.28;const ring=new THREE.Mesh(new THREE.TorusGeometry(2.35,.14,8,48),new THREE.MeshBasicMaterial({color:'#a04be0'}));ring.rotation.x=-Math.PI/2;ring.position.y=-.1;g.add(o,b,f,ring);g.position.set(Math.cos(a)*7.6,2.5,-Math.sin(a)*7.6);place.lung.add(g);
  return{type:'sac',g,b,f,ring,mat,x:Math.cos(a)*7.6,y:2.4,u:Math.sin(a)*7.6,state:'ok',t:0,alive:true,sq:0}});
const shade=(()=>{const m=new THREE.InstancedMesh(new THREE.CircleGeometry(1,20),new THREE.MeshBasicMaterial({color:'#b23a68',transparent:true,opacity:.28,depthWrite:false}),60);m.frustumCulled=false;place.lung.add(m);return m})();

/* --- brain: three glowing nerve lanes through a dreamy night --- */
const LANES=[-3.1,0,3.1];
const laneU={uS:wallU.uS,uC:wallU.uC,uFog:{value:fog},uBeat:{value:0},uStep:{value:8},uHeat:{value:0},uHit:{value:V()}};
for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1,8,110),new THREE.ShaderMaterial({uniforms:{...laneU,uX:{value:LANES[i]},uCol:{value:C(['#ff8ecb','#8fe3ff','#c3a1ff'][i])},uI:{value:i}},
  vertexShader:`uniform float uS,uX;uniform vec4 uC;varying vec2 v;varying float vD;
float X(float u){return 8.*sin(u*.013)+3.*sin(u*.031+1.);}float Y(float u){return 6.*sin(u*.017+2.)+2.4*sin(u*.037);}
void main(){float d=mix(-12.,130.,pow(uv.y,1.4)),w=uS+d;vec3 p=vec3(uX+(uv.x-.5)*2.5+X(w)-uC.x-uC.z*d,-1.35-.55*pow(abs(uv.x-.5)*2.,2.)+Y(w)-uC.y-uC.w*d,-d);v=vec2(uv.x,w);vD=d;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform vec3 uCol,uFog,uHit;uniform float uBeat,uStep,uI,uHeat;varying vec2 v;varying float vD;
void main(){float e=abs(v.x-.5)*2.,b=fract(v.y/uStep),mark=smoothstep(.055,.03,min(b,1.-b));
 vec3 c=mix(uCol,vec3(1.),smoothstep(.8,.9,e)*.75);c=mix(c*.8,c,smoothstep(.0,.8,e));c=mix(c,vec3(1.),mark*.55);
 float hit=uI<.5?uHit.x:uI<1.5?uHit.y:uHit.z;c=mix(c,vec3(1.,.95,.6),hit*smoothstep(34.,0.,vD)*.8);
 c+=vec3(.12,.08,.1)*(1.-uBeat);float f=smoothstep(30.,115.,vD);gl_FragColor=vec4(mix(c,uFog,f),1.);
 #include <colorspace_fragment>
}`}));m.frustumCulled=false;place.brain.add(m)}
const pads=LANES.map((x,i)=>{const g=new THREE.Group(),a=new THREE.Mesh(tor(1.18,.1,8,40),new THREE.MeshBasicMaterial({color:'#ffffff'})),b=new THREE.Mesh(tor(1.18,.2,8,40),new THREE.MeshBasicMaterial({color:'#4b1f6d'}));a.position.z=.16;g.add(b,a);g.position.set(x,0,0);place.brain.add(g);return{g,a}});
const neurons=Array.from({length:26},(_,i)=>({x:(i%2?1:-1)*R(7.5,19),y:R(-6,11),u:i*7.3,s:R(.9,2),p:R(0,6)}));
{const n=260,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=R(0,TAU),r=R(24,70);p[i*3]=Math.cos(a)*r;p[i*3+1]=Math.sin(a)*r*.8;p[i*3+2]=-R(20,110)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));place.brain.add(new THREE.Points(g,new THREE.PointsMaterial({color:'#ffe9ff',size:.38,transparent:true,opacity:.8,fog:false})))}

/* each place has cool, golden and hot versions of its air */
const AIR={vessel:['#ff8795','#ffab6b','#ff7a35'],gut:['#ffb48f','#ffcf6b','#ff8f4a'],lung:['#bfeaff','#ffe9b0','#ffc49a'],brain:['#7a5fe0','#b566d8','#f07aa8']};
let scenery='vessel';
function setPlace(id){scenery=id;place.vessel.visible=id==='vessel'||id==='gut';place.lung.visible=id==='lung';place.brain.visible=id==='brain';wallU.uGut.value=id==='gut'?1:0;CV.k=id==='lung'?0:1;boss.g.visible=false;
  scene.fog.near=id==='lung'?30:26;scene.fog.far=id==='lung'?70:125;fog.set(AIR[id][0]);hemi.groundColor.set({vessel:'#ff8fa0',gut:'#ff9a5c',lung:'#ffa9c4',brain:'#8a5cf0'}[id])}

/* ===================== flow lines, particles, web, aim ring ===================== */
const flow=Array.from({length:110},()=>({a:R(0,TAU),r:R(1.6,5.6),d:R(-6,90),x:R(-14,14),z:R(-14,14),y:R(1,6)}));
const PN=460,pt={u:new Float32Array(PN),x:new Float32Array(PN),y:new Float32Array(PN),vx:new Float32Array(PN),vy:new Float32Array(PN),vu:new Float32Array(PN),life:new Float32Array(PN),max:new Float32Array(PN),i:0},psz=new Float32Array(PN);
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(PN*3),3));pg.setAttribute('color',new THREE.BufferAttribute(new Float32Array(PN*4),4));pg.setAttribute('size',new THREE.BufferAttribute(new Float32Array(PN),1));
const pm=new THREE.Points(pg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`attribute float size;attribute vec4 color;varying vec4 k;void main(){k=color;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(size*620./max(.5,-m.z),90.);}`,
  fragmentShader:`varying vec4 k;void main(){vec2 p=(gl_PointCoord-.5)*2.;float r=length(p);
   if(k.a>.5){vec2 q=vec2(abs(p.x)*1.15,-p.y*1.1+.22);float h=length(vec2(q.x,q.y-sqrt(q.x)*.62));if(h>.78)discard;gl_FragColor=vec4(h>.6?vec3(.3,.08,.2):k.rgb,1.);}
   else{if(r>1.)discard;gl_FragColor=vec4(r>.76?k.rgb*.55:k.rgb+smoothstep(.45,.2,length(p+vec2(.3,.3)))*.5,1.);}
  #include <colorspace_fragment>
  }`}));pm.frustumCulled=false;scene.add(pm);
function burst(x,y,u,col,n,sp=7,sz=.16,heart=0){const k=C(col);for(let j=0;j<n;j++){const i=pt.i=(pt.i+1)%PN,a=Math.random()*TAU,b=Math.random()*2-1,s=sp*(.4+Math.random());pt.x[i]=x;pt.y[i]=y;pt.u[i]=u;pt.vx[i]=Math.cos(a)*s;pt.vy[i]=Math.sin(a)*s;pt.vu[i]=b*s+(S.adv||0)*.4;pt.life[i]=pt.max[i]=.35+Math.random()*.45;psz[i]=sz*(.6+Math.random());const f=.8+Math.random()*.3;pg.attributes.color.setXYZW(i,k.r*f,k.g*f,k.b*f,heart&&j%2?1:0)}pg.attributes.color.needsUpdate=true}
const aim=new THREE.Group(),rmat=(o,c='#fff')=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthTest:false,side:THREE.DoubleSide,fog:false});
const aimIn=new THREE.Mesh(new THREE.RingGeometry(1.34,1.52,40),rmat(1)),aimOut=new THREE.Mesh(new THREE.RingGeometry(1.42,1.52,40),rmat(.75));
aim.add(aimIn,aimOut);aimIn.renderOrder=aimOut.renderOrder=9;scene.add(aim);
const web=(()=>{const p=[],arms=12;for(let a=0;a<arms;a++){const t=a/arms*TAU,t2=(a+1)/arms*TAU;p.push(0,0,0,Math.cos(t),Math.sin(t),0);for(let r=1;r<=5;r++){const q=r/5,m=q*.93,tm=(t+t2)/2;p.push(Math.cos(t)*q,Math.sin(t)*q,0,Math.cos(tm)*m,Math.sin(tm)*m,-.03,Math.cos(tm)*m,Math.sin(tm)*m,-.03,Math.cos(t2)*q,Math.sin(t2)*q,0)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const w=new THREE.Group();
  for(let i=0;i<4;i++){const l=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:i?'#b9fff4':'#ffffff',transparent:true,opacity:.95-i*.18}));l.position.z=i*.05;l.rotation.z=i*.13;l.frustumCulled=false;w.add(l)}w.visible=false;scene.add(w);return w})();

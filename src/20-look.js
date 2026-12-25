
/* ===================== renderer and cartoon materials ===================== */
const canvas=$('c');
let gl;
try{ gl=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'}); }
catch(e){ $('start').textContent='เบราว์เซอร์นี้เปิดภาพ 3D ไม่ได้'; throw e; }
gl.autoClear=false;
let dpr=Math.min(devicePixelRatio||1,1.5);
const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(66,1,.1,210), cam2=new THREE.PerspectiveCamera(30,1,.1,30);
cam2.layers.set(1);
const fog=C('#ff9fa8'), sky=C('#ff9fa8');
scene.fog=new THREE.Fog(fog,26,125);
const hemi=new THREE.HemisphereLight('#fff6f0','#e58bb0',1.75), sun=new THREE.DirectionalLight('#fffaf0',2);
for(const l of [hemi,sun]){l.layers.enable(1);scene.add(l)}
const RAMP=(()=>{const t=new THREE.DataTexture(new Uint8Array([70,80,150,235,255,255]),6,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
function toon(opts,rim='#ffffff',k=.3,pw=2.6){
  const m=new THREE.MeshToonMaterial({gradientMap:RAMP,...opts}),u={uRim:{value:C(rim)},uK:{value:new THREE.Vector2(k,pw)}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uRim;uniform vec2 uK;')
    .replace('#include <opaque_fragment>','outgoingLight+=uRim*pow(1.-abs(dot(normalize(vViewPosition),normal)),uK.y)*uK.x;\n#include <opaque_fragment>')};
  return m;
}
/* Cartoon outline: the same shape, slightly fatter, seen from the inside. */
function ink(col='#6b2350',w=.045){const m=new THREE.MeshBasicMaterial({color:col,side:THREE.BackSide}),u={uW:{value:w}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uW;').replace('#include <begin_vertex>','vec3 transformed=position+normal*uW;')};return m}
/* Join coloured shapes into one mesh, so each creature is one draw call. */
function build(parts){
  const p=[],n=[],c=[];
  for(const [g0,col,mat] of parts){const g=(g0.index?g0.toNonIndexed():g0.clone());if(mat)g.applyMatrix4(mat);const k=C(col),a=g.attributes.position;
    for(const v of a.array)p.push(v);for(const v of g.attributes.normal.array)n.push(v);for(let i=0;i<a.count;i++)c.push(k.r,k.g,k.b)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g;
}
const M=(x=0,y=0,z=0,s=1,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),Array.isArray(s)?V(...s):V(s,s,s));
const ball=(r=1,d=3)=>new THREE.IcosahedronGeometry(r,d), cap=(r,l,a=5,b=12)=>new THREE.CapsuleGeometry(r,l,a,b), cyl=(a,b,h,n=8)=>new THREE.CylinderGeometry(a,b,h,n), tor=(r,t,a=8,b=26,c=TAU)=>new THREE.TorusGeometry(r,t,a,b,c);

/* ===================== faces, drawn by hand on small canvases ===================== */
const PLUM='#3f1635';
const ell=(g,x,y,w,h,c,rot=0)=>{if(c)g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,rot,0,TAU);g.fill()};
const line=(g,w,c,f)=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();f(g);g.stroke()};
const D={
  eye(g,x,y,w=25,h=34,glow='#9b5aa0'){ell(g,x,y,w,h,PLUM);ell(g,x,y+h*.46,w*.66,h*.4,glow);ell(g,x-w*.3,y-h*.36,w*.42,h*.32,'#fff');ell(g,x+w*.36,y+h*.32,w*.18,h*.14,'#fff')},
  shut(g,x,y,w=24,dir=1){line(g,9,PLUM,g=>g.arc(x,y-6*dir,w,dir>0?.25:Math.PI+.25,dir>0?Math.PI-.25:TAU-.25))},
  squint(g,x,y,s){line(g,10,PLUM,g=>{g.moveTo(x-18*s,y-17);g.lineTo(x+14*s,y);g.lineTo(x-18*s,y+17)})},
  cheek(g,x=84,y=36,c='#ff93a8'){for(const s of [-1,1])ell(g,s*x,y,20,12,c)},
  smile(g,y=36,r=13){line(g,8,PLUM,g=>g.arc(0,y-r*.6,r,.35,Math.PI-.35))},
  cat(g,y=34){line(g,7,PLUM,g=>{g.arc(-10,y,10,0,Math.PI);g.moveTo(20,y);g.arc(10,y,10,0,Math.PI)})},
  open(g,y=42,w=22,h=24){ell(g,0,y,w,h,PLUM);g.save();g.beginPath();g.ellipse(0,y,w,h,0,0,TAU);g.clip();ell(g,0,y+h*.85,w*.9,h*.7,'#ff7d8e');g.restore()},
  frown(g,y=52,r=14){line(g,8,PLUM,g=>g.arc(0,y,r,Math.PI+.4,TAU-.4))},
  brow(g,x,y,tilt,w=24,c=PLUM){for(const s of [-1,1])line(g,10,c,g=>{g.moveTo(s*(x-w),y-tilt);g.lineTo(s*(x+w),y+tilt)})},
  fang(g,y=46){D.smile(g,y-4,18);g.fillStyle='#fff';g.beginPath();g.moveTo(4,y+2);g.lineTo(17,y-1);g.lineTo(12,y+16);g.fill()},
};
function canvasFace(draw,size=256){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.scale(size/256,size/256);g.translate(128,128);g.lineCap=g.lineJoin='round';draw(g);return c}
const faceTex=draw=>{const t=new THREE.CanvasTexture(canvasFace(draw));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
/* A curved sticker on the front (+z) of a ball. */
const patch=(r,ang=1.7,up=0)=>new THREE.SphereGeometry(r,16,14,Math.PI/2-ang/2,ang,Math.PI/2-ang/2-up,ang);
const faceMat=t=>new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,fog:true});

const FACES={ // germs and friends
  coc:g=>{D.brow(g,46,-44,-9);D.eye(g,-44,-2,24,30);D.eye(g,44,-2,24,30);D.cheek(g,86,34,'#ff9a5c');D.fang(g,48)},
  clus:g=>{D.brow(g,48,-50,-12,30);D.eye(g,-46,-4,28,34);D.eye(g,46,-4,28,34);D.cheek(g,92,36,'#ff8a4c');D.open(g,54,30,22);g.fillStyle='#fff';for(const s of [-1,1]){g.beginPath();g.moveTo(s*20,36);g.lineTo(s*7,36);g.lineTo(s*13,50);g.fill()}},
  flu:g=>{D.brow(g,46,-46,-10,22,'#6a35a8');D.eye(g,-44,0,25,32,'#d05ad0');D.eye(g,44,0,25,32,'#d05ad0');D.cheek(g,88,36,'#ff8fd0');D.fang(g,48)},
  rod:g=>{D.brow(g,42,-46,-8,20,'#1f7a44');D.eye(g,-42,-2,23,30,'#4fae62');D.eye(g,42,-2,23,30,'#4fae62');D.cheek(g,80,34,'#ffb46b');D.cat(g,34)},
  je:g=>{D.brow(g,44,-46,-8,20,'#1c6f86');D.eye(g,-44,-2,24,31,'#39a7bd');D.eye(g,44,-2,24,31,'#39a7bd');D.cheek(g,86,34,'#ff9ec2');D.fang(g,46)},
  rbc:g=>{D.eye(g,-40,-6,19,25);D.eye(g,40,-6,19,25);D.cheek(g,72,26,'#ffb0b8');D.smile(g,28,13)},
  star:g=>{D.shut(g,-34,-2,18,-1);D.shut(g,34,-2,18,-1);D.cheek(g,62,24,'#ff9f5a');D.open(g,28,13,13)},
  good:g=>{D.shut(g,-38,0,19,-1);D.shut(g,38,0,19,-1);D.cheek(g,72,24,'#ff6f95');D.cat(g,22)},
  food:g=>{D.eye(g,-32,-4,14,19);D.eye(g,32,-4,14,19);D.cheek(g,58,20,'#ff9aa5');D.smile(g,22,10)},
  sac:g=>{D.eye(g,-46,-4,24,32);D.eye(g,46,-4,24,32);D.cheek(g,88,32,'#ff86a0');D.smile(g,34,14)},
  sick:g=>{D.squint(g,-46,-6,1);D.squint(g,46,-6,-1);D.cheek(g,90,34,'#c77bff');D.frown(g,56,16)},
  flat:g=>{D.shut(g,-44,0,20);D.shut(g,44,0,20);D.frown(g,48,11)},
  boss:g=>{D.brow(g,50,-54,-14,34,'#175c34');D.eye(g,-48,-4,29,36,'#56b04e');D.eye(g,48,-4,29,36,'#56b04e');D.cheek(g,98,34,'#ffb46b');D.open(g,54,34,24);g.fillStyle='#fff';for(const s of [-1,1]){g.beginPath();g.moveTo(s*24,36);g.lineTo(s*8,34);g.lineTo(s*15,52);g.fill()}},
  bossHit:g=>{D.squint(g,-48,-6,1);D.squint(g,48,-6,-1);D.cheek(g,98,34,'#ff7a6b');D.open(g,54,18,20)},
  neuron:g=>{D.shut(g,-40,0,22);D.shut(g,40,0,22);D.cheek(g,76,28,'#ff9ec2');D.cat(g,26)},
};
/* Hero faces: six moods each. */
function heroFace(id,mood){return g=>{
  const ex=46;
  if(id==='nk'){g.fillStyle='#ffe3cf';g.beginPath();g.roundRect(-100,-44,200,82,40);g.fill()}
  const gl={neu:'#2ba79a',mac:'#c7632c',bee:'#3f7fd0',nk:'#8a4be0'}[id];
  if(mood==='blink'){D.shut(g,-ex,0);D.shut(g,ex,0)}
  else if(mood==='eat'||mood==='happy'){D.shut(g,-ex,4,24,-1);D.shut(g,ex,4,24,-1)}
  else if(mood==='hurt'){D.squint(g,-ex,-2,1);D.squint(g,ex,-2,-1)}
  else{D.eye(g,-ex,-2,26,35,gl);D.eye(g,ex,-2,26,35,gl);
    if(id==='mac')for(const s of [-1,1])for(const k of [0,1])line(g,6,PLUM,g=>{g.moveTo(s*(ex+19+k*4),-20+k*13);g.lineTo(s*(ex+33+k*4),-30+k*13)});
    if(mood==='fierce')D.brow(g,ex-2,-46,-13,30);else if(id==='nk')D.brow(g,ex,-44,-7,22);
    if(mood==='hot')for(const s of [-1,1])ell(g,s*98,-34,7,12,'#7fd6ff')}
  if(id==='bee'){for(const s of [-1,1])line(g,8,'#ffb13d',g=>g.arc(s*ex,0,42,0,TAU));line(g,8,'#ffb13d',g=>{g.moveTo(-6,-4);g.quadraticCurveTo(0,-10,6,-4)})}
  if(id!=='nk')D.cheek(g,88,40,mood==='hot'?'#ff6a5a':'#ff9db0');
  const y=id==='nk'?62:46;
  if(id==='nk'&&mood!=='eat')return; // the mask hides the mouth
  if(mood==='fierce'){D.open(g,y+6,30,20);g.fillStyle='#fff';for(const s of [-1,1]){g.beginPath();g.moveTo(s*22,y-8);g.lineTo(s*9,y-12);g.lineTo(s*14,y+3);g.fill()}}else if(mood==='eat')D.open(g,y+8,26,26);else if(mood==='hurt')D.frown(g,y+10,12);else if(mood==='happy')D.open(g,y+4,20,18);else if(mood==='hot')D.open(g,y+4,12,10);else if(id==='mac')D.smile(g,y-4,15);else D.cat(g,y-8);
}}

/* ===================== creatures ===================== */
const knobs=(n,r,len,col,knob,kr,skip=.62)=>{const p=[],q=new THREE.Quaternion(),up=V(0,1,0);for(let i=0;i<n;i++){const y=1-(i+.5)/(n/2),k=Math.sqrt(1-y*y),a=i*2.39996,v=V(Math.cos(a)*k,y,Math.sin(a)*k);if(v.z>skip)continue;q.setFromUnitVectors(up,v);
  p.push([cyl(.09,.12,len,7),col,new THREE.Matrix4().compose(v.clone().multiplyScalar(r+len*.4),q,V(1,1,1))],[ball(kr,2),knob,M(v.x*(r+len),v.y*(r+len),v.z*(r+len))])}return p};
const GEO={
  coc:()=>build([[ball(.86,3),'#ffbf3f'],...[[-.62,.62,-.2],[.7,.5,-.3],[.1,-.85,-.1],[-.75,-.35,-.35],[.62,-.5,-.35]].map(a=>[ball(.24,2),'#ff9f2e',M(...a)])]),
  clus:()=>build([[0,0,.15,1.15],[1.08,.4,-.35,.85],[-1.05,.45,-.35,.9],[.6,-.98,-.3,.85],[-.68,-.9,-.35,.8],[.1,1.14,-.4,.8]].map(([x,y,z,r])=>[ball(r,3),r>1?'#ffc23f':'#ff9a2e',M(x,y,z)])),
  flu:()=>build([[ball(.8,3),'#b98cff'],...knobs(18,.74,.3,'#8f5fe0','#ff8fce',.19)]),
  rod:()=>build([[cap(.7,.75,8,16),'#79dc7f',M(0,0,-.35,1,Math.PI/2)],[ball(.16,2),'#4fbb62',M(.46,.44,-.5)],[ball(.12,2),'#4fbb62',M(-.5,.38,-.8)],[ball(.13,2),'#4fbb62',M(.1,.66,-.95)],
    ...[-.28,0,.28].map((x,i)=>[new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(x,0,-1.3),V(x*2.2,.25*(i-1),-1.75),V(x*1.4,-.2,-2.2),V(x*2.6,.15,-2.65)]),14,.065,6),'#3f9e58'])]),
  je:()=>build([[ball(.84,3),'#5ccfe0'],...[[.55,.5,-.45],[-.5,.62,-.35],[.2,-.72,-.4],[-.66,-.3,-.45],[.68,-.28,-.42],[0,.35,-.8]].map(a=>[ball(.2,2),'#2fa3bd',M(...a)]),...[-1,1].flatMap(s=>[[ball(.5,3),'#f3fdff',M(s*1.05,.55,-.25,[1,.42,.16],0,0,s*.5)],[ball(.38,3),'#dff6ff',M(s*.98,.08,-.3,[1,.4,.16],0,0,-s*.25)]])]),
  rbc:()=>{const pr=[];for(let i=0;i<=12;i++){const x=i/12,t=.42*Math.sqrt(Math.max(0,1-x*x))*(.5+1.45*x*x-.75*x**4);pr.push(new THREE.Vector2(x,t))}const pts=[...pr.map(p=>new THREE.Vector2(p.x,-p.y)),...pr.slice(0,-1).reverse()];pts[0].x=pts[pts.length-1].x=.0001;const g=new THREE.LatheGeometry(pts,26);g.rotateX(Math.PI/2);return build([[g,'#ff6470']])},
  star:()=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.62:1.12;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}const g=new THREE.ExtrudeGeometry(s,{depth:.2,bevelEnabled:true,bevelSize:.16,bevelThickness:.16,bevelSegments:3,curveSegments:2});g.translate(0,0,-.1);return build([[g,'#ffe04a']])},
  good:()=>build([[cap(.62,.8,8,16),'#ff9ec4',M(0,0,0,1,0,0,Math.PI/2)],[ball(.24,2),'#ff5f8f',M(.5,.62,.1,[1,.75,.6],0,0,.5)],[ball(.24,2),'#ff5f8f',M(.95,.55,.1,[1,.75,.6],0,0,-.4)],[ball(.12,2),'#fff',M(.72,.6,.18)]]),
  rice:()=>{const s=new THREE.Shape();s.moveTo(-1,-.75);s.quadraticCurveTo(0,-.95,1,-.75);s.quadraticCurveTo(1.3,-.55,1,-.15);s.lineTo(.3,1);s.quadraticCurveTo(0,1.3,-.3,1);s.lineTo(-1,-.15);s.quadraticCurveTo(-1.3,-.55,-1,-.75);const g=new THREE.ExtrudeGeometry(s,{depth:.5,bevelEnabled:true,bevelSize:.2,bevelThickness:.2,bevelSegments:3,curveSegments:6});g.translate(0,0,-.25);return build([[g,'#fffdf6'],[new THREE.BoxGeometry(1,.7,1.02),'#3d5a4c',M(0,-.72,0)]])},
  chili:()=>build([[new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(0,.8,0),V(.1,-.3,0),V(.75,-1.35,0)),14,.5,12),'#ff5240'],[ball(.5,3),'#ff5240',M(0,.8,0)],[ball(.5,3),'#ff5240',M(.75,-1.35,0)],[ball(.46,2),'#58b85c',M(0,1.15,0,[1,.6,1])],[cyl(.1,.13,.5,8),'#58b85c',M(-.05,1.55,0,1,0,0,.2)]]),
  broc:()=>build([[cyl(.36,.46,1.2,12),'#a9dd7c',M(0,-.65,0)],...[[0,.55,0,.72],[-.65,.3,0,.55],[.65,.3,0,.55],[-.3,.95,.1,.5],[.35,.95,0,.5],[0,.4,-.5,.55]].map(([x,y,z,r])=>[ball(r,2),'#5cbf68',M(x,y,z)])]),
  dart:()=>build([[cyl(.11,.11,.8,8),'#ffd23f',M(0,0,.3,1,Math.PI/2)],...[-1,1].flatMap(s=>[[cyl(.11,.11,.62,8),'#ffb02e',M(s*.22,0,-.3,1,-Math.PI/2,0,-s*.75)],[ball(.17,2),'#fff3b8',M(s*.42,0,-.52)]])]),
  bub:()=>build([[ball(.8,3),'#c8ec5a'],[ball(.2,2),'#f6ffd0',M(-.3,.35,.6)],[ball(.3,2),'#a6d23c',M(.7,-.5,0)],[ball(.22,2),'#a6d23c',M(-.75,-.35,.1)]]),
  gate:()=>build([[new THREE.TorusGeometry(5.8,2.9,16,44),'#ff9db0']]),
  villi:()=>build([[cap(.42,1.1,5,9),'#ffb3b0']]),
  neuron:()=>{const p=[[ball(1,3),'#ffa9d6']];for(let i=0;i<7;i++){const a=i/7*TAU+.2,c=new THREE.QuadraticBezierCurve3(V(Math.cos(a)*.8,Math.sin(a)*.8,0),V(Math.cos(a+.25)*1.7,Math.sin(a+.25)*1.7,-.2),V(Math.cos(a)*2.4,Math.sin(a)*2.4,-.4));p.push([new THREE.TubeGeometry(c,8,.16,7),'#ff8cc6'],[ball(.28,2),'#ffd0ea',M(Math.cos(a)*2.4,Math.sin(a)*2.4,-.4)])}return build(p)},
};
/* Many copies of one creature: body, outline and face share the same positions. */
const reg={};
function kind(name,geo,o={}){const n=o.n||60,mk=(g,m)=>{const q=new THREE.InstancedMesh(g,m,n);q.frustumCulled=false;q.count=0;scene.add(q);return q};
  const body=mk(geo,o.mat||toon({vertexColors:true},o.rim||'#ffffff',o.k??.3)),all=[body];
  if(o.ink){const i=mk(geo,ink(o.ink,o.w||.05));i.instanceMatrix=body.instanceMatrix;all.push(i)}
  if(o.face){const f=mk(o.face,faceMat(faceTex(FACES[o.draw||name])));f.instanceMatrix=body.instanceMatrix;f.renderOrder=1;all.push(f)}
  return reg[name]={all,body,n,i:0}}
/* the same sticker on both sides */
const both2=(w,z)=>{const a=new THREE.PlaneGeometry(w,w).translate(0,0,z),b=new THREE.PlaneGeometry(w,w).translate(0,0,z).rotateY(Math.PI),g=new THREE.BufferGeometry();for(const [k,n] of [['position',3],['normal',3],['uv',2]])g.setAttribute(k,new THREE.Float32BufferAttribute([...a.attributes[k].array,...b.attributes[k].array],n));g.setIndex([...a.index.array,...[...b.index.array].map(i=>i+4)]);return g};
kind('coc',GEO.coc(),{face:patch(.89),ink:'#a34a12'});kind('clus',GEO.clus(),{face:patch(1.18).translate(0,0,.15),ink:'#9c4210',n:12});
kind('flu',GEO.flu(),{face:patch(.83),ink:'#54268f'});kind('rod',GEO.rod(),{face:patch(.72).translate(0,0,.03),ink:'#1c6b3e'});kind('je',GEO.je(),{face:patch(.87),ink:'#14586e'});
kind('rbc',GEO.rbc(),{face:both2(1.35,.3),ink:'#a3213d',n:90});
kind('star',GEO.star(),{face:new THREE.PlaneGeometry(1.3,1.3).translate(0,0,.3),ink:'#a8690a',n:40});
kind('good',GEO.good(),{face:new THREE.PlaneGeometry(1.4,1.4).translate(0,0,.64),ink:'#a82a5c',n:12});
for(const [k,c,z,y,w] of [['rice','#5a4a52',.48,.18,1.3],['chili','#8f1a1a',.52,.45,1],['broc','#1f6b39',.72,.5,1.2]])kind(k,GEO[k](),{face:new THREE.PlaneGeometry(w,w).translate(0,y,z),draw:'food',ink:c,n:14});
kind('dart',GEO.dart(),{ink:'#8a5200',n:30,w:.04});kind('bub',GEO.bub(),{ink:'#5c7a10',n:30});kind('gate',GEO.gate(),{ink:'#a8325a',n:6,w:.1,rim:'#ffe6cc'});
kind('villi',GEO.villi(),{n:190,rim:'#fff0dc',k:.35});kind('neuron',GEO.neuron(),{face:patch(1.03),ink:'#7a2a78',n:26});
kind('ring',tor(1.75,.2,10,34),{mat:new THREE.MeshBasicMaterial({color:'#8fe9ff'}),ink:'#1f86b0',n:10});
kind('drop',ball(.24,2),{mat:toon({color:'#8fe3ff'}),n:70});
kind('hoop',tor(1,.035,6,40),{mat:new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75}),n:16});
kind('cut',new THREE.BoxGeometry(1,1,1),{mat:new THREE.MeshBasicMaterial({color:'#efe6ff'}),n:16});
kind('streak',new THREE.BoxGeometry(.045,.045,1),{mat:new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.4}),n:110});

const mt=new THREE.Matrix4(),mq=new THREE.Quaternion(),me=new THREE.Euler(),mp=V(),ms=V(1,1,1),bo={x:0,y:0};
const bank={begin(){for(const k in reg)reg[k].i=0},
  put(k,x,y,d,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){const r=reg[k];if(r.i>=r.n)return;bend(d,bo);mp.set(x+bo.x,y+bo.y,-d);mq.setFromEuler(me.set(rx,ry,rz));ms.set(sx,sy,sz);mt.compose(mp,mq,ms);r.body.setMatrixAt(r.i++,mt)},
  beam(k,a,b,w){const r=reg[k];if(r.i>=r.n)return;mp.copy(a).add(b).multiplyScalar(.5);mq.setFromUnitVectors(V(0,0,1),b.clone().sub(a).normalize());ms.set(w,w,a.distanceTo(b));mt.compose(mp,mq,ms);r.body.setMatrixAt(r.i++,mt)},
  end(){for(const k in reg){const r=reg[k];for(const m of r.all)m.count=r.i;r.body.instanceMatrix.needsUpdate=true}}};

/* ===================== heroes: face on the front, charm on the back, since players mostly see the back ===================== */
const MOODS=['idle','blink','eat','hurt','happy','hot','fierce'];
function ribbon(color,n,seg,w,at){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*6).map((_,i)=>i%3===1?1:0),3));
  const ix=[];for(let i=0;i<n-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(ix);
  const m=new THREE.Mesh(g,toon({color,side:THREE.DoubleSide,emissive:C(color).multiplyScalar(.3)}));m.frustumCulled=false;scene.add(m);return{m,g,n,seg,w,at:V(...at),p:Array.from({length:n},()=>V())}}
const HERO_DEF={
  neu:{skin:'#ffffff',inkc:'#4a5f7a',
    body:()=>[[ball(1,4),'#ffffff',M(0,0,0,[1,.95,.98])],[tor(.8,.16,10,32),'#22c4b2',M(0,-.6,0,1,Math.PI/2)],[ball(.27,3),'#ffffff',M(0,-.5,1.02)]],
    flop:()=>[...[-1,1].flatMap(s=>[[cap(.21,.42,8,14),'#ffffff',M(s*.46,1.1,0,1,0,0,-s*.3)],[cap(.11,.32,6,10),'#ffb7c5',M(s*.46,1.1,-.13,[1,1,.8],0,0,-s*.3)]]),[ball(.17,3),'#b99bff',M(-.15,.98,.05)],[ball(.17,3),'#b99bff',M(.15,.98,.05)],[ball(.18,3),'#b99bff',M(0,1.16,.02)]],
    limb:'#ffffff',ribbons:()=>[ribbon('#22c4b2',15,.2,.21,[.3,-.6,.72])]},
  mac:{skin:'#ffd98a',inkc:'#8a4a1c',
    body:()=>[[ball(1,4),'#ffd98a',M(0,0,0,[1.1,1,1.06])],...Array.from({length:10},(_,i)=>{const a=i/10*TAU;return[ball(.33,3),'#ffc65e',M(Math.cos(a)*.86,-.66,Math.sin(a)*.84)]}),
      [new THREE.SphereGeometry(1.08,30,14,0,TAU,0,1.12),'#e98a55',M(0,.06,.04,[1.09,1,1.06],.5)],[tor(.93,.1,8,34),'#ff86a5',M(0,-.47,0,[1.1,1.06,1],Math.PI/2)],
      [ball(.36,3),'#ff86a5',M(-.36,-.34,1.08,[1,.68,.45],0,0,-.35)],[ball(.36,3),'#ff86a5',M(.36,-.34,1.08,[1,.68,.45],0,0,.35)],[ball(.17,3),'#ff5f8a',M(0,-.38,1.16)]],
    flop:()=>[[ball(.46,3),'#e98a55',M(0,1.22,.36)],[cyl(.05,.05,1.3,8),'#fff',M(0,1.26,.36,1,0,0,1.15)],[ball(.14,2),'#ff5f8a',M(-.6,1.53,.36)],[ball(.14,2),'#ff5f8a',M(.6,.99,.36)]],
    limb:'#ffc65e',ribbons:()=>[ribbon('#ff86a5',7,.17,.17,[-.14,-.5,1.14]),ribbon('#ff86a5',7,.17,.17,[.14,-.5,1.14])]},
  bee:{skin:'#a8dcff',inkc:'#27548f',
    body:()=>[[ball(1,4),'#a8dcff',M(0,0,0,[1,.96,.98])],[new THREE.SphereGeometry(1.04,28,12,0,TAU,0,.95),'#5fb0f5',M(0,0,.02,[1,1,1],.42)],
      [cap(.42,.32,8,16),'#ffc23f',M(0,-.14,1.05,[1.12,1,.75])],[new THREE.BoxGeometry(.62,.16,.12),'#ff8f3d',M(0,-.02,1.38)],[ball(.1,2),'#fff',M(0,-.02,1.46)],
      ...[-.28,0,.28].flatMap((x,i)=>[[cyl(.055,.055,.5,7),'#fff3b8',M(x,.48+(i===1?.1:0),1.05)],[cyl(.05,.05,.28,7),'#fff3b8',M(x-.09,.8+(i===1?.1:0),1.05,1,0,0,.65)],[cyl(.05,.05,.28,7),'#fff3b8',M(x+.09,.8+(i===1?.1:0),1.05,1,0,0,-.65)]])],
    flop:()=>[-1,1].flatMap(s=>[[cyl(.075,.075,.5,8),'#ffc23f',M(s*.42,1.12,0,1,0,0,-s*.3)],[cyl(.07,.07,.36,8),'#ffc23f',M(s*.41,1.46,0,1,0,0,s*.4)],[cyl(.07,.07,.36,8),'#ffc23f',M(s*.66,1.43,0,1,0,0,-s*1)],[ball(.14,3),'#ff8f3d',M(s*.34,1.62,0)],[ball(.14,3),'#ff8f3d',M(s*.82,1.52,0)]]),
    limb:'#a8dcff',ribbons:()=>[]},
  nk:{skin:'#9d87f7',inkc:'#33206e',
    body:()=>[[ball(1,4),'#9d87f7',M(0,0,0,[1,.96,.98])],[tor(.86,.13,10,34),'#ff5d78',M(0,.55,0,[1.02,1,1],Math.PI/2)],[ball(.2,3),'#ff5d78',M(0,.55,.93)],[tor(.83,.11,8,32),'#54409f',M(0,-.56,0,1,Math.PI/2)],
      [cap(.13,1.25,6,10),'#4a3a94',M(.05,-.02,1.08,1,0,0,.8)],[cap(.1,.42,6,10),'#ffd23f',M(-.68,.68,1.02,1,0,0,.8)],[cyl(.24,.24,.09,14),'#fff3b8',M(-.48,.49,1.05,1,0,0,.8)]],
    flop:()=>[-1,1].flatMap(s=>[[cyl(.1,.36,.56,16),'#9d87f7',M(s*.56,1.02,0,[1,1,.62],0,0,-s*.42)],[ball(.1,3),'#9d87f7',M(s*.675,1.28,0,[1,1,.62])],[ball(.17,3),'#ffb7d8',M(s*.55,1,-.16,[.85,1.25,.5],0,0,-s*.42)]]),
    limb:'#8a72ee',ribbons:()=>[ribbon('#ff5d78',15,.19,.15,[-.1,.55,1.02]),ribbon('#ff5d78',12,.19,.15,[.1,.5,1.02])]},
};
const hero={root:new THREE.Group(),skin:new THREE.Group(),models:[],set(i){for(const [k,m] of hero.models.entries()){m.g.visible=k===i;for(const r of m.ribbons)r.m.visible=k===i}hero.cur=hero.models[i];hero.mood=''},
  face(mood){if(hero.mood===mood)return;hero.mood=mood;hero.cur.face.material.map=hero.cur.tex[mood]||hero.cur.tex.idle}};
hero.root.add(hero.skin);scene.add(hero.root);
for(const h of HEROES){const d=HERO_DEF[h.id],g=new THREE.Group(),mat=toon({vertexColors:true},'#fff4e8',.28),line=ink(d.inkc,.05),both=(geo,to)=>{const a=new THREE.Mesh(geo,mat),b=new THREE.Mesh(geo,line);const q=new THREE.Group();q.add(a,b);to.add(q);return q};
  both(build(d.body()),g);const flop=both(build(d.flop()),g),arm=build([[cap(.17,.26,6,12),d.limb]]),foot=build([[ball(.25,3),d.limb,M(0,0,0,[1,.72,1.35])]]);
  const arms=[-1,1].map(s=>{const q=both(arm,g);q.position.set(s*1.06,-.12,-.12);return q}),feet=[-1,1].map(s=>{const q=both(foot,g);q.position.set(s*.4,-.98,-.06);return q});
  const tex={};for(const m of MOODS)tex[m]=faceTex(heroFace(h.id,m));
  const face=new THREE.Mesh(patch(h.id==='mac'?1.1:1.02,1.75,h.id==='nk'?0:h.id==='mac'?.1:.15),faceMat(tex.idle));face.rotation.y=Math.PI;if(h.id!=='mac')face.scale.set(1,.96,.98);else face.scale.set(1.01,.93,.985);face.renderOrder=2;g.add(face);
  const ribbons=d.ribbons();hero.skin.add(g);g.traverse(o=>o.layers.enable(1));hero.models.push({g,flop,arms,feet,face,tex,ribbons,mat})}
hero.set(S.hero);
const glow=new THREE.Mesh(new THREE.PlaneGeometry(7,7),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float k;void main(){float r=length(v)*2.;gl_FragColor=vec4(vec3(1.,.45,.1)*pow(max(0.,1.-r),1.8)*k,1.);}'}));glow.position.z=-.9;hero.root.add(glow);
/* The little camera on the hero's face */
const disc=new THREE.Mesh(new THREE.CircleGeometry(1.62,48),new THREE.MeshBasicMaterial({color:'#c9f3ec',fog:false})),rim2=new THREE.Mesh(new THREE.RingGeometry(1.6,1.74,48),new THREE.MeshBasicMaterial({color:'#4b1f3d',fog:false}));
for(const o of [disc,rim2]){o.layers.set(1);scene.add(o)}

/* boss */
const boss={g:new THREE.Group(),tex:{a:faceTex(FACES.boss),b:faceTex(FACES.bossHit)}};
{const geo=build([[cap(1.15,1.5,10,24),'#86df6a',M(0,0,-.9,1,Math.PI/2)],[ball(.3,3),'#5abf55',M(.9,.5,-.9)],[ball(.24,3),'#5abf55',M(-.95,.3,-1.4)],[ball(.26,3),'#5abf55',M(-.7,-.75,-.8)],[ball(.2,3),'#5abf55',M(.75,-.8,-1.3)],
  [cyl(.72,.62,.34,20),'#ffc93c',M(0,1.2,-.5)],...Array.from({length:6},(_,i)=>{const a=i/6*TAU;return[new THREE.ConeGeometry(.2,.52,8),'#ffc93c',M(Math.cos(a)*.6,1.56,-.5+Math.sin(a)*.6)]}),...Array.from({length:6},(_,i)=>{const a=i/6*TAU;return[ball(.1,2),'#ff5d78',M(Math.cos(a)*.62,1.84,-.5+Math.sin(a)*.62)]}),
  ...[-.5,0,.5].map((x,i)=>[new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(x,0,-2.6),V(x*2,.5*(i-1),-3.4),V(x*1.2,-.4,-4.2),V(x*2.6,.3,-5)]),18,.12,7),'#3f9e58'])]);
boss.g.add(new THREE.Mesh(geo,toon({vertexColors:true})),new THREE.Mesh(geo,ink('#1c6b3e',.06)));boss.face=new THREE.Mesh(patch(1.18).translate(0,0,-.13),faceMat(boss.tex.a));boss.g.add(boss.face);boss.g.visible=false;scene.add(boss.g)}

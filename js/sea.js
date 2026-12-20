/* XPECTO Task 8: the 3D sea, ship, islands and battle (three.js). */
import * as THREE from 'three';
import {Water} from 'three/addons/objects/Water.js';
import {Sky} from 'three/addons/objects/Sky.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const XP=window.XP;const {$,$$,clamp,rng,sfx}=XP;
const lerp=(a,b,t)=>a+(b-a)*t, rand=(a,b)=>a+Math.random()*(b-a);
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const nextFrame=()=>new Promise(r=>setTimeout(r,0));

/* ---------- value noise ---------- */
function hash(x,y){let h=(Math.imul(x,374761393)+Math.imul(y,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function vnoise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y){let s=0,a=.5,f=1;for(let i=0;i<4;i++){s+=a*vnoise(x*f,y*f);f*=2.03;a*=.5}return s/.9375}

async function init(){
 const cv=$('#cv'),ov=$('#ov');
 const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.7;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const scene=new THREE.Scene();
 scene.fog=new THREE.FogExp2(0x8fbfe4,.00009);
 const camera=new THREE.PerspectiveCamera(50,1,.5,12000);
 XP.progress(8);await nextFrame();

 /* ---------- sky + light ---------- */
 const sky=new Sky();sky.scale.setScalar(10000);
 const su=sky.material.uniforms;su.turbidity.value=1.6;su.rayleigh.value=3.2;su.mieCoefficient.value=.003;su.mieDirectionalG.value=.85;
 const sunV=new THREE.Vector3().setFromSphericalCoords(1,THREE.MathUtils.degToRad(90-32),THREE.MathUtils.degToRad(125));
 su.sunPosition.value.copy(sunV);
 const pmrem=new THREE.PMREMGenerator(renderer);const envScene=new THREE.Scene();envScene.add(sky);
 const envRT=pmrem.fromScene(envScene);scene.environment=envRT.texture;scene.add(sky);
 const hemi=new THREE.HemisphereLight(0xcfe8ff,0x4a5a3a,.9);scene.add(hemi);
 const sun=new THREE.DirectionalLight(0xffe2bd,3.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-200,right:200,top:200,bottom:-200,near:10,far:1400});sun.shadow.bias=-.0005;sun.shadow.normalBias=.4;
 scene.add(sun,sun.target);
 XP.progress(18);await nextFrame();

 /* ---------- world layout ---------- */
 const START={x:0,z:430};
 const ISL=[
  {id:'teams',page:'teams',name:'Crew Cove',sub:'Teams',x:-300,z:-260,R:125,P:24,seed:3,coat:'#2f5fa8'},
  {id:'merch',page:'merch',name:'Loot Harbour',sub:'Merch',x:330,z:-120,R:110,P:17,seed:11,coat:'#a8322a'}
 ];
 const DECO=[
  {x:-820,z:-150,R:120,P:95,seed:21,fall:true},{x:780,z:-760,R:150,P:120,seed:33,fall:true},{x:-60,z:-980,R:110,P:80,seed:5,fall:true},
  {x:980,z:220,R:80,P:55,seed:9},{x:-900,z:520,R:95,P:70,seed:17,fall:true},{x:-470,z:330,R:34,P:44,seed:44},{x:560,z:330,R:30,P:38,seed:61},
  {x:150,z:-470,R:28,P:30,seed:71},{x:-1500,z:-900,R:260,P:160,seed:81},{x:1500,z:-1300,R:300,P:190,seed:91},{x:0,z:-2000,R:340,P:210,seed:101}
 ];
 const ALL=[...ISL,...DECO];
 ALL.forEach(i=>{const R=rng(i.seed*7+3);i.p1=R()*6;i.p2=R()*6;i.p3=R()*6;i.s=i.seed*7.31});
 function H(is,x,z){
  const dx=x-is.x,dz=z-is.z,a=Math.atan2(dz,dx),d=Math.hypot(dx,dz)/is.R;
  if(d>1.5)return -18;
  const n=fbm(x*.011+is.s,z*.011-is.s);
  const dn=d*(1+.13*Math.sin(3*a+is.p1)+.07*Math.sin(6*a+is.p2)+.04*Math.sin(11*a+is.p3))+(n-.5)*.2;
  const f2=fbm(x*.028+is.s*2,z*.028),flat=sstep(.12,.42,dn);
  const Ph=is.P*(1+(f2-.5)*.55*flat)+ (fbm(x*.09,z*.09)-.5)*1.2*flat;
  if(dn<.52)return Ph;
  if(dn<.72){const k=(dn-.52)/.2;return lerp(Ph,2.2,Math.pow(k,.55))+(fbm(x*.15,z*.15)-.5)*3*(1-k)}
  if(dn<1){const k=(dn-.72)/.28;return lerp(2.2,-.9,k)+(fbm(x*.05,z*.05)-.5)*.8*(1-k)}
  return lerp(-.9,-18,Math.min(1,(dn-1)/.32));
 }
 const Hall=(x,z)=>{let h=-18;for(const is of ALL){if(Math.abs(x-is.x)<is.R*1.6&&Math.abs(z-is.z)<is.R*1.6)h=Math.max(h,H(is,x,z))}return h};
 const islandAt=(x,z,th=.3)=>ALL.find(is=>Math.abs(x-is.x)<is.R*1.6&&Math.abs(z-is.z)<is.R*1.6&&H(is,x,z)>th);

 /* ---------- water ---------- */
 const normTex=(()=>{const S=256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),img=g.createImageData(S,S),R=rng(5),W=[];
  for(let i=0;i<18;i++){const f=2+i*1.4;const kx=Math.round((R()*2-1)*f),ky=Math.round((R()*2-1)*f);if(!kx&&!ky)continue;W.push([kx,ky,1/(1+i*.45),R()*6.28])}
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){let gx=0,gy=0;for(const [kx,ky,a,p] of W){const ph=6.2832*(kx*x+ky*y)/S+p,c=Math.cos(ph)*a;gx+=c*kx;gy+=c*ky}
   let nx=-gx*.022,ny=-gy*.022,nz=1;const l=Math.hypot(nx,ny,nz);const o=(y*S+x)*4;img.data[o]=(nx/l*.5+.5)*255;img.data[o+1]=(ny/l*.5+.5)*255;img.data[o+2]=(nz/l*.5+.5)*255;img.data[o+3]=255}
  g.putImageData(img,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
 const water=new Water(new THREE.PlaneGeometry(24000,24000),{textureWidth:512,textureHeight:512,waterNormals:normTex,sunDirection:sunV.clone(),sunColor:0xfff3dc,waterColor:0x0a78b8,distortionScale:3.4,fog:true});
 water.rotation.x=-Math.PI/2;water.material.uniforms.size.value=1.4;
 const NI=ALL.length;
 water.material.uniforms.shallowColor={value:new THREE.Color(0x2bbfb3)};
 water.material.uniforms.uIsl={value:ALL.map(i=>new THREE.Vector4(i.x,i.z,i.R,0))};
 water.material.fragmentShader=water.material.fragmentShader.replace('uniform vec3 waterColor;',`uniform vec3 waterColor;uniform vec3 shallowColor;uniform vec4 uIsl[${NI}];`)
  .replace('float rf0 = 0.3;','float rf0 = 0.1;').replace('vec3 reflectionSample = vec3( texture2D( mirrorSampler, mirrorCoord.xy / mirrorCoord.w + distortion ) );','vec3 reflectionSample = vec3( texture2D( mirrorSampler, mirrorCoord.xy / mirrorCoord.w + distortion ) )*vec3(.62,.82,1.0);').replace('vec3 scatter = max( 0.0, dot( surfaceNormal, eyeDirection ) ) * waterColor;',`float sh=0.;for(int i=0;i<${NI};i++){float d=length(worldPosition.xz-uIsl[i].xy);float r=uIsl[i].z;sh=max(sh,smoothstep(r*1.42,r*.9,d));}
   vec3 wc=mix(waterColor,shallowColor,sh*.85);vec3 scatter = (0.35+0.65*max( 0.0, dot( surfaceNormal, eyeDirection ) )) * wc * (1.5+sh*.7);`);
 scene.add(water);
 XP.progress(28);await nextFrame();

 /* ---------- islands (terrain) ---------- */
 const cSand=new THREE.Color('#e7cf98'),cWet=new THREE.Color('#bf9e66'),cUnder=new THREE.Color('#a98c5a'),cRock=[new THREE.Color('#857a6a'),new THREE.Color('#6f6556'),new THREE.Color('#9b8f7d')],cGrass=[new THREE.Color('#4c8a2c'),new THREE.Color('#5f9e35'),new THREE.Color('#78a843')],tmp=new THREE.Color();
 const terrMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0});
 const islandMeshes=[];
 const coast=is=>{const out=[];const N=160;for(let i=0;i<N;i++){const a=i/N*Math.PI*2;let lo=.2*is.R,hi=1.5*is.R;for(let k=0;k<22;k++){const m=(lo+hi)/2;H(is,is.x+Math.cos(a)*m,is.z+Math.sin(a)*m)>.2?lo=m:hi=m}out.push(lo)}return out};
 const foamTex=(()=>{const S=256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,S,S);const R=rng(77);
  for(let i=0;i<520;i++){const x=R()*S,y=R()*S,r=1+R()*7;g.fillStyle=`rgba(255,255,255,${.25+R()*.6})`;for(const ox of[-S,0,S])for(const oy of[-S,0,S]){g.beginPath();g.arc(x+ox,y+oy,r,0,7);g.fill()}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
 const shoreMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uTime:{value:0},uFoam:{value:foamTex}}]),
  vertexShader:'#include <fog_pars_vertex>\nattribute float aT;attribute float aA;varying float vT;varying float vA;varying vec2 vUv;void main(){vT=aT;vA=aA;vUv=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:'#include <fog_pars_fragment>\nuniform float uTime;uniform sampler2D uFoam;varying float vT;varying float vA;varying vec2 vUv;void main(){float f=texture2D(uFoam,vec2(vUv.x*6.,vT*.6-uTime*.06)).r;float wave=fract(vT*1.4-uTime*.18+sin(vA*5.)*.1);float band=smoothstep(0.,.1,wave)*smoothstep(.5,.15,wave);float a=(band*.85+(1.-smoothstep(0.,.25,vT))*.9)*(1.-vT)*smoothstep(.15,.6,f+.25);gl_FragColor=vec4(vec3(1.),a*.9);\n#include <fog_fragment>\n}'});
 function buildTerrain(is,res){
  const size=is.R*3,g=new THREE.PlaneGeometry(size,size,res,res);g.rotateX(-Math.PI/2);
  const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)+is.x,z=p.getZ(i)+is.z;p.setY(i,H(is,x,z))}
  g.computeVertexNormals();const n=g.attributes.normal,cols=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const y=p.getY(i),ny=n.getY(i),x=p.getX(i)+is.x,z=p.getZ(i)+is.z,q=fbm(x*.05,z*.05);
   if(y<.2)tmp.copy(cUnder).lerp(cWet,sstep(-6,.2,y));else if(ny<.74)tmp.copy(cRock[1]).lerp(cRock[2],q).lerp(cRock[0],sstep(.5,.74,ny)*.5);
   else if(y<2.6)tmp.copy(cSand).lerp(cWet,1-sstep(.2,1.2,y));
   else{tmp.copy(cGrass[0]).lerp(cGrass[1],q);tmp.lerp(cGrass[2],sstep(.55,.8,fbm(x*.02,z*.02)));if(y<4)tmp.lerp(cSand,1-sstep(2.6,4,y));if(ny<.84)tmp.lerp(cRock[0],sstep(.84,.74,ny))}
   cols[i*3]=tmp.r;cols[i*3+1]=tmp.g;cols[i*3+2]=tmp.b}
  g.setAttribute('color',new THREE.BufferAttribute(cols,3));
  const m=new THREE.Mesh(g,terrMat);m.position.set(is.x,0,is.z);m.castShadow=true;m.receiveShadow=true;m.userData.is=is;scene.add(m);islandMeshes.push(m);
  // shore foam strip
  const cs=coast(is);is.coast=cs;const N=cs.length,fp=[],ft=[],fa=[],fu=[],fi=[],T=[-.04,.02,.09];
  for(let j=0;j<T.length;j++)for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,r=cs[i%N]*(1+T[j])+(j===0?-2:j*4);fp.push(is.x+Math.cos(a)*r,.18,is.z+Math.sin(a)*r);ft.push(j/(T.length-1));fa.push(a);fu.push(i/N*8,j/2)}
  for(let j=0;j<T.length-1;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;fi.push(a,c,b,b,c,d)}
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));fg.setAttribute('aT',new THREE.Float32BufferAttribute(ft,1));fg.setAttribute('aA',new THREE.Float32BufferAttribute(fa,1));fg.setAttribute('uv',new THREE.Float32BufferAttribute(fu,2));fg.setIndex(fi);
  const fm=new THREE.Mesh(fg,shoreMat);fm.renderOrder=1;scene.add(fm);
 }
 for(let k=0;k<ALL.length;k++){const is=ALL[k];buildTerrain(is,is.R>200?90:ISL.includes(is)?170:120);XP.progress(28+k*2.4);await nextFrame()}

 /* ---------- vegetation + rocks (instanced) ---------- */
 const leafTex=(()=>{const c=document.createElement('canvas');c.width=128;c.height=512;const g=c.getContext('2d');g.translate(64,0);
  g.strokeStyle='#3d6a1e';g.lineWidth=5;g.beginPath();g.moveTo(0,0);g.lineTo(0,512);g.stroke();
  for(let y=20;y<500;y+=11){const w=58*Math.sin(Math.PI*y/512)+6;for(const s of[-1,1]){g.fillStyle=y%22?'#4e8a26':'#5f9c2e';g.beginPath();g.moveTo(0,y);g.quadraticCurveTo(s*w*.6,y+6,s*w,y+26);g.lineTo(s*w*.9,y+30);g.quadraticCurveTo(s*w*.5,y+14,0,y+8);g.fill()}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
 const barkTex=(()=>{const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d');g.fillStyle='#7a5a3a';g.fillRect(0,0,64,256);for(let y=0;y<256;y+=10){g.fillStyle='rgba(40,25,10,.45)';g.fillRect(0,y,64,3)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t})();
 const trunkGeo=(()=>{const pts=[];for(let i=0;i<=6;i++){const t=i/6;pts.push(new THREE.Vector3(Math.pow(t,1.8)*3.2,t*13,0))}const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,.5,7,false);
  const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),s=1.15-y/13*.45;const cx=Math.pow(Math.max(0,y/13),1.8)*3.2;p.setX(i,cx+(p.getX(i)-cx)*s);p.setZ(i,p.getZ(i)*s)}g.computeVertexNormals();return g})();
 const frondGeo=(()=>{const parts=[];for(let k=0;k<9;k++){const g=new THREE.PlaneGeometry(2.4,8,1,8);g.translate(0,4,0);const p=g.attributes.position;
   for(let i=0;i<p.count;i++){const y=p.getY(i),t=y/8;p.setZ(i,-t*t*4.2+t*1.2);p.setY(i,y*.92);p.setX(i,p.getX(i)*(1-t*.2))}
   g.rotateX(-Math.PI/2+ .35+(k%3)*.12);g.rotateY(k/9*Math.PI*2+(k%2)*.2);g.translate(3.2,13,0);parts.push(g)}const m=mergeGeometries(parts);m.computeVertexNormals();return m})();
 const palmT=[],palmF=[],rocks=[],bushes=[];const dummy=new THREE.Object3D();
 for(const is of ALL){const R=rng(is.seed*91+7),n=Math.round(is.R*(ISL.includes(is)?.42:.22));let tries=0,placed=0;
  while(placed<n&&tries<n*14){tries++;const a=R()*6.283,d=Math.sqrt(R())*is.R*1.05,x=is.x+Math.cos(a)*d,z=is.z+Math.sin(a)*d,h=H(is,x,z);
   const nh=Math.abs(H(is,x+1.5,z)-h)+Math.abs(H(is,x,z+1.5)-h);if(h<2.4||nh>1.4)continue;
   if(ISL.includes(is)&&Math.hypot(x-is.x,z-is.z)<is.R*.3)continue;
   const kind=R();if(kind<.6||h<5){dummy.position.set(x,h-.3,z);dummy.rotation.set(0,R()*6.28,0);dummy.scale.setScalar(.8+R()*.55);dummy.updateMatrix();palmT.push(dummy.matrix.clone());palmF.push(dummy.matrix.clone())}
   else{dummy.position.set(x,h,z);dummy.rotation.set(R(),R(),R());dummy.scale.set(2+R()*2.5,1.4+R()*1.5,2+R()*2.5);dummy.updateMatrix();bushes.push(dummy.matrix.clone())}placed++}
  const rn=Math.round(is.R*.12);for(let k=0;k<rn;k++){const a=R()*6.283,c=is.coast?is.coast[Math.floor(a/6.283*160)%160]:is.R,d=c*(.94+R()*.12),x=is.x+Math.cos(a)*d,z=is.z+Math.sin(a)*d;dummy.position.set(x,Math.max(-1.5,H(is,x,z))+.4,z);dummy.rotation.set(R()*3,R()*3,R()*3);const s=1.5+R()*4;dummy.scale.set(s,s*(.6+R()*.5),s);dummy.updateMatrix();rocks.push(dummy.matrix.clone())}}
 const inst=(geo,mat,list,shadow=true)=>{const m=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((mx,i)=>m.setMatrixAt(i,mx));m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m};
 inst(trunkGeo,new THREE.MeshStandardMaterial({map:barkTex,roughness:.9}),palmT);
 inst(frondGeo,new THREE.MeshStandardMaterial({map:leafTex,alphaTest:.45,side:THREE.DoubleSide,roughness:.8}),palmF);
 const rockGeo=(()=>{const g=new THREE.IcosahedronGeometry(1,2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i);v.multiplyScalar(.75+vnoise(v.x*2.3+5,v.y*2.3+v.z*1.7)*.5);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g})();
 inst(rockGeo,new THREE.MeshStandardMaterial({color:0x7f776b,roughness:.95,flatShading:true}),rocks);
 inst(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({color:0x3f6e24,roughness:1,flatShading:true}),bushes);
 XP.progress(62);await nextFrame();

 /* ---------- waterfalls ---------- */
 const falls=[];
 const fallMat=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uTime:{value:0},uFoam:{value:foamTex}}]),
  vertexShader:'#include <fog_pars_vertex>\nvarying vec2 vU;void main(){vU=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:'#include <fog_pars_fragment>\nuniform float uTime;uniform sampler2D uFoam;varying vec2 vU;void main(){float f=texture2D(uFoam,vec2(vU.x*1.5,vU.y*1.2+uTime*.9)).r;vec3 c=mix(vec3(.72,.88,.95),vec3(1.),f);float a=(.55+f*.45)*smoothstep(0.,.18,vU.x)*smoothstep(1.,.82,vU.x);gl_FragColor=vec4(c,a);\n#include <fog_fragment>\n}'});
 for(const is of DECO.filter(d=>d.fall)){const a=Math.atan2(START.z-is.z,START.x-is.x)+(rng(is.seed)()-.5)*.6;const w=Math.min(16,is.R*.12),N=24,pos=[],uv=[],idx=[];
  let top=0;for(let k=0;k<200;k++){const r=k/200*is.R*1.5;if(H(is,is.x+Math.cos(a)*r,is.z+Math.sin(a)*r)<is.P*.9){top=r;break}}
  const nx=Math.cos(a),nz=Math.sin(a),tx=-nz,tz=nx;
  for(let j=0;j<=N;j++){const r=top+j*1.2;let y=H(is,is.x+nx*r,is.z+nz*r);for(let s=0;s<=1;s++){const off=(s-.5)*w;const rr=r+2.5;pos.push(is.x+nx*rr+tx*off,Math.max(.2,y+1.2),is.z+nz*rr+tz*off);uv.push(s,j/N)}if(y<.5)break}
  const rows=pos.length/6;for(let j=0;j<rows-1;j++){const a0=j*2;idx.push(a0,a0+1,a0+2,a0+1,a0+3,a0+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
  scene.add(new THREE.Mesh(g,fallMat));const last=pos.length-6;falls.push({x:pos[last],z:pos[last+2],w})}

 /* ---------- buildings ---------- */
 const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o));
 const stoneM=M(0x9a958b),stoneD=M(0x7b766c),woodM=M(0x7a5232),woodL=M(0xa0703f),roofSlate=M(0x4e5866),plaster=M(0xe9dcc0),terra=M(0xb8553a),goldM=M(0xd8a536,{metalness:.8,roughness:.35});
 const flags=[];
 function clothFlag(color,w,h,emblem){const g=new THREE.PlaneGeometry(w,h,12,4);g.translate(w/2,0,0);let map=null;
  if(emblem==='skull'||emblem==='streamer'){const c=document.createElement('canvas');const x=c.getContext('2d');if(emblem==='skull'){c.width=256;c.height=160;x.fillStyle='#141416';x.fillRect(0,0,256,160);x.fillStyle='#efe9dc';x.strokeStyle='#efe9dc';x.lineCap='round';x.lineWidth=14;x.beginPath();x.moveTo(78,128);x.lineTo(178,62);x.moveTo(178,128);x.lineTo(78,62);x.stroke();for(const [px,py] of[[74,132],[182,132],[74,58],[182,58]]){x.beginPath();x.arc(px,py,10,0,7);x.fill()}x.beginPath();x.arc(128,68,34,0,7);x.fill();x.fillRect(110,88,36,22);x.fillStyle='#141416';x.beginPath();x.arc(115,66,9,0,7);x.arc(141,66,9,0,7);x.fill();x.beginPath();x.moveTo(128,76);x.lineTo(122,88);x.lineTo(134,88);x.fill();x.fillRect(118,100,3,10);x.fillRect(127,100,3,10);x.fillRect(136,100,3,10)}else{c.width=512;c.height=64;x.fillStyle='#ffffff';x.beginPath();x.moveTo(0,0);x.lineTo(512,14);x.lineTo(430,32);x.lineTo(512,50);x.lineTo(0,64);x.closePath();x.fill()}map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace}
  else if(emblem){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle=color;x.fillRect(0,0,256,128);x.fillStyle='#f3e3bd';x.font='bold 74px "Cinzel Decorative", Georgia, serif';x.textAlign='center';x.textBaseline='middle';x.fillText('XP',128,68);map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace}
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:emblem&&emblem!=='streamer'?0xffffff:color,map,side:THREE.DoubleSide,roughness:.9,alphaTest:emblem==='streamer'?.5:0,transparent:false}));m.userData.base=g.attributes.position.array.slice();m.userData.w=w;m.castShadow=true;flags.push(m);return m}
 function pole(x,y,z,h,flag){const p=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,h,8),woodM);p.position.set(x,y+h/2,z);p.castShadow=true;scene.add(p);flag.position.set(x+.2,y+h-flag.geometry.parameters.height/2-.2,z);scene.add(flag);return flag}
 const add=(geo,mat,x,y,z,ry=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=true;m.receiveShadow=true;scene.add(m);return m};
 function gableRoof(w,d,h,mat){const s=new THREE.Shape();s.moveTo(-w/2-.6,0);s.lineTo(0,h);s.lineTo(w/2+.6,0);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:d+1.2,bevelEnabled:false});g.translate(0,0,-(d+1.2)/2);return new THREE.Mesh(g,mat)}
 function house(x,y,z,w,d,hh,wall,roof,ry){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(w,hh,d),wall);b.position.y=hh/2;const r=gableRoof(w,d,w*.45,roof);r.position.y=hh;g.add(b,r);
  for(const sx of[-1,1]){const win=new THREE.Mesh(new THREE.BoxGeometry(1,1.2,.2),M(0x2a2018));win.position.set(sx*w*.25,hh*.6,d/2+.05);g.add(win)}
  g.position.set(x,y,z);g.rotation.y=ry;g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(g);return g}
 function crenels(cx,cy,cz,r,n,mat){const g=new THREE.BoxGeometry(1.4,1.4,1.4);for(let i=0;i<n;i++){if(i%2)continue;const a=i/n*Math.PI*2;add(g,mat,cx+Math.cos(a)*r,cy+.7,cz+Math.sin(a)*r,-a)}}
 // Crew Cove fort
 {const is=ISL[0],y=H(is,is.x,is.z)-.3,x=is.x,z=is.z,face=Math.atan2(START.z-z,START.x-x);
  const keep=add(new THREE.CylinderGeometry(8,9,26,16),stoneM,x,y+13,z);crenels(x,y+26,z,8.3,28,stoneM);
  is.roof=M(0x4e5866);add(new THREE.ConeGeometry(9.5,10,16),is.roof,x,y+31,z);
  is.flag=pole(x,y+36,z,9,clothFlag('#222428',7,4.2,false));
  const wr=24,segs=22;for(let i=0;i<segs;i++){const a=i/segs*Math.PI*2;if(Math.abs(Math.atan2(Math.sin(a-face),Math.cos(a-face)))<.18)continue;const wx=x+Math.cos(a)*wr,wz=z+Math.sin(a)*wr;
   const seg=add(new THREE.BoxGeometry(2*Math.PI*wr/segs+.4,8,3),stoneD,wx,y+4,wz,-a+Math.PI/2);if(i%2===0)add(new THREE.BoxGeometry(1.6,1.6,3.2),stoneD,wx,y+8.8,wz,-a+Math.PI/2)}
  for(const da of[-.5,.5]){const a=face+da;add(new THREE.CylinderGeometry(4,4.5,14,12),stoneM,x+Math.cos(a)*wr,y+7,z+Math.sin(a)*wr);add(new THREE.ConeGeometry(5,6,12),M(0x8a3324),x+Math.cos(a)*wr,y+17,z+Math.sin(a)*wr)}
  house(x+Math.cos(face+2.2)*13,y,z+Math.sin(face+2.2)*13,14,9,6,woodL,woodM,-face);
  XP.CLANS.forEach((c,i)=>{const a=face-1.1+i*.44,r=wr+5;pole(x+Math.cos(a)*r,H(is,x+Math.cos(a)*r,z+Math.sin(a)*r)-.3,z+Math.sin(a)*r,9,clothFlag(c.c,3.2,4.6,false))});
 }
 // Loot Harbour market
 {const is=ISL[1],x=is.x,z=is.z,face=Math.atan2(START.z-z,START.x-x),y=H(is,x,z)-.3;
  const cols=[[plaster,terra],[M(0xd8c39a),roofSlate],[plaster,M(0x3f6fa0)],[M(0xe6b98a),terra],[plaster,roofSlate],[M(0xcfd6c9),terra]];
  for(let k=0;k<6;k++){const a=face+Math.PI+(k-2.5)*.55,r=18+(k%2)*8,hx=x+Math.cos(a)*r,hz=z+Math.sin(a)*r;house(hx,H(is,hx,hz)-.4,hz,9+(k%3)*2,8,6+(k%2)*2,cols[k][0],cols[k][1],-a+Math.PI/2)}
  const stripe=(()=>{const c=document.createElement('canvas');c.width=128;c.height=8;const g=c.getContext('2d');for(let i=0;i<8;i++){g.fillStyle=i%2?'#f3ecd8':'#c23a28';g.fillRect(i*16,0,16,8)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
  for(let k=0;k<4;k++){const a=face+(k-1.5)*.45,r=10,sx=x+Math.cos(a)*r,sz=z+Math.sin(a)*r,sy=H(is,sx,sz)-.3;add(new THREE.ConeGeometry(4.2,3,8,1,true),M(0xffffff,{map:stripe,side:THREE.DoubleSide}),sx,sy+5.5,sz);for(const q of[[-2.5,-2.5],[2.5,-2.5],[-2.5,2.5],[2.5,2.5]])add(new THREE.CylinderGeometry(.15,.15,4.2,6),woodM,sx+q[0],sy+2.1,sz+q[1]);add(new THREE.BoxGeometry(4.8,1.2,2.4),woodL,sx,sy+1,sz)}
  const chest=new THREE.Group();const cb=new THREE.Mesh(new THREE.BoxGeometry(3,1.7,1.9),M(0x8a5a2b));cb.position.y=.85;const lid=new THREE.Mesh(new THREE.CylinderGeometry(.95,.95,3,12,1,false,0,Math.PI),M(0x6b4423));lid.rotation.z=Math.PI/2;lid.position.set(0,1.7,-.6);lid.rotation.x=-.9;chest.add(cb,lid);
  for(let k=0;k<14;k++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.12,12),goldM);c.position.set(-1.1+Math.random()*2.2,1.75+Math.random()*.25,(Math.random()-.5)*1.1);c.rotation.set(Math.random(),0,Math.random());chest.add(c)}
  const cx=x+Math.cos(face)*4,cz=z+Math.sin(face)*4;chest.position.set(cx,H(is,cx,cz)-.2,cz);chest.rotation.y=-face;chest.traverse(o=>o.castShadow=true);scene.add(chest);
  // lighthouse on the seaward cliff
  const la=face+.9;let lr=0;for(let k=0;k<200;k++){const r=k/200*is.R;if(H(is,x+Math.cos(la)*r,z+Math.sin(la)*r)<is.P*.85){lr=r-5;break}}
  const lx=x+Math.cos(la)*lr,lz=z+Math.sin(la)*lr,ly=H(is,lx,lz)-.5;
  const lg=new THREE.CylinderGeometry(3,4.2,22,16,6);const lc=[];const lp=lg.attributes.position;for(let i=0;i<lp.count;i++){const band=Math.floor((lp.getY(i)+11)/3.7)%2;const c=new THREE.Color(band?'#c23a28':'#f2eee4');lc.push(c.r,c.g,c.b)}lg.setAttribute('color',new THREE.Float32BufferAttribute(lc,3));
  add(lg,M(0xffffff,{vertexColors:true}),lx,ly+11,lz);add(new THREE.CylinderGeometry(3.6,3.6,1,16),stoneD,lx,ly+22.5,lz);
  const lamp=add(new THREE.CylinderGeometry(2.2,2.2,3,12),M(0xfff1b0,{emissive:0xffd36b,emissiveIntensity:2}),lx,ly+24.5,lz);lamp.castShadow=false;add(new THREE.ConeGeometry(3,3,12),M(0x2a2a30),lx,ly+27.5,lz);
  // dock + crates + barrels
  const ci=Math.round(((face%(Math.PI*2))+Math.PI*2)%(Math.PI*2)/(Math.PI*2)*160)%160,cr=is.coast[ci];
  const dg=new THREE.BoxGeometry(5,.6,34);const dx=x+Math.cos(face)*(cr+12),dz=z+Math.sin(face)*(cr+12);add(dg,woodL,dx,1.5,dz,-face+Math.PI/2);
  for(let k=0;k<6;k++)for(const s of[-1,1]){const d=cr-2+k*6,px=x+Math.cos(face)*d+Math.cos(face+Math.PI/2)*2.6*s,pz=z+Math.sin(face)*d+Math.sin(face+Math.PI/2)*2.6*s;add(new THREE.CylinderGeometry(.35,.35,6,8),woodM,px,-1.2,pz)}
  for(let k=0;k<8;k++){const d=cr-6-k*1.6,px=x+Math.cos(face)*d+Math.cos(face+1.57)*(k%2?3:-3.5),pz=z+Math.sin(face)*d+Math.sin(face+1.57)*(k%2?3:-3.5);const hy=H(is,px,pz);if(k%3)add(new THREE.BoxGeometry(1.8,1.8,1.8),woodL,px,hy+.9,pz,k);else add(new THREE.CylinderGeometry(.9,.9,1.9,12),woodM,px,hy+.95,pz)}
  is.flag=pole(x-Math.cos(face)*6,y,z-Math.sin(face)*6,16,clothFlag('#222428',6,3.6,false));
 }
 XP.progress(72);await nextFrame();

 /* ---------- the galleon ---------- */
 const ship={x:START.x,z:START.z,a:Math.PI,v:0,hp:100,target:null,queue:null,sunk:0,boost:0,bcd:0,rud:0,sail:0,dock:null,roll:0,pitch:0,y:0};
 const shipG=new THREE.Group(),hullG=new THREE.Group();shipG.add(hullG);scene.add(shipG);
 const beam=z=>z>=-3?4.9*(1-Math.pow(Math.max(0,(z+3)/21.2),2.1)):4.9-1.0*Math.pow((-3-z)/14,2);
 const ytop=z=>4.2+.0042*z*z+(z>12?(z-12)*.15:0);
 const ybot=z=>-3.4+(z>8?Math.pow((z-8)/10,2)*3.4:0)+(z<-13?(-13-z)/4*1.3:0);
 const makeHullTex=L=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');
  for(let y=0;y<512;y++){const v=y/512,t=Math.min(v,1-v)*2;let col;
   if(t<.035||Math.abs(t-.11)<.007||Math.abs(t-.19)<.006)col=L.trim;else if(t<.2)col=L.strake;else if(t<.25)col='#1a120c';else if(t<.62)col=L.hull;else col='#2b2018';g.fillStyle=col;g.fillRect(0,y,1024,1)}
  const R=rng(3);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.5;for(let y=0;y<512;y+=12){g.beginPath();g.moveTo(0,y);g.lineTo(1024,y);g.stroke();for(let x=R()*80;x<1024;x+=60+R()*90){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+12);g.stroke()}}
  for(let i=0;i<5000;i++){g.fillStyle=`rgba(${R()<.5?255:0},${R()<.5?240:0},${R()<.5?200:0},.04)`;g.fillRect(R()*1024,R()*512,R()*30,2)}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=4;return t};
 let LIV=XP.livery(),hullMat,castleM,navyM,jibM,mainFlag;const streamers=[];const hullTex=makeHullTex(LIV);
 const deckTex=(()=>{const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');g.fillStyle='#a07a4e';g.fillRect(0,0,256,512);const R=rng(9);for(let x=0;x<256;x+=16){g.fillStyle=`rgba(${80+R()*40},${50+R()*30},20,.25)`;g.fillRect(x,0,16,512);g.fillStyle='rgba(40,25,10,.6)';g.fillRect(x,0,1.5,512);for(let y=R()*120;y<512;y+=110+R()*60)g.fillRect(x,y,16,1.5)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
 {const ZS=[];for(let z=-17;z<=18.01;z+=.75)ZS.push(z);const NJ=18,pos=[],uv=[],idx=[];
  ZS.forEach((z,i)=>{for(let j=0;j<=NJ;j++){const ph=Math.PI*j/NJ,s=Math.sin(ph);const x=-beam(z)*Math.cos(ph)*(.9+.1*Math.pow(s,.3));const y=ytop(z)-(ytop(z)-ybot(z))*Math.pow(s,.55);pos.push(x,y,z);uv.push(i/(ZS.length-1)*3,1-j/NJ)}});
  for(let i=0;i<ZS.length-1;i++)for(let j=0;j<NJ;j++){const a=i*(NJ+1)+j,b=a+1,c=a+NJ+1,d=c+1;idx.push(a,b,c,b,d,c)}
  // transom
  const base=pos.length/3;pos.push(0,(ytop(-17)+ybot(-17))/2,-17);uv.push(0,.5);for(let j=0;j<NJ;j++)idx.push(base,j+1,j);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  hullMat=new THREE.MeshStandardMaterial({map:hullTex,roughness:.72,metalness:.05,side:THREE.DoubleSide});const hull=new THREE.Mesh(g,hullMat||new THREE.MeshStandardMaterial({map:hullTex,roughness:.72,metalness:.05,side:THREE.DoubleSide}));hull.castShadow=true;hull.receiveShadow=true;hullG.add(hull);
  // deck
  const dp=[],du=[],di=[];ZS.forEach((z,i)=>{const w=beam(z)*.9,y=ytop(z)-1.05;dp.push(-w,y,z,w,y,z);du.push(0,z/8,1,z/8)});for(let i=0;i<ZS.length-1;i++){const a=i*2;di.push(a,a+2,a+1,a+1,a+2,a+3)}
  const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.Float32BufferAttribute(dp,3));dg.setAttribute('uv',new THREE.Float32BufferAttribute(du,2));dg.setIndex(di);dg.computeVertexNormals();
  const deck=new THREE.Mesh(dg,new THREE.MeshStandardMaterial({map:deckTex,roughness:.85,side:THREE.DoubleSide}));deck.receiveShadow=true;hullG.add(deck);
  // quarterdeck + forecastle
  const castle=(z0,z1,h,mat)=>{const s=new THREE.Shape();const pts=[];for(let z=z0;z<=z1+.01;z+=1)pts.push([-beam(z)*.93,z]);for(let z=z1;z>=z0-.01;z-=1)pts.push([beam(z)*.93,z]);s.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(p=>s.lineTo(p[0],p[1]));s.closePath();
   const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(Math.PI/2);g.translate(0,h,0);const m=new THREE.Mesh(g,mat);m.position.y=ytop((z0+z1)/2)-1.05;m.castShadow=true;m.receiveShadow=true;hullG.add(m);return m};
  castleM=new THREE.MeshStandardMaterial({color:LIV.castle,roughness:.6});castle(-17,-8,3.4,castleM);castle(11.5,16,2.2,castleM);
  const qy=ytop(-12.5)-1.05+3.4;
  {const winM=new THREE.MeshStandardMaterial({color:0xffd27a,emissive:0xffb347,emissiveIntensity:1.5}),navy=navyM=new THREE.MeshStandardMaterial({color:LIV.castle,roughness:.55}),bw=beam(-17)*.93,y0s=ytop(-17)-2.4,y1s=qy+2.4,zS=-17.35;
  const pan=new THREE.Mesh(new THREE.BoxGeometry(bw*2,y1s-y0s,.5),navy);pan.position.set(0,(y0s+y1s)/2,zS);hullG.add(pan);
  for(const ry of[qy-.9,qy-3.0])for(let k=-2;k<=2;k++){const fr=new THREE.Mesh(new THREE.BoxGeometry(1.15,1.45,.2),goldM);fr.position.set(k*1.35,ry,zS-.28);hullG.add(fr);const w=new THREE.Mesh(new THREE.PlaneGeometry(.85,1.15),winM);w.position.set(k*1.35,ry,zS-.39);w.rotation.y=Math.PI;hullG.add(w);const bar=new THREE.Mesh(new THREE.BoxGeometry(.08,1.15,.05),goldM);bar.position.set(k*1.35,ry,zS-.42);hullG.add(bar)}
  for(const ry of[qy+.2,qy-2.0,qy-4.1]){const rl=new THREE.Mesh(new THREE.BoxGeometry(bw*2+.4,.28,.35),goldM);rl.position.set(0,ry,zS-.2);hullG.add(rl)}
  for(const sx of[-1,1]){const post=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,y1s-y0s,8),goldM);post.position.set(sx*bw,(y0s+y1s)/2,zS-.2);hullG.add(post);
   const qg=new THREE.Mesh(new THREE.BoxGeometry(1,3.2,4.4),navy);qg.position.set(sx*(beam(-14)+.4),qy-1.8,-14.3);hullG.add(qg);const cap=new THREE.Mesh(new THREE.BoxGeometry(1.3,.35,4.7),goldM);cap.position.set(sx*(beam(-14)+.45),qy-.1,-14.3);hullG.add(cap);
   for(let k=-1;k<=1;k++){const w=new THREE.Mesh(new THREE.PlaneGeometry(.9,1.1),winM);w.position.set(sx*(beam(-14)+.92),qy-1.8,-14.3+k*1.3);w.rotation.y=sx*Math.PI/2;hullG.add(w)}}
  const crest=new THREE.Mesh(new THREE.TorusGeometry(bw*.8,.22,8,28,Math.PI),goldM);crest.position.set(0,y1s-.4,zS-.1);hullG.add(crest);
  const shield=new THREE.Mesh(new THREE.CircleGeometry(1.1,20),goldM);shield.position.set(0,y1s+.6,zS-.3);shield.rotation.y=Math.PI;hullG.add(shield)}
  for(const sx of[-1,1]){const l=new THREE.Mesh(new THREE.SphereGeometry(.38,10,8),new THREE.MeshStandardMaterial({color:0xffe1a0,emissive:0xffc060,emissiveIntensity:2.5}));l.position.set(sx*3.1,qy+3.1,-17.6);hullG.add(l)}
  // rails
  const railM=new THREE.MeshStandardMaterial({color:0x3a2416,roughness:.7});
  for(const sx of[-1,1]){const pts=[];for(let z=-17;z<=17;z+=1)pts.push(new THREE.Vector3(sx*beam(z)*.98,ytop(z)+.05,z));const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.12,5,false);hullG.add(new THREE.Mesh(g,goldM))}
  for(const sx of[-1,1])for(let z=-16.5;z<=-8;z+=1.1){const b=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.9,5),railM);b.position.set(sx*beam(z)*.92,qy+.45,z);hullG.add(b)}
  // gunports + cannons
  ship.ports=[];const gp=new THREE.BoxGeometry(.2,1,1),cg=new THREE.CylinderGeometry(.22,.3,1.6,10);cg.rotateZ(Math.PI/2);const gpM=new THREE.MeshStandardMaterial({color:0x111111}),cM=new THREE.MeshStandardMaterial({color:0x22232a,metalness:.7,roughness:.4});
  for(let z=-10;z<=10;z+=2.6)for(const sx of[-1,1]){const y=ytop(z)-1.7,x=sx*beam(z)*.985;const p=new THREE.Mesh(gp,gpM);p.position.set(x,y,z);hullG.add(p);const c=new THREE.Mesh(cg,cM);c.position.set(x+sx*.6,y,z);hullG.add(c);ship.ports.push({x:x+sx*1.4,y,z,side:sx})}
  // bowsprit + figurehead
  const sprit=new THREE.Mesh(new THREE.CylinderGeometry(.22,.34,15,8),woodM);sprit.rotation.x=Math.PI/2-.32;sprit.position.set(0,ytop(18)+2.2,23.5);hullG.add(sprit);
  const fig=new THREE.Mesh(new THREE.SphereGeometry(.7,12,10),goldM);fig.scale.set(.7,1,1.4);fig.position.set(0,ytop(17.5)-.8,18.3);hullG.add(fig);
  ship.spritTip=new THREE.Vector3(0,ytop(18)+4.5,30.5);
 }
 // masts, yards, sails
 const sails=[];
 const sailTex=(L,emb)=>{const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d');const base=new THREE.Color(L.sail),hi=base.clone().lerp(new THREE.Color('#ffffff'),.12),lo=base.clone().multiplyScalar(.72);
  const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#'+hi.getHexString());gr.addColorStop(.7,L.sail);gr.addColorStop(1,'#'+lo.getHexString());g.fillStyle=gr;g.fillRect(0,0,256,256);
  for(let x=0;x<256;x+=28){g.fillStyle='rgba(60,40,20,.16)';g.fillRect(x,0,2,256)}const R=rng(emb?2:4);for(let i=0;i<1400;i++){g.fillStyle=`rgba(${60+R()*60},${50+R()*40},${30+R()*30},${.02+R()*.05})`;g.fillRect(R()*256,R()*256,R()*24,R()*5)}
  for(let i=0;i<3;i++){g.fillStyle='rgba(120,90,50,.16)';g.fillRect(R()*200,R()*200,24+R()*20,20+R()*20)}const eg=g.createRadialGradient(128,128,60,128,128,190);eg.addColorStop(0,'rgba(0,0,0,0)');eg.addColorStop(1,'rgba(40,30,15,.35)');g.fillStyle=eg;g.fillRect(0,0,256,256);g.fillStyle='rgba(40,30,15,.35)';g.fillRect(0,0,256,5);g.fillRect(0,251,256,5);
  if(emb)XP.drawEmblem(g,L.em,128,130,62,L.ink);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
 const flagTex=L=>{const c=document.createElement('canvas');c.width=256;c.height=160;const g=c.getContext('2d');g.fillStyle=L.flag;g.fillRect(0,0,256,160);XP.drawEmblem(g,L.flagEm,128,82,52,'#efe9dc');const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
 const plainSail=sailTex(LIV,false),embSail=sailTex(LIV,true);
 const mastM=new THREE.MeshStandardMaterial({color:0x4a3020,roughness:.8});
 const tops={};
 function mast(name,z,H0,specs){const y0=ytop(z)-1.05+(z<-8?3.4:0);const m=new THREE.Mesh(new THREE.CylinderGeometry(.32,.55,H0,10),mastM);m.position.set(0,y0+H0/2,z);m.castShadow=true;hullG.add(m);
  const top=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.1,.5,10),woodM);top.position.set(0,y0+H0*.55,z);hullG.add(top);
  tops[name]=new THREE.Vector3(0,y0+H0,z);tops[name+'Mid']=new THREE.Vector3(0,y0+H0*.55,z);
  for(const [lo,hi,w,emb] of specs){const h=(hi-lo)*H0;const yard=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,w+2.2,8),mastM);yard.rotation.z=Math.PI/2;yard.position.set(0,y0+hi*H0,z+.5);hullG.add(yard);
   const g=new THREE.PlaneGeometry(w,h,12,10);const s=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:emb?embSail:plainSail,side:THREE.DoubleSide,roughness:1}));s.position.set(0,y0+hi*H0-h/2,z+.7);s.castShadow=true;hullG.add(s);s.userData={base:g.attributes.position.array.slice(),w,h,emb};sails.push(s)}
  // pennant
  const pf=name==='main'?clothFlag('#141416',6,3.8,'skull'):clothFlag('#b3261e',9,1.2,'streamer');pf.position.set(0,y0+H0-(name==='main'?1.6:.2),z);pf.rotation.y=Math.PI/2;hullG.add(pf);if(name==='main')mainFlag=pf;else streamers.push(pf);
 }
 mast('fore',10,30,[[.22,.47,14,false],[.5,.74,11.5,false],[.77,.93,8.5,false]]);
 mast('main',0,37,[[.2,.45,17,false],[.48,.72,14,true],[.75,.92,10,false]]);
 mast('miz',-11.5,24,[[.32,.62,10,false],[.66,.9,7.5,false]]);
 {jibM=new THREE.MeshStandardMaterial({map:plainSail,side:THREE.DoubleSide,roughness:1});const t=ship.spritTip;
  for(const [k,f] of[[0,.92],[1,.74]]){const top=tops.fore.clone().multiplyScalar(1);top.y=tops.fore.y*f;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([t.x,t.y-k*1.5,t.z-k*4,top.x,top.y,top.z+.5,0,ytop(16)+1,16+k*-1],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,1,0,1],2));g.computeVertexNormals();const j=new THREE.Mesh(g,jibM);j.castShadow=true;hullG.add(j)}}
 function applyLivery(L){LIV=L;const ps=sailTex(L,false),es=sailTex(L,true);sails.forEach(s=>{s.material.map=s.userData.emb?es:ps;s.material.needsUpdate=true});jibM.map=ps;jibM.needsUpdate=true;
  hullMat.map=makeHullTex(L);hullMat.needsUpdate=true;castleM.color.set(L.castle);navyM.color.set(L.castle);if(mainFlag){mainFlag.material.map=flagTex(L);mainFlag.material.needsUpdate=true}streamers.forEach(f=>f.material.color.set(L.pennant))}
 const ens=clothFlag('#e26a1c',5,3.2,true);ens.position.set(0,ytop(-17)+6.5,-17.6);ens.rotation.y=Math.PI/2;
 {const ep=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,5,6),mastM);ep.position.set(0,ytop(-17)+3.4+1.2,-17.4);hullG.add(ep);ens.position.y=ytop(-17)+3.4+3;hullG.add(ens)}
 {const L=[];const push=(a,b)=>L.push(a.x,a.y,a.z,b.x,b.y,b.z);
  for(const [n,z] of[['fore',10],['main',0],['miz',-11.5]]){const tp=tops[n],md=tops[n+'Mid'];for(const sx of[-1,1])for(const dz of[-2.4,-1.2,0,1.2]){const zz=z+dz;const b=new THREE.Vector3(sx*beam(zz)*.98,ytop(zz)+(z<-8?3.4:0),zz);push(md,b);push(tp,md.clone().setX(sx*1.3))}}
  push(tops.fore,ship.spritTip);push(tops.main,tops.foreMid);push(tops.main,tops.fore);push(tops.miz,tops.mainMid);push(tops.miz,new THREE.Vector3(0,ytop(-17)+3.4,-17));
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L,3));hullG.add(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x1c140c})))}
 shipG.traverse(o=>{if(o.isMesh)o.castShadow=true});applyLivery(LIV);
 XP.progress(84);await nextFrame();

 /* ---------- particles ---------- */
 const puffTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.45,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
 function makeSys(N,blending){const pos=new Float32Array(N*3),col=new Float32Array(N*3),siz=new Float32Array(N),al=new Float32Array(N);const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aColor',new THREE.BufferAttribute(col,3));g.setAttribute('aSize',new THREE.BufferAttribute(siz,1));g.setAttribute('aAlpha',new THREE.BufferAttribute(al,1));
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending,uniforms:{uPx:{value:600},uTex:{value:puffTex}},
   vertexShader:'attribute vec3 aColor;attribute float aSize;attribute float aAlpha;uniform float uPx;varying vec3 vC;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(aSize*uPx/-mv.z,600.);vC=aColor;vA=aAlpha;}',
   fragmentShader:'uniform sampler2D uTex;varying vec3 vC;varying float vA;void main(){float t=texture2D(uTex,gl_PointCoord).a;gl_FragColor=vec4(vC,vA*t);}'});
  const pts=new THREE.Points(g,mat);pts.frustumCulled=false;scene.add(pts);const D=[];for(let i=0;i<N;i++)D.push({life:0});return{N,pos,col,siz,al,g,mat,D,head:0}}
 const SMK=makeSys(2600,THREE.NormalBlending),FIRE=makeSys(900,THREE.AdditiveBlending);
 const tc=new THREE.Color();
 function emit(S,x,y,z,o){const p=S.D[S.head];S.head=(S.head+1)%S.N;Object.assign(p,{x,y,z,vx:0,vy:0,vz:0,gr:0,drag:1,grow:0,size:1,a:1,flat:false},o);p.max=p.life;tc.set(o.col||'#ffffff');p.r=tc.r;p.g=tc.g;p.b=tc.b}
 function stepSys(S,dt){for(let i=0;i<S.N;i++){const p=S.D[i];if(p.life<=0){S.al[i]=0;S.siz[i]=0;continue}p.life-=dt;p.vy+=p.gr*dt;const dr=Math.pow(p.drag,dt*60);p.vx*=dr;p.vz*=dr;p.vy*=p.gr?1:dr;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.flat)p.y=.3;else if(p.y<-.5&&p.gr<0){p.life=0}
   const k=Math.max(0,p.life/p.max);S.pos[i*3]=p.x;S.pos[i*3+1]=p.y;S.pos[i*3+2]=p.z;S.col[i*3]=p.r;S.col[i*3+1]=p.g;S.col[i*3+2]=p.b;S.siz[i]=p.size+(1-k)*p.grow;S.al[i]=p.a*Math.min(1,k*2.2)}
  const a=S.g.attributes;a.position.needsUpdate=a.aColor.needsUpdate=a.aSize.needsUpdate=a.aAlpha.needsUpdate=true}
 function boomFx(x,y,z,big){shake=Math.max(shake,big?1.6:.9);
  for(let i=0;i<(big?18:12);i++)emit(FIRE,x+rand(-1,1),y+1,z+rand(-1,1),{vx:rand(-6,6),vz:rand(-6,6),vy:rand(4,12),drag:.9,life:rand(.35,.7),size:rand(5,9),grow:6,col:i%2?'#ffb347':'#ff6a1a',a:.9});
  for(let i=0;i<(big?30:18);i++)emit(SMK,x+rand(-2,2),y+1,z+rand(-2,2),{vx:rand(-5,5),vz:rand(-5,5),vy:rand(3,9),drag:.94,life:rand(1.6,3.2),size:rand(5,9),grow:14,col:i%3?'#4a4440':'#6e6660',a:.75});
  for(let i=0;i<10;i++)emit(SMK,x,y+1,z,{vx:rand(-14,14),vz:rand(-14,14),vy:rand(10,20),gr:-30,life:1,size:.9,col:'#3a2416'})}
 function splashFx(x,z,big){for(let i=0;i<(big?40:24);i++){const a=rand(0,6.28),s=rand(1,5);emit(SMK,x,.5,z,{vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rand(12,24)*(big?1.2:1),gr:-30,life:rand(.8,1.4),size:rand(1.4,2.6),col:'#ffffff',a:.95})}
  for(let i=0;i<8;i++)emit(SMK,x+rand(-2,2),.3,z+rand(-2,2),{life:2.4,size:3,grow:9,col:'#eaf6ff',a:.7,flat:true})}

 /* ---------- wake ribbon ---------- */
 const WN=90,hist=[];let histT=0;
 const wakeG=new THREE.BufferGeometry();const wPos=new Float32Array(WN*6*3),wUv=new Float32Array(WN*6*2),wA=new Float32Array(WN*6);const wIdx=[];
 for(let r=0;r<3;r++)for(let i=0;i<WN-1;i++){const a=r*WN*2+i*2;wIdx.push(a,a+2,a+1,a+1,a+2,a+3)}
 wakeG.setAttribute('position',new THREE.BufferAttribute(wPos,3));wakeG.setAttribute('uv',new THREE.BufferAttribute(wUv,2));wakeG.setAttribute('aA',new THREE.BufferAttribute(wA,1));wakeG.setIndex(wIdx);
 const wakeM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uFoam:{value:foamTex},uTime:{value:0}}]),
  vertexShader:'#include <fog_pars_vertex>\nattribute float aA;varying float vA;varying vec2 vU;void main(){vA=aA;vU=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:'#include <fog_pars_fragment>\nuniform sampler2D uFoam;varying float vA;varying vec2 vU;void main(){float f=texture2D(uFoam,vec2(vU.x*.8,vU.y*.08)).r;float e=1.-abs(vU.x*2.-1.);float a=vA*smoothstep(0.,.5,e)*smoothstep(.12,.55,f+.15);gl_FragColor=vec4(vec3(1.),a*.85);\n#include <fog_fragment>\n}'});
 const wake=new THREE.Mesh(wakeG,wakeM);wake.frustumCulled=false;wake.renderOrder=2;scene.add(wake);
 function updateWake(dt){histT+=dt;const fx=Math.sin(ship.a),fz=Math.cos(ship.a);
  if(histT>.07){histT=0;hist.unshift({x:ship.x-fx*15,z:ship.z-fz*15,px:fz,pz:-fx,v:ship.v,bx:ship.x+fx*14,bz:ship.z+fz*14,age:0});if(hist.length>WN)hist.pop()}
  for(const h of hist)h.age+=dt;
  for(let r=0;r<3;r++)for(let i=0;i<WN;i++){const h=hist[Math.min(i,hist.length-1)]||{x:ship.x,z:ship.z,px:1,pz:0,v:0,age:0,bx:ship.x,bz:ship.z};const sp=Math.min(1,h.v/18);
   let cx,cz,w;if(r===2){cx=h.x;cz=h.z;w=3+h.age*2.4}else{const s=r?1:-1,off=4+h.age*h.v*.33;cx=h.bx-Math.sin(ship.a)*0+h.px*s*off;cz=h.bz+h.pz*s*off;cx=lerp(cx,h.x+h.px*s*off,.5);cz=lerp(cz,h.z+h.pz*s*off,.5);w=1.6+h.age*1.1}
   const o=(r*WN+i)*2;for(let q=0;q<2;q++){const s=q?1:-1;wPos[(o+q)*3]=cx+h.px*w*s;wPos[(o+q)*3+1]=.22+r*.01;wPos[(o+q)*3+2]=cz+h.pz*w*s;wUv[(o+q)*2]=q;wUv[(o+q)*2+1]=i*.9+r*3;wA[o+q]=sp*(1-Math.min(1,h.age/(r===2?4:6)))*(i<hist.length?1:0)*(r===2?.9:.7)}}
  wakeG.attributes.position.needsUpdate=wakeG.attributes.uv.needsUpdate=wakeG.attributes.aA.needsUpdate=true}

 /* ---------- clouds + gulls ---------- */
 const cloudTex=(seed)=>{const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');const R=rng(seed);
  for(let i=0;i<70;i++){const x=80+R()*352,y=150-R()*90*Math.sin((x-80)/352*Math.PI),r=22+R()*46;const gr=g.createRadialGradient(x,y-r*.3,r*.1,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.6,'rgba(236,242,248,.7)');gr.addColorStop(1,'rgba(220,230,240,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  const lg=g.createLinearGradient(0,120,0,256);lg.addColorStop(0,'rgba(150,165,185,0)');lg.addColorStop(1,'rgba(150,165,185,.5)');g.globalCompositeOperation='source-atop';g.fillStyle=lg;g.fillRect(0,0,512,256);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
 const cTex=[cloudTex(1),cloudTex(2),cloudTex(3),cloudTex(4)];const clouds=[];
 for(let i=0;i<26;i++){const R=rng(i*31+9);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:cTex[i%4],transparent:true,depthWrite:false,fog:false,opacity:.95}));const a=R()*6.28,d=1800+R()*2600;s.position.set(Math.cos(a)*d,180+R()*420,Math.sin(a)*d);const sc=700+R()*900;s.scale.set(sc,sc/2,1);s.userData.v=3+R()*5;scene.add(s);clouds.push(s)}
 const gulls=[];const gm=new THREE.MeshBasicMaterial({color:0xf4f4f4,side:THREE.DoubleSide,fog:true});
 for(let k=0;k<12;k++){const g=new THREE.Group();const wg=new THREE.PlaneGeometry(2.2,.6);wg.translate(1.1,0,0);const l=new THREE.Mesh(wg,gm),r=new THREE.Mesh(wg,gm);r.rotation.y=Math.PI;g.add(l,r);g.userData={l,r,c:ALL[k%5],rad:60+Math.random()*80,h:40+Math.random()*40,sp:.08+Math.random()*.12,ph:Math.random()*6};scene.add(g);gulls.push(g)}
 XP.progress(90);await nextFrame();

 /* ---------- guards ---------- */
 const skinM=M(0xd9a47a),hatM=M(0x1e1a18),beltM=M(0x2a1a10),gunM=M(0x3a2416),stoneTM=M(0x8e8a82);
 const legG=new THREE.BoxGeometry(.32,1.2,.34),torsoG=new THREE.BoxGeometry(1,1.25,.6),headG=new THREE.SphereGeometry(.34,12,10),hatG=new THREE.ConeGeometry(.6,.45,3),musketG=new THREE.CylinderGeometry(.05,.06,2,6);
 function spawn(is){
  if(is.def)is.def.forEach(d=>{scene.remove(d.obj);d.mk.remove()});
  is.def=[];is.won=false;const face=Math.atan2(START.z-is.z,START.x-is.x);
  const edge=a=>{let r=0;for(let k=0;k<240;k++){const rr=k/240*is.R*1.2;if(H(is,is.x+Math.cos(a)*rr,is.z+Math.sin(a)*rr)<is.P*.72){r=rr;break}}return Math.max(10,r-7)};
  [[-.55,3],[0,3],[.55,2]].forEach(([da,n])=>{for(let k=0;k<n;k++){const a=face+da+(k-(n-1)/2)*.07,r=edge(a)-k%2*2;addGuard(is,'sol',is.x+Math.cos(a)*r,is.z+Math.sin(a)*r)}});
  [-.28,.28].forEach(da=>{const a=face+da,r=edge(a)+1;addGuard(is,'tow',is.x+Math.cos(a)*r,is.z+Math.sin(a)*r)});
  if(is.roof)is.roof.color.set(0x4e5866);is.flag.material.color.set('#222428');
 }
 function addGuard(is,k,x,z){
  const y=H(is,x,z)-.1,g=new THREE.Group();let body;
  if(k==='sol'){const coat=M(is.coat);body=new THREE.Mesh(torsoG,coat);body.position.y=1.85;for(const s of[-1,1]){const l=new THREE.Mesh(legG,M(0xe8e2d4));l.position.set(s*.22,.6,0);g.add(l);const ar=new THREE.Mesh(new THREE.BoxGeometry(.26,1.1,.28),coat);ar.position.set(s*.62,1.85,0);ar.rotation.x=s>0?-.9:0;g.add(ar)}
   const h=new THREE.Mesh(headG,skinM);h.position.y=2.75;const hat=new THREE.Mesh(hatG,hatM);hat.position.y=3.1;hat.scale.y=.6;const belt=new THREE.Mesh(new THREE.BoxGeometry(1.04,.18,.64),beltM);belt.position.y=1.35;const gun=new THREE.Mesh(musketG,gunM);gun.rotation.x=Math.PI/2;gun.position.set(.62,2.25,.7);g.add(body,h,hat,belt,gun);g.scale.setScalar(1.3)}
  else{body=new THREE.Mesh(new THREE.CylinderGeometry(4,4.6,8,14),stoneTM);body.position.y=4;const rim=new THREE.Mesh(new THREE.CylinderGeometry(4.6,4.3,1.2,14),stoneD);rim.position.y=8.4;const piv=new THREE.Group();piv.position.y=9.3;const base=new THREE.Mesh(new THREE.BoxGeometry(2,1,2.6),woodM);const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.45,.65,4.2,12),M(0x22232a,{metalness:.7,roughness:.4}));barrel.rotation.x=Math.PI/2-.12;barrel.position.set(0,.7,1.8);piv.add(base,barrel);g.add(body,rim,piv);g.userData.piv=piv}
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});g.position.set(x,y,z);scene.add(g);
  const mk=document.createElement('button');mk.className='gm'+(k==='tow'?' tow':'');mk.setAttribute('aria-label',(k==='tow'?'Cannon tower':'Soldier')+' on '+is.name+', fire at it');mk.innerHTML='<i><b></b></i>';ov.appendChild(mk);
  const d={k,x,y,z,obj:g,body,hp:k==='sol'?40:150,max:k==='sol'?40:150,cd:rand(1,2.6),hit:0,bob:Math.random()*6,mk,dying:0,is};
  mk.onclick=()=>targetGuard(d);is.def.push(d);
 }
 let conq={};try{conq=JSON.parse(localStorage.getItem('xp8-conq4')||'{}')}catch(e){}
 const saveConq=()=>{try{localStorage.setItem('xp8-conq4',JSON.stringify(Object.fromEntries(ISL.map(i=>[i.id,i.won]))))}catch(e){}};
 function winSilently(is){is.won=true;is.def.forEach(d=>{scene.remove(d.obj);d.mk.remove()});is.def=[];if(is.roof)is.roof.color.set(0x9a3a22);is.flag.material.color.set('#e26a1c')}
 ISL.forEach(is=>{spawn(is);if(conq[is.id])winSilently(is)});

 /* ---------- markers ---------- */
 const tgtRing=new THREE.Mesh(new THREE.RingGeometry(.8,1,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff4b2b,transparent:true,opacity:.9,depthWrite:false,fog:false}));tgtRing.renderOrder=3;scene.add(tgtRing);
 const sailRing=new THREE.Mesh(new THREE.RingGeometry(.8,1,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.75,depthWrite:false}));sailRing.renderOrder=3;scene.add(sailRing);
 const markG=new THREE.RingGeometry(.86,1,40).rotateX(-Math.PI/2),markM=new THREE.MeshBasicMaterial({color:0xff3a1e,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide});
 const ballG=new THREE.SphereGeometry(.55,12,10),ballM=M(0x15151a,{metalness:.6,roughness:.4}),rocketM=new THREE.MeshBasicMaterial({color:0xffc060}),bulletM=new THREE.MeshBasicMaterial({color:0xfff2b0});

 /* ---------- DOM signs ---------- */
 ISL.forEach(is=>{const b=document.createElement('button');b.className='isign';b.innerHTML=`<b>${is.name}</b><small></small>`;b.onclick=()=>tapIsland(is,null);ov.appendChild(b);is.sign=b;
  const e=document.createElement('button');e.className='edge';e.innerHTML=`<i></i><small>${is.sub}</small>`;e.setAttribute('aria-label','Sail to '+is.name);e.onclick=()=>tapIsland(is,null);ov.appendChild(e);is.edge=e});
 const v3=new THREE.Vector3();let W=1,Hh=1;
 function toScreen(x,y,z){v3.set(x,y,z).project(camera);return{x:(v3.x+1)/2*W,y:(1-v3.y)/2*Hh,vis:v3.z<1&&v3.z>-1}}
 function pop(x,y,z,txt,cls=''){const s=toScreen(x,y,z);if(!s.vis)return;const d=document.createElement('div');d.className='pop '+cls;d.textContent=txt;d.style.left=s.x+'px';d.style.top=s.y+'px';ov.appendChild(d);setTimeout(()=>d.remove(),1100)}

 /* ---------- state ---------- */
 const RANGE=190;
 const WEAP=[{name:'Cannon',cd:.8,dmg:42,splash:7,n:1,spread:0,speed:150},{name:'Grapeshot',cd:1.3,dmg:20,splash:5,n:5,spread:9,speed:165},{name:'Barrage',cd:6,dmg:30,splash:8,n:8,spread:18,speed:120,stagger:.11}];
 let voyage=null;let weapon=0;const cool=[0,0,0];let shells=[],bullets=[],shake=0,time=0,running=false,last=0,intro=null;
 const cam={pos:new THREE.Vector3(0,600,800),look:new THREE.Vector3(0,0,0),zoom:1};
 function resize(){W=innerWidth;Hh=innerHeight;renderer.setSize(W,Hh,false);camera.aspect=W/Hh;camera.fov=W<640?62:50;camera.updateProjectionMatrix();const px=Hh*renderer.getPixelRatio()/(2*Math.tan(camera.fov*Math.PI/360));SMK.mat.uniforms.uPx.value=FIRE.mat.uniforms.uPx.value=px}
 addEventListener('resize',resize);resize();

 /* ---------- input ---------- */
 const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3();
 const castAt=(sx,sy)=>{ndc.set(sx/W*2-1,-(sy/Hh)*2+1);ray.setFromCamera(ndc,camera)};
 let hinted=false;const hideToast=()=>{if(!hinted){hinted=true;$('#toast').style.opacity=0}};
 const ptrs=new Map();let downAt=null,pinch=0;
 cv.addEventListener('pointerdown',e=>{sfx.ambient(true);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});downAt={x:e.clientX,y:e.clientY,t:performance.now()};if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y)}});
 cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});if(ptrs.size===2){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)cam.zoom=clamp(cam.zoom*pinch/d,.55,1.8);pinch=d;downAt=null}});
 const up=e=>{const tap=downAt&&ptrs.size===1&&Math.hypot(e.clientX-downAt.x,e.clientY-downAt.y)<12;ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=0;if(tap)onTap(e.clientX,e.clientY);if(!ptrs.size)downAt=null};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);downAt=null});
 cv.addEventListener('wheel',e=>{e.preventDefault();cam.zoom=clamp(cam.zoom*(1+Math.sign(e.deltaY)*.08),.55,1.8)},{passive:false});
 function onTap(sx,sy){if(ship.sunk||intro||voyage)return;hideToast();castAt(sx,sy);
  let best=null,bd=6;for(const is of ISL)for(const d of is.def){if(d.hp<=0)continue;v3.set(d.x,d.y+2,d.z);const dd=ray.ray.distanceToPoint(v3)/Math.max(1,ray.ray.origin.distanceTo(v3)/120);if(dd<bd){bd=dd;best=d}}
  if(best)return targetGuard(best);
  const hits=ray.intersectObjects(islandMeshes,false);
  if(hits.length&&hits[0].point.y>.1){const is=hits[0].object.userData.is;if(ISL.includes(is))return tapIsland(is,hits[0].point);
   if(ray.ray.intersectPlane(plane,hit)){}return}
  if(ray.ray.intersectPlane(plane,hit)){ship.target={x:hit.x,z:hit.z};ship.queue=null;ship.dock=null;if(ship.sail===0)setSail(2,true)}}
 function targetGuard(d){if(ship.sunk||intro||d.hp<=0)return;hideToast();ship.queue={x:d.x,y:d.y+1,z:d.z,is:d.is,d};ship.dock=null;approach(d.is,d.x,d.z)}
 function approach(is,tx,tz){const dist=Math.hypot(ship.x-tx,ship.z-tz);if(dist<=RANGE){ship.target=null;return}
  let ux=ship.x-tx,uz=ship.z-tz,l=Math.hypot(ux,uz)||1;ux/=l;uz/=l;let ax=tx+ux*RANGE*.78,az=tz+uz*RANGE*.78;
  for(let k=0;k<30&&Hall(ax,az)>-6;k++){ax+=ux*6;az+=uz*6}ship.target={x:ax,z:az};if(ship.sail===0)setSail(2,true)}
 function tapIsland(is,p){hideToast();if(ship.sunk||intro||voyage)return;
  if(is.won){const a=Math.atan2(ship.z-is.z,ship.x-is.x);let r=is.R*.8;for(let k=0;k<60&&H(is,is.x+Math.cos(a)*r,is.z+Math.sin(a)*r)>-6;k++)r+=4;ship.target={x:is.x+Math.cos(a)*(r+8),z:is.z+Math.sin(a)*(r+8)};ship.dock=is;ship.queue=null;if(ship.sail===0)setSail(2,true);return}
  let best=null,bd=1e9;const ref=p||{x:ship.x,z:ship.z};for(const d of is.def){if(d.hp<=0)continue;const dd=Math.hypot(d.x-ref.x,d.z-ref.z);if(dd<bd){bd=dd;best=d}}
  if(best)targetGuard(best)}
 const keys={};
 addEventListener('keydown',e=>{if(XP.view!=='sea'||intro)return;const k=e.key.toLowerCase();if(['1','2','3'].includes(k))setWeapon(+k-1);if(k===' '){e.preventDefault();doBoost()}
  if(k==='w'||k==='arrowup')setSail(Math.min(2,ship.sail+1));if(k==='s'||k==='arrowdown')setSail(Math.max(0,ship.sail-1));keys[k]=1;if(/^(w|a|s|d|arrow)/.test(k))hideToast()});
 addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});
 function setWeapon(i){weapon=i;$$('.arm').forEach((b,j)=>b.classList.toggle('on',j===i));sfx.tick&&sfx.tick()}
 $('.arms').addEventListener('click',e=>{const b=e.target.closest('.arm');if(b)setWeapon(+b.dataset.w)});
 function setSail(n,auto){ship.sail=n;$$('.sails button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.sail===n)));if(!auto){ship.target=null;ship.dock=null}if(n===0){ship.target=null}}
 $('.sails').addEventListener('click',e=>{const b=e.target.closest('[data-sail]');if(b){setSail(+b.dataset.sail);hideToast()}});
 function doBoost(){if(ship.bcd>0||ship.sunk)return;ship.boost=2.4;ship.bcd=7;sfx.tone&&sfx.tone(160,420,.5,'sawtooth',.04)}
 // wheel
 let wheelRot=0,wheelDrag=null;const wheelEl=$('#wheel');
 const helm=$('#helm');const ang=(e)=>{const r=helm.getBoundingClientRect();return Math.atan2(e.clientY-(r.top+r.height/2),e.clientX-(r.left+r.width/2))};
 helm.addEventListener('pointerdown',e=>{e.preventDefault();helm.setPointerCapture(e.pointerId);wheelDrag={a:ang(e),r:wheelRot};hideToast();ship.target=null;ship.dock=null;if(ship.sail===0)setSail(1,true)});
 helm.addEventListener('pointermove',e=>{if(!wheelDrag)return;let d=ang(e)-wheelDrag.a;d=Math.atan2(Math.sin(d),Math.cos(d));wheelDrag.r+=d*180/Math.PI;wheelDrag.a=ang(e);wheelRot=clamp(wheelDrag.r,-150,150)});
 const wup=()=>{wheelDrag=null};helm.addEventListener('pointerup',wup);helm.addEventListener('pointercancel',wup);
 $('#findShip').onclick=()=>{if(intro)finishIntro(true);snapCam();hideToast()};
 $('#ashore').onclick=()=>{const is=nearWon();if(is)XP.travel(is.page)};
 $('#resetBtn').onclick=()=>{ISL.forEach(spawn);saveConq();ship.hp=100;$('#menu').hidden=true};
 const nearWon=()=>ISL.find(is=>is.won&&Math.hypot(ship.x-is.x,ship.z-is.z)<is.R*1.45+40);

 /* ---------- combat ---------- */
 const QUIPS=['Bonk!','Kaboom!','Splat!','Bye bye!','Oof!','Yarr!','Whoops!'];
 const sp=new THREE.Vector3();
 function fire(t){const w=WEAP[weapon];if(cool[weapon]>0)return false;cool[weapon]=w.cd;
  const lx=Math.cos(ship.a),lz=-Math.sin(ship.a);const side=((t.x-ship.x)*lx+(t.z-ship.z)*lz)>0?1:-1;
  const ports=ship.ports.filter(p=>p.side===side);
  for(let i=0;i<w.n;i++){const one=w.n===1;const tx=t.x+(one?0:rand(-w.spread,w.spread)),tz=t.z+(one?0:rand(-w.spread,w.spread));const land=islandAt(tx,tz,-1);const ty=land?Math.max(0,H(land,tx,tz)):0;
   const pt=ports[(i*3+Math.floor(Math.random()*3))%ports.length];sp.set(pt.x,pt.y,pt.z);hullG.localToWorld(sp);const d=Math.hypot(tx-sp.x,tz-sp.z);
   const m=new THREE.Mesh(ballG,weapon===2?rocketM:ballM);m.scale.setScalar(weapon===1?.6:1);scene.add(m);
   shells.push({sx:sp.x,sy:sp.y,sz:sp.z,tx,ty,tz,t:-(w.stagger||0)*i-i*.04,dur:d/w.speed+.25,h:d*.16,dmg:w.dmg,splash:w.splash,mine:true,rocket:weapon===2,m,fx:i<4?{x:sp.x,y:sp.y,z:sp.z}:null})}
  shake=Math.max(shake,.5);ship.kick=.4*side;sfx.boom(weapon===2?.55:.8,weapon===1?1.5:1);return true}
 function damageAt(x,z,dmg,splash){const is=ISL.find(i=>!i.won&&Math.hypot(x-i.x,z-i.z)<i.R*1.2);if(!is)return;
  for(const d of is.def){if(d.hp<=0)continue;const dd=Math.hypot(x-d.x,z-d.z);if(dd<splash+(d.k==='tow'?4.5:1.2)){d.hp-=dmg*(dd<splash*.5?1:.6);d.hit=.15;
   if(d.hp<=0){d.dying=.001;d.mk.remove();boomFx(d.x,d.y+1,d.z,d.k==='tow');pop(d.x,d.y+(d.k==='tow'?14:6),d.z,d.k==='tow'?'Tower down!':QUIPS[Math.random()*QUIPS.length|0]);sfx.boom(.7,.6)}}}
  if(!is.def.some(d=>d.hp>0)&&!is.won)conquer(is)}
 function conquer(is){is.won=true;saveConq();ship.queue=null;if(is.roof)is.roof.color.set(0x9a3a22);is.flag.material.color.set('#e26a1c');
  for(let i=0;i<220;i++)emit(SMK,is.x+rand(-10,10),is.P+10,is.z+rand(-10,10),{vx:rand(-22,22),vz:rand(-22,22),vy:rand(18,40),gr:-24,drag:.97,life:rand(2,3),size:rand(.9,1.5),col:['#ffc93c','#e8452c','#2f9be6','#43b84a','#ffffff','#d6457e'][i%6]});
  for(let i=0;i<6;i++)setTimeout(()=>{const x=is.x+rand(-30,30),z=is.z+rand(-30,30);for(let k=0;k<40;k++){const a=rand(0,6.28),b=rand(-1,1);emit(FIRE,x,is.P+50+i*4,z,{vx:Math.cos(a)*20*Math.sqrt(1-b*b),vz:Math.sin(a)*20*Math.sqrt(1-b*b),vy:b*20,gr:-8,drag:.95,life:1.3,size:2,col:['#ffd36b','#ff6a3c','#8fd4ff'][i%3],a:1})}sfx.boom(.3,1.8)},i*260);
  sfx.tone&&(sfx.tone(523,784,.25,'square',.06),setTimeout(()=>sfx.tone(659,1047,.45,'square',.06),220));
  const b=$('#banner');b.innerHTML=`<h2>${is.name} is yours!</h2><p>Docking at the ${is.sub} page…</p>`;b.hidden=false;
  setTimeout(()=>{b.hidden=true;XP.travel(is.page)},2200)}
 function sink(){ship.sunk=.001;ship.target=null;ship.queue=null;
  const b=$('#banner');b.innerHTML=`<h2>Abandon ship!</h2><p>Your ship went down. The guards are still hurt, so try again.</p><br><button class="btn green" id="again">Sail again</button>`;b.hidden=false;
  $('#again').onclick=()=>{b.hidden=true;Object.assign(ship,{x:START.x,z:START.z,a:Math.PI,v:0,hp:100,sunk:0});setSail(0)}}

 /* ---------- update ---------- */
 const fwd=new THREE.Vector3(),camPos=new THREE.Vector3(),camLook=new THREE.Vector3(),tmpV=new THREE.Vector3();
 function update(dt){
  time+=dt;for(let i=0;i<3;i++)cool[i]=Math.max(0,cool[i]-dt);ship.bcd=Math.max(0,ship.bcd-dt);ship.boost=Math.max(0,ship.boost-dt);
  const kx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
  if(kx){wheelRot=clamp(wheelRot+kx*160*dt,-150,150);ship.target=null;ship.dock=null}else if(!wheelDrag&&!ship.target)wheelRot*=Math.pow(.4,dt);
  if(!ship.sunk){
   const maxV=[0,11,20][ship.sail]*(ship.boost>0?1.6:1)*(voyage?2.2:1);
   let turnRate=0;
   if(ship.target){const dx=ship.target.x-ship.x,dz=ship.target.z-ship.z,d=Math.hypot(dx,dz);
    if(d<(voyage?26:10)){ship.target=null;if(!ship.queue&&!ship.dock&&!voyage)setSail(0,true)}
    else{let want=Math.atan2(dx,dz);const look=48,lxp=ship.x+Math.sin(want)*look,lzp=ship.z+Math.cos(want)*look;
     if(Hall(lxp,lzp)>-6&&!(ship.dock&&Math.hypot(ship.target.x-lxp,ship.target.z-lzp)<30)){let bestA=want,bestS=-1e9;for(const da of[-.5,.5,-1,1,-1.5,1.5,-2,2]){const aa=want+da,h=Hall(ship.x+Math.sin(aa)*look,ship.z+Math.cos(aa)*look);const s=-h*2-Math.abs(da)*3;if(h<-6&&s>bestS){bestS=s;bestA=aa}}want=bestA}
     let da=want-ship.a;da=Math.atan2(Math.sin(da),Math.cos(da));turnRate=clamp(da*1.4,-.55,.55);wheelRot=lerp(wheelRot,turnRate/.55*120,Math.min(1,dt*4))}}
   else turnRate=wheelRot/150*.55;
   const spd=ship.target?Math.min(maxV||20,Math.max(6,Math.hypot(ship.target.x-ship.x,ship.target.z-ship.z)*.25)):maxV;
   ship.v+=(spd-ship.v)*Math.min(1,dt*(spd>ship.v?.6:.7));
   ship.a+=turnRate*dt*clamp(ship.v/8,.25,1);
   const nx=ship.x+Math.sin(ship.a)*ship.v*dt,nz=ship.z+Math.cos(ship.a)*ship.v*dt;
   const fx=Math.sin(ship.a),fz=Math.cos(ship.a);
   if(Hall(nx+fx*17,nz+fz*17)>-4.5||Hall(nx,nz)>-5){ship.v*=.3;shake=Math.max(shake,.2);if(voyage)finishVoyage();if(ship.dock){const is=ship.dock;ship.dock=null;ship.target=null;XP.travel(is.page)}}else{ship.x=nx;ship.z=nz}
   ship.x=clamp(ship.x,-1400,1400);ship.z=clamp(ship.z,-1400,1400);
   if(ship.dock&&!ship.target){const is=ship.dock;ship.dock=null;XP.travel(is.page)}
   if(voyage){voyage.t+=dt;if(!ship.target||voyage.t>40)finishVoyage()}
   if(ship.queue){const q=ship.queue;if(q.is.won||(q.d&&q.d.hp<=0)){const nxt=q.is.def.find(d=>d.hp>0);ship.queue=nxt?{x:nxt.x,y:nxt.y+1,z:nxt.z,is:q.is,d:nxt}:null}
    else if(Math.hypot(ship.x-q.x,ship.z-q.z)<=RANGE){if(ship.target&&Math.hypot(ship.x-q.x,ship.z-q.z)<RANGE*.95)ship.target=null;fire(q)}}
   ship.turn=turnRate;
   // spray + wake
   const sv=ship.v/20;if(sv>.25){for(const s of[-1,1])if(Math.random()<dt*30*sv){const bx=ship.x+fx*15+fz*s*2.5,bz=ship.z+fz*15-fx*s*2.5;emit(SMK,bx,.6,bz,{vx:fz*s*rand(2,5)*sv+fx*ship.v*.5,vz:-fx*s*rand(2,5)*sv+fz*ship.v*.5,vy:rand(3,8)*sv,gr:-22,life:rand(.6,1),size:rand(1.4,2.6),col:'#ffffff',a:.85})}}
  }else{ship.sunk+=dt;if(Math.random()<dt*20)emit(SMK,ship.x+rand(-8,8),.5,ship.z+rand(-8,8),{vy:rand(2,6),life:1.5,size:3,grow:6,col:'#ffffff',a:.6})}
  updateWake(dt);
  // enemies
  let threat=false;
  for(const is of ISL)for(const d of is.def){
   if(d.dying){d.dying+=dt;if(d.k==='sol'){d.obj.rotation.x=-Math.min(1.5,d.dying*5)}else{d.obj.position.y=d.y-Math.min(9,d.dying*5);d.obj.rotation.z=Math.min(.35,d.dying)}if(d.dying>1.6&&d.obj.parent){scene.remove(d.obj)}continue}
   if(d.hp<=0)continue;d.hit=Math.max(0,d.hit-dt);d.body.material.emissive.setHex(d.hit>0?0xffffff:0);d.body.material.emissiveIntensity=d.hit>0?.7:0;
   const dd=Math.hypot(d.x-ship.x,d.z-ship.z),rg=d.k==='tow'?215:150,face=Math.atan2(ship.x-d.x,ship.z-d.z);
   if(d.k==='sol'){d.obj.rotation.y=face}else d.obj.userData.piv.rotation.y=face;
   if(dd<rg&&!ship.sunk&&!intro&&!voyage){threat=true;d.cd-=dt;if(d.cd<=0){
    if(d.k==='sol'){d.cd=rand(1.4,2.4);const sy=d.y+3.2,m=new THREE.Mesh(ballG,bulletM);m.scale.setScalar(.25);scene.add(m);const T=dd/160;bullets.push({x:d.x,y:sy,z:d.z,vx:(ship.x-d.x)/T+rand(-4,4),vy:(4-sy)/T,vz:(ship.z-d.z)/T+rand(-4,4),life:T+.1,m});emit(FIRE,d.x+Math.sin(face)*1.5,sy,d.z+Math.cos(face)*1.5,{life:.12,size:2.2,col:'#ffd36b'});emit(SMK,d.x,sy,d.z,{vy:1,life:1,size:1.5,grow:3,col:'#d8d2c8',a:.6})}
    else{d.cd=rand(2.6,3.4);const lead=1.6,tx=ship.x+Math.sin(ship.a)*ship.v*lead,tz=ship.z+Math.cos(ship.a)*ship.v*lead;const m=new THREE.Mesh(ballG,ballM);scene.add(m);const mk=new THREE.Mesh(markG,markM.clone());mk.position.set(tx,.6,tz);mk.renderOrder=3;scene.add(mk);
     const by=d.y+10;shells.push({sx:d.x+Math.sin(face)*3,sy:by,sz:d.z+Math.cos(face)*3,tx,ty:0,tz,t:0,dur:2.1,h:60,dmg:12,splash:11,mine:false,m,mk});for(let k=0;k<8;k++)emit(SMK,d.x+Math.sin(face)*4,by,d.z+Math.cos(face)*4,{vx:Math.sin(face)*rand(3,8),vz:Math.cos(face)*rand(3,8),vy:rand(1,3),life:2,size:3,grow:8,col:'#d8d2c8',a:.7});emit(FIRE,d.x+Math.sin(face)*4,by,d.z+Math.cos(face)*4,{life:.2,size:6,col:'#ffcf6b'});sfx.boom(.35,.55)}}}
   const s=toScreen(d.x,d.y+(d.k==='tow'?14:5.5),d.z);const show=s.vis&&s.x>-20&&s.x<W+20&&s.y>-20&&s.y<Hh+20&&!intro&&!voyage&&dd<430;d.mk.hidden=!show;if(show){d.mk.style.transform=`translate(${s.x}px,${s.y}px)`;d.mk.firstChild.firstChild.style.width=(100*d.hp/d.max)+'%';d.mk.classList.toggle('tgt',ship.queue&&ship.queue.d===d)}}
  if(!threat&&!ship.sunk)ship.hp=Math.min(100,ship.hp+4*dt);
  for(const b of bullets){b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.life-=dt;b.m.position.set(b.x,b.y,b.z);if(!ship.sunk&&Math.hypot(b.x-ship.x,b.z-ship.z)<9){b.life=0;ship.hp-=3;hurt(.3);emit(FIRE,b.x,4,b.z,{life:.2,size:2,col:'#ffd36b'})}if(b.life<=0)scene.remove(b.m)}
  bullets=bullets.filter(b=>b.life>0);
  for(const s of shells){s.t+=dt;if(s.t<0){s.m.visible=false;continue}
   if(s.fx){for(let k=0;k<10;k++)emit(SMK,s.fx.x,s.fx.y,s.fx.z,{vx:(s.tx-s.sx)*rand(.01,.03)+rand(-2,2),vz:(s.tz-s.sz)*rand(.01,.03)+rand(-2,2),vy:rand(0,2),drag:.93,life:rand(1.5,2.6),size:rand(3,5),grow:10,col:'#e6e0d6',a:.8});emit(FIRE,s.fx.x,s.fx.y,s.fx.z,{life:.15,size:7,col:'#ffd27a'});s.fx=null}
   s.m.visible=true;const k=Math.min(1,s.t/s.dur);s.m.position.set(lerp(s.sx,s.tx,k),lerp(s.sy,s.ty,k)+Math.sin(Math.PI*k)*s.h,lerp(s.sz,s.tz,k));
   if(s.rocket&&Math.random()<.9)emit(FIRE,s.m.position.x,s.m.position.y,s.m.position.z,{life:.4,size:2.2,col:'#ffa347',a:.8});
   if(s.mk){s.mk.scale.setScalar(s.splash*(1.6-.6*k));s.mk.material.opacity=.35+.55*k}
   if(k>=1&&!s.done){s.done=true;scene.remove(s.m);if(s.mk)scene.remove(s.mk);
    if(s.mine){if(islandAt(s.tx,s.tz,.4)){boomFx(s.tx,s.ty,s.tz,false);damageAt(s.tx,s.tz,s.dmg,s.splash)}else splashFx(s.tx,s.tz)}
    else{const fx=Math.sin(ship.a),fz=Math.cos(ship.a);const along=clamp((s.tx-ship.x)*fx+(s.tz-ship.z)*fz,-16,16);const dd=Math.hypot(s.tx-(ship.x+fx*along),s.tz-(ship.z+fz*along));
     if(!ship.sunk&&dd<s.splash*.7){ship.hp-=s.dmg;hurt(1);boomFx(ship.x+fx*along,4,ship.z+fz*along,false);pop(ship.x,30,ship.z,'-'+s.dmg,'hurt')}else splashFx(s.tx,s.tz,true)}}}
  shells=shells.filter(s=>!s.done);
  if(ship.hp<=0&&!ship.sunk){ship.hp=0;boomFx(ship.x,4,ship.z,true);sink()}
  // ship pose
  const sv=ship.v/20;ship.roll=lerp(ship.roll,-(ship.turn||0)*.18*clamp(ship.v/10,0,1),Math.min(1,dt*1.5));ship.kick=lerp(ship.kick||0,0,Math.min(1,dt*3));
  const bob=Math.sin(time*.9)*.45+Math.sin(time*1.7+1)*.2,pitch=Math.sin(time*.75)*.022+Math.sin(time*1.9)*.008*(1+sv),roll=Math.sin(time*.6+.5)*.035+ship.roll+ship.kick*.05;
  const sinkY=ship.sunk?-Math.min(30,ship.sunk*ship.sunk*2.5):0;
  shipG.position.set(ship.x,bob-.3+sinkY,ship.z);shipG.rotation.set(0,ship.a,0);hullG.rotation.set(-pitch+(ship.sunk?Math.min(.5,ship.sunk*.15):0),0,roll+(ship.sunk?Math.min(.6,ship.sunk*.2):0),'XYZ');
  if(Math.random()<dt*.8*(1+sv)&&!ship.sunk){const fx=Math.sin(ship.a),fz=Math.cos(ship.a);for(let k=0;k<14;k++)emit(SMK,ship.x+fx*16+rand(-3,3),.8,ship.z+fz*16+rand(-3,3),{vx:rand(-4,4),vz:rand(-4,4),vy:rand(5,11),gr:-26,life:1,size:rand(1.5,3),col:'#ffffff',a:.9})}
  // sails + flags
  const wind=.35+clamp(ship.v/16,0,1)*1.5;
  for(const s of sails){const p=s.geometry.attributes.position,b=s.userData.base,w=s.userData.w,h=s.userData.h;for(let i=0;i<p.count;i++){const x=b[i*3],y=b[i*3+1],u=x/(w/2),vt=Math.max(0,(h/2-y)/h);p.setX(i,x*(1+vt*.08));p.setZ(i,(1-u*u*.85)*Math.pow(Math.sin(Math.PI/2*vt),.7)*wind*(1+.06*Math.sin(time*2.6+y*.4))*2.1)}p.needsUpdate=true;s.geometry.computeVertexNormals()}
  for(const f of flags){const p=f.geometry.attributes.position,b=f.userData.base,w=f.userData.w;for(let i=0;i<p.count;i++){const x=b[i*3];p.setZ(i,Math.sin(x*1.3-time*7+b[i*3+1]*.3)*.32*x/w*2)}p.needsUpdate=true}
  // particles + world
  stepSys(SMK,dt);stepSys(FIRE,dt);
  for(const f of falls)if(Math.random()<dt*18)emit(SMK,f.x+rand(-f.w/2,f.w/2),.6,f.z+rand(-3,3),{vy:rand(2,6),vx:rand(-2,2),vz:rand(-2,2),drag:.96,life:2,size:4,grow:10,col:'#ffffff',a:.55});
  water.material.uniforms.time.value+=dt*.6;shoreMat.uniforms.uTime.value=fallMat.uniforms.uTime.value=time;
  for(const c of clouds){c.position.x+=c.userData.v*dt;if(c.position.x>4500)c.position.x=-4500}
  for(const g of gulls){const u=g.userData,a=time*u.sp+u.ph;g.position.set(u.c.x+Math.cos(a)*u.rad,u.h+Math.sin(time*.7+u.ph)*4,u.c.z+Math.sin(a)*u.rad);g.rotation.y=-a;const fl=Math.sin(time*8+u.ph)*.6;u.l.rotation.z=fl;u.r.rotation.z=-fl}
  // markers
  tgtRing.visible=!!ship.queue;if(ship.queue){tgtRing.position.set(ship.queue.x,(ship.queue.y||0)+.6,ship.queue.z);tgtRing.scale.setScalar(5+Math.sin(time*8))}
  sailRing.visible=!!ship.target&&!ship.queue&&!ship.dock;if(ship.target){sailRing.position.set(ship.target.x,.9,ship.target.z);sailRing.scale.setScalar(5+Math.sin(time*6))}
  // wheel UI
  wheelEl.style.transform=`rotate(${wheelRot}deg)`;
  // camera
  if(voyage){const fx=Math.sin(ship.a),fz=Math.cos(ship.a),t=voyage.t,th=1.9+Math.sin(t*.22)*.7,d=64+Math.sin(t*.3)*10;const cx=Math.cos(th),cz=Math.sin(th);const ox=fx*cx+fz*cz*voyage.side,oz=fz*cx-fx*cz*voyage.side;camPos.set(ship.x+ox*d,18+Math.sin(t*.4)*6,ship.z+oz*d);camLook.set(ship.x+fx*8,10,ship.z+fz*8);const k=1-Math.exp(-dt*1.6);cam.pos.lerp(camPos,k);cam.look.lerp(camLook,k)}
  else if(!intro){const fx=Math.sin(ship.a),fz=Math.cos(ship.a);const z=cam.zoom;
   const eng=ISL.filter(i=>!i.won&&i.def.some(d=>d.hp>0)).map(i=>[i,Math.hypot(ship.x-i.x,ship.z-i.z)]).find(([i,d])=>d<RANGE+i.R*.7);
   if(eng&&!ship.sunk){const is=eng[0];let ux=ship.x-is.x,uz=ship.z-is.z;const l=Math.hypot(ux,uz);ux/=l;uz/=l;const side=(fx*(-uz)+fz*ux)>0?1:-1;
    camPos.set(ship.x+ux*62*z-uz*side*26*z,30*z+10,ship.z+uz*62*z+ux*side*26*z);camLook.set(lerp(ship.x,is.x,.42),8,lerp(ship.z,is.z,.42))}
   else{camPos.set(ship.x-fx*48*z+fz*9*z,15*z+6,ship.z-fz*48*z-fx*9*z);camLook.set(ship.x+fx*16+fz*2,9,ship.z+fz*16-fx*2)}
   const k=1-Math.exp(-dt*2.2);if(cam.pos.distanceTo(camPos)>220){cam.pos.copy(camPos);cam.look.copy(camLook)}else{cam.pos.lerp(camPos,k);cam.look.lerp(camLook,Math.min(1,k*1.4))}}
  shake*=Math.pow(.03,dt);
  camera.position.copy(cam.pos).add(tmpV.set((Math.random()-.5)*shake,(Math.random()-.5)*shake,(Math.random()-.5)*shake));camera.lookAt(cam.look);
  sun.position.set(cam.look.x+sunV.x*600,sunV.y*600,cam.look.z+sunV.z*600);sun.target.position.copy(cam.look);
  // HUD
  $('#hpbar').style.width=ship.hp+'%';
  $$('.arm').forEach((b,i)=>b.querySelector('.cool').style.setProperty('--p',(cool[i]/WEAP[i].cd).toFixed(3)));
  const nw=nearWon();$('#ashore').hidden=!nw||!!ship.sunk;if(nw)$('#ashore').textContent='Go ashore: '+nw.sub;
  const ne=ISL.filter(i=>!i.won).map(i=>[i,Math.hypot(ship.x-i.x,ship.z-i.z)]).sort((a,b)=>a[1]-b[1])[0];
  const goal=ne?(ne[1]<RANGE+ne[0].R?`Fire on the ${ne[0].name} guards: ${ne[0].def.filter(d=>d.hp>0).length} left`:`Sail to ${ne[0].name} (${ne[0].sub})`):'Both islands are yours. Tap one to go ashore.';
  if($('#goal').textContent!==goal)$('#goal').textContent=goal;
  for(const is of ISL){const s=toScreen(is.x,is.P+(is.id==='teams'?52:40),is.z);const on=s.vis&&s.x>-80&&s.x<W+80&&s.y>-40&&s.y<Hh+60;
   is.sign.hidden=!on||!!intro;if(on){is.sign.style.transform=`translate(${s.x}px,${s.y}px) translate(-50%,-100%)`;const n=is.def.filter(d=>d.hp>0).length;const txt=is.won?is.sub+' · tap to go ashore':is.sub+' · '+n+' guards';const sm=is.sign.querySelector('small');if(sm.textContent!==txt)sm.textContent=txt;is.sign.classList.toggle('won',!!is.won)}
   const c=toScreen(is.x,is.P,is.z);const off=!c.vis||c.x<0||c.x>W||c.y<0||c.y>Hh;is.edge.hidden=!off||!!intro;
   if(off){let dx=c.x-W/2,dy=c.y-Hh/2;if(!c.vis){dx=-dx;dy=-dy}const a=Math.atan2(dy,dx);const ex=clamp(W/2+Math.cos(a)*W,40,W-40),ey=clamp(Hh/2+Math.sin(a)*Hh,150,Hh-170);is.edge.style.transform=`translate(${ex}px,${ey}px)`;is.edge.firstChild.style.transform=`rotate(${a}rad)`;is.edge.classList.toggle('won',!!is.won)}}
 }
 let hurtT=0;function hurt(v){hurtT=Math.min(1,hurtT+v);shake=Math.max(shake,v*.6)}
 function hurtFx(dt){hurtT=Math.max(0,hurtT-dt*1.5);$('#hurtfx').style.boxShadow=`inset 0 0 140px rgba(255,40,20,${(hurtT*.55).toFixed(2)})`}

 /* ---------- intro ---------- */
 function startIntro(skip){const el=$('#intro');
  if(skip||XP.reduced){el.hidden=true;intro=null;snapCam();return}
  el.hidden=false;
  if(!el.querySelector('i')){for(const side of['l','r']){const h=el.querySelector('.'+side);let s='';const R=rng(side==='l'?7:9);for(let i=0;i<26;i++){const sz=18+R()*22;const x=side==='l'?62+R()*20:-6+R()*20;s+=`<i style="left:${x-sz/2}vw;top:${R()*130-10}vh;width:${sz}vmax;height:${sz}vmax"></i>`}h.insertAdjacentHTML('beforeend',s)}}
  intro={go:0};const xp=$('#xp');xp.className='';el.className='';
  cam.pos.set(60,620,ship.z+120);cam.look.set(0,0,-150);
  const T=[setTimeout(()=>xp.classList.add('flash'),350),setTimeout(()=>{xp.classList.remove('flash');xp.classList.add('fade')},1900),setTimeout(()=>{el.classList.add('open');intro.go=performance.now();intro.p0=cam.pos.clone();intro.l0=cam.look.clone();sfx.whoosh&&sfx.whoosh()},2200),setTimeout(()=>finishIntro(false),6200)];
  const skipIt=()=>{T.forEach(clearTimeout);finishIntro(true)};el.onclick=skipIt;addEventListener('keydown',function k(){removeEventListener('keydown',k);if(intro)skipIt()})}
 function chaseTarget(){const fx=Math.sin(ship.a),fz=Math.cos(ship.a),z=cam.zoom;camPos.set(ship.x-fx*48*z+fz*9*z,15*z+6,ship.z-fz*48*z-fx*9*z);camLook.set(ship.x+fx*16+fz*2,9,ship.z+fz*16-fx*2)}
 function snapCam(){chaseTarget();cam.pos.copy(camPos);cam.look.copy(camLook)}
 function finishIntro(fast){const el=$('#intro');if(fast){el.hidden=true;snapCam()}else{setTimeout(()=>el.hidden=true,400)}intro=null;setTimeout(()=>{if(!intro&&cam.pos.distanceTo(camPos)>60)snapCam()},1200);
  if(!hinted){const t=$('#toast');t.style.opacity=1;setTimeout(()=>{if(!hinted)t.style.opacity=0},8000)}}
 function introCam(){if(!intro||!intro.go)return;const k=clamp((performance.now()-intro.go)/3800,0,1),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;chaseTarget();
  cam.pos.lerpVectors(intro.p0,camPos,e);cam.pos.y+=Math.sin(Math.PI*e)*40;cam.look.lerpVectors(intro.l0,camLook,e)}

 /* ---------- loop ---------- */
 snapCam();
 function loop(t){if(!running)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;introCam();update(dt);hurtFx(dt);renderer.render(scene,camera);requestAnimationFrame(loop)}
 XP.progress(100);
 const coastAt=(is,a)=>is.coast[Math.round((((a%(2*Math.PI))+2*Math.PI)%(2*Math.PI))/(2*Math.PI)*160)%160];
 function deep(cx,cz,ux,uz,r){let x=cx+ux*r,z=cz+uz*r;for(let k=0;k<60&&Hall(x,z)>-7;k++){r+=4;x=cx+ux*r;z=cz+uz*r}return{x,z}}
 function voyageTo(fromId,toId,done){
  const A=ISL.find(i=>i.id===fromId),B=ISL.find(i=>i.id===toId);if(!A||!B){done();return}
  if(intro){const el=$('#intro');el.hidden=true;intro=null}
  const ang=Math.atan2(B.z-A.z,B.x-A.x),ux=Math.cos(ang),uz=Math.sin(ang);
  const s0=deep(A.x,A.z,ux,uz,coastAt(A,ang)+30),s1=deep(B.x,B.z,-ux,-uz,coastAt(B,ang+Math.PI)+38);
  Object.assign(ship,{x:s0.x,z:s0.z,a:Math.atan2(s1.x-s0.x,s1.z-s0.z),v:14,sunk:0,hp:100,queue:null,dock:null,target:{x:s1.x,z:s1.z},boost:0});setSail(2,true);
  hist.length=0;shells.forEach(s=>{scene.remove(s.m);s.mk&&scene.remove(s.mk)});shells=[];bullets.forEach(b=>scene.remove(b.m));bullets=[];
  voyage={done,to:B,t:0,side:Math.random()<.5?1:-1};
  const fx=Math.sin(ship.a),fz=Math.cos(ship.a);cam.pos.set(ship.x-fx*20+fz*70*voyage.side,24,ship.z-fz*20-fx*70*voyage.side);cam.look.set(ship.x,10,ship.z);
  $('#sea').classList.add('voy');$('#voyTo').textContent=B.name+' · '+B.sub;$('#voyBar').hidden=false;$('#banner').hidden=true;$('#toast').style.opacity=0}
 function finishVoyage(){if(!voyage)return;const v=voyage;voyage=null;$('#sea').classList.remove('voy');$('#voyBar').hidden=true;setSail(0,true);ship.target=null;v.done()}
 $('#voySkip').onclick=()=>finishVoyage();
 const api={livery:applyLivery,voyage:voyageTo,pause(){running=false},resume(){if(running)return;running=true;last=performance.now();requestAnimationFrame(loop)},intro:startIntro};
 return api;
}
init().then(g=>XP.ready(g)).catch(e=>{console.error(e);XP.fail()});

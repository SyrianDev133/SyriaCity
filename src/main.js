import './style.css';

import * as THREE from 'three';

const mount = document.getElementById('game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9eb4c2);
scene.fog = new THREE.Fog(0x9eb4c2, 45, 180);

const camera = new THREE.PerspectiveCamera( sixty(), innerWidth/innerHeight, 0.1, 260 );
function sixty(){ return 62; }
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdcecff, 0x59604f, 2.0));
const sun = new THREE.DirectionalLight(0xffe3bd, 2.2);
sun.position.set(-35, 65, 25); sun.castShadow = true;
sun.shadow.mapSize.set(1024,1024); sun.shadow.camera.left=-80; sun.shadow.camera.right=80; sun.shadow.camera.top=80; sun.shadow.camera.bottom=-80;
scene.add(sun);

const mat = (color, roughness=0.85)=>new THREE.MeshStandardMaterial({color, roughness});
const groundMat=mat(0x68776b), roadMat=mat(0x252b30), lineMat=mat(0xc9c3a9), sidewalkMat=mat(0x9b9b91);
const world = new THREE.Group(); scene.add(world);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(220,220), groundMat);
ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; world.add(ground);

function box(parent,x,y,z,w,h,d,material,shadow=true){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material); m.position.set(x,y,z);
 m.castShadow=shadow; m.receiveShadow=true; parent.add(m); return m;
}
// Main roads and cross streets
for(let k=-2;k<=2;k++){
 const p=k*34;
 const road1=new THREE.Mesh(new THREE.PlaneGeometry(13,220),roadMat); road1.rotation.x=-Math.PI/2; road1.position.set(p,0.012,0); world.add(road1);
 const road2=new THREE.Mesh(new THREE.PlaneGeometry(220,13),roadMat); road2.rotation.x=-Math.PI/2; road2.position.set(0,0.014,p); world.add(road2);
 for(let t=-90;t<=90;t+=10){
  box(world,p-0.18,0.025,t,0.12,0.025,4,lineMat,false);
  box(world,t,0.027,p+0.18,4,0.025,0.12,lineMat,false);
 }
 // sidewalks
 box(world,p-7.5,0.12,0,1,0.24,220,sidewalkMat,false); box(world,p+7.5,0.12,0,1,0.24,220,sidewalkMat,false);
 box(world,0,0.12,p-7.5,220,0.24,1,sidewalkMat,false); box(world,0,0.12,p+7.5,220,0.24,1,sidewalkMat,false);
}
// Procedural neighborhoods
const buildingMats=[0xb9a68c,0x9dabae,0xc5bca9,0x777e82,0xd1c4a9,0x8e9b91].map(c=>mat(c));
const windowMat=mat(0x344c5c,0.42), roofMat=mat(0x5a5550);
for(let x=-85;x<=85;x+=17){
 for(let z=-85;z<=85;z+=17){
  if(Math.abs(x%34)<8 || Math.abs(z%34)<8) continue;
  const w=8+Math.random()*4, d=8+Math.random()*4, h=7+Math.random()*20;
  const bmat=buildingMats[Math.floor(Math.random()*buildingMats.length)];
  box(world,x,h/2,z,w,h,d,bmat);
  box(world,x,h+0.12,z,w+0.25,0.25,d+0.25,roofMat);
  const rows=Math.max(2,Math.floor(h/3));
  for(let r=0;r<rows;r++){
   for(let c=0;c<3;c++){
    const wx=x-w/2+(c+0.7)*(w/3.3), wy=2+r*2.7;
    if(wy<h-1) box(world,wx,wy,z-d/2-0.015,0.9,1.15,0.04,windowMat,false);
   }
  }
 }
}
// Street lamps
for(let i=-5;i<=5;i++){
 for(const axis of [0,1]){
  const x=axis===0?i*17:9, z=axis===0?9:i*17;
  const pole=box(world,x,3.2,z,0.13,6.4,0.13,mat(0x343b40),false);
  box(world,x+0.65,6.15,z,1.4,0.12,0.12,mat(0x343b40),false);
  const bulb=new THREE.PointLight(0xffdfa0,0.18,9); bulb.position.set(x+1.1,5.9,z); scene.add(bulb);
 }
}

// Player model
const player=new THREE.Group(); scene.add(player);
const skin=mat(0xb98562), jacket=mat(0x202a2d), pants=mat(0x353c3d), black=mat(0x15191b);
const torso= new THREE.Mesh(new THREE.CapsuleGeometry(0.48,0.75,4,8),jacket); torso.position.y=1.35; torso.castShadow=true; player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(0.31,12,10),skin); head.position.y=2.15; head.castShadow=true; player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(0.32,12,8,0,Math.PI*2,0,Math.PI/2),black); hair.position.y=2.29; player.add(hair);
for(const s of [-1,1]){
 const leg=new THREE.Mesh(new THREE.CapsuleGeometry(0.19,0.55,3,6),pants); leg.position.set(s*0.23,0.52,0); leg.castShadow=true; player.add(leg);
 const arm=new THREE.Mesh(new THREE.CapsuleGeometry(0.14,0.58,3,6),jacket); arm.position.set(s*0.58,1.4,0); arm.rotation.z=s*0.12; player.add(arm);
}
player.position.set(0,0,4);

// Cars
function makeCar(color=0x9e2525, police=false){
 const g=new THREE.Group();
 const body=mat(color,0.48), glass=mat(0x273b49,0.25), tire=mat(0x17191b);
 box(g,0,0.65,0,2.1,0.65,4.2,body);
 box(g,0,1.18,-0.15,1.72,0.72,2.15,glass);
 for(const x of [-0.95,0.95]) for(const z of [-1.35,1.35]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,0.22,12),tire); wheel.rotation.z=Math.PI/2; wheel.position.set(x,0.43,z); wheel.castShadow=true; g.add(wheel);
 }
 if(police){
  box(g,0,1.62,0,0.85,0.13,0.35,mat(0x222222));
  const red=new THREE.PointLight(0xff2020,1.4,8); red.position.set(-0.3,1.8,0); g.add(red);
  const blue=new THREE.PointLight(0x206bff,1.4,8); blue.position.set(0.3,1.8,0); g.add(blue);
 }
 g.userData.speed=0; return g;
}
const car=makeCar(0x9d2925); car.position.set(5,0,7); scene.add(car);
const parked=[];
for(let i=0;i<7;i++){const c=makeCar([0x263e55,0xb7b9b5,0x263329,0x9b792e][i%4]); c.position.set(-10+i*3.1,0,-12-(i%2)*2); c.rotation.y=Math.PI/2; scene.add(c); parked.push(c);}
const police=makeCar(0xe4e7e8,true); police.position.set(35,0,35); scene.add(police);

// Mission marker
const marker=new THREE.Group(); scene.add(marker); marker.position.set(0,0, -13);
const ring=new THREE.Mesh(new THREE.TorusGeometry(2.1,0.16,8,32),mat(0xffc34d,0.35)); ring.rotation.x=Math.PI/2; ring.position.y=0.18; marker.add(ring);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.6,4.5,12,1,true),new THREE.MeshBasicMaterial({color:0xffc34d,transparent:true,opacity:0.22,side:THREE.DoubleSide})); beam.position.y=2.3; marker.add(beam);

let inCar=false, health=100, cash=250, wanted=0, mission=0, joyX=0, joyY=0, cameraDrag=0, speed=0, toastTimer=0;
const title=document.getElementById('missionTitle'), desc=document.getElementById('missionText');
const toast=document.getElementById('toast');
function say(s){toast.textContent=s; toast.classList.add('show'); toastTimer=2.5;}
function updateHud(){
 document.getElementById('health').textContent=health;
 document.getElementById('cash').textContent=cash;
 document.getElementById('wanted').textContent='★'.repeat(wanted)+'☆'.repeat(5-wanted);
}
const missions=[
 ["بداية الطريق","توجّه إلى العلامة الذهبية لبدء أول مهمة."],
 ["استعادة المركبة","اركب السيارة الحمراء المتوقفة قربك."],
 ["توصيل سريع","قد السيارة إلى نقطة التسليم في الحي الشرقي."],
 ["مطاردة الشرطة","اهرب من سيارة الشرطة وابتعد عنها."]
];
function setMission(n){mission=n; title.textContent=missions[n][0]; desc.textContent=missions[n][1];}
setMission(0);

function nearestCar(){
 let best=null, dist=999;
 for(const c of [car,...parked]){const d=c.position.distanceTo(player.position);if(d<dist){dist=d;best=c;}}
 return dist<4?best:null;
}
function action(){
 if(mission===0 && player.position.distanceTo(marker.position)<4){setMission(1);say('بدأت المهمة: استعد مركبتك');return;}
 if(mission===2 && inCar && car.position.distanceTo(new THREE.Vector3(50,0,-35))<7){cash+=500;updateHud();setMission(3);wanted=2;updateHud();say('نجحت المهمة! +500$');return;}
 if(!inCar){say('اقترب من العلامة أو السيارة للتفاعل');}
}
function toggleCar(){
 if(inCar){inCar=false;player.visible=true;player.position.copy(car.position).add(new THREE.Vector3(2,0,0));say('ترجّلت من السيارة');return;}
 const c=nearestCar();
 if(c){if(c!==car){car.position.copy(c.position);car.rotation.y=c.rotation.y;} inCar=true;player.visible=false;say('أنت تقود الآن');if(mission===1){setMission(2);marker.position.set(50,0,-35);say('مهمة جديدة: أوصل السيارة إلى العلامة');}}
 else say('اقترب أكثر من سيارة');
}
document.getElementById('actionBtn').onclick=action;
document.getElementById('carBtn').onclick=toggleCar;
document.getElementById('jumpBtn').onclick=()=>{if(!inCar){player.position.y=1.2;setTimeout(()=>player.position.y=0,450);}};
const keys={};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key===' '&&!inCar)document.getElementById('jumpBtn').click();});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);

// Virtual joystick
const stick=document.getElementById('stick'), knob=document.getElementById('stickKnob');
let dragging=false, origin={x:0,y:0};
stick.addEventListener('pointerdown',e=>{dragging=true;stick.setPointerCapture(e.pointerId);const r=stick.getBoundingClientRect();origin={x:r.left+r.width/2,y:r.top+r.height/2};moveStick(e);});
stick.addEventListener('pointermove',e=>{if(dragging)moveStick(e);});
function moveStick(e){let dx=e.clientX-origin.x,dy=e.clientY-origin.y;const len=Math.hypot(dx,dy),max=42;if(len>max){dx=dx/len*max;dy=dy/len*max;}knob.style.transform=`translate(${dx}px,${dy}px)`;joyX=dx/max;joyY=dy/max;}
function endStick(){dragging=false;joyX=0;joyY=0;knob.style.transform='translate(0,0)';}
stick.addEventListener('pointerup',endStick);stick.addEventListener('pointercancel',endStick);
let lookStart=null;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.clientX>innerWidth*0.45)lookStart=e.clientX;});
renderer.domElement.addEventListener('pointermove',e=>{if(lookStart!==null){cameraDrag+=(e.clientX-lookStart)*0.006;lookStart=e.clientX;}});
renderer.domElement.addEventListener('pointerup',()=>lookStart=null);
renderer.domElement.addEventListener('pointercancel',()=>lookStart=null);

const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),0.04);
 const forward=(keys.w||keys.arrowup?-1:0)+(keys.s||keys.arrowdown?1:0)-joyY;
 const side=(keys.d||keys.arrowright?1:0)+(keys.a||keys.arrowleft?-1:0)+joyX;
 const turn=(keys.a||keys.arrowleft?-1:0)+(keys.d||keys.arrowright?1:0);
 if(inCar){
  speed += forward*dt*12; speed*=0.985; speed=THREE.MathUtils.clamp(speed,-8,22);
  car.rotation.y -= turn*dt*1.35*(0.35+Math.abs(speed)/12);
  const dir=new THREE.Vector3(Math.sin(car.rotation.y),0,Math.cos(car.rotation.y));
  car.position.addScaledVector(dir,-speed*dt);
  car.position.x=THREE.MathUtils.clamp(car.position.x,-103,103);car.position.z=THREE.MathUtils.clamp(car.position.z,-103,103);
  player.position.copy(car.position);
 }else{
  const moving=Math.hypot(forward,side)>0.08;
  if(moving){
   const angle=cameraDrag;
   const f=new THREE.Vector3(Math.sin(angle),0,Math.cos(angle));
   const r=new THREE.Vector3(Math.cos(angle),0,-Math.sin(angle));
   const v=f.multiplyScalar(-forward).add(r.multiplyScalar(side)).normalize();
   player.position.addScaledVector(v,dt*7);
   player.rotation.y=Math.atan2(v.x,v.z);
  }
 }
 // Police pursuit after mission begins
 if(wanted>0){
  const target=inCar?car.position:player.position;
  const dir=target.clone().sub(police.position);dir.y=0;
  if(dir.length()>4){dir.normalize();police.position.addScaledVector(dir,dt*(3.5+wanted));police.rotation.y=Math.atan2(dir.x,dir.z);}
  if(police.position.distanceTo(target)<2.7){health=Math.max(0,health-2);updateHud();if(health===0){health=100;wanted=0;cash=Math.max(0,cash-100);player.position.set(0,0,4);car.position.set(5,0,7);inCar=false;player.visible=true;updateHud();say('تم القبض عليك! خسرت 100$');}}
 }
 marker.rotation.y+=dt*0.45; marker.position.y=0.15+Math.sin(performance.now()*0.002)*0.12;
 if(mission===2 && inCar){const dest=new THREE.Vector3(50,0,-35);if(car.position.distanceTo(dest)<8){cash+=500;updateHud();setMission(3);wanted=2;updateHud();say('نجحت المهمة! الشرطة تلاحقك');}}
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)toast.classList.remove('show');}
 const targetPos=inCar?car.position:player.position;
 const yaw=cameraDrag+(inCar?car.rotation.y:0);
 const desired=new THREE.Vector3(targetPos.x+Math.sin(yaw)*8, targetPos.y+5.4, targetPos.z+Math.cos(yaw)*8);
 camera.position.lerp(desired,1-Math.pow(0.001,dt));
 camera.lookAt(targetPos.x,targetPos.y+1.25,targetPos.z);
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));});

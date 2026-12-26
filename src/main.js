import * as THREE from 'three';
import './style.css';

const canvas=document.querySelector('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x101820);
scene.fog=new THREE.Fog(0x101820,18,42);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,100);
camera.position.set(0,13,15);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
scene.add(new THREE.HemisphereLight(0xb8d8ff,0x25202a,2));
const sun=new THREE.DirectionalLight(0xffd5a0,2.5);sun.position.set(-5,12,7);sun.castShadow=true;scene.add(sun);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(38,38),new THREE.MeshStandardMaterial({color:0x303b3c,roughness:1}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const grid=new THREE.GridHelper(38,38,0x59615b,0x414b49);grid.position.y=.015;scene.add(grid);
const arena=new THREE.Mesh(new THREE.CylinderGeometry(11,11,.5,48),new THREE.MeshStandardMaterial({color:0x252d31,roughness:.9}));arena.position.y=-.28;arena.receiveShadow=true;scene.add(arena);
for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.35,.5,2.4,8),new THREE.MeshStandardMaterial({color:0x55504a}));pillar.position.set(Math.cos(a)*10,1.1,Math.sin(a)*10);pillar.castShadow=true;scene.add(pillar)}
const heroes=[{name:'SAMURAI',color:0xc94b3d,skill:'Balanced fighter',damage:2,range:2.45,cooldown:.55},{name:'PALE HERON',color:0xd9dedb,skill:'Swift fighter',damage:1,range:3.25,cooldown:.32},{name:'SASUKE',color:0x526bbd,skill:'Power fighter',damage:3,range:2.15,cooldown:.8}];
let selected=0,player,enemies=[],health=100,wave=1,kills=0,playing=false,attackCooldown=0,hitFlash=0;
const heroBox=document.querySelector('#heroes');
heroes.forEach((h,i)=>{const b=document.createElement('button');b.className='hero'+(i===0?' selected':'');b.innerHTML=h.name+'<small>'+h.skill+'</small>';b.onclick=()=>{selected=i;[...heroBox.children].forEach((x,j)=>x.classList.toggle('selected',j===i))};heroBox.append(b)});
function warrior(color){const g=new THREE.Group();const mat=new THREE.MeshStandardMaterial({color,roughness:.65});const dark=new THREE.MeshStandardMaterial({color:0x20232b});const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.85,5,8),mat);body.position.y=1;body.castShadow=true;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.29,12,10),new THREE.MeshStandardMaterial({color:0xd6b49a}));head.position.y=1.75;head.castShadow=true;g.add(head);const blade=new THREE.Mesh(new THREE.BoxGeometry(.09,.08,1.25),new THREE.MeshStandardMaterial({color:0xd9e0e6,metalness:.8,roughness:.2}));blade.position.set(.48,1.05,.35);blade.rotation.x=-.2;g.add(blade);const belt=new THREE.Mesh(new THREE.BoxGeometry(.78,.13,.5),dark);belt.position.y=.72;g.add(belt);return g}
function spawnPlayer(){if(player)scene.remove(player);player=warrior(heroes[selected].color);player.position.set(0,0,3);scene.add(player)}
function spawnEnemies(){enemies.forEach(e=>scene.remove(e.mesh));enemies=[];const count=Math.min(2+wave,8);for(let i=0;i<count;i++){const mesh=warrior(0x777d83);const a=i/count*Math.PI*2;mesh.position.set(Math.cos(a)*(5+Math.random()*2),0,Math.sin(a)*(5+Math.random()*2));scene.add(mesh);enemies.push({mesh,hp:2,speed:1.1+wave*.08,stun:0})}document.querySelector('#wave').textContent=wave}
function start(){document.querySelector('#menu').classList.add('hidden');document.querySelector('#result').classList.add('hidden');document.querySelector('#hud').classList.remove('hidden');health=100;wave=1;kills=0;playing=true;document.querySelector('#kills').textContent='0';document.querySelector('#healthFill').style.width='100%';document.querySelector('#heroName').textContent=heroes[selected].name;document.querySelector('#message').textContent='Defeat every enemy!';spawnPlayer();spawnEnemies()}
document.querySelector('#start').onclick=start;document.querySelector('#again').onclick=start;
const held={forward:false,back:false,left:false,right:false};
document.querySelectorAll('[data-move]').forEach(b=>{const k=b.dataset.move;b.addEventListener('pointerdown',e=>{e.preventDefault();held[k]=true;b.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>held[k]=false))});
addEventListener('keydown',e=>{const map={w:'forward',ArrowUp:'forward',s:'back',ArrowDown:'back',a:'left',ArrowLeft:'left',d:'right',ArrowRight:'right'};if(map[e.key])held[map[e.key]]=true;if(e.key===' ' )doAttack()});
addEventListener('keyup',e=>{const map={w:'forward',ArrowUp:'forward',s:'back',ArrowDown:'back',a:'left',ArrowLeft:'left',d:'right',ArrowRight:'right'};if(map[e.key])held[map[e.key]]=false});
document.querySelector('#attack').addEventListener('pointerdown',e=>{e.preventDefault();doAttack()});
function doAttack(){if(!playing||attackCooldown>0)return;attackCooldown=heroes[selected].cooldown;player.rotation.y+=.15;let hits=0;for(const e of enemies){if(e.mesh.position.distanceTo(player.position)<heroes[selected].range){e.hp-=heroes[selected].damage;e.stun=.35;e.mesh.rotation.z=.18;hits++;if(e.hp<=0){scene.remove(e.mesh);e.dead=true;kills++;document.querySelector('#kills').textContent=kills}}}enemies=enemies.filter(e=>!e.dead);document.querySelector('#message').textContent=hits?'Direct hit!':'Swing!';if(!enemies.length){if(wave>=5){document.querySelector('#message').textContent='Arena conquered!';setTimeout(()=>{if(playing)finish(true)},700)}else{wave++;document.querySelector('#message').textContent='Wave '+wave+' incoming!';setTimeout(()=>{if(playing)spawnEnemies()},900)}}}
function finish(win){playing=false;document.querySelector('#hud').classList.add('hidden');document.querySelector('#result').classList.remove('hidden');document.querySelector('#resultTitle').textContent=win?'VICTORY':'DEFEATED';document.querySelector('#resultText').textContent=win?'You survived the arena.':'The arena awaits your return.'}
const clock=new THREE.Clock();
function update(dt){if(!playing)return;attackCooldown=Math.max(0,attackCooldown-dt);const dir=new THREE.Vector3((held.right?1:0)-(held.left?1:0),0,(held.back?1:0)-(held.forward?1:0));if(dir.lengthSq()){dir.normalize();player.position.addScaledVector(dir,dt*4);player.rotation.y=Math.atan2(dir.x,dir.z)}player.position.x=THREE.MathUtils.clamp(player.position.x,-9,9);player.position.z=THREE.MathUtils.clamp(player.position.z,-9,9);
for(const e of enemies){if(e.stun>0){e.stun-=dt;continue}const d=new THREE.Vector3().subVectors(player.position,e.mesh.position);const dist=d.length();if(dist>1.35){d.normalize();e.mesh.position.addScaledVector(d,dt*e.speed);e.mesh.rotation.y=Math.atan2(d.x,d.z)}else{e.cool=(e.cool||0)-dt;if(e.cool<=0){health=Math.max(0,health-8);e.cool=1.1;document.querySelector('#healthFill').style.width=health+'%';document.querySelector('#message').textContent='You are under attack!';if(!health)finish(false)}}}
const target=new THREE.Vector3(player.position.x,0,player.position.z+7);camera.position.x=THREE.MathUtils.lerp(camera.position.x,player.position.x*.45,.04);camera.position.z=THREE.MathUtils.lerp(camera.position.z,player.position.z+15,.04);camera.lookAt(target)}
function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);update(dt);renderer.render(scene,camera)}loop();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});

if ('serviceWorker' in navigator) { window.addEventListener('load', () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, {scope: import.meta.env.BASE_URL}).catch(() => {})); }

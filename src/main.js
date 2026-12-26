import * as THREE from 'three';
import './style.css';

const comboBadge=document.createElement('div');comboBadge.id='comboBadge';comboBadge.textContent='COMBO x2';Object.assign(comboBadge.style,{position:'fixed',top:'19%',left:'50%',transform:'translate(-50%,-10px) scale(.8)',padding:'10px 22px',background:'linear-gradient(90deg,#71231d,#d58a25)',border:'2px solid #ffd17a',borderRadius:'12px',color:'#fff4d4',font:'900 28px system-ui',letterSpacing:'.08em',textShadow:'0 2px 8px #000',boxShadow:'0 8px 28px #0009',zIndex:'5',opacity:'0',pointerEvents:'none',transition:'opacity .16s,transform .16s'});document.body.append(comboBadge);
let audioEnabled=true,audioContext=null;
function playTone(frequency,duration=.09,type='sine',volume=.035){
  if(!audioEnabled)return;
  try{
    audioContext??=new (window.AudioContext||window.webkitAudioContext)();
    if(audioContext.state==='suspended')audioContext.resume();
    const oscillator=audioContext.createOscillator(),gain=audioContext.createGain();
    oscillator.type=type;oscillator.frequency.setValueAtTime(frequency,audioContext.currentTime);
    gain.gain.setValueAtTime(volume,audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+duration);
    oscillator.connect(gain);gain.connect(audioContext.destination);
    oscillator.start();oscillator.stop(audioContext.currentTime+duration);
  }catch{}
}
function playCue(kind){
  const cues={attack:[[260,.07,'triangle'],[390,.06,'triangle']],special:[[330,.1,'sine'],[495,.12,'sine'],[660,.16,'sine']],pickup:[[520,.09,'sine'],[780,.13,'sine']],hit:[[145,.12,'sawtooth']],dodge:[[440,.06,'triangle'],[620,.08,'triangle']],win:[[523,.12,'sine'],[659,.12,'sine'],[784,.2,'sine']],lose:[[220,.18,'sine'],[165,.25,'sine']]};
  (cues[kind]||[]).forEach((cue,i)=>setTimeout(()=>playTone(cue[0],cue[1],cue[2]),i*85));
}
const soundButton=document.querySelector('#sound');
soundButton.addEventListener('click',()=>{audioEnabled=!audioEnabled;soundButton.textContent=audioEnabled?'♪ SOUND ON':'♪ SOUND OFF';if(audioEnabled)playCue('pickup')});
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
const bronze=new THREE.MeshStandardMaterial({color:0x80613c,metalness:.72,roughness:.32});
const flameMat=new THREE.MeshStandardMaterial({color:0xffa43b,emissive:0xff5b16,emissiveIntensity:2.2});
const clothMats=[0x8d2928,0x253d70,0x9b7a36].map(color=>new THREE.MeshStandardMaterial({color,roughness:.9,side:THREE.DoubleSide}));
for(let i=0;i<6;i++){
  const a=i/6*Math.PI*2,x=Math.cos(a)*9.35,z=Math.sin(a)*9.35;
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.11,2.5,8),bronze);
  pole.position.set(x,1.25,z);pole.castShadow=true;scene.add(pole);
  const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.28,.18,.2,10),bronze);
  bowl.position.set(x,2.45,z);scene.add(bowl);
  const flame=new THREE.Mesh(new THREE.ConeGeometry(.16,.48,8),flameMat);
  flame.position.set(x,2.78,z);scene.add(flame);
  const glow=new THREE.Mesh(new THREE.SphereGeometry(.22,8,8),new THREE.MeshBasicMaterial({color:0xff9a35}));
  glow.position.set(x,2.72,z);scene.add(glow);
}
for(let i=0;i<3;i++){
  const a=(i/3)*Math.PI*2+.35,x=Math.cos(a)*8.8,z=Math.sin(a)*8.8;
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.065,3.4,7),bronze);
  pole.position.set(x,1.7,z);scene.add(pole);
  const banner=new THREE.Mesh(new THREE.PlaneGeometry(.95,1.55),clothMats[i]);
  banner.position.set(x,2.45,z);banner.rotation.y=-a+Math.PI/2;banner.castShadow=true;scene.add(banner);
  const emblem=new THREE.Mesh(new THREE.TorusGeometry(.2,.045,6,16),new THREE.MeshStandardMaterial({color:0xe7c47b,metalness:.45}));
  emblem.position.set(x,2.48,z+.012);emblem.rotation.y=banner.rotation.y;scene.add(emblem);
}
for(let i=0;i<18;i++){
  const a=i/18*Math.PI*2,radius=12+Math.random()*3;
  const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.35+Math.random()*.55,0),new THREE.MeshStandardMaterial({color:i%2?0x343a3a:0x49443d,roughness:1}));
  rock.position.set(Math.cos(a)*radius,.05,Math.sin(a)*radius);
  rock.rotation.set(Math.random(),Math.random(),Math.random());rock.scale.y=.55;rock.castShadow=true;scene.add(rock);
}
const heroes=[{name:'SAMURAI',color:0xc94b3d,skill:'Balanced fighter',damage:2,range:2.45,cooldown:.55},{name:'PALE HERON',color:0xd9dedb,skill:'Swift fighter',damage:1,range:3.25,cooldown:.32},{name:'SASUKE',color:0x526bbd,skill:'Power fighter',damage:3,range:2.15,cooldown:.8}];
let selected=0,player,enemies=[],particles=[],pickups=[],health=100,wave=1,kills=0,combo=0,comboTimer=0,playing=false,paused=false,attackCooldown=0,specialCooldown=0,dodgeCooldown=0,dodgeTime=0,dodgeX=0,dodgeZ=0,waveTimer=0;
const heroBox=document.querySelector('#heroes');
heroes.forEach((h,i)=>{const b=document.createElement('button');b.className='hero'+(i===0?' selected':'');b.innerHTML=h.name+'<small>'+h.skill+'</small>';b.onclick=()=>{selected=i;[...heroBox.children].forEach((x,j)=>x.classList.toggle('selected',j===i))};heroBox.append(b)});
function warrior(color){
  const g=new THREE.Group();
  const mat=new THREE.MeshStandardMaterial({color,roughness:.58,metalness:.12});
  const dark=new THREE.MeshStandardMaterial({color:0x20232b,roughness:.8});
  const metal=new THREE.MeshStandardMaterial({color:0xaeb8c2,metalness:.78,roughness:.24});
  const skin=new THREE.MeshStandardMaterial({color:0xd6b49a,roughness:.85});
  const add=(geometry,material,x,y,z,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;g.add(m);return m};
  add(new THREE.CapsuleGeometry(.42,.85,5,8),mat,0,1,0);
  add(new THREE.SphereGeometry(.29,12,10),skin,0,1.75,0);
  // Samurai-style helmet, brow guard and crest.
  add(new THREE.SphereGeometry(.34,12,8,0,Math.PI*2,0,Math.PI*.55),dark,0,1.91,0);
  add(new THREE.BoxGeometry(.68,.09,.13),metal,0,1.78,.22);
  add(new THREE.ConeGeometry(.09,.42,6),metal,-.17,2.22,0,0,0,-.24);
  add(new THREE.ConeGeometry(.09,.42,6),metal,.17,2.22,0,0,0,.24);
  // Shoulder guards, forearms and boots add a readable silhouette.
  add(new THREE.SphereGeometry(.25,10,8),metal,-.43,1.36,0,0,0,-.25);
  add(new THREE.SphereGeometry(.25,10,8),metal,.43,1.36,0,0,.25);
  add(new THREE.CapsuleGeometry(.12,.48,4,7),dark,-.48,.88,.04,0,0,.12);
  add(new THREE.CapsuleGeometry(.12,.48,4,7),dark,.48,.88,.04,0,0,-.12);
  add(new THREE.BoxGeometry(.3,.24,.42),dark,-.2,.18,.04);
  add(new THREE.BoxGeometry(.3,.24,.42),dark,.2,.18,.04);
  add(new THREE.BoxGeometry(.8,.14,.53),dark,0,.72,0);
  add(new THREE.BoxGeometry(.16,.48,.08),mat,-.31,.52,-.28,.18,0,-.35);
  // Katana blade and handle.
  add(new THREE.BoxGeometry(.075,.07,1.18),metal,.49,1.08,.35,-.18,0,0);
  add(new THREE.CylinderGeometry(.055,.055,.34,8),dark,.49,1.08,-.29,Math.PI/2,0,0);
  add(new THREE.BoxGeometry(.2,.06,.15),metal,.49,1.08,.04);
  return g;
}
function spawnPlayer(){if(player)scene.remove(player);player=warrior(heroes[selected].color);player.position.set(0,0,3);player.userData.phase=Math.random()*Math.PI*2;player.userData.action=0;player.userData.actionType='';scene.add(player)}
function spawnEnemies(){enemies.forEach(e=>scene.remove(e.mesh));enemies=[];const bossWave=wave===5;const count=bossWave?5:Math.min(2+wave,8);for(let i=0;i<count;i++){const isBoss=bossWave&&i===0;const mesh=warrior(isBoss?0x8f2634:(wave>=3?0x9a7449:0x777d83));const a=i/count*Math.PI*2;mesh.position.set(Math.cos(a)*(isBoss?7:5+Math.random()*2),0,Math.sin(a)*(isBoss?7:5+Math.random()*2));if(isBoss)mesh.scale.setScalar(1.65);const maxHp=isBoss?14:2+Math.floor(wave/3);const hpBar=new THREE.Group();const hpBack=new THREE.Mesh(new THREE.BoxGeometry(1,.1,.08),new THREE.MeshBasicMaterial({color:0x241b1b}));const hpFill=new THREE.Mesh(new THREE.BoxGeometry(.9,.065,.09),new THREE.MeshBasicMaterial({color:isBoss?0xff5b45:0x75d36b}));hpFill.position.z=.055;hpBar.add(hpBack,hpFill);hpBar.position.y=2.35;mesh.add(hpBar);mesh.userData.phase=Math.random()*Math.PI*2;mesh.userData.action=0;mesh.userData.actionType='';scene.add(mesh);enemies.push({mesh,hp:maxHp,maxHp,hpFill,speed:isBoss?.78:1.1+wave*.08,stun:0,boss:isBoss})}document.querySelector('#wave').textContent=wave;document.querySelector('#message').textContent=bossWave?'FINAL BOSS: THE WARLORD!':'Wave '+wave+' — incoming enemies!'}
function start(){particles.forEach(p=>scene.remove(p.mesh));particles=[];pickups.forEach(p=>scene.remove(p.mesh));pickups=[];document.querySelector('#menu').classList.add('hidden');document.querySelector('#result').classList.add('hidden');document.querySelector('#hud').classList.remove('hidden');clearTimeout(waveTimer);paused=false;document.querySelector('#pausePanel').classList.add('hidden');health=100;wave=1;kills=0;combo=0;comboTimer=0;comboBadge.style.opacity='0';attackCooldown=0;specialCooldown=0;dodgeCooldown=0;dodgeTime=0;Object.keys(held).forEach(k=>held[k]=false);playing=true;document.querySelector('#special').innerHTML='SPECIAL <small>READY</small>';document.querySelector('#kills').textContent='0';document.querySelector('#healthFill').style.width='100%';document.querySelector('#heroName').textContent=heroes[selected].name;document.querySelector('#message').textContent='Defeat every enemy!';spawnPlayer();spawnEnemies()}
document.querySelector('#start').onclick=start;document.querySelector('#again').onclick=start;document.querySelector('#pause').onclick=()=>{if(!playing)return;paused=!paused;document.querySelector('#pausePanel').classList.toggle('hidden',!paused)};document.querySelector('#resume').onclick=()=>{paused=false;document.querySelector('#pausePanel').classList.add('hidden')};
const held={forward:false,back:false,left:false,right:false};
document.querySelectorAll('[data-move]').forEach(b=>{const k=b.dataset.move;b.addEventListener('pointerdown',e=>{e.preventDefault();held[k]=true;b.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>held[k]=false))});
addEventListener('keydown',e=>{const map={w:'forward',ArrowUp:'forward',s:'back',ArrowDown:'back',a:'left',ArrowLeft:'left',d:'right',ArrowRight:'right'};if(map[e.key])held[map[e.key]]=true;if(e.key===' ' )doAttack();if(e.key==='Shift')doDodge()});
addEventListener('keyup',e=>{const map={w:'forward',ArrowUp:'forward',s:'back',ArrowDown:'back',a:'left',ArrowLeft:'left',d:'right',ArrowRight:'right'};if(map[e.key])held[map[e.key]]=false});
document.querySelector('#attack').addEventListener('pointerdown',e=>{e.preventDefault();doAttack()});
document.querySelector('#special').addEventListener('pointerdown',e=>{e.preventDefault();doSpecial()});
document.querySelector('#dodge').addEventListener('pointerdown',e=>{e.preventDefault();doDodge()});
function burst(position,color){for(let i=0;i<10;i++){const mesh=new THREE.Mesh(new THREE.IcosahedronGeometry(.09+Math.random()*.07,0),new THREE.MeshBasicMaterial({color,transparent:true,opacity:1}));mesh.position.copy(position);mesh.position.y+=.8;scene.add(mesh);const a=Math.random()*Math.PI*2,speed=1.4+Math.random()*2.4;particles.push({mesh,velocity:new THREE.Vector3(Math.cos(a)*speed,1+Math.random()*2,Math.sin(a)*speed),life:.45+Math.random()*.25,maxLife:.7})}}
function dropHeal(position){if(Math.random()>.35)return;const mesh=new THREE.Mesh(new THREE.IcosahedronGeometry(.24,1),new THREE.MeshStandardMaterial({color:0x48ef9a,emissive:0x087c43,emissiveIntensity:1.8}));mesh.position.copy(position);mesh.position.y=.55;scene.add(mesh);pickups.push({mesh,life:12})}
function registerKill(){kills++;combo++;comboTimer=3.5;document.querySelector('#kills').textContent=kills;if(combo>1){comboBadge.textContent='COMBO x'+combo;comboBadge.style.opacity='1';comboBadge.style.transform='translate(-50%,0) scale(1.08)';setTimeout(()=>{comboBadge.style.transform='translate(-50%,0) scale(1)'},100)}}
function updatePickups(dt){for(let i=pickups.length-1;i>=0;i--){const p=pickups[i];p.life-=dt;p.mesh.rotation.y+=dt*2;p.mesh.position.y=.55+Math.sin(performance.now()*.004+i)*.1;if(p.mesh.position.distanceTo(player.position)<1.15){playCue('pickup');health=Math.min(100,health+18);document.querySelector('#healthFill').style.width=health+'%';document.querySelector('#message').textContent='HEALTH RESTORED +18';scene.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();pickups.splice(i,1)}else if(p.life<=0){scene.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();pickups.splice(i,1)}}}
function updateParticles(dt){for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;p.velocity.y-=5*dt;p.mesh.position.addScaledVector(p.velocity,dt);p.mesh.material.opacity=Math.max(0,p.life/p.maxLife);p.mesh.scale.setScalar(Math.max(.05,p.life/p.maxLife));if(p.life<=0){scene.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();particles.splice(i,1)}}}
function doAttack(){if(!playing||paused||attackCooldown>0)return;playCue('attack');attackCooldown=heroes[selected].cooldown;player.userData.action=.24;player.userData.actionType='attack';const slash=new THREE.Mesh(new THREE.TorusGeometry(1.05,.075,8,32,Math.PI*1.35),new THREE.MeshBasicMaterial({color:heroes[selected].color,transparent:true,opacity:.95}));slash.rotation.set(Math.PI/2,0,player.rotation.y-.65);slash.position.set(player.position.x,.95,player.position.z);scene.add(slash);slash.scale.set(.7,.7,.7);setTimeout(()=>scene.remove(slash),190);let hits=0;for(const e of enemies){if(e.mesh.position.distanceTo(player.position)<heroes[selected].range){e.hp-=heroes[selected].damage;e.mesh.position.y=.18;setTimeout(()=>{if(e.mesh.parent)e.mesh.position.y=0},110);e.hpFill.scale.x=Math.max(0,e.hp/e.maxHp);e.hpFill.position.x=-(1-e.hpFill.scale.x)*.45;e.stun=.35;e.mesh.rotation.z=.18;hits++;if(e.hp<=0){burst(e.mesh.position, e.boss?0xff654f:heroes[selected].color);dropHeal(e.mesh.position);scene.remove(e.mesh);e.dead=true;registerKill()}}}enemies=enemies.filter(e=>!e.dead);document.querySelector('#message').textContent=(hits?(enemies.some(e=>e.boss&&e.hp>0)?'The Warlord is weakened!':'Direct hit!'):'Swing!')+(combo>1?' · COMBO x'+combo:'');if(!enemies.length){if(wave>=5){document.querySelector('#message').textContent='Arena conquered!';setTimeout(()=>{if(playing)finish(true)},700)}else{wave++;document.querySelector('#message').textContent='Wave '+wave+' incoming!';waveTimer=setTimeout(()=>{if(playing)spawnEnemies()},900)}}}
function doDodge(){if(!playing||paused||dodgeCooldown>0)return;playCue('dodge');const moving=new THREE.Vector3((held.right?1:0)-(held.left?1:0),0,(held.back?1:0)-(held.forward?1:0));if(!moving.lengthSq())moving.set(0,0,-1);moving.normalize();dodgeX=moving.x;dodgeZ=moving.z;dodgeTime=.28;player.userData.action=.3;player.userData.actionType='dodge';dodgeCooldown=4;burst(player.position,0x66dfff);document.querySelector('#message').textContent='DODGE!';}
function doSpecial(){if(!playing||paused||specialCooldown>0)return;playCue('special');const hero=heroes[selected];specialCooldown=10;player.userData.action=.42;player.userData.actionType='special';const radius=selected===1?4.5:3.8;const damage=selected===2?4:2;const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,.09,8,48),new THREE.MeshBasicMaterial({color:hero.color,transparent:true,opacity:.85}));ring.rotation.x=Math.PI/2;ring.position.set(player.position.x,.12,player.position.z);scene.add(ring);setTimeout(()=>scene.remove(ring),420);let hits=0;for(const e of enemies){if(e.mesh.position.distanceTo(player.position)<=radius){e.hp-=damage;e.hpFill.scale.x=Math.max(0,e.hp/e.maxHp);e.hpFill.position.x=-(1-e.hpFill.scale.x)*.45;e.stun=1.0;hits++;if(e.hp<=0){burst(e.mesh.position, e.boss?0xff654f:hero.color);dropHeal(e.mesh.position);scene.remove(e.mesh);e.dead=true;registerKill()}}}enemies=enemies.filter(e=>!e.dead);document.querySelector('#message').textContent=(hits?'SPECIAL ATTACK!':'Special attack missed!')+(combo>1?' · COMBO x'+combo:'');if(!enemies.length&&playing){if(wave>=5){document.querySelector('#message').textContent='THE WARLORD HAS FALLEN!';setTimeout(()=>{if(playing)finish(true)},700)}else{wave++;document.querySelector('#message').textContent='Wave '+wave+' incoming!';setTimeout(()=>{if(playing)spawnEnemies()},900)}}}
function finish(win){playCue(win?'win':'lose');playing=false;paused=false;document.querySelector('#pausePanel').classList.add('hidden');clearTimeout(waveTimer);document.querySelector('#hud').classList.add('hidden');document.querySelector('#result').classList.remove('hidden');document.querySelector('#resultTitle').textContent=win?'VICTORY':'DEFEATED';let best=0;try{best=Number(localStorage.getItem('awod-best-kills')||0);if(kills>best){best=kills;localStorage.setItem('awod-best-kills',String(best))}}catch{}document.querySelector('#resultText').textContent=(win?'You conquered the arena! ':'The arena awaits your return. ')+'Kills: '+kills+' · Best: '+best;}
const clock=new THREE.Clock();
function animateWarrior(mesh,dt,moving=false){
  if(!mesh)return;
  const phase=(mesh.userData.phase||0)+dt* (moving?9:2.2);
  mesh.userData.phase=phase;
  const action=mesh.userData.action||0;
  if(action>0){
    mesh.userData.action=Math.max(0,action-dt);
    const strength=mesh.userData.actionType==='special'?.32:mesh.userData.actionType==='dodge'?.42:.28;
    const fade=Math.min(1,action/.12);
    mesh.rotation.z=Math.sin((1-action/.42)*Math.PI)*strength*fade;
    mesh.rotation.x=mesh.userData.actionType==='dodge'?.22*fade:0;
  }else{
    mesh.rotation.z=THREE.MathUtils.lerp(mesh.rotation.z,0,Math.min(1,dt*10));
    mesh.rotation.x=THREE.MathUtils.lerp(mesh.rotation.x,0,Math.min(1,dt*10));
  }
  mesh.position.y=Math.sin(phase)*(moving?.055:.025);
}
function update(dt){updateParticles(dt);if(playing&&!paused)updatePickups(dt);if(!playing||paused)return;if(comboTimer>0){comboTimer=Math.max(0,comboTimer-dt);if(comboTimer===0){combo=0;comboBadge.style.opacity='0';comboBadge.style.transform='translate(-50%,-10px) scale(.8)';}}attackCooldown=Math.max(0,attackCooldown-dt);specialCooldown=Math.max(0,specialCooldown-dt);dodgeCooldown=Math.max(0,dodgeCooldown-dt);dodgeTime=Math.max(0,dodgeTime-dt);const dodgeButton=document.querySelector('#dodge');dodgeButton.innerHTML=dodgeCooldown>0?'DODGE <small>'+Math.ceil(dodgeCooldown)+'s</small>':'DODGE <small>READY</small>';dodgeButton.disabled=dodgeCooldown>0;const specialButton=document.querySelector('#special');specialButton.innerHTML=specialCooldown>0?'SPECIAL <small>'+Math.ceil(specialCooldown)+'s</small>':'SPECIAL <small>READY</small>';specialButton.disabled=specialCooldown>0;const dir=new THREE.Vector3((held.right?1:0)-(held.left?1:0),0,(held.back?1:0)-(held.forward?1:0));if(dodgeTime>0){player.position.x+=dodgeX*dt*13;player.position.z+=dodgeZ*dt*13}else if(dir.lengthSq()){dir.normalize();player.position.addScaledVector(dir,dt*4);player.rotation.y=Math.atan2(dir.x,dir.z)}player.position.x=THREE.MathUtils.clamp(player.position.x,-9,9);player.position.z=THREE.MathUtils.clamp(player.position.z,-9,9);animateWarrior(player,dt,!!dir.lengthSq()||dodgeTime>0);
for(const e of enemies){animateWarrior(e.mesh,dt,e.mesh.position.distanceTo(player.position)>1.35);if(dodgeTime>0){if(e.windup>0){e.windup=0;e.cool=1.1;const warningBody=e.mesh.children[0];if(warningBody?.material?.emissive)warningBody.material.emissive.setHex(0x000000);document.querySelector('#message').textContent='Attack avoided!'}continue;}if(e.stun>0){e.stun-=dt;continue}const d=new THREE.Vector3().subVectors(player.position,e.mesh.position);const dist=d.length();if(dist>1.35){d.normalize();e.mesh.position.addScaledVector(d,dt*e.speed);e.mesh.rotation.y=Math.atan2(d.x,d.z)}else{e.cool=(e.cool||0)-dt;const body=e.mesh.children[0];if(e.windup>0){e.windup-=dt;if(body?.material?.emissive){body.material.emissive.setHex(0x991515);body.material.emissiveIntensity=1.1+Math.sin(performance.now()*.025)*.65;}if(e.windup<=0){e.windup=0;playCue('hit');health=Math.max(0,health-8);e.cool=1.1;document.body.classList.add('hit-flash');setTimeout(()=>document.body.classList.remove('hit-flash'),160);document.querySelector('#healthFill').style.width=health+'%';document.querySelector('#message').textContent='You are under attack!';if(!health)finish(false)}}else{if(body?.material?.emissive){body.material.emissive.setHex(0x000000);body.material.emissiveIntensity=1;}if(e.cool<=0)e.windup=.38}}}
const target=new THREE.Vector3(player.position.x,0,player.position.z+7);camera.position.x=THREE.MathUtils.lerp(camera.position.x,player.position.x*.45,.04);camera.position.z=THREE.MathUtils.lerp(camera.position.z,player.position.z+15,.04);camera.lookAt(target);for(const e of enemies){if(e.boss){e.mesh.rotation.y+=dt*.35;const pulse=1.65+Math.sin(performance.now()*.003)*.035;e.mesh.scale.setScalar(pulse)}}}
function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);update(dt);renderer.render(scene,camera)}loop();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});

if ('serviceWorker' in navigator) { window.addEventListener('load', () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, {scope: import.meta.env.BASE_URL}).catch(() => {})); }

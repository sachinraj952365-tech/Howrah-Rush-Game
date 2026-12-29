'use strict';
const $ = id => document.getElementById(id);
const canvas=$('track'), ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t, TAU=Math.PI*2;
const lane=2.94, jumpTime=.84, slideTime=.89, charge=20, closeHit=.515;
const panel=$('panel'), fill=$('power').querySelector(':scope > div > div');
const read=(k,d=0)=>{try{return Number(localStorage.getItem('howrah-rush.'+k)??d)||0}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem('howrah-rush.'+k,v)}catch{}};
let best=read('best'), bank=read('bank'), sound=read('sound',1), audioCtx, g, mode='home', then=0, lastHit=0, raf=0, pointer=null;
const motion= !matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch=()=>matchMedia('(pointer:coarse)').matches;
function unlock(){
 if(!sound)return;
 try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume()}catch{}
}
function fx(type){
 if(!sound||!audioCtx)return;
 const a=audioCtx,t=a.currentTime;
 const [wave,f1,f2,seconds,vol]=({
  coin:['sine',1180,2100,.12,.072],go:['triangle',250,600,.18,.11],jump:['sine',300,780,.22,.065],
  move:['sine',255,114,.08,.045],slide:['triangle',230,42,.28,.072],hit:['sawtooth',128,27,.35,.085],
  shield:['sine',420,1420,.36,.085],tap:['triangle',490,230,.07,.08]
 })[type];
 const o=a.createOscillator(),gain=a.createGain();
 o.type=wave;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+seconds*.81);
 gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(vol,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+seconds);
 o.connect(gain);gain.connect(a.destination);o.start(t);o.stop(t+seconds+.02)
}
function icon(id,name,label){const e=$(id); e.querySelector('use').setAttribute('href','#'+name); if(label){e.title=label;e.setAttribute('aria-label',label)}}
function soundIcon(){icon('audio',sound?'volume':'muted',sound?'Mute sound':'Enable sound')}
function setMode(next){mode=next;document.body.dataset.mode=mode;pointer=null;document.activeElement?.blur()}
function home(){
 if(g&&mode==='paused'){save();best=Math.max(best,Math.floor(g.d));bank+=g.coins}
 cancelAnimationFrame(raf);panel.close();setMode('home');$('best').textContent=best+' m';$('coins').textContent=bank;
 $('note').className='';if(g)fx('tap');g=null
}
function dialog(kind){
 const help=kind==='help',paused=kind==='paused',over=kind==='over';
 $('headline').textContent=help?'How to play':paused?'Paused':g.record?'New best!':'Run over';
 $('instructions').hidden=!help;$('results').hidden=help;$('summary').hidden=help;$('homeButton').hidden=help;$('close').hidden=over;
 if(!help){$('resultDistance').textContent=Math.floor(g.d)+' m';$('resultCoins').textContent=g.coins;$('summary').textContent='Personal best  ·  '+Math.max(best,Math.floor(g.d))+' m'}
 $('continue').querySelector('span').textContent=paused?'Resume':help?'Play':'Run again';
 icon('continue',over?'back':'triangle');panel.showModal();$('continue').focus({preventScroll:true});
}
function pause(){
 if(mode!=='run')return;
 cancelAnimationFrame(raf);setMode('paused');dialog('paused');fx('tap')
}
function resume(){
 panel.close();setMode('run');then=performance.now();fx('go');raf=requestAnimationFrame(frame)
}
function hint(msg,seconds=1.2){g.note=msg;g.noteTime=seconds}
function hud(){
 const n=Math.floor(g.d);
 if(n!==g.meters){$('meters').textContent=n+' m';g.meters=n}
 if(g.lastCoins!==g.coins){$('coins').textContent=g.coins;g.lastCoins=g.coins}
 if(g.lastPower!==g.power){fill.style.width=(100*g.power/charge)+'%';$('power').classList.toggle('charged',g.power===charge);g.lastPower=g.power}
 const text=g.noteTime>0?g.note:'';
 if(text!==$('note').textContent||!!text!==$('note').classList.contains('appear')){$('note').textContent=text;$('note').classList.toggle('appear',!!text)}
}
function save(){if(!g)return;write('bank',bank+g.coins);write('best',Math.max(best,Math.floor(g.d)))}
function finish(){
 g.record=Math.floor(g.d)>best;save();best=Math.max(best,Math.floor(g.d));bank+=g.coins;
 lastHit=performance.now();setMode('over');$('note').className='';fx('hit');dialog('over')
}
function start(){
 unlock();cancelAnimationFrame(raf);panel.close();setMode('run');fx('go');
 g={x:0,target:0,cam:0,tilt:0,t:0,d:0,v:12,phase:0,y:0,jump:0,slide:0,crouch:0,coins:0,power:0,inv:0,
    items:[],particles:[],next:151,path:1,milestone:250,note:'',noteTime:0,flash:0};
 firstRows();resize();hud();then=performance.now();raf=requestAnimationFrame(frame)
}
function add(kind,l,z,opt={}){g.items.push({kind,l,z,len:kind==='train'?10:0,...opt})}
function line(l,z,count,space=3.2,arc=0){
 for(let i=0;i<count;i++){const d=z+i*space;add('coin',l,d,{h:.87+(arc?Math.max(0,1-((d-arc)/5.7)**2)*1.67:0)})}
}
function firstRows(){
 add('train',1,19,{skin:0});line(0,6,8);add('train',-1,47,{skin:1});
 add('jump',0,42,{coach:1});line(0,36,5,3,42);line(0,55,7);
 add('slide',0,80,{coach:1});line(0,77,5,3);add('train',1,75,{skin:2});
 add('train',0,117,{skin:0,coach:1});line(1,103,12,3);
}
const speed=d=>12+11*(1-Math.exp(-d/680));
function spawn(){
 const z=g.next, diff=Math.min(1,(z-100)/700),rand=Math.random;
 let path=g.path;
 if(rand()<.62)path=path===0?(rand()<.5?1:-1):0;
 const others=[-1,0,1].filter(i=>i!==path);if(rand()<.5)others.reverse();
 const kind=rand()<.58?'train':rand()<.55?'jump':'slide';
 add(kind,others[0],z,{skin:Math.floor(rand()*3)});
 const tough=rand()<.24+diff*.46;
 if(tough)add(rand()<.5?'train':rand()<.5?'jump':'slide',others[1],z+(rand()<.4?3:0),{skin:Math.floor(rand()*3)});
 const obstacle=rand()<.28+diff*.22?(rand()<.5?'jump':'slide'):'';
 if(obstacle)add(obstacle,path,z);
 const step=3.1+diff*.62;
 line(path,z-3*step,7,step,obstacle==='jump'?z:0);
 g.path=path;
 g.next+=Math.max(36.5,speed(z)*(2.35+rand()*.36-.77*diff));
}
function control(key){
 if(mode!=='run')return;
 if(key==='left'||key==='right'){
  let next=clamp(g.target+(key==='left'?-1:1),-1,1);
  if(next!==g.target){g.target=next;fx('move')}
 }else if(key==='up'&&g.jump<=0){g.slide=0;g.jump=jumpTime;fx('jump')}
 else if(key==='down'&&g.slide<=0){g.jump=0;g.y=0;g.slide=slideTime;fx('slide')}
}
function sparks(l,h,c,num){
 if(!motion)return;
 for(let i=0;i<num;i++)g.particles.push({x:l*lane,y:h,z:.16,vx:(Math.random()-.5)*5,vy:Math.random()*4-1,vz:Math.random()*5,t:.26+Math.random()*.25,c});
}
function step(dt){
 g.t+=dt;g.v=speed(g.d);g.d+=dt*g.v;g.phase+=dt*(12.7+g.v*.31);g.noteTime-=dt;g.inv-=dt;g.flash-=dt;
 g.x+=clamp(g.target-g.x,-dt*6.5,dt*6.5);
 g.cam=mix(g.cam,g.x,dt*5.5);
 g.tilt=mix(g.tilt,clamp((g.target-g.x)*1.55,-1,1),dt*13);
 g.jump=Math.max(0,g.jump-dt);g.y=7.25*(g.jump/jumpTime)*(1-g.jump/jumpTime);
 g.slide=Math.max(0,g.slide-dt);g.crouch=mix(g.crouch,g.slide>.085?1:0,Math.min(1,dt*29));
 if(g.d>=g.milestone){hint(g.milestone+' metres!',1.24);g.milestone+=250}
 while(g.next<g.d+112)spawn();
 for(let i=g.particles.length-1;i>=0;i--){
  let p=g.particles[i];p.t-=dt;p.x+=dt*p.vx;p.y+=dt*p.vy;p.z+=dt*p.vz;p.vy-=dt*5;
  if(p.t<0)g.particles.splice(i,1)
 }
 for(let i=g.items.length-1;i>=0;i--){
  const a=g.items[i],z=a.z-g.d,dx=Math.abs(a.l-g.x);
  if(z+a.len< -4||a.done){g.items.splice(i,1);continue}
  if(a.coach&&z<g.v*(a.kind==='train'?1.28:.72)&&z>g.v*.16&&dx<.5){
   if(a.kind==='train')hint(touch()?'Swipe to change lanes':'←   Change lanes   →',.18);
   else if(a.kind==='jump'&&!g.jump)hint(touch()?'Swipe up to jump':'↑   Jump',.18);
   else if(a.kind==='slide'&&!g.slide)hint(touch()?'Swipe down to slide':'↓   Slide',.18)
  }
  if(a.kind==='coin'){
   if(dx<.48&&Math.abs(z)<.91&&Math.abs(a.h-(g.y+(g.slide?.55:1)))<1.24){
    a.done=true;g.coins++;fx('coin');sparks(a.l,a.h,'#ffe852',7);
    if(g.power<charge&&++g.power===charge){g.flash=.19;hint('Shield ready');fx('shield')}
    if(g.coins%10===0)save()
   }
  }else if(dx<closeHit&&z<.38&&z>=-a.len-.32){
   if(a.kind==='jump'&&g.y>.67||a.kind==='slide'&&g.slide>0)continue;
   if(g.inv>0){a.done=true;continue}
   if(g.power===charge){
    a.done=true;g.power=0;g.inv=1.4;hint('Shield saved you!',1);g.flash=.28;sparks(a.l,1.4,'#70ffff',25);fx('slide')
   }else return false
  }
 }
 return true
}
function frame(now){
 if(mode!=='run')return;
 let dt=clamp((now-then)/1000,0,.09);then=now;
 let alive=true;
 while(dt>0&&alive){const n=Math.min(dt,.01);alive=step(n);dt-=n}
 hud();drawScene(g);
 if(!alive){finish();return}
 raf=requestAnimationFrame(frame)
}
function primary(){if(mode==='paused')resume();else if(mode==='home'||mode==='over'&&performance.now()-lastHit>350)start()}
$('continue').onclick=primary;$('play').onclick=primary;$('pause').onclick=pause;$('homeButton').onclick=home;
$('guide').onclick=()=>{unlock();fx('tap');dialog('help')};
$('close').onclick=()=>mode==='paused'?resume():panel.close();
panel.oncancel=e=>{e.preventDefault();if(mode==='over')home();else $('close').click()};
$('audio').onclick=()=>{sound=1-sound;write('sound',sound);soundIcon();unlock();fx('tap')};
if(!document.fullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}};
document.addEventListener('fullscreenchange',()=>icon('full',document.fullscreenElement?'shrink':'expand',document.fullscreenElement?'Exit full screen':'Full screen'));
const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',Space:'up'};
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const k=e.code;
 if(e.repeat){if(keys[k])e.preventDefault();return}
 if(k==='KeyM'){e.preventDefault();$('audio').click();return}
 if(panel.open){if(k==='KeyP'&&mode==='paused')resume();else if((k==='Enter'||k==='Space')&&document.activeElement===$('continue')){e.preventDefault();primary()}return}
 if(mode==='run'){
  if(k==='Escape'||k==='KeyP'){e.preventDefault();pause()}
  else if(keys[k]){e.preventDefault();control(keys[k])}
 }else if((k==='Enter'||k==='Space')&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();primary()}
});
canvas.onpointerdown=e=>{
 if(mode!=='run'||!e.isPrimary)return;
 canvas.setPointerCapture(e.pointerId);pointer={id:e.pointerId,x:e.clientX,y:e.clientY}
};
function swipe(e,last){
 if(!pointer||pointer.id!==e.pointerId)return;
 const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y,m=Math.max(Math.abs(dx),Math.abs(dy));
 if(m>=Math.min(27,innerWidth*.055)){
  control(Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down'));
  pointer=null;
 }else if(last)control('up');
 if(last)pointer=null
}
canvas.onpointermove=e=>swipe(e,false);canvas.onpointerup=e=>swipe(e,true);canvas.onpointercancel=()=>pointer=null;
canvas.oncontextmenu=e=>e.preventDefault();
window.addEventListener('resize',()=>{if(g){resize();drawScene(g)}});
window.addEventListener('blur',()=>{if(mode==='run')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='run')pause()});
window.addEventListener('pagehide',()=>{if(mode==='run'||mode==='paused')save()});
document.fonts.load('24px Bengali','হাওড়া');
soundIcon();home();

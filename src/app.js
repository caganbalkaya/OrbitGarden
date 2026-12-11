import {Universe,WIDTH,HEIGHT,STEP,G,LIMIT,COLORS,radius} from './physics.js';
const $=id=>document.getElementById(id), canvas=$('space'),ctx=canvas.getContext('2d');
const universe=new Universe();
let paused=false,speed=1,mass=12,preset='solar',drag=null,accumulator=0,last=0,trailClock=0,colorIndex=0,noticeClock=0;
let view={scale:1,left:0,top:0,width:1200,height:800,dpr:1};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// Deterministic background; no image or font downloads.
const stars=Array.from({length:170},(_,i)=>({x:((i*7919+139)%10000)/10000,y:((i*3571+271)%10000)/10000,r:i%11===0?1.2:0.6}));
function resize(){
  const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),scale=Math.min(r.width/WIDTH,r.height/HEIGHT);
  view={width:r.width,height:r.height,scale,left:(r.width-WIDTH*scale)/2,top:(r.height-HEIGHT*scale)/2,dpr};
  canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);
}
new ResizeObserver(resize).observe(canvas);
function message(text){$('notice').textContent=text;noticeClock=4;}
function sync(){
  $('count').textContent=universe.bodies.length;$('merges').textContent=universe.merges;
  $('state').textContent=paused?'PAUSED':'RUNNING';$('pause').textContent=paused?'RESUME':'PAUSE';
  $('pause').setAttribute('aria-pressed',String(paused));
}
function setPaused(value){paused=value;accumulator=0;last=0;sync();}
function load(name){preset=name;universe.load(name);drag=null;accumulator=0;trailClock=0;setPaused(false);
  document.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.preset===name)));
  document.querySelector('.world').classList.remove('planted');message('Drag anywhere to launch a planet.');
}
document.querySelectorAll('[data-preset]').forEach(b=>b.addEventListener('click',()=>load(b.dataset.preset)));
document.querySelectorAll('[data-mass]').forEach(b=>b.addEventListener('click',()=>{
  mass=Number(b.dataset.mass);document.querySelectorAll('[data-mass]').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));
}));
$('pause').addEventListener('click',()=>setPaused(!paused));$('reset').addEventListener('click',()=>load(preset));
$('speed').addEventListener('click',()=>{speed=speed===1?2:speed===2?4:1;$('speed').textContent=`${speed}×`;});
function plant(body){
  if(!universe.add({...body,mass,color:COLORS[colorIndex++%COLORS.length]})){message(`System full. Maximum ${LIMIT} bodies; reset to make space.`);return;}
  document.querySelector('.world').classList.add('planted');message(paused?'Planet planted. Resume to set it moving.':'Planet planted.');sync();
}
$('add').addEventListener('click',()=>{
  const central=universe.bodies.find(p=>p.fixed)??{x:600,y:400,mass:0};
  const r=145+(universe.bodies.length%4)*42,a=universe.bodies.length*2.39996;
  const v=Math.sqrt(G*central.mass/r);
  plant({x:central.x+Math.cos(a)*r,y:central.y+Math.sin(a)*r,vx:Math.sin(a)*v,vy:-Math.cos(a)*v});
});
function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left-view.left)/view.scale,y:(e.clientY-r.top-view.top)/view.scale};}
function valid(p){return p.x>=0&&p.x<=WIDTH&&p.y>=0&&p.y<=HEIGHT;}
canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||drag)return;const p=point(e);if(!valid(p)){message('Launch inside the centered simulation area.');return;}
  canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,start:p,end:p};
});
canvas.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)drag.end=point(e);});
function velocity(){const dx=(drag.start.x-drag.end.x)*0.45,dy=(drag.start.y-drag.end.y)*0.45,k=Math.min(1,220/(Math.hypot(dx,dy)||1));return{x:dx*k,y:dy*k};}
canvas.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId)return;drag.end=point(e);const v=velocity();plant({x:drag.start.x,y:drag.start.y,vx:v.x,vy:v.y});drag=null;
});
canvas.addEventListener('pointercancel',()=>{drag=null;});canvas.addEventListener('lostpointercapture',()=>{drag=null;});
document.addEventListener('visibilitychange',()=>{if(document.hidden){drag=null;setPaused(true);}});
window.addEventListener('blur',()=>{drag=null;setPaused(true);});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||$('guide').open)return;
  if(e.target.closest('button,input,select,textarea,a'))return;
  if(e.code==='Space'){e.preventDefault();setPaused(!paused);}if(e.code==='KeyR')load(preset);
});
$('help').addEventListener('click',()=>{drag=null;setPaused(true);$('guide').showModal();});
$('close').addEventListener('click',()=>$('guide').close());
function draw(){
  const {dpr,width,height,scale,left,top}=view;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#090f14';ctx.fillRect(0,0,width,height);
  for(const s of stars){ctx.fillStyle=s.r>1?'#536c79':'#2e444e';ctx.fillRect(s.x*width,s.y*height,s.r,s.r);}
  ctx.save();ctx.translate(left,top);ctx.scale(scale,scale);
  // Faint reticle grounds the launch area without introducing a dashboard.
  ctx.strokeStyle='#193039';ctx.lineWidth=1/scale;ctx.beginPath();ctx.moveTo(590,400);ctx.lineTo(610,400);ctx.moveTo(600,390);ctx.lineTo(600,410);ctx.stroke();
  ctx.save();ctx.beginPath();ctx.rect(0,0,WIDTH,HEIGHT);ctx.clip();
  for(const p of universe.bodies){
    if(!reduced.matches&&p.trail.length>1){
      ctx.strokeStyle=p.color;ctx.globalAlpha=.38;ctx.lineWidth=1/scale;ctx.beginPath();p.trail.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.globalAlpha=1;
    }
    const r=radius(p.mass);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(r,2/scale),0,Math.PI*2);ctx.fill();
    if(p.fixed){ctx.strokeStyle=p.color;ctx.globalAlpha=.25;ctx.lineWidth=1/scale;ctx.beginPath();ctx.arc(p.x,p.y,r+9,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
  }
  if(drag){
    const v=velocity(),s=drag.start,ex=s.x+v.x*1.4,ey=s.y+v.y*1.4;
    ctx.strokeStyle='#e8ebe5';ctx.lineWidth=1.5/scale;ctx.setLineDash([4/scale,5/scale]);
    ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(ex,ey);ctx.stroke();ctx.setLineDash([]);
    const a=Math.atan2(v.y,v.x);ctx.beginPath();ctx.moveTo(ex-Math.cos(a-.4)*14,ey-Math.sin(a-.4)*14);ctx.lineTo(ex,ey);ctx.lineTo(ex-Math.cos(a+.4)*14,ey-Math.sin(a+.4)*14);ctx.stroke();
    ctx.strokeStyle=COLORS[colorIndex%COLORS.length];ctx.beginPath();ctx.arc(s.x,s.y,radius(mass)+5/scale,0,Math.PI*2);ctx.stroke();
  }
  ctx.restore();ctx.restore();
}
function frame(now){
  const dt=last?Math.max(0,Math.min((now-last)/1000,.05)):0;last=now;
  if(!paused){accumulator+=dt*speed;while(accumulator>=STEP){universe.step();accumulator-=STEP;trailClock+=STEP;if(trailClock>=.06){universe.recordTrails();trailClock=0;}}}
  if(noticeClock>0){noticeClock-=dt;if(noticeClock<=0)$('notice').textContent=paused?'Paused. Take your time.':'Drag back to launch. Sideways throws make orbits.';}
  sync();draw();requestAnimationFrame(frame);
}
resize();sync();requestAnimationFrame(frame);

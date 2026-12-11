import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Universe,G,STEP,LIMIT} from '../src/physics.js';
test('each preset starts finite and within the world',()=>{
  for(const name of ['solar','binary','swarm','empty']){const u=new Universe();u.load(name);for(const p of u.bodies)assert.ok([p.x,p.y,p.vx,p.vy].every(Number.isFinite));assert.equal(u.elapsed,0);}
});
test('invalid input and body limit cannot poison the simulation',()=>{
  const u=new Universe();u.load('empty');assert.equal(u.add({x:NaN,y:0}),false);assert.equal(u.add({x:0,y:0,mass:-1}),false);
  for(let i=0;i<LIMIT;i++)assert.equal(u.add({x:i*20,y:20}),true);
  assert.equal(u.add({x:0,y:0}),false);assert.equal(u.bodies.length,LIMIT);
});
test('stationary free body has linear motion without gravity',()=>{
  const u=new Universe();u.load('empty');u.add({x:100,y:100,vx:20,vy:-10});for(let i=0;i<120;i++)u.step();
  assert.ok(Math.abs(u.bodies[0].x-120)<1e-8);assert.ok(Math.abs(u.bodies[0].y-90)<1e-8);
});
test('fixed star stays anchored while attracting a body',()=>{
  const u=new Universe();u.load('empty');u.add({x:600,y:400,mass:1000,fixed:true});u.add({x:800,y:400});
  for(let i=0;i<120;i++)u.step();assert.equal(u.bodies[0].x,600);assert.equal(u.bodies[0].y,400);assert.ok(u.bodies[1].vx<0);
});
test('near circular orbit stays bounded over a full period',()=>{
  const u=new Universe();u.load('empty');u.add({x:600,y:400,mass:1100,fixed:true});const r=180,v=Math.sqrt(G*1100/r);
  u.add({x:600+r,y:400,vy:-v,mass:1});let lo=Infinity,hi=0;
  for(let i=0;i<Math.ceil(2*Math.PI*r/v/STEP);i++){u.step();const p=u.bodies[1],d=Math.hypot(p.x-600,p.y-400);lo=Math.min(lo,d);hi=Math.max(hi,d);}
  assert.ok(lo>r*.99&&hi<r*1.01,`${lo}..${hi}`);
});
test('inelastic collision conserves total mass and momentum',()=>{
  const u=new Universe();u.load('empty');u.add({x:100,y:100,vx:10,mass:4});u.add({x:102,y:100,vx:-5,mass:8});u.step();
  assert.equal(u.bodies.length,1);assert.equal(u.bodies[0].mass,12);assert.ok(Math.abs(u.bodies[0].vx)<1e-10);assert.equal(u.merges,1);
});
test('collision with fixed star preserves its position',()=>{
  const u=new Universe();u.load('empty');u.add({x:601,y:400,mass:10});u.add({x:600,y:400,mass:1000,fixed:true});u.step();
  assert.equal(u.bodies.length,1);assert.equal(u.bodies[0].x,600);assert.equal(u.bodies[0].mass,1010);assert.equal(u.bodies[0].fixed,true);
});
test('invalid timestep is ignored, trails are bounded, reset clears history',()=>{
  const u=new Universe();const before=JSON.stringify(u.bodies);for(const dt of [NaN,-1,Infinity,1])u.step(dt);assert.equal(JSON.stringify(u.bodies),before);
  for(let i=0;i<400;i++)u.recordTrails();assert.equal(u.bodies[0].trail.length,220);u.load('empty');assert.equal(u.bodies.length,0);assert.equal(u.merges,0);
});
test('deterministic replay gives identical trajectories',()=>{
  const a=new Universe(),b=new Universe();a.load('binary');b.load('binary');for(let i=0;i<1200;i++){a.step();b.step();}assert.deepEqual(a.bodies,b.bodies);
});
test('binary stars maintain their shared center and separation',()=>{
  const u=new Universe();u.load('binary');let lo=Infinity,hi=0;
  for(let i=0;i<12000;i++){
    u.step();const [a,b]=u.bodies;assert.ok(a&&b);
    const d=Math.hypot(a.x-b.x,a.y-b.y);lo=Math.min(lo,d);hi=Math.max(hi,d);
    assert.ok(Math.abs((a.x+b.x)/2-600)<1e-7);assert.ok(Math.abs((a.y+b.y)/2-400)<1e-7);
  }
  assert.ok(lo>396&&hi<404,`${lo}..${hi}`);
});

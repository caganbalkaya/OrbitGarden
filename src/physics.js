export const WIDTH = 1200, HEIGHT = 800, G = 600, STEP = 1 / 120, LIMIT = 64;
export const COLORS = ['#eaa45e', '#9cdbba', '#aca4ed', '#ee8295', '#79c5e8'];
export const radius = mass => Math.max(3, Math.sqrt(mass) * 0.65);

export class Universe {
  constructor() { this.bodies = []; this.elapsed = 0; this.merges = 0; this.load('solar'); }
  add({x, y, vx = 0, vy = 0, mass = 8, fixed = false, color = COLORS[0]}) {
    if (this.bodies.length >= LIMIT || ![x,y,vx,vy,mass].every(Number.isFinite) || mass <= 0 || mass > 10000) return false;
    this.bodies.push({x,y,vx,vy,mass,fixed,color,trail:[]});
    return true;
  }
  load(name) {
    this.bodies = []; this.elapsed = 0; this.merges = 0;
    if (name === 'empty') return;
    if (name === 'binary') {
      // Two equal stars orbit their shared center of mass.
      const speed = Math.sqrt(G * 500 / 800);
      this.add({x:400,y:400,vy:-speed,mass:500,color:'#ffd894'});
      this.add({x:800,y:400,vy:speed,mass:500,color:'#9cdbba'});
      return;
    }
    this.add({x:600,y:400,mass:1100,fixed:true,color:'#ffd894'});
    if (name === 'solar') {
      [100,180,280,355].forEach((r,i) => this.add({x:600+r,y:400,vy:-Math.sqrt(G*1100/r),mass:[4,10,20,7][i],color:COLORS[i]}));
    } else {
      for (let i=0;i<12;i++) {
        const a=i*Math.PI/6,r=170+(i%3)*60;
        this.add({x:600+Math.cos(a)*r,y:400+Math.sin(a)*r,vx:-Math.sin(a)*35,vy:Math.cos(a)*35,mass:12,color:COLORS[i%COLORS.length]});
      }
    }
  }
  accelerations() {
    const a=this.bodies.map(()=>({x:0,y:0}));
    for (let i=0;i<this.bodies.length;i++) for (let j=i+1;j<this.bodies.length;j++) {
      const p=this.bodies[i],q=this.bodies[j],dx=q.x-p.x,dy=q.y-p.y;
      const k=G / Math.pow(dx*dx+dy*dy+16,1.5);
      a[i].x+=dx*k*q.mass; a[i].y+=dy*k*q.mass;
      a[j].x-=dx*k*p.mass; a[j].y-=dy*k*p.mass;
    }
    return a;
  }
  step(dt = STEP) {
    if (!Number.isFinite(dt) || dt <= 0 || dt > STEP * 1.01) return;
    const before=this.accelerations();
    this.bodies.forEach((p,i)=>{
      if(p.fixed) return;
      p.vx+=before[i].x*dt/2; p.vy+=before[i].y*dt/2;
      p.x+=p.vx*dt; p.y+=p.vy*dt;
    });
    const after=this.accelerations();
    this.bodies.forEach((p,i)=>{if(!p.fixed){p.vx+=after[i].x*dt/2;p.vy+=after[i].y*dt/2;}});
    for(let i=0;i<this.bodies.length;i++) for(let j=i+1;j<this.bodies.length;j++) {
      let p=this.bodies[i],q=this.bodies[j];
      if(Math.hypot(p.x-q.x,p.y-q.y)>radius(p.mass)+radius(q.mass)) continue;
      if(q.fixed || (!p.fixed && q.mass>p.mass)) [p,q]=[q,p];
      const mass=p.mass+q.mass;
      if(!p.fixed) {
        p.x=(p.x*p.mass+q.x*q.mass)/mass; p.y=(p.y*p.mass+q.y*q.mass)/mass;
        p.vx=(p.vx*p.mass+q.vx*q.mass)/mass; p.vy=(p.vy*p.mass+q.vy*q.mass)/mass;
      }
      p.mass=mass; p.trail=[];
      this.bodies[i]=p; this.bodies.splice(j,1);j--;this.merges++;
    }
    this.elapsed+=dt;
    // Escaped bodies leave the simulation well outside the visible world.
    this.bodies=this.bodies.filter(p=>Number.isFinite(p.x+p.y+p.vx+p.vy) && Math.abs(p.x-600)<6000 && Math.abs(p.y-400)<6000);
  }
  recordTrails() {
    for(const p of this.bodies) {p.trail.push([p.x,p.y]);if(p.trail.length>220)p.trail.shift();}
  }
}

(() => {
  const box = document.querySelector('.stage');
  const jewel = box.querySelector('.pendent');
  const view = box.querySelector('canvas');
  const ctx = view.getContext('2d');
  const chain = new Image();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const arm = Math.hypot(64, 108);
  const tilt = Math.atan2(64,108);
  const cords = [];
  let scale, ox, oy, dpr, last = 0, frame = 0, restTime = 0;
  let x = 0, y = 0, angle = 0, vx = 0, vy = 0, spin = 0;
  let held = null;
  let targetX = 0, targetY = 0;

  // Each chain has one fixed anchor and a moving eyelet on the rigid frame.
  const eyelet = side => ({
    x:x + Math.sin(angle + side*tilt)*arm,
    y:y - Math.cos(angle + side*tilt)*arm
  });
  function build() {
    if (!box.clientWidth || !jewel.offsetWidth) return;
    dpr = Math.min(2.5, window.devicePixelRatio || 1);
    view.width = Math.round(box.clientWidth*dpr);
    view.height = Math.round(box.clientHeight*dpr);
    scale = jewel.offsetWidth / 520;
    ox = box.clientWidth/2;
    oy = box.clientHeight - (230 - 520*.034)*scale;
    const top = -oy/scale - 65;
    const margin = Math.max(108, ox*.35);
    const spread = Math.min((ox-margin)/scale, 64 + (-top-108)*1.48);
    cords.length = 0;
    for (const side of [-1,1]) {
      const px = spread*side;
      const length = Math.hypot(px - side*64,top + 108);
      const n = Math.max(6, Math.round(length/26));
      const rope = [];
      for(let j=0;j<=n;j++){
        const f = j/n;
        const x = px*(1-f) + side*64*f;
        const y = top*(1-f) - 108*f;
        rope.push({x,y,px:x,py:y});
      }
      cords.push({side,n,length,rope});
    }
    for (let i=0;i<55;i++) advanceChains(1/90);
    draw();
    wake();
  }

  // Verlet integration with fixed-length links. Out-of-plane motion can pull
  // a few more links of chain into view beyond the top edge of the viewport.
  function advanceChains(dt) {
    for(const {side,n,length,rope} of cords) {
      const end = eyelet(side);
      rope[n] = end;
      const dist = Math.hypot(end.x-rope[0].x,end.y-rope[0].y);
      const step = Math.max(dist,length*(ox<250 ? 1.003 : 1.012))/n;
      for(let j=1;j<n;j++){
        const p=rope[j], dx=p.x-p.px, dy=p.y-p.py;
        p.px=p.x; p.py=p.y;
        p.x+=dx*.956;
        p.y+=dy*.956+dt*dt*2400;
      }
      for(let k=0;k<15;k++) {
        for(let i=0;i<n;i++) {
          const j=k%2 ? n-i-1 : i;
          const a=rope[j], b=rope[j+1];
          const dx=b.x-a.x,dy=b.y-a.y;
          const delta=1-step/(Math.sqrt(dx*dx+dy*dy)||1);
          const left=j===0?0:j===n-1?1:.5;
          a.x+=left*delta*dx; a.y+=left*delta*dy;
          b.x-=(1-left)*delta*dx;b.y-=(1-left)*delta*dy;
        }
      }
    }
  }

  function draw() {
    ctx.resetTransform();
    ctx.clearRect(0,0,view.width,view.height);
    if (chain.naturalWidth) {
      const factor = scale*dpr;
      for (const {n,rope} of cords) for(let j=0;j<n;j++) {
        const a = rope[j], b = rope[j+1];
        const dx = b.x-a.x, dy = b.y-a.y;
        const len = Math.hypot(dx,dy);
        const u = factor*dx/len, v = factor*dy/len;
        ctx.setTransform(v,-u,u,v,(ox+a.x*scale)*dpr,(oy+a.y*scale)*dpr);
        ctx.drawImage(chain,0,(j%2)*200,208,200,-14.5,-.87,29,len+1.74);
      }
    }
    jewel.style.transform = 'translate3d('+x*scale+'px,'+y*scale+'px,0) rotate('+angle+'rad)';
    jewel.style.setProperty('--glint', (81 + x*.64 + angle*75) + '%');
  }

  function swing(dt) {
    if (held) {
      vx += ((targetX-x)*445 - vx*33)*dt;
      vy += ((targetY-y)*445 - vy*33)*dt;
    } else {
      vx += (-33*x - vx*2.7)*dt;
      const rise = -(x*x)/990;
      vy += ((rise-y)*125 - vy*6)*dt;
    }
    x += vx*dt;
    y += vy*dt;
    spin += ((-x/430 - angle)*95 - spin*4.8)*dt;
    angle += spin*dt;
    advanceChains(dt);
  }
  function tick(now) {
    const delta = Math.min(.04,(now-last)/1000);
    last = now;
    const steps = Math.max(1,Math.ceil(delta*90));
    for(let i=0;i<steps;i++) swing(delta/steps);
    draw();
    const resting = !held && Math.abs(vx)+Math.abs(vy)+Math.abs(x)+Math.abs(y)+Math.abs(spin*50)<.35;
    restTime = resting ? restTime+delta : 0;
    frame = restTime<.3 ? requestAnimationFrame(tick) : 0;
  }
  function wake() {
    if (frame) return;
    restTime=0;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function nudge() {
    if (motion.matches) return;
    vx += vx > 0 ? 535 : -535;
    spin += vx>0 ? -1.32 : 1.32;
    wake();
  }
  jewel.addEventListener('pointerdown', e => {
    if(held||e.button!==0) return;
    jewel.setPointerCapture(e.pointerId);
    held = {id:e.pointerId,x:e.clientX,y:e.clientY,originX:x,originY:y,moved:false};
    targetX=x; targetY=y;
    wake();
  });
  jewel.addEventListener('pointermove', e => {
    if(held?.id!==e.pointerId) return;
    const dx = (e.clientX-held.x)/scale, dy=(e.clientY-held.y)/scale;
    if (Math.hypot(dx,dy)>6) held.moved=true;
    targetX=clamp(held.originX+dx,-156,156);
    targetY=clamp(held.originY+dy,-108,58);
  });
  jewel.addEventListener('lostpointercapture', e => {
    if(held?.id!==e.pointerId) return;
    if(!held.moved) nudge();
    held=null;
    if(motion.matches) {
      x=y=vx=vy=angle=spin=0;
      build();
    }
  });
  jewel.addEventListener('click', e => { if (!e.detail) nudge() });
  chain.onload = build;
  chain.src = 'assets/chain.webp';
  new ResizeObserver(build).observe(box);
  if (!motion.matches) { x=26; spin=-.44 }
  build();
})();

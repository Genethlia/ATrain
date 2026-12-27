// Artwork uses a 600-unit diameter. Rasterize the engraved scales once per
// size and palette, then rotate the layers without rebuilding individual ticks.
const TAU = Math.PI * 2;
const rad = n => n * TAU / 360;
const speeds = { idle: 1, listening: 1.6, thinking: 5, speaking: 1.25, executing: 3, error: .4, offline: 0 };

function engrave(c, layer, hot, cool, amber) {
  function stroke(col, w, glow = 0) {
    c.lineWidth = w;
    c.strokeStyle = c.shadowColor = col;
    c.shadowBlur = glow * c.getTransform().a;
    c.stroke();
    c.shadowBlur = 0;
  }
  function arc(radius, start, end, color, width = 1, glow = 0) {
    c.beginPath();
    c.arc(0, 0, radius, rad(start), rad(end));
    stroke(color, width, glow);
  }
  function ticks(radius, length, count, color, width, major = 0) {
    c.beginPath();
    for (let i = 0; i < count; i++) {
      const t = TAU * i / count, x = Math.cos(t), y = Math.sin(t);
      const r = radius - length * (major && i % major === 0 ? 2.6 : 1);
      c.moveTo(radius * x, radius * y);
      c.lineTo(r * x, r * y);
    }
    stroke(color, width);
  }
  function repeat(count, offset, fn) {
    c.save();
    c.rotate(rad(offset));
    for (let i = 0; i < count; i++) {
      fn(i);
      c.rotate(TAU / count);
    }
    c.restore();
  }
  if (layer === 0) {
    const light = c.createRadialGradient(0,0,0,0,0,300);
    [[0,'25'],[.47,'05'],[.59,'16'],[.61,'07'],[.79,'15'],[1,'00']].forEach(([t,a]) => light.addColorStop(t,cool+a));
    c.fillStyle = light;
    c.fillRect(-300,-300,600,600);
    arc(264,0,360,cool+'77',.8);
    arc(238,0,360,cool+'80',.8);
    arc(203,0,360,cool+'ba',1);
    arc(171,0,360,hot+'b5',1.2,6);
    arc(161,0,360,cool+'83',.85);
    ticks(289,5,120,cool+'b0',1,5);
    ticks(254,6,240,hot+'b0',1,10);
    ticks(156,2,144,cool,1);
    repeat(4,0,()=>{
      arc(274,-34,34,cool+'bd',1.1);
      arc(274,-6,6,hot,2.1,5);
      arc(264,-10,10,hot,1);
      arc(224,-5,5,hot+'90',9);
      arc(224,6,13,cool,4);
      arc(224,-13,-6,cool,4);
      c.beginPath();
      c.moveTo(299,0); c.lineTo(265,0); c.moveTo(232,0); c.lineTo(189,0);
      stroke(hot,1);
      c.fillStyle = amber;
      c.beginPath(); c.moveTo(261,0); c.lineTo(269,-4); c.lineTo(269,4); c.fill();
    });
    repeat(4,45,()=>{
      c.beginPath(); c.moveTo(207,0); c.lineTo(289,0);
      stroke(cool+'cc',.9);
      arc(280,-3,3,hot,1);
      arc(265,-2,2,hot,3);
      c.fillStyle = hot; c.fillRect(287,-2,4,4);
    });
  } else if (layer === 1) {
    repeat(3,-94,()=>{
      arc(226,0,75,cool+'52',12);
      arc(231,0,75,hot,1);
      arc(225,0,43,hot,5,10);
      arc(225,44,47,hot,5);
      arc(225,48,50,hot,5);
      for (let j=0;j<21;j++) arc(225,52+j,52.46+j,cool,5);
      arc(225,81,106,cool,1.7);
      arc(225,109,114,amber,3,4);
      arc(215,5,98,cool+'aa',1);
      arc(215,8,21,hot,1.4);
      arc(272,38,47,amber,2);
    });
  } else {
    ticks(197,12,180,cool+'af',2.4,6);
    repeat(6,14,i=>{
      arc(195,0,42,cool+'44',10);
      arc(183,0,36,hot+'d0',2);
      arc(179,3,38,hot,3.8,11);
      arc(179,41,43,hot,3.8);
      arc(179,46,54,cool,2);
      arc(207,29,44,hot,2,5);
      arc(207,45,46,hot,2);
      if (i%2) arc(191,48,51,amber,6);
      c.beginPath(); c.moveTo(130,0); c.lineTo(145,0); c.lineTo(149,4);
      stroke(hot+'bb',1.4);
    });
  }
}

export function createInstrument(host, onLabel) {
  const dial = host.querySelector('#dial'), signal = host.querySelector('#signal');
  const ctx = dial.getContext('2d'), wave = signal.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let state = 'idle', amplitude = 0, progress = 0, paused = false;
  let size = 0, ratio = 1, layers = [], phase = 0, spin = 0, velocity = 1, energy = .3;
  let frame = 0, last = 0, hot, cool;
  const still = () => paused || reduced.matches || state === 'offline';

  // Scale the last frame during a resize, then re-engrave at native density.
  let resizeTimer;
  function measure() {
    const w = host.clientWidth;
    const d = Math.floor(Math.min(w / 1.34, host.clientHeight));
    dial.style.width = dial.style.height = d+'px';
    signal.style.width = Math.min(w,d*1.85)+'px';
    signal.style.height = d*.48+'px';
    clearTimeout(resizeTimer);
    if (!layers.length) layout();
    else resizeTimer = setTimeout(layout,80);
  }
  function layout() {
    const width = host.clientWidth;
    size = Math.floor(Math.min(width / 1.34, host.clientHeight));
    if (size < 2) return;
    ratio = Math.min(2, devicePixelRatio || 1);
    const span = Math.min(width, size * 1.85);
    for (const [canvas,w,h] of [[dial,size,size],[signal,span,size*.48]]) {
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      canvas.width = Math.round(w*ratio);
      canvas.height = Math.round(h*ratio);
    }
    hot = state === 'error' ? '#ffa37d' : '#74f3ff';
    cool = state === 'error' ? '#ec6544' : '#29bddd';
    layers = [0,1,2].map(n => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = dial.width;
      const pen = canvas.getContext('2d');
      pen.translate(canvas.width/2, canvas.height/2);
      pen.scale(canvas.width/600, canvas.height/600);
      engrave(pen,n,hot,cool,'#ffb96a');
      return canvas;
    });
    host.style.opacity = state === 'offline' ? .42 : 1;
    cancelAnimationFrame(frame);
    paint(performance.now());
  }

  // A family of out-of-phase traces forms the ribbon. Only actual audio
  // amplitudes drive the listening and speaking envelope.
  function drawSignal() {
    const w = signal.width, h = signal.height, scale = dial.width/600;
    wave.setTransform(scale,0,0,scale,w/2,h/2);
    const edge = w/2/scale;
    wave.clearRect(-edge-1,-145,2*edge+2,290);
    const light = wave.createRadialGradient(0,0,1,0,0,180);
    light.addColorStop(0,hot+'50');
    light.addColorStop(.52,cool+'22');
    light.addColorStop(1,cool+'00');
    wave.save();
    wave.scale(1.7,.45+energy*.4);
    wave.fillStyle = light;
    wave.fillRect(-180,-180,360,360);
    wave.restore();
    const beam = wave.createLinearGradient(-edge,0,edge,0);
    for (const [at,alpha] of [[0,'00'],[.18,'8a'],[.36,'ff'],[.64,'ff'],[.82,'8a'],[1,'00']]) beam.addColorStop(at,hot+alpha);
    wave.fillStyle = beam;
    wave.fillRect(-edge,-.5,edge*2,1);
    for (let x=311;x<edge-16;x+=7) {
      const y = x%5===1 ? 7 : 2;
      wave.fillRect(x,-y,1,2*y);
      wave.fillRect(-x,-y,1,2*y);
    }
    if (state === 'offline') return;
    const strength = 21+energy*65, t = phase;
    const step = size < 180 ? 6 : 3;
    const strands = size < 180 ? 12 : 32;
    wave.globalCompositeOperation = 'lighter';
    for (let i=0;i<strands;i++) {
      const f = 2*i/(strands-1)-1;
      const bright = i===0 || i===strands-1 || i===strands/2;
      wave.strokeStyle = bright ? hot+'cb' : cool+'55';
      wave.lineWidth = bright ? 1.55 : .8;
      wave.beginPath();
      for (let x=-300; x<=300; x+=step) {
        const a = x/90;
        const envelope = Math.exp(-a*a*.69) + .075*Math.exp(-a*a*.2);
        const y = strength*envelope*(
          Math.sin(4.4*a+t+f*2.35) * Math.cos(1.4*a+f-.3*t)
          + .35*Math.sin(7.7*a-.86*t+f*1.6) + .35*f);
        wave.lineTo(x,y);
      }
      wave.stroke();
    }
    wave.globalCompositeOperation = 'source-over';
  }

  function paint(time) {
    frame = 0;
    if (size < 2 || document.hidden) return;
    const dt = still() ? 0 : Math.min(.05,(time-last)/1000);
    last = time;
    const target = ['listening','speaking'].includes(state) ? amplitude : state==='thinking' ? .83 : .37;
    energy += (target-energy)*(still()?1:1-Math.exp(-11*dt));
    velocity += (speeds[state]-velocity)*(1-Math.exp(-4*dt));
    spin += dt*velocity*.076;
    phase += dt*(.65+velocity*.39);
    const n = dial.width;
    ctx.setTransform(1,0,0,1,n/2,n/2);
    ctx.clearRect(-n/2,-n/2,n,n);
    layers.forEach((canvas,i) => {
      ctx.save();
      ctx.rotate([0,spin,-spin*1.38][i]);
      if (i) ctx.globalAlpha = .78 + .22*energy;
      ctx.drawImage(canvas,-n/2,-n/2);
      ctx.restore();
    });
    if (state==='executing') {
      ctx.beginPath();
      ctx.arc(0,0,n*.493,-TAU/4,TAU*(progress-.25));
      ctx.strokeStyle='#ffbe77'; ctx.lineWidth=n*.006; ctx.stroke();
    }
    drawSignal();
    if (!still()) redraw();
  }
  function redraw() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
  }
  const labels = { idle:'Standing by', listening:'Listening', thinking:'Thinking', speaking:'Speaking', executing:'Executing', error:'Request failed', offline:'Offline' };
  function label() {
    onLabel(labels[state]+(state==='executing' ? ' '+Math.round(progress*100)+'%' : ''));
  }
  const unit = n => Number.isFinite(n) ? Math.min(1,Math.max(0,n)) : 0;
  new ResizeObserver(measure).observe(host);
  window.addEventListener('resize',measure);
  reduced.addEventListener('change',redraw);
  document.addEventListener('visibilitychange',()=>{
    cancelAnimationFrame(frame); frame=0; last=performance.now(); redraw();
  });
  return {
    setState(next) {
      if (!Object.hasOwn(speeds,next)) throw new TypeError('Unknown assistant state');
      const recolor = next==='error' || state==='error';
      state=next;
      if (state!=='executing') progress=0;
      host.style.opacity = state==='offline' ? .42 : 1;
      label();
      if (recolor) layout(); else redraw();
    },
    setAudioAmplitude(n) { amplitude=unit(n); if (!still()) redraw(); },
    updateTaskProgress(n) { progress=unit(n); label(); redraw(); },
    reduceMotion(value) { paused=value; redraw(); }
  };
}

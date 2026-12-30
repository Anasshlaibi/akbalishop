// The footer's living zellige: every touch plays a soft click, turns the touched tile (or footer item),
// gives it a new size and colour, and sends a wave of light through the tiles around it.
// Nothing runs while nobody touches it.

const TILE = 64;
const UNIT = TILE / 96; // the star is drawn on a 96-unit tile, like the pattern of the first section
const TONES = [
  { fill: '#FFCC33', line: '#E5AE12' },
  { fill: '#FFE08A', line: '#000000' },
  { fill: '#FFF1C4', line: '#FFCC33' },
  { fill: '#FFCC33', line: '#000000' }
];
const SPARKS = ['#FFCC33', '#000000', '#FFE08A'];
const SIZES = [1.25, 0.78, 1.4, 1];
const NOTES = [0, 2, 4, 7, 9, 12, 9, 7, 4, 2]; // a pleasant scale, so repeated clicks sound like a melody
const LINE = 0.42; // resting strength of the pattern, same as .footer-tiles

const star = (r: number) => {
  const p = new Path2D();
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const q = i % 2 ? r * 0.7654 : r;
    p.lineTo(q * Math.cos(a), q * Math.sin(a));
  }
  p.closePath();
  return p;
};

let audio: AudioContext | null = null;
let noise: AudioBuffer | null = null;
const click = (step: number) => {
  try {
    audio = audio || new AudioContext();
    if (audio.state !== 'running') void audio.resume();
    const t = audio.currentTime + 0.005;
    const out = audio.createGain();
    out.gain.value = 0.3;
    out.connect(audio.destination);
    // the crisp start of the click
    if (!noise) {
      noise = audio.createBuffer(1, Math.round(audio.sampleRate * 0.03), audio.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6);
    }
    const tick = audio.createBufferSource();
    const band = audio.createBiquadFilter();
    tick.buffer = noise;
    band.type = 'bandpass';
    band.frequency.value = 3400;
    band.Q.value = 0.9;
    tick.connect(band).connect(out);
    tick.start(t);
    // the short ceramic ring after it
    const base = 620 * Math.pow(2, NOTES[step % NOTES.length] / 12);
    [[1, 0.5, 0.11], [2.76, 0.16, 0.05]].forEach(([ratio, level, length]) => {
      const tone = audio!.createOscillator();
      const gain = audio!.createGain();
      tone.frequency.setValueAtTime(base * ratio * 1.25, t);
      tone.frequency.exponentialRampToValueAtTime(base * ratio, t + 0.018);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(level, t + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
      tone.connect(gain).connect(out);
      tone.start(t);
      tone.stop(t + length + 0.02);
    });
  } catch { /* no sound on this device: the visual effect is enough */ }
};

interface Tile { touches: number; size: number; speed: number; turn: number; spin: number; flash: number }
interface Spark { x: number; y: number; vx: number; vy: number; life: number; r: number; tone: string }

export function startFooterPlay(footer: HTMLElement, canvas: HTMLCanvasElement, tiles: HTMLElement): () => void {
  const g = canvas.getContext('2d');
  if (!g) return () => {};
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const outer = star(48), inner = star(30), small = star(1);
  const corners = new Path2D('M-48 -36L-36 -48M36 -48L48 -36M-48 36L-36 48M36 48L48 36');
  const touched = new Map<string, Tile>();
  const waves: { x: number; y: number; t: number; power: number }[] = [];
  let sparks: Spark[] = [];
  let width = 0, height = 0, left = 0, frame = 0, last = 0, count = 0;
  let mouseX = 0, mouseY = 0, light = 0, lightGoal = 0;

  const resize = () => {
    const w = footer.clientWidth, h = footer.clientHeight;
    if (w === width && h === height) return;
    width = w;
    height = h;
    left = Math.round((w % TILE) / 2) - TILE;
    tiles.style.backgroundPosition = `${left}px 0`;
    const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(2.2e6 / (w * h)))); // sharp, never heavy
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (!frame) paint(0);
  };

  const paint = (dt: number) => {
    let busy = false;
    g.clearRect(0, 0, width, height);
    waves.forEach(w => { w.t += dt; });
    while (waves.length && waves[0].t > 1.7) waves.shift();
    light += (lightGoal - light) * Math.min(1, dt * 7);
    if (Math.abs(lightGoal - light) > 0.01) busy = true; else light = lightGoal;
    if (waves.length) busy = true;

    const top: { size: number; draw: () => void }[] = [];
    const erase = (x: number, y: number) => {
      g.globalAlpha = 1;
      g.fillStyle = '#fff';
      g.fillRect(x - TILE / 2, y - TILE / 2, TILE, TILE);
    };
    for (let row = 0; row * TILE < height; row++) {
      for (let col = 0; left + col * TILE < width; col++) {
        const cx = left + col * TILE + TILE / 2, cy = row * TILE + TILE / 2;
        const tile = touched.get(col + ':' + row);
        let glow = 0;
        for (const w of waves) {
          const d = Math.hypot(cx - w.x, cy - w.y);
          const ring = (d - w.t * 560) / 70;
          glow += Math.exp(-ring * ring) * Math.max(0, 1 - w.t / 1.7) * Math.max(0, 1 - d / 950) * w.power;
        }
        if (light > 0.01) {
          const d = Math.hypot(cx - mouseX, cy - mouseY);
          if (d < 170) glow += (1 - d / 170) ** 2 * 0.6 * light;
        }
        if (tile) {
          const goal = SIZES[(tile.touches - 1) % SIZES.length];
          if (still) { tile.size = goal; tile.flash = 0; tile.turn = tile.spin; } else {
            tile.speed += ((goal - tile.size) * 260 - tile.speed * 15) * dt;
            tile.size += tile.speed * dt;
            tile.turn += (tile.spin - tile.turn) * Math.min(1, dt * 7);
            tile.flash = Math.max(0, tile.flash - dt * 1.5);
          }
          if (tile.flash > 0 || Math.abs(tile.speed) > 0.01 || Math.abs(goal - tile.size) > 0.003 || tile.spin - tile.turn > 0.004) busy = true;
        } else if (glow < 0.03) continue;

        const tone = tile ? TONES[(tile.touches - 1) % TONES.length] : TONES[0];
        const size = (tile ? tile.size : 1) * (1 + Math.min(glow, 1) * (tile ? 0.06 : 0.14));
        const draw = () => {
          g.save();
          g.translate(cx, cy);
          g.scale(UNIT, UNIT);
          g.strokeStyle = TONES[0].fill;
          g.lineWidth = 1.8;
          g.globalAlpha = LINE;
          g.stroke(corners);
          g.scale(size, size);
          if (tile) g.rotate(tile.turn);
          const flash = tile ? tile.flash : 0;
          g.globalAlpha = 1;
          g.fillStyle = '#fff';
          g.fill(outer);
          g.fillStyle = tone.fill;
          g.globalAlpha = tile ? 0.4 + flash * 0.6 : Math.min(0.5, glow * 0.4);
          g.fill(outer);
          g.strokeStyle = tile ? tone.line : TONES[0].fill;
          g.globalAlpha = tile ? 0.6 + flash * 0.4 : Math.min(1, LINE + glow * 0.6);
          g.stroke(outer);
          g.stroke(inner);
          g.beginPath();
          g.arc(0, 0, 9, 0, 6.284);
          g.fillStyle = tile ? tone.line : TONES[0].fill;
          g.globalAlpha = Math.min(1, tile ? 0.35 + flash * 0.6 : LINE * 0.3 + glow * 0.6);
          g.fill();
          g.globalAlpha = tile ? 0.6 : Math.min(1, LINE + glow * 0.6);
          g.stroke();
          g.restore();
        };
        erase(cx, cy);
        if (tile) top.push({ size, draw }); else draw();
      }
    }
    top.sort((a, b) => a.size - b.size).forEach(t => t.draw()); // the biggest star stays in front

    sparks = sparks.filter(s => s.life > 0);
    sparks.forEach(s => {
      busy = true;
      s.life -= dt * 1.5;
      s.vy += 520 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      g.save();
      g.translate(s.x, s.y);
      g.rotate(s.life * 5);
      g.scale(s.r, s.r);
      g.globalAlpha = Math.max(0, Math.min(1, s.life * 1.6));
      g.fillStyle = s.tone;
      g.fill(small);
      g.restore();
    });
    return busy;
  };

  const loop = (now: number) => {
    const busy = paint(Math.min((now - last) / 1000, 0.033));
    last = now;
    frame = busy ? requestAnimationFrame(loop) : 0;
  };
  const wake = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };

  const onClick = (e: MouseEvent) => {
    const box = footer.getBoundingClientRect();
    const target = e.target as HTMLElement;
    const item = target.closest<HTMLElement>('[data-play]');
    let x = e.clientX - box.left, y = e.clientY - box.top;
    if (!e.detail) { // pressed with the keyboard: start from the item itself
      const r = target.getBoundingClientRect();
      x = r.left + r.width / 2 - box.left;
      y = r.top + r.height / 2 - box.top;
    }
    click(count++);
    const turn = Math.floor(count % TONES.length);

    if (item) {
      item.dataset.tone = String((Number(item.dataset.tone || 0) + 1) % 4);
      if (!still) item.animate([{ transform: item.dataset.play === 'card' ? 'scale(.95)' : 'scale(.9)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.3,2.1,.5,1)' });
    } else {
      const key = Math.floor((x - left) / TILE) + ':' + Math.floor(y / TILE);
      const tile = touched.get(key) || { touches: 0, size: 1, speed: 0, turn: 0, spin: 0, flash: 0 };
      tile.touches++;
      tile.speed = -5;
      tile.spin += Math.PI / 4; // the star looks the same every eighth of a turn, so it always lands in place
      tile.flash = 1;
      touched.set(key, tile);
    }
    if (still) { paint(0); return; }
    waves.push({ x, y, t: 0, power: 1 });
    if (waves.length > 6) waves.shift();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.284 + Math.random() * 0.5, v = 150 + Math.random() * 190;
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130, life: 0.75 + Math.random() * 0.35, r: 2 + Math.random() * 3.5, tone: SPARKS[(turn + i) % 3] });
    }
    sparks = sparks.slice(-60);
    wake();
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || still) return;
    const box = footer.getBoundingClientRect();
    mouseX = e.clientX - box.left;
    mouseY = e.clientY - box.top;
    lightGoal = 1;
    wake();
  };
  const onLeave = () => { lightGoal = 0; if (!still) wake(); };

  // One wave of light welcomes the visitor the first time the footer appears
  const seen = new IntersectionObserver(entries => {
    if (!entries.some(e => e.isIntersecting)) return;
    seen.disconnect();
    if (still) return;
    waves.push({ x: width / 2, y: 0, t: 0, power: 0.8 });
    wake();
  }, { rootMargin: '0px 0px -160px 0px' });

  const watch = new ResizeObserver(resize);
  watch.observe(footer);
  resize();
  seen.observe(footer);
  footer.addEventListener('click', onClick);
  footer.addEventListener('pointermove', onMove);
  footer.addEventListener('pointerleave', onLeave);
  return () => {
    cancelAnimationFrame(frame);
    watch.disconnect();
    seen.disconnect();
    footer.removeEventListener('click', onClick);
    footer.removeEventListener('pointermove', onMove);
    footer.removeEventListener('pointerleave', onLeave);
  };
}

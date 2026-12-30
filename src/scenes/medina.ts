import {
  BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry,
  DirectionalLight, DoubleSide, ExtrudeGeometry, Fog, Group, HemisphereLight, InstancedMesh, MathUtils, Mesh,
  MeshBasicMaterial, MeshLambertMaterial, MeshStandardMaterial, Object3D, PCFShadowMap, Path, PerspectiveCamera,
  PlaneGeometry, PointLight, RepeatWrapping, SRGBColorSpace, Scene, ShadowMaterial, Shape, ShapeGeometry,
  SphereGeometry, Timer, TorusGeometry, Vector2, WebGLRenderer
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// A monumental Marrakech gate, after Bab Agnaou. Its doors open on the medina: an avenue of
// palms moving in the wind, the Koutoubia, the sun and the Atlas.
// Loaded only when the section comes near the screen. Colours: yellow, white, black and tints of them.

const YELLOW = '#FFCC33';
const WHITE = '#FFFFFF';
const BLACK = '#0D0C0A';
const STONE = '#FFE7AE';
const HAZE = '#FFF0C2';

export interface MedinaScene {
  prepare: () => Promise<unknown>;
  resize: (width: number, height: number) => void;
  start: () => void;
  stop: () => void;
  point: (x: number, y: number) => void;
  dispose: () => void;
}

// ── Small pieces merged into one mesh and coloured per vertex; `foot` darkens the base ──
const paint = (geometry: BufferGeometry, color: string, foot = 0) => {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  g.deleteAttribute('uv');
  const c = new Color(color);
  const pos = g.attributes.position;
  const data = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const k = foot ? MathUtils.lerp(0.62, 1, MathUtils.clamp(pos.getY(i) / foot, 0, 1)) : 1;
    data.set([c.r * k, c.g * k, c.b * k], i * 3);
  }
  g.setAttribute('color', new BufferAttribute(data, 3));
  return g;
};
const box = (w: number, h: number, d: number, x: number, y: number, z: number, color: string, foot = 0) =>
  paint(new BoxGeometry(w, h, d).translate(x, y + h / 2, z), color, foot);

const windowShape = (w: number, h: number) => {
  const s = new Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(-w / 2, h * 0.55);
  s.quadraticCurveTo(-w / 2, h * 0.84, 0, h);
  s.quadraticCurveTo(w / 2, h * 0.84, w / 2, h * 0.55);
  s.lineTo(w / 2, 0);
  return s;
};
const arch = (w: number, h: number, color: string) => paint(new ShapeGeometry(windowShape(w, h), 8), color);
const starShape = (r: number) => {
  const s = new Shape();
  for (let i = 0; i < 16; i++) {
    const k = i % 2 ? r * 0.7654 : r;
    const a = (i * Math.PI) / 8;
    if (i) s.lineTo(k * Math.cos(a), k * Math.sin(a)); else s.moveTo(k, 0);
  }
  return s;
};
const onFaces = (half: number, make: () => BufferGeometry[]) =>
  [0, 1, 2, 3].flatMap(i => make().map(g => g.translate(0, 0, half).rotateY((i * Math.PI) / 2)));
const crenels = (half: number, y: number, size: number, count: number, color: string) =>
  onFaces(half - size / 2, () => Array.from({ length: count }, (_, i) => {
    const x = -half + size / 2 + (i * (2 * half - size)) / (count - 1);
    return mergeGeometries([box(size, size * 0.8, size, x, y, 0, color), box(size * 0.5, size * 0.5, size, x, y + size * 0.8, 0, color)]);
  }));

// ── The gate's horseshoe arch: two arcs meeting in a point, drawn at any distance from the opening ──
const AX = 0.35, AY = 5, AR = 2.65, IMPOST = 4;
const arcAngles = (r: number): [number, number] => [Math.asin((IMPOST - AY) / r), Math.acos(AX / r)];
const arcPoint = (r: number, t: number, side: 1 | -1) => {
  const [a0, a1] = arcAngles(r);
  const a = MathUtils.lerp(a0, a1, t);
  return new Vector2(side * (-AX + r * Math.cos(a)), AY + r * Math.sin(a));
};
const archLine = (grow: number, foot = 0) => {
  const r = AR + grow;
  const leg = grow === 0 ? 1.92 : arcPoint(r, 0, 1).x;
  const right = Array.from({ length: 25 }, (_, i) => arcPoint(r, i / 24, 1));
  const left = Array.from({ length: 24 }, (_, i) => arcPoint(r, 1 - (i + 1) / 24, -1));
  return [new Vector2(leg, foot), new Vector2(leg, IMPOST), ...right, ...left, new Vector2(-leg, IMPOST), new Vector2(-leg, foot)];
};
const band = (inner: number, outer: number) => new Shape([...archLine(outer), ...archLine(inner).reverse()]);
const slab = (shape: Shape, back: number, front: number, bevel = 0.03) => {
  const g = new ExtrudeGeometry(shape, {
    depth: front - back - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 12
  });
  return g.translate(0, 0, back + bevel);
};

// ── Textures drawn here, so nothing has to be downloaded ──
const canvasTexture = (w: number, h: number, draw: (x: CanvasRenderingContext2D) => void, color = true) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new CanvasTexture(c);
  if (color) t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 8;
  return t;
};
const random = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// Dressed stone: courses of blocks, each slightly different, with grain
const stone = (relief: boolean) => canvasTexture(1024, 1024, x => {
  const rnd = random(7);
  x.fillStyle = relief ? '#222' : '#c9ad6c';
  x.fillRect(0, 0, 1024, 1024);
  const row = 128;
  for (let y = 0; y < 8; y++) {
    let px = y % 2 ? -110 : 0;
    while (px < 1024) {
      const w = 190 + Math.floor(rnd() * 3) * 22;
      const v = relief ? 150 + rnd() * 50 : 232 + rnd() * 23;
      x.fillStyle = `rgb(${v},${v},${relief ? v : v - 6})`;
      x.fillRect(px + 2, y * row + 2, w - 4, row - 4);
      px += w;
    }
  }
  for (let i = 0; i < 16000; i++) {
    x.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(60,40,0,.09)';
    const s = 1 + rnd() * 4;
    x.fillRect(rnd() * 1024, rnd() * 1024, s * 1.6, s);
  }
}, !relief);

const zellige = () => canvasTexture(256, 256, x => {
  x.fillStyle = BLACK;
  x.fillRect(0, 0, 256, 256);
  const star = (cx: number, cy: number, r: number, color: string) => {
    x.beginPath();
    for (let i = 0; i < 16; i++) {
      const k = i % 2 ? r * 0.7654 : r;
      const a = (i * Math.PI) / 8;
      x.lineTo(cx + k * Math.cos(a), cy + k * Math.sin(a));
    }
    x.closePath();
    x.fillStyle = color;
    x.fill();
  };
  for (const [cx, cy] of [[0, 0], [256, 0], [0, 256], [256, 256]]) { star(cx, cy, 82, WHITE); star(cx, cy, 58, BLACK); star(cx, cy, 34, YELLOW); }
  star(128, 128, 112, YELLOW); star(128, 128, 92, BLACK); star(128, 128, 76, WHITE); star(128, 128, 46, YELLOW); star(128, 128, 20, BLACK);
});

const wood = () => canvasTexture(256, 1024, x => {
  const rnd = random(21);
  x.fillStyle = '#1b1813';
  x.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 700; i++) {
    x.fillStyle = `rgba(${rnd() > 0.4 ? '255,214,120' : '0,0,0'},${0.02 + rnd() * 0.05})`;
    x.fillRect(rnd() * 256, rnd() * 1024, 1 + rnd() * 2, 80 + rnd() * 400);
  }
  x.fillStyle = 'rgba(0,0,0,.75)';
  for (let i = 0; i < 4; i++) x.fillRect(i * 64, 0, 3, 1024);
});

const sky = () => canvasTexture(16, 512, x => {
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#FFC628');
  g.addColorStop(0.45, '#FFD968');
  g.addColorStop(0.75, HAZE);
  g.addColorStop(1, '#FFF9E8');
  x.fillStyle = g;
  x.fillRect(0, 0, 16, 512);
});
const halo = () => canvasTexture(256, 256, x => {
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.24, 'rgba(255,255,255,.95)');
  g.addColorStop(0.3, 'rgba(255,255,255,.5)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
});

// ── The city ──
const koutoubia = () => {
  const wall = '#FFDF92';
  return mergeGeometries([
    box(1.7, 5.4, 1.7, 0, 0, 0, wall, 2.4),
    ...[-0.8, 0.8].flatMap(x => [-0.8, 0.8].map(z => box(0.16, 5.4, 0.16, x, 0, z, '#FFEBB8', 2.4))),
    box(1.76, 0.4, 1.76, 0, 4.72, 0, BLACK),
    box(1.78, 0.2, 1.78, 0, 4.82, 0, WHITE),
    box(1.84, 0.1, 1.84, 0, 5.36, 0, '#FFEBB8'),
    ...crenels(0.9, 5.46, 0.2, 6, '#FFEBB8'),
    ...onFaces(0.86, () => [
      ...[-0.42, 0, 0.42].flatMap(x => [arch(0.36, 0.86, '#FFF3D2').translate(x, 3.66, 0), arch(0.24, 0.7, BLACK).translate(x, 3.7, 0.01)]),
      arch(1.16, 1.36, '#FFF3D2').translate(0, 2.05, 0), arch(0.98, 1.2, '#D9A520').translate(0, 2.08, 0.008),
      ...[-0.24, 0.24].map(x => arch(0.36, 0.86, BLACK).translate(x, 2.12, 0.016)),
      arch(0.62, 1.05, '#FFF3D2').translate(0, 0.72, 0), arch(0.44, 0.86, BLACK).translate(0, 0.76, 0.01)
    ]),
    box(0.9, 1.3, 0.9, 0, 5.4, 0, wall),
    box(0.95, 0.16, 0.95, 0, 6.36, 0, BLACK),
    ...crenels(0.48, 6.7, 0.13, 5, '#FFEBB8'),
    ...onFaces(0.46, () => [arch(0.5, 0.78, '#FFF3D2').translate(0, 5.5, 0), arch(0.34, 0.62, BLACK).translate(0, 5.54, 0.01)]),
    paint(new SphereGeometry(0.36, 24, 14).scale(1, 1.2, 1).translate(0, 6.95, 0), WHITE),
    paint(new CylinderGeometry(0.022, 0.022, 1.1, 6).translate(0, 7.75, 0), BLACK),
    paint(new SphereGeometry(0.14, 14, 10).translate(0, 7.5, 0), '#E9B21C'),
    paint(new SphereGeometry(0.105, 14, 10).translate(0, 7.78, 0), '#E9B21C'),
    paint(new SphereGeometry(0.075, 14, 10).translate(0, 8, 0), '#E9B21C')
  ]);
};

const house = (w: number, h: number, d: number, i: number) => {
  const wall = ['#FFE3A0', '#FFF6DF', '#FFD461', '#FFEBBD'][i % 4];
  const parts = [
    box(w, h, d, 0, 0, 0, wall, 1.3),
    box(w + 0.08, 0.09, d + 0.08, 0, h - 0.16, 0, i % 3 ? '#FFF6DF' : BLACK),
    ...crenels(Math.min(w, d) / 2, h, 0.14, 5, wall),
    arch(0.46, 0.98, '#FFF6DF').translate(-w * 0.16, 0, d / 2 + 0.01), arch(0.34, 0.84, BLACK).translate(-w * 0.16, 0, d / 2 + 0.02)
  ];
  for (const x of [-0.28, 0.05, 0.32]) parts.push(arch(0.2, 0.42, BLACK).translate(x * w, h * 0.58, d / 2 + 0.01));
  for (const side of [-1, 1]) for (const z of [-0.25, 0.2])
    parts.push(arch(0.22, 0.46, BLACK).rotateY((side * Math.PI) / 2).translate(side * (w / 2 + 0.01), h * 0.5, z * d));
  if (i % 4 === 1) parts.push(paint(new SphereGeometry(w * 0.3, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, h, 0), WHITE));
  return mergeGeometries(parts);
};

// A date palm: ringed trunk and arching fronds made of leaflets.
// `sway` tells the wind how far each point may move, and when.
const palm = (height: number, seed: number) => {
  const rnd = random(seed);
  const points: number[] = [], colors: number[] = [], sway: number[] = [];
  const tint = new Color();
  const tri = (v: number[][], shade: number, amount: number[], phase: number, color: string) => {
    tint.set(color).multiplyScalar(shade);
    v.forEach((p, i) => { points.push(...p); colors.push(tint.r, tint.g, tint.b); sway.push(amount[i], phase); });
  };
  const lean = (rnd() - 0.5) * 0.9;
  const trunk = (y: number) => lean * Math.pow(y / height, 2);
  const rings = 22, sides = 7;
  for (let i = 0; i < rings; i++) {
    const y0 = (i / rings) * height, y1 = ((i + 1) / rings) * height;
    const r0 = 0.15 - 0.05 * (i / rings), r1 = r0 * 1.22;
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2, b = ((s + 1) / sides) * Math.PI * 2;
      const p = (r: number, y: number, k: number) => [trunk(y) + Math.cos(k) * r, y, Math.sin(k) * r];
      const shade = 0.75 + 0.35 * Math.cos(a - 2.4);
      tri([p(r0, y0, a), p(r1, y1, a), p(r1, y1, b)], shade, [0, 0, 0], 0, '#5c4716');
      tri([p(r0, y0, a), p(r1, y1, b), p(r0, y0, b)], shade * 0.8, [0, 0, 0], 0, '#5c4716');
    }
  }
  const fronds = 24;
  for (let f = 0; f < fronds; f++) {
    const a = f * 2.39996 + rnd() * 0.3;
    const up = 1.3 - Math.pow(f / fronds, 0.8) * 1.5;
    const len = 1.35 + rnd() * 0.3;
    const phase = rnd() * 6.28;
    const dir = [Math.cos(a), Math.sin(a)];
    const spine = (t: number) => {
      const out = len * (t * Math.cos(up * 0.9) + 0.06 * t);
      return [trunk(height) + dir[0] * out, height + len * ((Math.sin(up) + 0.25) * t - 0.72 * t * t), dir[1] * out];
    };
    for (let i = 0; i < 8; i++) {
      const a0 = spine(i / 8), a1 = spine((i + 1) / 8), k0 = Math.pow(i / 8, 2), k1 = Math.pow((i + 1) / 8, 2);
      tri([a0, a1, [a1[0], a1[1] - 0.03, a1[2]]], 1.3, [k0, k1, k1], phase, '#4a3b14');
      tri([a0, [a1[0], a1[1] - 0.03, a1[2]], [a0[0], a0[1] - 0.045, a0[2]]], 1.3, [k0, k1, k0], phase, '#4a3b14');
    }
    const steps = 30;
    for (let i = 1; i < steps; i++) {
      const t = i / steps, p = spine(t), q = spine(t + 0.02);
      const size = 0.4 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.86));
      for (const side of [-1, 1]) {
        const tip = [p[0] - dir[1] * side * size + dir[0] * size * 0.55, p[1] - size * 0.2, p[2] + dir[0] * side * size + dir[1] * size * 0.55];
        tri([p, q, tip], 0.7 + 0.5 * (1 - f / fronds) + (side > 0 ? 0.12 : 0), [t * t, t * t, t * t + 0.12], phase, '#2a2412');
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3));
  g.setAttribute('sway', new BufferAttribute(new Float32Array(sway), 2));
  g.computeVertexNormals();
  return g;
};

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function createMedina(canvas: HTMLCanvasElement, still: boolean): MedinaScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  scene.fog = new Fog(HAZE, 27, 62);
  const camera = new PerspectiveCamera(30, 1, 1, 120);

  scene.add(new HemisphereLight('#ffffff', '#FFC93F', 1.35));
  const light = new DirectionalLight('#FFF6E0', 2.5);
  light.position.set(-7.5, 15, 13);
  light.target.position.set(0, 5, 0);
  light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  light.shadow.normalBias = 0.03;
  light.shadow.radius = 3;
  Object.assign(light.shadow.camera, { left: -8, right: 8, top: 8.5, bottom: -9, near: 6, far: 27 });
  const glow = new PointLight('#FFE3A0', 0, 12, 1.4); // daylight that spills through the opening doors
  glow.position.set(0, 4.4, -3);
  scene.add(light, light.target, glow);

  // ── Gate ──
  const map = stone(false), bumpMap = stone(true);
  map.repeat.set(0.24, 0.24);
  bumpMap.repeat.copy(map.repeat);
  const ashlar = new MeshStandardMaterial({ color: STONE, map, bumpMap, bumpScale: 1.6, roughness: 0.9 });
  const smooth = (color: string) => new MeshStandardMaterial({ color, bumpMap, bumpScale: 0.5, roughness: 0.8 });
  const pale = smooth('#FFF4D6'), gold = smooth('#F6BE1E'), dark = smooth('#1A1712');
  const brass = new MeshStandardMaterial({ color: '#FFC21F', roughness: 0.34, metalness: 0.35 });
  const gate = new Group();
  scene.add(gate);
  const put = (geometry: BufferGeometry, material: MeshStandardMaterial, x = 0, y = 0, z = 0) => {
    const m = new Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    gate.add(m);
    return m;
  };
  const rect = (x0: number, y0: number, x1: number, y1: number) => new Shape([new Vector2(x0, y0), new Vector2(x1, y0), new Vector2(x1, y1), new Vector2(x0, y1)]);

  const front = rect(-4.6, -3, 4.6, 10.3);
  front.holes.push(new Path(archLine(1.4, -2.9)));
  put(slab(front, -0.6, 0.6, 0.04), ashlar);
  put(slab(band(1.12, 1.42), -0.5, 0.42), pale);
  put(slab(band(0.98, 1.13), -0.5, 0.26, 0.015), dark);
  put(slab(band(0.3, 0.42), -0.5, 0.2, 0.015), dark);
  put(slab(band(0.4, 1), -0.5, 0.08, 0), dark);
  put(slab(band(0, 0.31), -2, 0.08), pale);
  // Pillars and the fan of stones above them
  for (const side of [1, -1] as const) {
    const inner = arcPoint(AR + 0.42, 0, 1).x, outer = arcPoint(AR + 0.98, 0, 1).x;
    put(slab(rect(side > 0 ? inner : -outer, 0, side > 0 ? outer : -inner, IMPOST - 0.24), -0.5, 0.14), ashlar);
    put(slab(rect(side > 0 ? inner - 0.12 : -outer - 0.06, IMPOST - 0.26, side > 0 ? outer + 0.06 : -inner + 0.12, IMPOST), -0.5, 0.3), pale);
    const n = 11;
    for (let i = 0; i < n; i++) {
      const gap = 0.006;
      const t0 = i / n + gap, t1 = (i + 1) / n - (i === n - 1 ? 0 : gap);
      const r0 = AR + 0.42, r1 = AR + 0.98;
      const wedge = new Shape([arcPoint(r0, t0, side), arcPoint(r1, t0, side), arcPoint(r1, (t0 + t1) / 2, side), arcPoint(r1, t1, side), arcPoint(r0, t1, side), arcPoint(r0, (t0 + t1) / 2, side)]);
      put(slab(wedge, -0.5, i % 2 ? 0.24 : 0.16, 0.025), i % 2 ? gold : pale);
    }
  }
  // Zellige frieze framing the arch, with a pale moulding on each side
  const tile = zellige();
  tile.repeat.set(1 / 0.46, 1 / 0.46);
  const tiles = new MeshStandardMaterial({ map: tile, roughness: 0.32 });
  const frame = (a: number, b: number, top0: number, top1: number) => new Shape([[-b, 0], [-b, top1], [b, top1], [b, 0], [a, 0], [a, top0], [-a, top0], [-a, 0]].map(([x, y]) => new Vector2(x, y)));
  put(slab(frame(3.84, 4.3, 9.2, 9.66), 0.5, 0.64, 0.01), tiles);
  put(slab(frame(3.74, 3.85, 9.09, 9.21), 0.5, 0.72, 0.02), pale);
  put(slab(frame(4.29, 4.4, 9.65, 9.77), 0.5, 0.72, 0.02), pale);
  // Rosettes in the two corners above the arch
  for (const side of [1, -1]) {
    const x = side * 2.98, y = 8.36;
    put(slab(starShape(0.6), 0.56, 0.7, 0.02), pale, x, y);
    put(slab(starShape(0.47), 0.66, 0.75, 0.015), dark, x, y);
    put(slab(starShape(0.36), 0.7, 0.82, 0.02), gold, x, y);
    put(new SphereGeometry(0.12, 20, 12), brass, x, y, 0.82);
  }
  // Cornice and stepped merlons
  put(slab(rect(-4.75, 10.2, 4.75, 10.42), -0.6, 0.82), pale);
  put(slab(rect(-4.68, 10.42, 4.68, 10.56), -0.6, 0.72), dark);
  for (let i = 0; i < 9; i++) {
    const s = 0.86, x = -4.2 + i * 1.05;
    const merlon = new Shape([[-0.5, 0], [0.5, 0], [0.5, 0.34], [0.33, 0.34], [0.33, 0.66], [0.17, 0.66], [0.17, 0.96], [-0.17, 0.96], [-0.17, 0.66], [-0.33, 0.66], [-0.33, 0.34], [-0.5, 0.34]].map(([a, b]) => new Vector2(a * s, b * s)));
    put(slab(merlon, -0.05, 0.55), ashlar, x, 10.56);
  }
  // Steps
  put(slab(rect(-3.7, -0.32, 3.7, 0), -2.4, 1.15), pale);
  put(slab(rect(-4.2, -0.66, 4.2, -0.32), -0.5, 1.8), ashlar);
  put(slab(rect(-4.7, -3, 4.7, -0.66), -0.5, 2.4), pale);

  // Two studded doors
  const grain = wood();
  const planks = new MeshStandardMaterial({ map: grain, roughness: 0.62 });
  const doors = [1, -1].map(side => {
    const hinge = new Group();
    hinge.position.set(side * 2.42, 0, -2.1);
    const leaf = new Group();
    leaf.position.x = -side * 1.21;
    hinge.add(leaf);
    const add = (g: BufferGeometry, m: MeshStandardMaterial, x: number, y: number, z: number) => {
      const o = new Mesh(g, m);
      o.position.set(x, y, z);
      o.castShadow = o.receiveShadow = true;
      leaf.add(o);
    };
    add(new BoxGeometry(2.42, 8.2, 0.18), planks, 0, 4.1, 0);
    for (const y of [0.3, 2.5, 4.7, 6.9]) add(new BoxGeometry(2.42, 0.2, 0.24), brass, 0, y, 0);
    const spots: [number, number][] = [];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) spots.push([-0.84 + i * 0.56, 0.95 + r * 2.2 + j * 0.55]);
    const studs = new InstancedMesh(new SphereGeometry(0.085, 14, 8).scale(1, 1, 0.75), brass, spots.length);
    const at = new Object3D();
    spots.forEach(([x, y], i) => { at.position.set(x, y, 0.1); at.updateMatrix(); studs.setMatrixAt(i, at.matrix); });
    studs.castShadow = true;
    leaf.add(studs);
    add(new TorusGeometry(0.24, 0.045, 10, 32), brass, -side * 0.86, 3.5, 0.17);
    add(new SphereGeometry(0.1, 16, 10), brass, -side * 0.86, 3.75, 0.15);
    gate.add(hinge);
    return { hinge, side };
  });

  // Outside the gate the canvas stays clear, so the page's own yellow is the city wall:
  // one invisible sheet hides the city there, another receives the gate's shadow
  const outside = rect(-40, -20, 40, 40);
  outside.holes.push(new Path([new Vector2(-4.5, -2.5), new Vector2(4.5, -2.5), new Vector2(4.5, 10.2), new Vector2(-4.5, 10.2)]));
  const screen = new Mesh(new ShapeGeometry(outside), new MeshBasicMaterial({ colorWrite: false }));
  screen.position.z = -0.62;
  screen.renderOrder = -2;
  const wallShadow = new Mesh(new ShapeGeometry(outside), new ShadowMaterial({ opacity: 0.26, color: '#3a2600' }));
  wallShadow.position.z = -0.61;
  wallShadow.receiveShadow = true;
  wallShadow.renderOrder = -1;
  scene.add(screen, wallShadow);

  // ── City behind the doors ──
  const city = new Group();
  scene.add(city);
  const backdrop = new Mesh(new PlaneGeometry(90, 34), new MeshBasicMaterial({ map: sky(), fog: false }));
  backdrop.position.set(0, 12, -44);
  const sun = new Mesh(new PlaneGeometry(13, 13), new MeshBasicMaterial({ map: halo(), transparent: true, depthWrite: false, fog: false }));
  sun.position.set(-3.2, 9.4, -43);
  city.add(backdrop, sun);
  const ridge = (tops: number[], base: number, z: number, color: string) => {
    const s = new Shape();
    s.moveTo(-30, -4);
    tops.forEach((h, i) => s.lineTo(-30 + (i * 60) / (tops.length - 1), base + h));
    s.lineTo(30, -4);
    const m = new Mesh(new ShapeGeometry(s), new MeshBasicMaterial({ color, fog: false }));
    m.position.z = z;
    city.add(m);
  };
  ridge([1, 2.4, 1.6, 3.4, 2.2, 4.2, 2.8, 5, 3.6, 5.6, 3.2, 4.6, 2.6, 5.2, 3, 4, 2, 3.2, 1.4], 1.2, -42, WHITE);
  ridge([1, 1.8, 1, 2.2, 1.2, 2.6, 1.4, 2.1, 1.2, 2.8, 1.5, 2.2, 1.1, 2.4, 1], 0.4, -41, '#FFE59C');

  const painted = new MeshLambertMaterial({ vertexColors: true });
  const ground = new Mesh(new PlaneGeometry(60, 44).rotateX(-Math.PI / 2), new MeshLambertMaterial({ color: '#FFDD8C' }));
  ground.position.set(0, -0.02, -24.1);
  const avenue = canvasTexture(128, 128, x => {
    x.fillStyle = '#E8C169';
    x.fillRect(0, 0, 128, 128);
    x.fillStyle = '#FFF1CC';
    x.fillRect(3, 3, 122, 58);
    x.fillRect(-61, 67, 122, 58);
    x.fillRect(67, 67, 122, 58);
  });
  avenue.repeat.set(5, 26);
  const street = new Mesh(new PlaneGeometry(3.4, 15.5).rotateX(-Math.PI / 2), new MeshLambertMaterial({ map: avenue }));
  street.position.set(0, 0, -9.6);
  const minaret = new Mesh(koutoubia(), painted);
  minaret.position.set(0.2, 0, -18.5);
  minaret.rotation.y = 0.5;
  minaret.scale.setScalar(1.07);
  city.add(ground, street, minaret);

  const blocks: BufferGeometry[] = [];
  const homes = [[-4.1, -6.5, 2.4, 2.1], [4.2, -7.2, 2.7, 2.2], [-4.4, -9.8, 3.2, 2.4], [4.5, -10.6, 2.6, 2.3], [-3.9, -13, 2.5, 2], [4.6, -13.8, 3.1, 2.2], [-5.6, -15.8, 3.4, 2.6], [-2.9, -16.6, 2.2, 1.9], [3.6, -17.2, 2.4, 2], [6.2, -16.6, 3.6, 2.4], [-6.4, -20.4, 3.2, 2.8], [-3.1, -21, 2.8, 2.4], [3.7, -22, 3.3, 2.6], [7, -22.5, 3, 2.6], [-1.4, -24, 2.4, 2], [1.6, -25, 2.8, 2.2]];
  homes.forEach(([x, z, h, w], i) => blocks.push(house(w, h, w * 0.95, i).rotateY(x < 0 ? 0.42 : -0.42).translate(x, 0, z)));
  const quarter = new Mesh(mergeGeometries(blocks), painted);
  city.add(quarter);

  // Palms: the wind runs in the shader, so every frond moves on its own
  const wind = { value: 0 };
  const leaves = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide });
  leaves.onBeforeCompile = shader => {
    shader.uniforms.wind = wind;
    shader.vertexShader = 'uniform float wind;\nattribute vec2 sway;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
      vec3 transformed = vec3(position);
      float at = wind + modelMatrix[3].x * .6 + modelMatrix[3].z * .35;
      float gust = .6 + .4 * sin(at * .37);
      transformed.y += sway.x * gust * .4 * sin(at * 2.1 + sway.y);
      transformed.x += sway.x * gust * .36 * sin(at * 1.6 + sway.y * 1.7) + gust * .012 * position.y * position.y * sin(at * .9);
      transformed.z += sway.x * gust * .3 * cos(at * 1.8 + sway.y);`);
  };
  const kinds = [palm(4.7, 11), palm(5.7, 47), palm(3.5, 83)];
  [[-1.62, -5.6, 0, 1], [1.72, -6.2, 2, 1.12], [-2.2, -9.4, 2, 1.1], [2.5, -10.4, 1, 0.98], [-2.7, -14.5, 0, 1], [3.3, -16, 1, 1], [-5, -19, 1, 1.15], [5.6, -21, 0, 1.3]].forEach(([x, z, k, s], i) => {
    const p = new Mesh(kinds[k], leaves);
    p.position.set(x, 0, z);
    p.rotation.y = i * 1.9;
    p.scale.setScalar(s);
    city.add(p);
  });

  // Birds crossing the sky
  const wing = (side: number) => {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, -0.04, side * 0.55, 0.06, 0.05, 0, 0, 0.07]), 3));
    return g;
  };
  const ink = new MeshBasicMaterial({ color: BLACK, side: DoubleSide });
  const birds = Array.from({ length: 6 }, (_, i) => {
    const bird = new Group();
    const wings = [-1, 1].map(s => { const m = new Mesh(wing(s), ink); bird.add(m); return m; });
    bird.scale.setScalar(0.62 + (i % 3) * 0.12);
    city.add(bird);
    return { bird, wings, i };
  });

  // Dust in the light of the doorway
  const motes = new InstancedMesh(new CircleGeometry(0.022, 6), new MeshBasicMaterial({ color: WHITE, transparent: true, opacity: 0.8, side: BackSide }), 46);
  motes.material.side = DoubleSide;
  city.add(motes);
  const spot = new Object3D();
  const seeds = Array.from({ length: 46 }, (_, i) => { const r = random(i * 97 + 13); r(); return [(r() - 0.5) * 3.8, r() * 6.5, -2.6 - r() * 5, r() * 6.28]; });

  // ── Movement ──
  const timer = new Timer();
  let elapsed = still ? 40 : 0;
  let running = 0;
  let distance = 24;
  let targetX = 0, targetY = 0, viewX = 0, viewY = 0;

  const draw = (dt: number) => {
    elapsed += dt;
    const t = elapsed;
    const opened = easeInOut(MathUtils.clamp((t - 0.55) / 2.8, 0, 1));
    doors.forEach(({ hinge, side }) => { hinge.rotation.y = -side * opened * 1.47; });
    glow.intensity = opened * 11;

    wind.value = still ? 3 : t;
    birds.forEach(({ bird, wings, i }) => {
      const x = ((t * 0.55 + i * 0.62) % 17) - 8.5;
      bird.position.set(x, 9.1 + Math.sin(i * 2.3) * 0.7 + Math.sin(t * 0.5 + i) * 0.22, -21 - (i % 3));
      bird.rotation.y = 1.45;
      const flap = Math.sin(t * 7 + i * 1.4) * 0.55;
      wings[0].rotation.z = -flap;
      wings[1].rotation.z = flap;
    });
    seeds.forEach(([x, y, z, p], i) => {
      spot.position.set(x + Math.sin(t * 0.3 + p) * 0.4, (y + t * 0.09) % 6.6, z + Math.cos(t * 0.24 + p) * 0.3);
      spot.updateMatrix();
      motes.setMatrixAt(i, spot.matrix);
    });
    motes.instanceMatrix.needsUpdate = true;
    motes.material.opacity = opened * 0.8;

    const follow = 1 - Math.pow(0.03, dt);
    viewX += (targetX - viewX) * follow;
    viewY += (targetY - viewY) * follow;
    // Walks up to the gate while it opens, then drifts slowly from side to side
    const walk = easeOut(MathUtils.clamp(t / 4.4, 0, 1));
    const drift = still ? 0 : Math.sin(t * 0.26) * walk;
    camera.position.set(viewX * 3 + drift * 1.5, 5 - viewY * 1 + Math.sin(t * 0.33) * 0.15, distance + (1 - walk) * 3.2);
    camera.lookAt(viewX * 0.2, 5.42, 0);
    // Once the doors are open the shadows no longer change, so they are not drawn again
    renderer.shadowMap.autoUpdate = opened < 1;
    renderer.render(scene, camera);
  };

  // Keeps the page smooth on slower devices: first a lighter picture, then a still one
  let width = 0, height = 0, quality = 1, frozen = false, last = 0, frames = 0, slow = 0, verySlow = 0;
  const applySize = () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 500 ? 1.75 : 2) * quality);
    renderer.setSize(width, height, false);
  };
  const watch = (ms: number) => {
    // Counts slow pictures rather than averaging, so a single hiccup changes nothing
    if (ms > 26) slow++;
    if (ms > 50) verySlow++;
    if (++frames < 24) return;
    const heavy = slow > 14, stuck = verySlow > 14;
    frames = slow = verySlow = 0;
    if (heavy && quality > 0.5) {
      quality = Math.max(0.5, quality * 0.7);
      applySize();
    } else if (stuck) {
      frozen = true;
      quality = 1; // one last, sharp picture
      applySize();
      elapsed = Math.max(elapsed, 40);
    }
  };
  const loop = (now: number) => {
    running = requestAnimationFrame(loop);
    if (now - last < 12) return; // 60 pictures a second are enough on faster screens
    if (last) watch(now - last);
    last = now;
    timer.update(now);
    draw(Math.min(timer.getDelta(), 0.1));
    if (frozen) {
      cancelAnimationFrame(running);
      running = 0;
    }
  };

  return {
    // Lets the graphics card get ready in the background, so the page does not stall
    prepare: () => renderer.compileAsync(scene, camera),
    resize(w, h) {
      if (!w || !h) return;
      width = w;
      height = h;
      applySize();
      camera.aspect = width / height;
      const half = Math.tan(MathUtils.degToRad(camera.fov / 2));
      distance = Math.max(6.35 / half, 5.35 / (half * camera.aspect)) + 0.8;
      (scene.fog as Fog).near = distance + 9;
      (scene.fog as Fog).far = distance + 62;
      camera.updateProjectionMatrix();
      if (!running) draw(0);
    },
    start() {
      if (running || still || frozen) return;
      timer.reset();
      last = frames = slow = verySlow = 0;
      running = requestAnimationFrame(loop);
    },
    stop() {
      cancelAnimationFrame(running);
      running = 0;
    },
    point(x, y) { targetX = MathUtils.clamp(x, -1, 1); targetY = MathUtils.clamp(y, -1, 1); },
    dispose() {
      cancelAnimationFrame(running);
      scene.traverse(o => {
        const m = o as Mesh;
        m.geometry?.dispose();
        (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach(x => {
          (x as MeshStandardMaterial).map?.dispose();
          (x as MeshStandardMaterial).bumpMap?.dispose();
          x.dispose();
        });
      });
      renderer.dispose();
    }
  };
}

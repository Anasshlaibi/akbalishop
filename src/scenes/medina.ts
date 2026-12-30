import {
  AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, ConeGeometry,
  CylinderGeometry, DirectionalLight, DoubleSide, Group, HemisphereLight, InstancedMesh, MathUtils, Mesh,
  MeshBasicMaterial, MeshLambertMaterial, MeshPhongMaterial, Object3D, PCFShadowMap, Path, PerspectiveCamera,
  PlaneGeometry, RepeatWrapping, SRGBColorSpace, Scene, Shape, ShapeGeometry, SphereGeometry, Timer, WebGLRenderer
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Marrakech standing on a camera lens: the medina, its ramparts and the Koutoubia on the
// front glass, with a zellige star behind it that opens and closes like an aperture.
// Loaded only when the section comes near the screen. Colours: yellow, white, black.

const YELLOW = '#FFCC33';
const SAND = '#FFE08A';
const WHITE = '#FFFFFF';
const BLACK = '#0B0B0B';

export interface MedinaScene {
  resize: (width: number, height: number) => void;
  start: () => void;
  stop: () => void;
  point: (x: number, y: number) => void;
  spin: (delta: number) => void;
  dispose: () => void;
}

// Everything built from many small pieces is merged into one mesh, coloured per vertex
const paint = (geometry: BufferGeometry, color: string) => {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  g.deleteAttribute('uv');
  const c = new Color(color);
  const data = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < data.length; i += 3) data.set([c.r, c.g, c.b], i);
  g.setAttribute('color', new BufferAttribute(data, 3));
  return g;
};
const box = (w: number, h: number, d: number, x: number, y: number, z: number, color: string) =>
  paint(new BoxGeometry(w, h, d).translate(x, y + h / 2, z), color);

const archShape = (w: number, h: number) => {
  const s = new Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(-w / 2, h * 0.55);
  s.quadraticCurveTo(-w / 2, h * 0.84, 0, h);
  s.quadraticCurveTo(w / 2, h * 0.84, w / 2, h * 0.55);
  s.lineTo(w / 2, 0);
  return s;
};
const arch = (w: number, h: number, color: string) => paint(new ShapeGeometry(archShape(w, h), 6), color);

// The same pieces on the four faces of a square building
const onFaces = (half: number, make: () => BufferGeometry[]) =>
  [0, 1, 2, 3].flatMap(i => make().map(g => g.translate(0, 0, half).rotateY((i * Math.PI) / 2)));

const crenels = (half: number, y: number, size: number, count: number, color: string) =>
  onFaces(half - size / 2, () =>
    Array.from({ length: count }, (_, i) =>
      box(size, size * 1.25, size, -half + size / 2 + (i * (2 * half - size)) / (count - 1), y, 0, color)));

const koutoubia = () => mergeGeometries([
  box(1.7, 5.2, 1.7, 0, 0, 0, WHITE),
  box(1.78, 0.16, 1.78, 0, 5.04, 0, BLACK),
  box(1.74, 0.42, 1.74, 0, 4.5, 0, YELLOW),
  ...crenels(0.85, 5.2, 0.19, 5, WHITE),
  ...onFaces(0.86, () => [
    arch(0.5, 0.95, BLACK).translate(-0.35, 3.3, 0), arch(0.5, 0.95, BLACK).translate(0.35, 3.3, 0),
    arch(0.78, 1.2, YELLOW).translate(0, 1.72, 0), arch(0.5, 0.92, BLACK).translate(0, 1.76, 0.01),
    arch(0.5, 0.95, BLACK).translate(0, 0.35, 0)
  ]),
  box(0.86, 1.15, 0.86, 0, 5.2, 0, WHITE),
  box(0.9, 0.12, 0.9, 0, 6.12, 0, YELLOW),
  ...crenels(0.43, 6.35, 0.12, 4, WHITE),
  ...onFaces(0.44, () => [arch(0.36, 0.62, BLACK).translate(0, 5.38, 0)]),
  paint(new SphereGeometry(0.34, 20, 12).scale(1, 1.15, 1).translate(0, 6.55, 0), YELLOW),
  paint(new CylinderGeometry(0.025, 0.025, 0.95, 6).translate(0, 7.25, 0), BLACK),
  paint(new SphereGeometry(0.13, 12, 8).translate(0, 7.05, 0), YELLOW),
  paint(new SphereGeometry(0.1, 12, 8).translate(0, 7.3, 0), YELLOW),
  paint(new SphereGeometry(0.07, 12, 8).translate(0, 7.5, 0), YELLOW)
]);

const house = (w: number, h: number, d: number, style: number) => {
  const wall = style % 4 === 3 ? YELLOW : WHITE;
  const parts = [
    box(w, h, d, 0, 0, 0, wall),
    box(w + 0.06, 0.07, d + 0.06, 0, h, 0, style % 3 ? wall : BLACK),
    arch(0.24, 0.46, BLACK).translate(-w * 0.18, 0, d / 2 + 0.01),
    arch(0.15, 0.26, BLACK).translate(w * 0.24, h * 0.56, d / 2 + 0.01),
    arch(0.15, 0.26, BLACK).rotateY(Math.PI / 2).translate(w / 2 + 0.01, h * 0.5, 0),
    arch(0.24, 0.46, BLACK).rotateY(Math.PI).translate(0, 0, -d / 2 - 0.01),
    arch(0.15, 0.26, BLACK).rotateY(-Math.PI / 2).translate(-w / 2 - 0.01, h * 0.55, 0)
  ];
  if (style % 5 === 1) parts.push(paint(new SphereGeometry(w * 0.32, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, h + 0.06, 0), YELLOW));
  if (style % 5 === 3) parts.push(box(w * 0.5, 0.36, d * 0.5, w * 0.16, h, -d * 0.12, WHITE));
  return mergeGeometries(parts);
};

const RAMPART = 4.5;
const ramparts = () => {
  const parts: BufferGeometry[] = [];
  const n = 56;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2; // 0 faces the viewer: the gate stands there
    if (i < 2 || i > n - 2) continue;
    const isTower = i % 8 === 4;
    const h = isTower ? 1.12 : 0.74;
    const w = isTower ? 0.62 : 0.53;
    const piece = [box(w, h, isTower ? 0.5 : 0.2, 0, 0, RAMPART, YELLOW)];
    for (const x of isTower ? [-0.22, 0, 0.22] : [-0.13, 0.13]) piece.push(box(0.13, 0.15, 0.18, x, h, RAMPART, YELLOW));
    piece.forEach(p => parts.push(p.rotateY(a)));
  }
  parts.push(
    box(1.5, 1.6, 0.6, 0, 0, RAMPART, WHITE), box(1.58, 0.1, 0.68, 0, 1.5, RAMPART, BLACK),
    ...[-0.62, -0.31, 0, 0.31, 0.62].map(x => box(0.17, 0.2, 0.3, x, 1.6, RAMPART, WHITE)),
    arch(1.12, 1.36, YELLOW).translate(0, 0, RAMPART + 0.31), arch(0.92, 1.18, BLACK).translate(0, 0, RAMPART + 0.32),
    arch(0.72, 0.99, WHITE).translate(0, 0, RAMPART + 0.33), arch(0.6, 0.86, BLACK).translate(0, 0, RAMPART + 0.34)
  );
  return mergeGeometries(parts);
};

const palm = () => {
  const parts = [paint(new CylinderGeometry(0.035, 0.07, 1.5, 6).translate(0, 0.75, 0), BLACK)];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    for (const [len, out, drop, tilt] of [[0.42, 0.18, 0.04, 1.35], [0.4, 0.5, -0.07, 2.05]]) {
      parts.push(paint(new ConeGeometry(0.085, len, 4).scale(1, 1, 0.35).rotateX(tilt).translate(0, 1.52 + drop, out).rotateY(a), BLACK));
    }
  }
  return mergeGeometries(parts);
};

const lensText = () => {
  const c = document.createElement('canvas');
  c.width = 4096;
  c.height = 128;
  const x = c.getContext('2d')!;
  x.fillStyle = BLACK;
  x.fillRect(0, 0, c.width, c.height);
  x.textBaseline = 'middle';
  for (let i = 0; i < 4; i++) {
    const o = i * 1024;
    x.font = '700 62px Archivo, Arial, sans-serif';
    x.fillStyle = WHITE;
    x.fillText('AKABLISHOP', o + 40, 66);
    x.fillStyle = YELLOW;
    x.fillText('MARRAKECH', o + 520, 66);
    x.beginPath();
    x.arc(o + 482, 64, 11, 0, 7);
    x.fill();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = RepeatWrapping;
  t.anisotropy = 8;
  return t;
};

const shadowBlob = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d')!;
  const g = x.createRadialGradient(64, 64, 34, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,.6)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
};

const easeOutBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function createMedina(canvas: HTMLCanvasElement, still: boolean): MedinaScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 1, 90);

  scene.add(new HemisphereLight('#ffffff', YELLOW, 1.5), new AmbientLight('#ffffff', 0.45));
  const sunLight = new DirectionalLight('#ffffff', 2.4);
  sunLight.position.set(-8, 13, 9);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.normalBias = 0.04;
  Object.assign(sunLight.shadow.camera, { left: -7, right: 7, top: 8, bottom: -6, near: 2, far: 34 });
  scene.add(sunLight);

  const painted = new MeshLambertMaterial({ vertexColors: true });
  const model = new Group(); // follows the pointer
  const table = new Group(); // turns
  model.add(table);
  scene.add(model);

  // ── The lens ──
  const gloss = new MeshPhongMaterial({ color: '#161616', specular: '#8a8a8a', shininess: 46 });
  const metal = new MeshPhongMaterial({ color: YELLOW, specular: '#ffffff', shininess: 60 });
  const barrel = (rTop: number, rBottom: number, h: number, y: number, material: MeshPhongMaterial | MeshPhongMaterial[]) => {
    const m = new Mesh(new CylinderGeometry(rTop, rBottom, h, 96), material);
    m.position.y = y - h / 2;
    m.receiveShadow = true;
    return m;
  };
  const text = lensText();
  table.add(
    barrel(5, 5, 0.16, 0, gloss),
    barrel(4.98, 4.98, 0.62, -0.16, [new MeshPhongMaterial({ map: text, specular: '#666666', shininess: 40 }), gloss, gloss])
  );
  model.add(barrel(5.02, 5.02, 0.09, -0.78, metal), barrel(4.86, 4.86, 0.9, -0.87, gloss), barrel(4.9, 4.7, 0.3, -1.77, gloss), barrel(4.5, 4.5, 0.12, -2.07, metal), barrel(4.35, 4.35, 0.3, -2.19, gloss));
  const ridges = new InstancedMesh(new BoxGeometry(0.17, 0.66, 0.16), gloss, 100);
  const place = new Object3D();
  for (let i = 0; i < 100; i++) {
    const a = (i / 100) * Math.PI * 2;
    place.position.set(Math.sin(a) * 4.92, -1.32, Math.cos(a) * 4.92);
    place.rotation.y = a;
    place.updateMatrix();
    ridges.setMatrixAt(i, place.matrix);
  }
  model.add(ridges);
  const ground = new Mesh(new CircleGeometry(4.86, 72).rotateX(-Math.PI / 2), new MeshLambertMaterial({ color: SAND }));
  ground.position.y = 0.012;
  ground.receiveShadow = true;
  table.add(ground);
  const blob = new Mesh(new PlaneGeometry(11.6, 11.6).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: shadowBlob(), transparent: true, depthWrite: false }));
  blob.position.y = -2.55;
  scene.add(blob);

  // ── The city: every piece grows out of the glass in turn ──
  const growing: { mesh: Mesh; delay: number }[] = [];
  const grow = (geometry: BufferGeometry, x: number, z: number, turn: number, delay: number) => {
    const mesh = new Mesh(geometry, painted);
    mesh.position.set(x, 0, z);
    mesh.rotation.y = turn;
    mesh.castShadow = mesh.receiveShadow = true;
    table.add(mesh);
    growing.push({ mesh, delay });
    return mesh;
  };
  grow(ramparts(), 0, 0, 0, 0.1);
  grow(koutoubia(), 0.35, -0.5, Math.PI / 10, 0.9);

  // Houses in two rings around the tower, leaving a street behind the gate
  const homes: [number, number][] = [];
  for (let i = 0; i < 11; i++) homes.push([2.35, 0.42 + (i / 11) * Math.PI * 2]);
  for (let i = 0; i < 17; i++) homes.push([3.6, 0.3 + (i / 17) * (Math.PI * 2 - 0.35)]);
  homes.forEach(([r, a], i) => {
    const rnd = (k: number) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
    const h = r < 3 ? 1.1 + rnd(1) * 0.75 : 0.6 + rnd(1) * 0.7;
    grow(house(0.8 + rnd(2) * 0.28, h, 0.8 + rnd(3) * 0.22, i), Math.sin(a) * r, Math.cos(a) * r, a + (rnd(4) - 0.5) * 0.3, 0.35 + i * 0.045);
  });

  const palmGeometry = palm();
  const palms = [[0.55, 3.05, 1], [-0.75, 3.2, 1.15], [1.5, 1.45, 1.3], [-1.35, 1.5, 1.4], [-2.95, 0.35, 1.25], [2.95, -0.2, 1.2], [-1.5, -2.9, 1.3], [1.9, -2.7, 1.2], [2.3, 2.95, 1.05], [-2.75, 2.45, 1.1]]
    .map(([x, z, s], i) => {
      const mesh = grow(palmGeometry, x, z, i, 1.3 + i * 0.07);
      mesh.userData.size = s;
      return mesh;
    });

  // ── The sun: a zellige star with a working eight-blade aperture ──
  const sun = new Group();
  const star = new Shape();
  for (let i = 0; i < 16; i++) {
    const r = i % 2 ? 3.6 * 0.7654 : 3.6;
    const a = (i * Math.PI) / 8;
    if (i) star.lineTo(r * Math.cos(a), r * Math.sin(a)); else star.moveTo(r, 0);
  }
  star.holes.push(new Path().absarc(0, 0, 2.05, 0, Math.PI * 2, true));
  const flat = (color: string) => new MeshBasicMaterial({ color, side: DoubleSide });
  const face = new Mesh(new ShapeGeometry(star, 40), flat(WHITE));
  face.position.z = 0.3;
  const rim = new Mesh(new ShapeGeometry((() => { const s = new Shape().absarc(0, 0, 2.2, 0, Math.PI * 2, false); s.holes.push(new Path().absarc(0, 0, 2.05, 0, Math.PI * 2, true)); return s; })(), 48), flat(BLACK));
  rim.position.z = 0.31;
  const glow = new Mesh(new CircleGeometry(2.1, 48), flat(YELLOW));
  const iris = new Group();
  const blades = Array.from({ length: 8 }, (_, i) => {
    const holder = new Group();
    holder.rotation.z = (i * Math.PI) / 4;
    const blade = new Group();
    const body = new Mesh(new PlaneGeometry(1, 2.4).translate(0.5, 0, 0), flat(i % 2 ? '#1c1c1c' : BLACK));
    const edge = new Mesh(new PlaneGeometry(0.035, 2.4), flat('#5a5a5a'));
    edge.position.z = 0.004;
    blade.add(body, edge);
    blade.position.z = 0.02 + i * 0.03;
    holder.add(blade);
    iris.add(holder);
    return { blade, body };
  });
  sun.add(glow, iris, face, rim);
  sun.position.set(3.1, 5, -8);
  scene.add(sun);
  const setAperture = (open: number) => {
    const d = 0.28 + open * 1.45;
    blades.forEach(({ blade, body }) => { blade.position.x = d; body.scale.x = 2.32 - d; });
    iris.rotation.z = open * 0.9;
  };

  // ── The drone filming the city ──
  const drone = new Group();
  drone.add(new Mesh(mergeGeometries([
    box(0.42, 0.13, 0.26, 0, 0, 0, BLACK), box(0.16, 0.14, 0.14, 0, -0.13, 0.12, YELLOW),
    paint(new BoxGeometry(1, 0.045, 0.06).rotateY(Math.PI / 4).translate(0, 0.08, 0), BLACK),
    paint(new BoxGeometry(1, 0.045, 0.06).rotateY(-Math.PI / 4).translate(0, 0.08, 0), BLACK)
  ]), painted));
  const rotors = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => {
    const r = new Mesh(new BoxGeometry(0.52, 0.015, 0.045), flat(BLACK));
    r.position.set(x * 0.35, 0.14, z * 0.35);
    drone.add(r);
    return r;
  });
  drone.traverse(o => { o.castShadow = true; });
  scene.add(drone);

  // ── Movement ──
  const timer = new Timer();
  let elapsed = still ? 60 : 0;
  let running = 0;
  let turn = 0.32;
  let velocity = 0;
  let targetX = 0, targetY = 0, tiltX = 0, tiltY = 0;

  const draw = (dt: number) => {
    elapsed += dt;
    const t = elapsed;
    for (const { mesh, delay } of growing) {
      const k = MathUtils.clamp((t - delay) / 0.95, 0, 1);
      const size = (mesh.userData.size as number) || 1;
      mesh.scale.set(size * (0.7 + 0.3 * k), Math.max(size * easeOutBack(k), 0.001), size * (0.7 + 0.3 * k));
      mesh.visible = k > 0;
    }
    palms.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.3 + i) * 0.045; p.rotation.x = Math.cos(t * 1.05 + i * 2) * 0.035; });

    velocity *= Math.pow(0.04, dt);
    turn += (still ? 0 : dt * 0.16) + velocity * dt;
    const arrive = easeOut(MathUtils.clamp(t / 2.4, 0, 1));
    table.rotation.y = turn - (1 - arrive) * 2.2;
    ridges.rotation.y = -table.rotation.y * 0.6;
    const follow = 1 - Math.pow(0.02, dt);
    tiltX += (targetX - tiltX) * follow;
    tiltY += (targetY - tiltY) * follow;
    model.rotation.set(tiltY * 0.09, tiltX * 0.22, 0);
    model.position.y = (1 - arrive) * -3 + Math.sin(t * 0.9) * 0.07;

    blob.position.y = -2.62 + (1 - arrive) * -3;
    blob.material.opacity = arrive;

    const rise = easeOut(MathUtils.clamp((t - 0.5) / 2, 0, 1));
    sun.position.set(3.1 - tiltX * 0.7, -1 + rise * 6.2 + tiltY * 0.3, -8);
    sun.rotation.z = t * 0.05;
    setAperture(still ? 0.55 : rise * (0.5 - 0.5 * Math.cos(t * 0.75)));

    const a = t * 0.42 + 2.4;
    drone.position.set(Math.sin(a) * 4.7, 4.5 + Math.sin(t * 0.8) * 0.5 + (1 - rise) * 6, Math.cos(a) * 3.4);
    drone.rotation.set(0.12, a + Math.PI / 2, Math.sin(t) * 0.08);
    rotors.forEach(r => { r.rotation.y = t * 34; });

    renderer.render(scene, camera);
  };
  const loop = (now: number) => {
    timer.update(now);
    draw(Math.min(timer.getDelta(), 0.05));
    running = requestAnimationFrame(loop);
  };

  return {
    resize(width, height) {
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 500 ? 1.75 : 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      // Keep the whole lens and tower in view whatever the shape of the box
      const half = Math.tan(MathUtils.degToRad(camera.fov / 2));
      const distance = Math.max(6.1 / half, 6.1 / (half * camera.aspect)) + 2;
      camera.position.set(0, 2.6 + distance * 0.24, distance);
      camera.lookAt(0, 2.35, 0);
      camera.updateProjectionMatrix();
      if (!running) draw(0);
    },
    start() {
      if (running || still) return;
      timer.reset();
      running = requestAnimationFrame(loop);
    },
    stop() {
      cancelAnimationFrame(running);
      running = 0;
    },
    point(x, y) { targetX = x; targetY = y; },
    spin(delta) { velocity = MathUtils.clamp(velocity + delta, -5, 5); },
    dispose() {
      cancelAnimationFrame(running);
      scene.traverse(o => {
        const m = o as Mesh;
        m.geometry?.dispose();
        (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach(x => {
          (x as MeshPhongMaterial).map?.dispose();
          x.dispose();
        });
      });
      renderer.dispose();
    }
  };
}

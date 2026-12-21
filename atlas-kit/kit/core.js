import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ---------------------------------------------------------------------
   Helpers
   --------------------------------------------------------------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const isMobile = () => matchMedia('(max-width: 760px)').matches;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* Shared UI icons. Organs add their condition icons to ICONS.d */
const ICONS = {
  chev: '<svg class="chev" width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m1 1 6 6-6 6"/></svg>',
  check: '<svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 6.5 2.5 2.5L10 3"/></svg>',
  info: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r=".6" fill="currentColor"/></svg>',
  target: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg>',
  play: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>',
  pause: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>',
  d: {},
};

/* ---------------------------------------------------------------------
   Renderer, scene, camera, lights
   --------------------------------------------------------------------- */
const canvas = $('#gl');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  $('#ldMsg').textContent = 'Sorry — 3D graphics (WebGL) are not available on this device or browser.';
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile() ? 1.75 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.localClippingEnabled = true;
renderer.setClearColor(0x000000, 0);
const MAX_ANISO = renderer.capabilities.getMaxAnisotropy();

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 100);
camera.position.set(7.5, 3.2, 12);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enablePan = true;          // right-drag (or two fingers) always slides the view; the Move button makes left-drag slide too
controls.screenSpacePanning = true;
controls.panSpeed = 0.9;
controls.rotateSpeed = 0.85;
controls.zoomSpeed = 0.9;
controls.minDistance = 0.9;
controls.maxDistance = 14;
controls.autoRotateSpeed = 0.7;

scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x1a120c, 0.6));
const key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(3, 4, 5); scene.add(key);
const rim = new THREE.DirectionalLight(0x8fb4ff, 1.3); rim.position.set(-4, 2.5, -3.5); scene.add(rim);
const fill = new THREE.DirectionalLight(0xffe2c8, 0.65); fill.position.set(-3, -2, 4); scene.add(fill);
const under = new THREE.DirectionalLight(0xffffff, 0.35); under.position.set(2, -4, -1); scene.add(under);

/* ---------------------------------------------------------------------
   Cutaways: three world-space clip planes. Each keeps the side where
   coordinate <= constant. Organs define CUTS = { name: { x, y, z } }
   (omitted axes stay at 3 = no cut) and pick a clip set per material.
   --------------------------------------------------------------------- */
const planeX = new THREE.Plane(V3(-1, 0, 0), 3);
const planeY = new THREE.Plane(V3(0, -1, 0), 3);
const planeZ = new THREE.Plane(V3(0, 0, -1), 3);
const CLIP_ALL = [planeX, planeY, planeZ], CLIP_X = [planeX], NO_CLIP = [];
const clipCur = { x: 3, y: 3, z: 3 };

function mat(opts, clip = CLIP_ALL, Cls = THREE.MeshPhysicalMaterial) { const m = new Cls(opts); m.clippingPlanes = clip; return m; }
function canvasTex(cv, srgb = true) { const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAX_ANISO; return t; }
function makeDotTexture() {
  const S = 64, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.65)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, S, S); return canvasTex(cv, false);
}
function makeShadowTexture() {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.5, 'rgba(0,0,0,.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, S, S); return canvasTex(cv, false);
}
const DOT = makeDotTexture();

/* Variable-radius tube with outward normals */
function vtube(curve, rFn, segs = 120, radial = 24) {
  const fr = curve.computeFrenetFrames(segs, false);
  const pos = [], nor = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, p = curve.getPointAt(t), N = fr.normals[i], B = fr.binormals[i], r = rFn(t);
    for (let j = 0; j <= radial; j++) {
      const a = j / radial * TAU, c = Math.cos(a), s = Math.sin(a);
      const nx = c * N.x + s * B.x, ny = c * N.y + s * B.y, nz = c * N.z + s * B.z;
      pos.push(p.x + r * nx, p.y + r * ny, p.z + r * nz); nor.push(nx, ny, nz);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = a + 1, c = a + radial + 1, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx); return g;
}
const curve = pts => new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V3(...p)), false, 'centripetal');
function lumpy(geo, amp, seed = 1) {
  const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const l = v.length();
    const n = Math.sin(v.x * 7.1 + seed) * Math.sin(v.y * 6.3 + seed * 2) * Math.sin(v.z * 5.7 + seed * 3) + 0.5 * Math.sin(v.x * 15 + v.y * 11 + seed);
    v.multiplyScalar((l + amp * n) / l); p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals(); return geo;
}

/* ---------------------------------------------------------------------
   Model registry. Organs add meshes to `model` and register them:
   addPart(key, mesh, layer?) makes a mesh pickable as PARTS[key];
   a mesh may instead carry userData.partAt(localPoint) → key.
   addLayer(layer, obj) lets the Layers popover toggle it.
   --------------------------------------------------------------------- */
const model = new THREE.Group(); scene.add(model);
const partMeshes = {}; const pickables = []; const layerObjs = {};
function addPart(key, obj, layer) { (partMeshes[key] ||= []).push(obj); obj.userData.part = key; pickables.push(obj); if (layer) (layerObjs[layer] ||= []).push(obj); }
function addPickable(obj, layer) { pickables.push(obj); if (layer) (layerObjs[layer] ||= []).push(obj); }
function addLayer(layer, obj) { (layerObjs[layer] ||= []).push(obj); }
function contactShadow(w, d, y, z = 0, opacity = 0.6) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, depthWrite: false, opacity }));
  m.rotation.x = -Math.PI / 2; m.position.set(0, y, z); model.add(m); return m;
}

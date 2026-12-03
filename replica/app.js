import * as THREE from './assets/vendor/three/three.module.CFOTFKy5.js';
import { CATALOG, paintDisc, makeCanvas, discOutputs } from './discs.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Our own invented catalog; the disc art is painted from it (discs.js).
const FILMS = CATALOG;

// Master config copied from main.pretty.js:85-228 (audit §1).
const C = {
  edgeBleed: 0.026, discThickness: 0.01, hubSize: 0.24, holeSize: 0.14,
  galleryScale: 1.08, hGap: 2.3, depthGap: 1, activeDiscY: 0.06,
  galleryRotX: -30, galleryRotY: -30, inactiveScale: 0.8,
  cameraDistance: 4.4, cameraFOV: 40, exposure: 0.86,
  hoverTiltStrength: 0.21, dragSensitivity: 0.95, dragVelocitySmoothing: 0.32,
  dragMaxVelocity: 0.5, friction: 0.89, dragStartDistance: 5,
  snapDuration: 0.46, flowLean: 0.055, flowLeanMax: 0.3, flowBank: 0.32,
  flowDip: 0.014, flowDipMax: 0.09,
  followTight: 15, followBase: 11, followFalloff: 1.15, followMin: 6.5,
  spawnSlide: 0.9, spawnShrink: 0.72,
  pushDamping: 4.5, pushReturn: 3.4, pressDepth: 0.55, pressTilt: 1.5,
  wipePush: 0.012, wipeSpin: 0.009, wipeMinSpeed: 9,
  idleSpin: 0.035, wheelEnvelopeTau: 550,
  snapFreq: 9.5, snapDamping: 12, wheelStepThreshold: 6,
  renderRadius: 5,
  // Grain identity: every disc is a toned silver print; only the focused one shows its tone.
  activeSaturation: 1, idleSaturation: 0, saturationRate: 3.2,
  // Adaptive resolution (audit §1): drop a tier when 30-frame average > 26.5 ms.
  resolutionTiers: [1, 0.85, 0.7, 0.55], slowFrameMs: 26.5,
};

// Live flag: the OS setting can flip while the page is open.
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
let reduced = motionQuery.matches;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
};
gsap.registerPlugin(CustomEase, SplitText, ScrollTrigger);
try { CustomEase.create('main', '0.625,0.05,0,1'); } catch (e) { /* fallback */ }
try { CustomEase.create('energy', 'M0,0 C0.32,0.72 0,1,1'); } catch (e) { /* fallback */ }
try { CustomEase.create('discGlide', '0.32,0.72 0,1'); } catch (e) { /* fallback */ }
gsap.defaults({ ease: 'main', duration: 0.6 });

/* ------------------------------------------------------------------ */
/* Hover text swap: audit §5.1                                         */
/* ------------------------------------------------------------------ */
function prepareHover(root = document) {
  $$('[data-hover]', root).forEach((el) => {
    if (el.dataset.hoverReady) return;
    const inner = el.querySelector('[data-hover-inner]');
    const text = el.querySelector('[data-hover-text]');
    if (!inner || !text) return;
    inner.dataset.text = text.textContent.trim();
    el.dataset.hoverReady = 'true';
  });
}
prepareHover();
new MutationObserver((records) => {
  records.forEach((r) => r.addedNodes.forEach((n) => {
    if (n.nodeType === 1) prepareHover(n);
  }));
}).observe(document.body, { childList: true, subtree: true });

/* ------------------------------------------------------------------ */
/* Film grain: generated bipolar tile + toggle                         */
/* ------------------------------------------------------------------ */
// Each texel is either a black or a white speck whose alpha follows an
// approximately gaussian amplitude, so grain both darkens and lightens:
// it shows on the near-black hero and on the light catalog alike.
function makeGrainTile(size = 220) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;
  let seed = 0x2f6b5a1d;
  const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; };
  for (let i = 0; i < d.length; i += 4) {
    const g = (rnd() + rnd() + rnd() + rnd() - 2) / 2; // Irwin-Hall, ~N(0, 0.29)
    const v = g > 0 ? 255 : 0;
    d[i] = d[i + 1] = d[i + 2] = v;
    d[i + 3] = Math.min(255, Math.abs(g) * 255 * 1.7);
  }
  ctx.putImageData(img, 0, 0);
  c.toBlob((blob) => {
    if (!blob) return;
    const root = document.documentElement.style;
    root.setProperty('--grain-tile', `url(${URL.createObjectURL(blob)})`);
    root.setProperty('--grain-size', `${size}px`);
  });
}
makeGrainTile();

const grainToggle = $('[data-grain-toggle]');
function setGrain(on, persist = true) {
  document.documentElement.classList.toggle('is-grain-off', !on);
  grainToggle.setAttribute('aria-pressed', String(on));
  if (persist) store.set('grain', on ? 'on' : 'off');
}
setGrain(store.get('grain') !== 'off', false);
grainToggle.addEventListener('click', () => setGrain(document.documentElement.classList.contains('is-grain-off')));

/* ------------------------------------------------------------------ */
/* Nav dropdown + catalog cards                                        */
/* ------------------------------------------------------------------ */
const nav = $('.nav');
const dropdown = $('.nav-dropdown');
let dropdownOpen = false;
const toggleInner = $('[data-dropdown-toggle] [data-hover-inner]');
function swapDropdownLabel(text) {
  if ($$('[data-hover-text]', toggleInner).length > 1) return;
  const old = $('[data-hover-text]', toggleInner);
  const next = document.createElement('span');
  next.setAttribute('data-hover-text', '');
  next.textContent = text;
  old.parentNode.insertBefore(next, old.nextSibling);
  gsap.set(next, { yPercent: 130 });
  gsap.to(old, { yPercent: -130, duration: 0.55, ease: 'energy', onComplete: () => old.remove() });
  // clearProps afterwards: GSAP writes inline `translate/scale: none`, which would
  // override the CSS hover-swap rules on this label for the rest of the session.
  gsap.to(next, { yPercent: 0, duration: reduced ? 0 : 0.55, ease: 'energy', onComplete: () => gsap.set(next, { clearProps: 'all' }) });
  toggleInner.dataset.text = text;
}
const dropdownToggle = $('[data-dropdown-toggle]');
dropdown.inert = true;
function setDropdown(open) {
  if (open === dropdownOpen) return;
  dropdownOpen = open;
  nav.dataset.menuStatus = open ? 'open' : 'closed';
  dropdownToggle.setAttribute('aria-expanded', String(open));
  dropdown.inert = !open;
  gsap.to(dropdown, { maxHeight: open ? Math.min(innerHeight * 0.7, 560) : 0, duration: reduced ? 0 : (open ? 0.62 : 0.45), ease: 'main' });
  swapDropdownLabel(open ? 'CLOSE' : 'INDEX');
}
dropdownToggle.addEventListener('click', (e) => { e.stopPropagation(); setDropdown(!dropdownOpen); });
document.addEventListener('click', (e) => { if (dropdownOpen && !dropdown.contains(e.target)) setDropdown(false); });

const navDot = $('[data-nav-dot]');
const navInner = $('.nav-inner');
gsap.set(navDot, { opacity: 0, xPercent: -50 });
function moveDot(el) {
  const r = el.getBoundingClientRect(), n = navInner.getBoundingClientRect();
  gsap.to(navDot, {
    x: r.left - n.left + r.width / 2,
    y: r.top - n.top + r.height - 5,
    opacity: 1, duration: 0.5, ease: 'energy', overwrite: true,
  });
}
$$('.nav-link:not([data-grain-toggle])').forEach((link) => {
  link.addEventListener('pointerenter', () => moveDot(link));
  link.addEventListener('pointerleave', () => gsap.to(navDot, { opacity: 0, duration: 0.3 }));
});

const navList = $('[data-nav-list]');
const indexRows = [];
FILMS.forEach((film, i) => {
  const li = document.createElement('li');
  const row = document.createElement('button');
  row.type = 'button';
  row.className = 'nav-dropdown__row';
  row.addEventListener('click', () => { setDropdown(false); goToFilm(i); });
  row.addEventListener('focus', () => row.dispatchEvent(new PointerEvent('pointerenter')));
  row.addEventListener('blur', () => row.dispatchEvent(new PointerEvent('pointerleave')));
  indexRows.push(row);
  row.innerHTML = `<span class="nav-dropdown__plate"></span><span class="nav-dropdown__label">${film.title}</span><span class="nav-dropdown__year">${film.year}</span>`;
  const plate = row.querySelector('.nav-dropdown__plate');
  const year = row.querySelector('.nav-dropdown__year');
  row.addEventListener('pointerenter', (e) => {
    const r = row.getBoundingClientRect();
    gsap.set(plate, { transformOrigin: e.clientY < r.top + r.height / 2 ? 'center top' : 'center bottom' });
    gsap.to(plate, { scaleY: 1, duration: 0.34, ease: 'energy' });
    gsap.to(year, { yPercent: 0, duration: 0.26, ease: 'energy' });
  });
  row.addEventListener('pointerleave', () => {
    gsap.to(plate, { scaleY: 0, duration: 0.34, ease: 'energy' });
    gsap.to(year, { yPercent: 125, duration: 0.26, ease: 'energy' });
  });
  gsap.set(year, { yPercent: 125 });
  li.appendChild(row);
  navList.appendChild(li);
});

const catalogGrid = $('[data-catalog-grid]');
FILMS.forEach((film, i) => {
  const li = document.createElement('li');
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'catalog-card';
  card.innerHTML = `<img data-disc-img alt="" decoding="async"><span><span class="title">${film.title}</span><span class="meta">${film.directors} · ${film.year}</span></span>`;
  card.setAttribute('aria-label', `${film.title}, ${film.year}. Show in the disc gallery`);
  card.addEventListener('click', () => goToFilm(i));
  card.addEventListener('pointerenter', () => gsap.to(card, { y: -6, scale: 1.012, duration: 0.5, ease: 'energy', overwrite: true }));
  card.addEventListener('pointerleave', () => gsap.to(card, { y: 0, scale: 1, duration: 0.5, ease: 'energy', overwrite: true }));
  li.appendChild(card);
  catalogGrid.appendChild(li);
});

/* ------------------------------------------------------------------ */
/* Smooth scroll: audit §6                                             */
/* ------------------------------------------------------------------ */
const lenis = new Lenis({ lerp: 0.165, wheelMultiplier: 1.25, touchMultiplier: 1, allowNestedScroll: true, smoothWheel: !reduced });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
$$('[data-lenis-prevent]').forEach((el) => {
  el.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
});

/* ------------------------------------------------------------------ */
/* Disc gallery: audit §1                                              */
/* ------------------------------------------------------------------ */
const mount = $('[data-disc-canvas]');
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
const basePixelRatio = () => Math.min(devicePixelRatio, innerWidth < 768 ? 1.5 : 2);
let resolutionTier = 0;
renderer.setPixelRatio(basePixelRatio());
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = C.exposure;
renderer.setClearColor(0x000000, 0);
mount.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xffffff, 7, 14);
const camera = new THREE.PerspectiveCamera(C.cameraFOV, 1, 0.1, 100);
camera.position.z = C.cameraDistance;
camera.lookAt(0, 0, 0);

const gallery = new THREE.Group();
gallery.rotation.x = THREE.MathUtils.degToRad(C.galleryRotX);
gallery.rotation.y = THREE.MathUtils.degToRad(C.galleryRotY);
gallery.scale.setScalar(C.galleryScale);
scene.add(gallery);

scene.add(new THREE.AmbientLight(0xffffff, 0.25));
// Monochrome rig: the reference's warm key and blue rim are neutralised.
const key = new THREE.DirectionalLight(0xffffff, 0.75); key.position.set(3.5, -8, 6); scene.add(key);
const fill = new THREE.DirectionalLight(0xffffff, 0.3); fill.position.set(-5, -2, 4); scene.add(fill);
const rim = new THREE.DirectionalLight(0xe8eaee, 0.6); rim.position.set(0, 3, -6); scene.add(rim);
const strip = new THREE.RectAreaLight(0xffffff, 1.9, 6, 0.4); strip.position.set(0, 3.2, 3); strip.lookAt(0, 0, 0); scene.add(strip);

function makeEnvironment() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#25282f'); g.addColorStop(0.5, '#0e0f13'); g.addColorStop(1, '#020203');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 512);
  [0.14, 0.4, 0.26, 0.62].forEach((p, i) => {
    const x = p * 1024;
    const rg = ctx.createRadialGradient(x, 120 + i * 60, 0, x, 120 + i * 60, 90);
    rg.addColorStop(0, 'rgba(255,255,255,0.95)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg; ctx.fillRect(x - 90, 30 + i * 60, 180, 180);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(tex).texture;
  pmrem.dispose(); tex.dispose();
  return env;
}
scene.environment = makeEnvironment();
scene.environmentIntensity = 1;

function makeRoughnessTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#b0b0b0'; ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4500; i++) {
    const v = 120 + Math.random() * 110;
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5);
  }
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const roughMap = makeRoughnessTexture();

const backMat = new THREE.MeshPhysicalMaterial({
  color: '#1b1c1f', roughness: 0.23, metalness: 1, clearcoat: 0.34,
  iridescence: 0.2, iridescenceIOR: 1.86, envMapIntensity: 1.5, roughnessMap: roughMap,
});
const edgeMat = new THREE.MeshPhysicalMaterial({
  color: '#FFFFFF', roughness: 0.04, metalness: 0.55, clearcoat: 0.7,
  envMapIntensity: 1.8, side: THREE.DoubleSide,
});
const hubMat = new THREE.MeshPhysicalMaterial({
  color: '#FFFFFF', transmission: 0.68, roughness: 0.38, ior: 2,
  clearcoat: 1, envMapIntensity: 1.3, transparent: true, opacity: 0.42,
});
const pickMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });

const frontMats = FILMS.map((film, i) => {
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0x2b2b2b, roughness: 0.42, metalness: 0.48, clearcoat: 0.8,
    clearcoatRoughness: 0, roughnessMap: roughMap, envMapIntensity: 0.85,
    side: THREE.DoubleSide,
  });
  // Saturation uniform injected after the albedo lookup; 0 = luminance only.
  mat.userData.sat = { value: i === 0 ? C.activeSaturation : C.idleSaturation };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uSat = mat.userData.sat;
    shader.fragmentShader = `uniform float uSat;\n${shader.fragmentShader}`.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
      float grainLum = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
      diffuseColor.rgb = mix(vec3(grainLum), diffuseColor.rgb, uSat);`,
    );
  };
  return mat;
});
// Disc faces are painted at runtime (discs.js): in a Worker when OffscreenCanvas
// is available, otherwise on the main thread one disc per frame. The texture
// arrives as a pre-flipped ImageBitmap; the catalog card gets a small WebP.
const discTexSize = innerWidth < 768 ? 768 : 1024;
const discThumbSize = 384;
function useDiscImage(i, bitmap, blob) {
  const tex = new THREE.Texture(bitmap);
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.needsUpdate = true;
  frontMats[i].map = tex;
  frontMats[i].color.set(0xffffff);
  frontMats[i].needsUpdate = true;
  const img = $$('[data-disc-img]')[i];
  if (img && blob) img.src = URL.createObjectURL(blob);
  if (++discsReady === FILMS.length) performance.mark('grain:discs-ready');
}
let discsReady = 0;
function paintDiscsOnMainThread() {
  let i = 0;
  const next = async () => {
    if (i >= FILMS.length) return;
    const n = i++;
    const canvas = makeCanvas(discTexSize);
    paintDisc(canvas.getContext('2d', { willReadFrequently: true }), FILMS[n], discTexSize);
    const { bitmap, blob } = await discOutputs(canvas, discThumbSize);
    useDiscImage(n, bitmap, blob);
    requestAnimationFrame(next);
  };
  requestAnimationFrame(next);
}
try {
  if (typeof OffscreenCanvas === 'undefined') throw new Error('no OffscreenCanvas');
  const worker = new Worker(new URL('./disc-worker.js', import.meta.url), { type: 'module' });
  let received = 0;
  worker.onmessage = ({ data }) => { useDiscImage(data.i, data.bitmap, data.blob); if (++received === FILMS.length) worker.terminate(); };
  worker.onerror = (e) => { e.preventDefault(); worker.terminate(); if (!received) paintDiscsOnMainThread(); };
  worker.postMessage({ size: discTexSize, thumb: discThumbSize });
} catch (e) {
  paintDiscsOnMainThread();
}

const outer = 1 - C.edgeBleed;
const ringGeo = new THREE.RingGeometry(C.hubSize, outer, 220, 1);
const edgeProfile = [
  new THREE.Vector2(outer - 0.008, -0.006), new THREE.Vector2(outer, -0.004),
  new THREE.Vector2(outer + 0.001, 0), new THREE.Vector2(outer, 0.004),
  new THREE.Vector2(outer - 0.008, 0.006),
];
const edgeGeo = new THREE.LatheGeometry(edgeProfile, 256); edgeGeo.rotateX(Math.PI / 2);
const hubGeo = new THREE.CylinderGeometry(C.hubSize, C.hubSize, 0.012, 96); hubGeo.rotateX(Math.PI / 2);
const pickGeo = new THREE.CircleGeometry(1, 24);

const pool = [];
for (let i = 0; i < Math.min(FILMS.length, C.renderRadius * 2 + 3); i++) {
  const group = new THREE.Group();
  const spin = new THREE.Group();
  group.add(spin); gallery.add(group);
  const front = new THREE.Mesh(ringGeo, frontMats[0]); front.position.z = C.discThickness / 2 + 0.0006;
  const back = new THREE.Mesh(ringGeo, backMat); back.position.z = -C.discThickness / 2 - 0.0006; back.rotation.y = Math.PI;
  const edge = new THREE.Mesh(edgeGeo, edgeMat);
  const hub = new THREE.Mesh(hubGeo, hubMat);
  const pick = new THREE.Mesh(pickGeo, pickMat);
  spin.add(front, back, edge, hub, pick);
  const disc = { group, spin, front, back, edge, hub, pick, index: -1, x: 0, y: 0, z: 0, s: 0, rx: 0, ry: 0, rz: 0, tiltX: 0, tiltY: 0, spinY: 0, wasVisible: false };
  pick.userData.disc = disc;
  pool.push(disc);
}

let L = 0, velocity = 0, springV = 0, wheelAcc = 0;
let dragging = false, dragX = 0, dragStartL = 0, dragMoved = 0;
let hovered = null;
const pointer = new THREE.Vector2(0, 0);
const raycaster = new THREE.Raycaster();
const push = { vx: 0, vy: 0, vz: 0, rx: 0, ry: 0 };
let lastPointerX = 0, lastPointerY = 0;
let currentIndex = 0;
let pendingIndex = null;
const proxy = { value: 0 };

function resize() {
  const w = mount.clientWidth || innerWidth, h = mount.clientHeight || innerHeight;
  renderer.setPixelRatio(basePixelRatio() * C.resolutionTiers[resolutionTier]);
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(mount);
resize();

function snapTo(target, duration = C.snapDuration, ease = 'discGlide') {
  target = clamp(target, 0, FILMS.length - 1);
  velocity = 0; springV = 0;
  proxy.value = L;
  gsap.to(proxy, { value: target, duration, ease, overwrite: true, onUpdate: () => { L = proxy.value; }, onComplete: () => { L = target; } });
  changeFilm(Math.round(target));
}
function step(dir) { snapTo(Math.round(L) + dir); }

let lastWheelStep = 0;
mount.addEventListener('wheel', (e) => {
  e.preventDefault();
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.25 ? e.deltaX : e.deltaY;
  wheelAcc += delta;
  const now = performance.now();
  if (Math.abs(wheelAcc) > C.wheelStepThreshold && now - lastWheelStep > 90) {
    step(Math.sign(wheelAcc));
    wheelAcc = 0;
    lastWheelStep = now;
  }
}, { passive: false });

function pick(clientX, clientY) {
  const r = mount.getBoundingClientRect();
  pointer.x = ((clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((clientY - r.top) / r.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pool.map((d) => d.pick), false);
  return hits.length ? hits[0].object.userData.disc : null;
}
let downDisc = null;
mount.addEventListener('pointerdown', (e) => {
  hovered = pick(e.clientX, e.clientY);
  downDisc = hovered;
  dragging = true; dragX = e.clientX; dragStartL = L; dragMoved = 0;
  velocity = 0; springV = 0;
  if (hovered) {
    push.vz -= C.pressDepth;
    push.rx += pointer.y * C.pressTilt;
    push.ry += pointer.x * C.pressTilt;
  }
  mount.setPointerCapture(e.pointerId);
});
mount.addEventListener('pointermove', (e) => {
  const r = mount.getBoundingClientRect();
  const pvx = e.clientX - lastPointerX, pvy = e.clientY - lastPointerY;
  lastPointerX = e.clientX; lastPointerY = e.clientY;
  pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  if (!dragging && hovered && Math.hypot(pvx, pvy) > C.wipeMinSpeed) {
    push.vx += clamp(pvx * C.wipePush, -0.5, 0.5);
    push.vy += clamp(-pvy * C.wipePush, -0.5, 0.5);
    push.ry += clamp(pvx * C.wipeSpin, -0.4, 0.4);
  }
  if (dragging) {
    const dx = e.clientX - dragX;
    dragX = e.clientX;
    dragMoved += Math.abs(dx);
    L = clamp(dragStartL - (dx / r.width) * 6 * C.dragSensitivity, 0, FILMS.length - 1);
    dragStartL = L;
    velocity = clamp(velocity * (1 - C.dragVelocitySmoothing) + (-(dx / r.width) * 6) * C.dragVelocitySmoothing, -C.dragMaxVelocity, C.dragMaxVelocity);
  } else {
    hovered = pick(e.clientX, e.clientY);
    mount.style.cursor = hovered && hovered.index !== currentIndex ? 'pointer' : '';
  }
});
function endDrag() {
  if (!dragging) return;
  dragging = false;
  if (dragMoved < C.dragStartDistance) {
    // A tap on a side disc brings it to the front; a tap on the front disc stays put.
    const target = downDisc && downDisc.index >= 0 ? downDisc.index : Math.round(L);
    snapTo(target);
  }
  downDisc = null;
}
mount.addEventListener('pointerup', endDrag);
mount.addEventListener('pointercancel', endDrag);
mount.addEventListener('pointerleave', () => { if (!dragging) { hovered = null; mount.style.cursor = ''; } });
$('[data-disc-nav="prev"]').addEventListener('click', () => step(-1));
$('[data-disc-nav="next"]').addEventListener('click', () => step(1));
// Keys are scoped: arrows act while the gallery is on screen; Home/End only
// while the gallery has focus, so they keep scrolling the page elsewhere.
let heroInView = true;
document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || lbOpen) return;
  if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
  if (e.key === 'g' || e.key === 'G') { grainToggle.click(); return; }
  if (e.key === 'Escape' && dropdownOpen) { setDropdown(false); dropdownToggle.focus(); return; }
  if (!heroInView) return;
  const galleryFocused = document.activeElement === mount;
  let handled = true;
  if (e.key === 'ArrowRight') step(1);
  else if (e.key === 'ArrowLeft') step(-1);
  else if (e.key === 'Home' && galleryFocused) snapTo(0);
  else if (e.key === 'End' && galleryFocused) snapTo(FILMS.length - 1);
  else if ((e.key === 'Enter' || e.key === ' ') && galleryFocused) openLightbox();
  else handled = false;
  if (handled) e.preventDefault();
});
new IntersectionObserver(([entry]) => { heroInView = entry.isIntersecting; }, { rootMargin: '200px 0px' }).observe($('#hero'));

function goToFilm(i) {
  const hero = $('#hero');
  const atHero = hero.getBoundingClientRect().top > -innerHeight * 0.5;
  if (!atHero) lenis.scrollTo(hero, { duration: reduced ? 0 : 1.1, immediate: reduced });
  snapTo(i, reduced ? 0.01 : Math.min(1.1, C.snapDuration + Math.abs(i - L) * 0.06));
}

let last = performance.now();
let frameAvg = 16.7, frameCount = 0, lastTierDrop = 0;
const progressBar = $('[data-disc-progress]');
function adaptResolution(now, ms) {
  frameAvg += (ms - frameAvg) / 30;
  if (++frameCount < 30 || now - lastTierDrop < 2000) return;
  if (frameAvg > C.slowFrameMs && resolutionTier < C.resolutionTiers.length - 1) {
    resolutionTier++; lastTierDrop = now; frameCount = 0; resize();
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  const ms = now - last;
  const dt = Math.min(0.05, ms / 1000);
  last = now;
  // Nothing to draw when the tab is hidden or the gallery is scrolled away.
  if (document.hidden || !heroInView) return;
  adaptResolution(now, ms);
  const tsec = now / 1000;
  if (!reduced) {
    wheelAcc *= Math.exp(-(dt * 1000) / C.wheelEnvelopeTau);
    if (Math.abs(wheelAcc) < 0.3) wheelAcc = 0;
    strip.position.x = Math.sin(tsec * 0.35) * 2.2;
    strip.lookAt(0, 0, 0);
    key.position.x = 3.5 + Math.sin(tsec * 0.22) * 0.8;
    const damp = Math.exp(-C.pushDamping * dt);
    push.vx *= damp; push.vy *= damp; push.vz *= damp;
    push.rx *= damp; push.ry *= damp;
  }

  if (!dragging && !gsap.isTweening(proxy)) {
    L += velocity * dt * 60;
    velocity *= Math.pow(C.friction, dt * 60);
    if (Math.abs(velocity) < 0.0004) velocity = 0;
    const target = clamp(Math.round(L), 0, FILMS.length - 1);
    springV += (target - L) * C.snapFreq * C.snapFreq * dt;
    springV *= Math.exp(-C.snapDamping * dt);
    L += springV * dt;
    if (L < 0) { L = 0; velocity = 0; springV = 0; }
    if (L > FILMS.length - 1) { L = FILMS.length - 1; velocity = 0; springV = 0; }
  }

  const mid = Math.round(L);
  const speed = Math.abs(velocity);
  const flow = clamp(Math.sign(velocity) * Math.sqrt(speed) * C.flowLean * 3, -C.flowLeanMax, C.flowLeanMax);
  const dip = Math.min(C.flowDipMax, speed * C.flowDip);
  pool.forEach((d, i) => {
    const idx = mid + i - Math.floor(pool.length / 2);
    const m = idx - L;
    const h = Math.abs(m);
    const a = m * 0.35;
    const visible = idx >= 0 && idx < FILMS.length && h <= C.renderRadius + 1;
    const active = h < 0.5;
    const isHover = hovered === d && !dragging;
    let tx = Math.sin(a) * C.hGap * 2.4;
    let tz = -Math.cos(a) * C.depthGap * 2.4 + C.depthGap * 2.4;
    let ty = (active ? C.activeDiscY : 0) - h * (active ? 0.7 : 1) * 0.12 - dip * (active ? 1 : 0.15);
    let tRx = -a * 0.12;
    let tRy = -a * 0.1 + flow;
    const tRz = -a * 0.28 - flow * C.flowBank;
    const ts = visible ? (active ? 1 : Math.max(C.inactiveScale, 1 - h * (1 - C.inactiveScale) * 0.6)) : 0;
    if (isHover) {
      tx += push.vx; ty += push.vy; tz += push.vz;
      tRx += push.rx; tRy += push.ry;
    }
    if (visible && !d.wasVisible && !reduced) {
      d.x = tx - C.spawnSlide;
      d.z = tz - 0.45;
      d.s = ts * C.spawnShrink;
      d.ry = tRy - 0.3;
    }
    d.wasVisible = visible;
    const follow = active ? C.followTight : C.followBase;
    const k = clamp(follow - h * C.followFalloff, C.followMin, follow);
    const f = reduced ? 1 : Math.min(1, dt * k);
    d.x += (tx - d.x) * f; d.y += (ty - d.y) * f; d.z += (tz - d.z) * f;
    d.s += (ts - d.s) * f;
    d.rx += (tRx - d.rx) * f; d.ry += (tRy - d.ry) * f; d.rz += (tRz - d.rz) * f;
    d.group.position.set(d.x, d.y, d.z);
    d.group.rotation.set(d.rx, d.ry, d.rz);
    d.group.scale.setScalar(Math.max(0.0001, d.s));
    const tiltTarget = isHover ? C.hoverTiltStrength : 0;
    const tf = Math.min(1, dt * 8);
    d.tiltX += (-pointer.y * tiltTarget - d.tiltX) * tf;
    d.tiltY += (pointer.x * tiltTarget - d.tiltY) * tf;
    const targetSpin = active && !dragging && !reduced && !isHover ? Math.sin(tsec * 0.6) * C.idleSpin : 0;
    d.spinY += (targetSpin - d.spinY) * Math.min(1, dt * 2);
    d.spin.rotation.x = d.tiltX;
    d.spin.rotation.y = d.spinY + d.tiltY;
    if (d.index !== idx && visible) { d.index = idx; d.front.material = frontMats[idx]; }
    if (!visible) d.index = -1;
    d.pick.visible = visible;
  });
  const nextIndex = clamp(mid, 0, FILMS.length - 1);
  if (nextIndex !== currentIndex && pendingIndex === null) changeFilm(nextIndex);
  const satF = reduced ? 1 : Math.min(1, dt * C.saturationRate);
  frontMats.forEach((m, i) => {
    const target = i === nextIndex ? C.activeSaturation : C.idleSaturation;
    m.userData.sat.value += (target - m.userData.sat.value) * satF;
  });
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);
window.__grain = { pool, get L() { return L; }, get velocity() { return velocity; }, gallery, frontMats, get tier() { return resolutionTier; } };

/* ------------------------------------------------------------------ */
/* Reveals: audit §2                                                   */
/* ------------------------------------------------------------------ */
let revealStates = [];
let revealTl = null;

function prepareReveals(root) {
  teardownReveals();
  revealStates = $$('[data-reveal]', root).map((el) => {
    const kind = el.getAttribute('data-reveal') || 'text';
    if (kind === 'lines') {
      const split = new SplitText(el, { type: 'lines', linesClass: 'disc-line' });
      const masks = split.lines.map((line) => {
        const mask = document.createElement('div');
        mask.setAttribute('data-disc-line-mask', '');
        line.parentNode.insertBefore(mask, line);
        mask.appendChild(line);
        return mask;
      });
      return { kind, el, split, lines: split.lines, masks };
    }
    const mask = document.createElement('div');
    mask.setAttribute('data-disc-mask', '');
    el.parentNode.insertBefore(mask, el);
    mask.appendChild(el);
    return { kind, el, mask };
  });
}
function teardownReveals() {
  if (revealTl) { revealTl.kill(); revealTl = null; }
  revealStates.forEach((s) => {
    if (s.split) { s.masks.forEach((m) => m.remove()); s.split.revert(); }
    else if (s.mask && s.mask.parentNode) s.mask.replaceWith(s.el);
  });
  revealStates = [];
}
function playReveal() {
  prepareReveals($('#hero'));
  const lines = revealStates.flatMap((s) => s.lines || []);
  const rules = revealStates.filter((s) => s.kind === 'rule').map((s) => s.el);
  const texts = revealStates.filter((s) => s.kind === 'text').map((s) => s.el);
  const masks = revealStates.flatMap((s) => s.masks || [s.mask]).filter(Boolean);
  if (reduced) {
    gsap.set([...lines, ...texts], { yPercent: 0 });
    gsap.set(rules, { scaleX: 1 });
    return;
  }
  gsap.set(lines, { yPercent: 120 });
  gsap.set(texts, { yPercent: 120 });
  gsap.set(rules, { scaleX: 0, transformOrigin: 'left center' });
  revealTl = gsap.timeline();
  revealTl.fromTo(masks, { height: 0 }, { height: 'auto', duration: 0.5, stagger: 0.035, ease: 'main' }, 0)
    .to(rules, { scaleX: 1, duration: 0.9, stagger: 0.06, ease: 'energy' }, 0.08)
    .to(lines, { yPercent: 0, duration: 0.7, stagger: 0.05, ease: 'energy' }, 0)
    .to(texts, { yPercent: 0, duration: 0.7, stagger: 0.03, ease: 'energy' }, 0.12)
    .from('.testimonial-stars', { opacity: 0, scale: 0.8, duration: 0.5, ease: 'back.out(1.7)' }, 0.38)
    .fromTo('.experience_info', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8, ease: 'main' }, 0);
}

function applyFilm(i) {
  const f = FILMS[i];
  $('[data-film-target="title"]').textContent = f.title;
  $('[data-film-target="primary-credit"]').textContent = f.directors;
  $('[data-film-target="year"]').textContent = f.year;
  const st = $('[data-film-target="starring"]');
  st.innerHTML = f.starring.join('<br>');
  $('[data-film-target="review-publication"]').textContent = f.publication;
  $('[data-film-target="review-testimonial"]').textContent = f.testimonial;
  $('[data-film-target="review-stars"]').textContent = '★'.repeat(Math.floor(f.stars)) + (f.stars % 1 ? '½' : '');
  $('[data-film-counter="current"]').textContent = String(i + 1).padStart(2, '0');
  $('[data-trailer-meta]').textContent = `${f.title} — ${f.year}`;
  $('[data-disc-count]').textContent = `${String(i + 1).padStart(2, '0')} / ${FILMS.length}`;
  progressBar.style.transform = `scaleX(${(i + 1) / FILMS.length})`;
  $('[data-disc-nav="prev"]').disabled = i === 0;
  $('[data-disc-nav="next"]').disabled = i === FILMS.length - 1;
  indexRows.forEach((row, n) => row.setAttribute('aria-current', String(n === i)));
  if (announce) $('[data-film-status]').textContent = `${f.title}, ${f.year}. Film ${i + 1} of ${FILMS.length}.`;
  currentIndex = i;
  pendingIndex = null;
}
let announce = false;

function changeFilm(i) {
  i = clamp(i, 0, FILMS.length - 1);
  if (i === currentIndex) return;
  pendingIndex = i;
  if (revealTl && !reduced) {
    if (revealTl.reversed()) return;
    if (revealTl.time() > 0.05) {
      revealTl.eventCallback('onReverseComplete', () => { teardownReveals(); applyFilm(pendingIndex); playReveal(); });
      revealTl.timeScale(1.6).reverse();
      return;
    }
  }
  teardownReveals(); applyFilm(i); playReveal();
}

applyFilm(0);
announce = true;
playReveal();
if (revealTl) revealTl.pause(0);

function runPreloader() {
  const pre = $('[data-preloader]');
  if (!pre) { if (revealTl) revealTl.play(); return; }
  if (reduced) { pre.remove(); if (revealTl) revealTl.play(); return; }
  const cells = $$('.preloader__cell span');
  const count = $('[data-preloader-current]');
  const bar = $('[data-preloader-bar]');
  const counter = { v: 0 };
  const fan = { s: C.galleryScale * 0.8 };
  gsap.set(cells, { yPercent: 110 });
  gsap.set(bar, { scaleX: 0 });
  const tl = gsap.timeline({
    onComplete: () => {
      pre.remove();
      document.body.classList.add('is-ready');
      if (revealTl) revealTl.play();
      ScrollTrigger.refresh();
    },
  });
  tl.to(cells, { yPercent: 0, duration: 0.6, stagger: 0.06, ease: 'energy' }, 0.1)
    .to(counter, {
      v: 12, duration: 1.7, ease: 'power2.out',
      onUpdate: () => { count.textContent = String(Math.round(counter.v)).padStart(2, '0'); },
    }, 0.25)
    .to(bar, { scaleX: 1, duration: 1.7, ease: 'main' }, 0.25)
    .to(fan, {
      s: C.galleryScale, duration: 1.15, ease: 'discGlide',
      onUpdate: () => gallery.scale.setScalar(fan.s),
    }, 1.75)
    .to(cells, { yPercent: -110, duration: 0.5, stagger: 0.06, ease: 'main' }, 1.95)
    .to(count.parentElement, { yPercent: -120, opacity: 0, duration: 0.45, ease: 'main' }, 1.95)
    .to(pre, { autoAlpha: 0, duration: 0.5, ease: 'main' }, 2.25);
}
setTimeout(runPreloader, 700);

/* ------------------------------------------------------------------ */
/* Scroll reveals, parallax, theme (audit §6)                          */
/* ------------------------------------------------------------------ */
// Reveal the <li> wrappers, hover the buttons inside: separate elements, so a
// hover's overwrite can never kill a running reveal and strand a card at opacity 0.
gsap.from('.catalog-grid > li', {
  y: 40, opacity: 0, duration: 0.8, stagger: 0.05, ease: 'energy',
  scrollTrigger: { trigger: catalogGrid, start: 'top 85%' },
});
const catalogHeading = $('.catalog .heading-l');
const headingSplit = new SplitText(catalogHeading, { type: 'lines', linesClass: 'disc-line' });
gsap.from(headingSplit.lines, {
  yPercent: 120, duration: 0.8, stagger: 0.09, ease: 'energy',
  scrollTrigger: { trigger: catalogHeading, start: 'top 85%' },
});
gsap.to(mount, {
  yPercent: -20, ease: 'none',
  scrollTrigger: { trigger: $('#hero'), start: 'clamp(top bottom)', end: 'clamp(bottom top)', scrub: true, invalidateOnRefresh: true },
});
ScrollTrigger.create({
  trigger: $('#catalog'), start: 'top 20%', end: 'bottom top',
  onEnter: () => { nav.classList.add('theme-light'); nav.classList.remove('theme-dark'); },
  onEnterBack: () => { nav.classList.add('theme-light'); nav.classList.remove('theme-dark'); },
  onLeave: () => { nav.classList.remove('theme-light'); nav.classList.add('theme-dark'); },
  onLeaveBack: () => { nav.classList.remove('theme-light'); nav.classList.add('theme-dark'); },
});

/* ------------------------------------------------------------------ */
/* Barba-style page transition demo (audit §3)                         */
/* ------------------------------------------------------------------ */
const dark = $('.transition__dark');
$$('[data-barba-update]').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    $$('[data-barba-update]').forEach((l) => l.classList.toggle('is-current', l === link));
    setDropdown(false);
    moveDot(link);
    const target = $(link.getAttribute('href'));
    if (reduced) { lenis.scrollTo(target, { immediate: true }); return; }
    gsap.timeline()
      .set(dark, { transformOrigin: 'bottom center', scaleY: 0, opacity: 1 })
      .to($('main'), { autoAlpha: 0, scale: 0.992, y: -8, duration: 0.4, ease: 'main' }, 0)
      .to(dark, { scaleY: 1, duration: 0.4, ease: 'main' }, 0)
      .add(() => { lenis.scrollTo(target, { immediate: true }); ScrollTrigger.refresh(); })
      .set(dark, { transformOrigin: 'top center' })
      .to(dark, { scaleY: 0, duration: 0.5, ease: 'main' }, '+=0.05')
      .to($('main'), { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: 'main' }, '<');
  });
});

/* ------------------------------------------------------------------ */
/* Trailer lightbox (audit §7)                                         */
/* ------------------------------------------------------------------ */
const lightbox = $('[data-trailer-lightbox]');
const strips = $$('[data-trailer-strip]');
const canvasLb = $('[data-trailer-canvas]');
const stageLb = $('[data-trailer-stage]');
const videoLb = $('[data-trailer-video]');
const uiLb = $('[data-trailer-ui]');
let lbOpen = false;
let lbOpener = null;
const lbClose = $('[data-trailer-close]');
function openLightbox() {
  if (lbOpen) return;
  lbOpen = true;
  lbOpener = document.activeElement;
  lightbox.setAttribute('aria-hidden', 'false');
  lenis.stop();
  if (reduced) {
    // Reduced motion: two short fades instead of strips, clip and push-in.
    lightbox.dataset.trailerStatus = 'active';
    gsap.set(canvasLb, { clipPath: 'inset(0% 0% 0% 0%)' });
    gsap.set(stageLb, { scale: 1, rotate: 0 });
    gsap.fromTo([canvasLb, videoLb, uiLb], { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'none' });
    lbClose.focus({ preventScroll: true });
    return;
  }
  lightbox.dataset.trailerStatus = 'opening';
  lbClose.focus({ preventScroll: true });
  gsap.set(strips, { scaleY: 0 });
  gsap.set(canvasLb, { clipPath: 'inset(50% 0% 50% 0%)' });
  gsap.set(stageLb, { scale: 0.94, rotate: 0.4 });
  gsap.set(videoLb, { scale: 1 });
  gsap.set([videoLb, uiLb], { opacity: 0 });
  const tl = gsap.timeline({ onComplete: () => { lightbox.dataset.trailerStatus = 'active'; } });
  tl.to(strips, { scaleY: 1, duration: 0.45, ease: 'main' }, 0)
    .set(strips, { scaleY: 0 }, 0.45)
    .to(canvasLb, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.05, ease: 'main' }, 0.45)
    .to(stageLb, { scale: 1, rotate: 0, duration: 1.05, ease: 'main' }, 0.45)
    .to(videoLb, { opacity: 1, duration: 0.5 }, 0.8)
    .to(videoLb, { scale: 1.025, duration: 1.4, ease: 'main' }, 0.45)
    .to(uiLb, { opacity: 1, duration: 0.6 }, 1.0);
}
function closeLightbox() {
  if (!lbOpen) return;
  lbOpen = false;
  lightbox.setAttribute('aria-hidden', 'true');
  lenis.start();
  if (lbOpener && lbOpener.focus) lbOpener.focus({ preventScroll: true });
  if (reduced) {
    gsap.to([canvasLb, uiLb], {
      opacity: 0, duration: 0.3, ease: 'none',
      onComplete: () => { lightbox.dataset.trailerStatus = 'not-active'; gsap.set([canvasLb, videoLb, uiLb], { clearProps: 'opacity' }); gsap.set([videoLb, uiLb], { opacity: 0 }); },
    });
    return;
  }
  lightbox.dataset.trailerStatus = 'closing';
  const p = { v: 0 };
  gsap.to(p, {
    v: 1, duration: 0.85, ease: 'power2.inOut',
    onUpdate: () => {
      const t = p.v * 50;
      canvasLb.style.clipPath = `inset(${t}% 0% ${t}% 0%)`;
    },
    onComplete: () => {
      lightbox.dataset.trailerStatus = 'not-active';
      gsap.set([videoLb, uiLb], { opacity: 0 });
    },
  });
  gsap.to(uiLb, { opacity: 0, duration: 0.3 });
  gsap.to(stageLb, { scale: 0.97, duration: 0.85, ease: 'main' });
}
$('[data-trailer-open]').addEventListener('click', (e) => { e.preventDefault(); openLightbox(); });
$('[data-trailer-close]').addEventListener('click', (e) => { e.preventDefault(); closeLightbox(); });
document.addEventListener('keydown', (e) => {
  if (!lbOpen) return;
  if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
  // Close is the only control inside the dialog, so Tab stays on it.
  if (e.key === 'Tab') { e.preventDefault(); lbClose.focus(); }
});

/* ------------------------------------------------------------------ */
/* Live reduced-motion                                                 */
/* ------------------------------------------------------------------ */
motionQuery.addEventListener('change', (e) => {
  reduced = e.matches;
  lenis.options.smoothWheel = !reduced;
  if (reduced && revealTl) revealTl.progress(1);
});

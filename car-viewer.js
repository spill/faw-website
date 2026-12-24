// Interactive car explorer: pick a car, rotate it, see inside it, and tap a part to learn about it.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { VEHICLES } from './car-data.js';

const DRACO_PATH = 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/';
const SHELL = ['body', 'bumper_front', 'bumper_rear', 'hood', 'glass', 'interior', 'headlights', 'taillights', 'wheel_', 'wipers', 'exhaust_tips', 'liner_'];
const HOME_VIEW = { pos: [5.3, 2.1, -5.1], target: [0, 0.5, 0] };
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const stage = document.getElementById('xpStage');
const canvas = document.getElementById('xpCanvas');
const panel = document.getElementById('xpPanel');
const labelEl = document.getElementById('xpLabel');
const loadingEl = document.getElementById('xpLoading');
const hoodBtn = document.getElementById('xpHood');

const fromHash = VEHICLES.find(v => '#' + v.id === location.hash);
const state = { vehicle: fromHash || VEHICLES[0], mode: 'exterior', system: null, part: null, hoodOpen: false };
const loaded = {};         // vehicle id -> { root, nodes, partByNode, paint, hoodPaint, color }
let nodes = {};            // top-level model nodes of the car on screen, by name
let partByNode = {};       // node name -> { system, part }
let dirty = true;
const starts = (name, list) => list.some(p => name === p || name.startsWith(p));

/* ---------- renderer, scene, camera ---------- */
let renderer;
try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
} catch (e) {
    loadingEl.textContent = 'This browser could not start the 3D view. The parts list still works.';
}
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 60);
camera.position.set(...HOME_VIEW.pos);
const controls = new OrbitControls(camera, canvas);
controls.target.set(...HOME_VIEW.target);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 0.45;
controls.maxDistance = 11;
controls.maxPolarAngle = Math.PI * 0.497;   // stay above the ground
controls.enablePan = false;
controls.autoRotate = !reduceMotion;
controls.autoRotateSpeed = 0.7;
controls.addEventListener('change', () => { dirty = true; });
controls.addEventListener('start', () => { controls.autoRotate = false; document.getElementById('xpHint').classList.add('gone'); });

if (renderer) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
}
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(3, 6, -4);
scene.add(sun);

// soft shadow under the car
(() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    grad.addColorStop(0, 'rgba(15,23,42,0.42)'); grad.addColorStop(0.55, 'rgba(15,23,42,0.16)'); grad.addColorStop(1, 'rgba(15,23,42,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.4),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.set(-0.1, 0.002, 0);
    shadow.renderOrder = -1;
    scene.add(shadow);
})();

/* ---------- special materials ---------- */
const ghostMat = (base, strength) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { color: { value: new THREE.Color(0x1f4fb0) }, base: { value: base }, strength: { value: strength } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 color; uniform float base; uniform float strength; varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(color, base + pow(f, 2.4) * strength); }'
});
const GHOST = ghostMat(0.025, 0.5);
const GHOST_BOX = ghostMat(0.05, 0.6);
const CLAY = new THREE.MeshStandardMaterial({ color: 0xd3d9e2, roughness: 0.85, metalness: 0.0 });
// faint tint drawn over everything, so a selected part can be found even when something is in front of it
const SILHOUETTE = new THREE.MeshBasicMaterial({ color: 0x1d5fe0, transparent: true, opacity: 0.13, depthTest: false, depthWrite: false });
let overlays = [];

/* ---------- loading a car ---------- */
const loader = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath(DRACO_PATH));
function prepare(vehicle, gltf) {
    const root = gltf.scene;
    const entry = { root, nodes: {}, partByNode: {}, paint: null, hoodPaint: null, color: vehicle.paint };
    root.children.forEach(n => {
        if (vehicle.prefix && n.name.startsWith(vehicle.prefix)) n.name = n.name.slice(vehicle.prefix.length);
        entry.nodes[n.name] = n;
    });
    Object.entries(entry.nodes).forEach(([name, node]) => node.traverse(o => {
        if (!o.isMesh) return;
        const m = o.material;
        if (m.name === 'paint' || m.name === 'paint_tex') {
            // paint_tex: the body's panel lines and lamps are drawn in a texture, and the paint colour tints it
            entry.paint = entry.paint || new THREE.MeshPhysicalMaterial({
                name: 'paint', color: vehicle.paint, metalness: 0.55, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.04,
                map: m.map || null, emissiveMap: m.emissiveMap || null, emissive: m.emissiveMap ? 0xffffff : 0x000000
            });
            o.material = entry.paint;
            if (name === 'hood') { entry.hoodPaint = entry.hoodPaint || Object.assign(entry.paint.clone(), { side: THREE.DoubleSide }); o.material = entry.hoodPaint; }
        } else if (m.name === 'glass') {
            o.material = new THREE.MeshPhysicalMaterial({ name: 'glass', color: 0x1a232e, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.42, depthWrite: false });
        } else if (m.name === 'proxy') {
            o.visible = false;                                   // unseen stand-in that marks where a part is, so it can still be tapped
        } else if (m.transparent || m.opacity < 1) {
            m.depthWrite = false;
        }
        o.userData.orig = o.material;
    }));
    vehicle.systems.forEach(system => system.parts.forEach(part => {
        Object.keys(entry.nodes).forEach(name => { if (starts(name, part.match)) entry.partByNode[name] = { system, part }; });
    }));
    // a see-through cover (the air box) opens the part inside it
    vehicle.systems.forEach(system => system.parts.forEach(part => (part.ghost || []).forEach(name => {
        if (entry.nodes[name]) entry.partByNode[name] = { system, part };
    })));
    root.visible = false;
    scene.add(root);
    return entry;
}
function loadVehicle(vehicle) {
    if (!loaded[vehicle.id]) {
        loaded[vehicle.id] = new Promise((resolve, reject) => loader.load(vehicle.model, g => resolve(prepare(vehicle, g)), undefined, reject));
        loaded[vehicle.id].catch(() => { delete loaded[vehicle.id]; });
    }
    return loaded[vehicle.id];
}
async function setVehicle(vehicle) {
    state.vehicle = vehicle; state.system = null; state.part = null;
    setHood(false); hoodAngle = 0;
    document.querySelectorAll('.xp-top [data-car]').forEach(b => { const on = b.dataset.car === vehicle.id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    if (location.hash || vehicle !== VEHICLES[0]) history.replaceState(null, '', vehicle === VEHICLES[0] ? location.pathname : '#' + vehicle.id);
    renderPanel();
    scene.children.forEach(o => { if (o.userData.car) o.visible = false; });
    nodes = {}; partByNode = {}; labelEl.hidden = true;
    loadingEl.textContent = 'Loading the car\u2026'; loadingEl.hidden = false; dirty = true;
    let entry;
    try { entry = await loadVehicle(vehicle); }
    catch (e) { if (state.vehicle === vehicle) loadingEl.textContent = 'The 3D model could not be loaded. Please refresh the page.'; return; }
    if (state.vehicle !== vehicle) return;                       // another car was picked while this one loaded
    loadingEl.hidden = true;
    entry.root.userData.car = true; entry.root.visible = true;
    if (entry.nodes.hood) entry.nodes.hood.rotation.z = 0;
    nodes = entry.nodes; partByNode = entry.partByNode;
    document.querySelectorAll('[data-paint]').forEach(x => x.classList.toggle('on', x.dataset.paint === entry.color));
    setMode('exterior');
    goHome();
}
const current = () => loaded[state.vehicle.id];

/* ---------- what is shown, and how ---------- */
function selectedNames() {
    if (state.part) return Object.keys(nodes).filter(n => starts(n, state.part.match));
    if (state.system) return Object.keys(nodes).filter(n => state.system.parts.some(p => starts(n, p.match)));
    return [];
}
function applyVisuals() {
    const sel = new Set(selectedNames());
    overlays.forEach(o => o.parent && o.parent.remove(o)); overlays = [];
    const ghosted = state.part && state.part.ghost ? state.part.ghost : [];
    Object.entries(nodes).forEach(([name, node]) => {
        const isShell = starts(name, SHELL);
        let mat = null;                                         // null = the part's own materials
        if (starts(name, ghosted)) mat = GHOST_BOX;
        else if (isShell) { if (state.mode === 'xray' && !sel.has(name)) mat = GHOST; }
        else if (sel.size && !sel.has(name)) mat = CLAY;
        const meshes = []; node.traverse(o => { if (o.isMesh) meshes.push(o); });
        meshes.forEach(o => {
            o.material = mat || o.userData.orig; o.renderOrder = mat === GHOST || mat === GHOST_BOX ? 2 : 0;
            if (state.part && sel.has(name) && !isShell) { const g = new THREE.Mesh(o.geometry, SILHOUETTE); g.renderOrder = 5; g.raycast = () => {}; o.add(g); overlays.push(g); }
        });
    });
    dirty = true;
}

/* ---------- camera moves ---------- */
let tween = null;
function flyTo(pos, target, ms = 900) {
    controls.autoRotate = false;
    if (reduceMotion) { camera.position.copy(pos); controls.target.copy(target); dirty = true; return; }
    tween = { p0: camera.position.clone(), t0: controls.target.clone(), p1: pos, t1: target, start: performance.now(), ms };
}
function frameNodes(names, viewDir) {
    const box = new THREE.Box3();
    names.forEach(n => { if (nodes[n]) box.expandByObject(nodes[n]); });
    if (box.isEmpty()) return;
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3()).length();
    const narrow = stage.clientWidth < stage.clientHeight;
    const dist = Math.max(narrow ? 2.6 : 2.0, size * (narrow ? 2.2 : 1.5) + 1.1);   // stay outside the car
    const dir = new THREE.Vector3(...(viewDir || [1, 0.7, -1])).normalize();
    if (dir.y < 0.06) dir.y = 0.06;
    flyTo(center.clone().add(dir.multiplyScalar(dist)), center);
}
function goHome() { flyTo(new THREE.Vector3(...HOME_VIEW.pos), new THREE.Vector3(...HOME_VIEW.target)); }

/* ---------- hood ---------- */
let hoodAngle = 0;
function setHood(open) {
    state.hoodOpen = open;
    hoodBtn.textContent = open ? 'Close hood' : 'Open hood';
    hoodBtn.setAttribute('aria-pressed', String(open));
    dirty = true;
}

/* ---------- selection ---------- */
function setMode(mode) {
    state.mode = mode;
    document.querySelectorAll('[data-mode]').forEach(b => { const on = b.dataset.mode === mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    applyVisuals();
}
function select(system, part, { fly = true } = {}) {
    state.system = system; state.part = part;
    if (part) {
        setMode(part.exterior ? 'exterior' : 'xray');
        if (fly) frameNodes(part.focus || selectedNames(), part.view);
    } else if (system) {
        setMode(system.parts.every(p => p.exterior) ? 'exterior' : 'xray');
        if (fly) { const first = system.parts[0]; frameNodes(selectedNames(), system.view || first.view); }
    } else {
        applyVisuals();
        if (fly) goHome();
    }
    renderPanel();
}

/* ---------- side panel ---------- */
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function renderPanel() {
    const systems = state.vehicle.systems;
    let html;
    if (state.part) {
        const { system, part } = state; const i = system.parts.indexOf(part);
        const prev = system.parts[i - 1], next = system.parts[i + 1];
        html = `<button class="xp-back" data-go="system">&larr; ${esc(system.name)}</button>
            <h2>${esc(part.name)}</h2>
            <p class="xp-interval">${esc(part.interval)}</p>
            <h3>What it does</h3><p>${esc(part.what)}</p>
            <h3>Looking after it</h3><p>${esc(part.care)}</p>
            <h3>Signs it needs attention</h3><p>${esc(part.signs)}</p>
            <div class="xp-pager">
                ${prev ? `<button data-part="${prev.id}">&larr; ${esc(prev.name)}</button>` : '<span></span>'}
                ${next ? `<button data-part="${next.id}">${esc(next.name)} &rarr;</button>` : '<span></span>'}
            </div>`;
    } else if (state.system) {
        const system = state.system;
        html = `<button class="xp-back" data-go="home">&larr; All systems</button>
            <h2>${esc(system.name)}</h2>
            <p>${esc(system.blurb)}</p>
            <ul class="xp-list">${system.parts.map(p => `<li><button data-part="${p.id}"><strong>${esc(p.name)}</strong><span>${esc(p.interval)}</span></button></li>`).join('')}</ul>`;
    } else {
        html = `<h1>Explore a car</h1>
            <p>Turn the car around, look inside it, and tap any part to see what it does and how it is looked after.</p>
            <div class="xp-pick" role="group" aria-label="Car">${VEHICLES.map(v => `<button data-car="${v.id}" class="${v === state.vehicle ? 'on' : ''}" aria-pressed="${v === state.vehicle}"><strong>${esc(v.name)}</strong><span>${esc(v.intro)}</span></button>`).join('')}</div>
            <ul class="xp-grid">${systems.map(s => `<li><button data-system="${s.id}"><strong>${esc(s.name)}</strong><span>${s.parts.length} ${s.parts.length === 1 ? 'part' : 'parts'}</span></button></li>`).join('')}</ul>`;
    }
    panel.innerHTML = html + `<p class="xp-note">${esc(state.vehicle.disclaimer)}</p>`;
    panel.scrollTop = 0;
}
const pickCar = (id) => { const v = VEHICLES.find(x => x.id === id); if (v && v !== state.vehicle) setVehicle(v); };
panel.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const systems = state.vehicle.systems;
    if (b.dataset.car) pickCar(b.dataset.car);
    else if (b.dataset.system) select(systems.find(s => s.id === b.dataset.system), null);
    else if (b.dataset.part) select(state.system, state.system.parts.find(p => p.id === b.dataset.part));
    else if (b.dataset.go === 'system') select(state.system, null);
    else if (b.dataset.go === 'home') select(null, null);
});
document.querySelectorAll('.xp-top [data-car]').forEach(b => b.addEventListener('click', () => pickCar(b.dataset.car)));
document.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.mode === 'exterior' && state.system) { state.system = null; state.part = null; renderPanel(); }
    setMode(b.dataset.mode);
}));
hoodBtn.addEventListener('click', () => {
    setHood(!state.hoodOpen);
    const v = state.vehicle.hoodView;
    if (state.hoodOpen && !state.system) flyTo(new THREE.Vector3(...v.pos), new THREE.Vector3(...v.target));
});
document.getElementById('xpReset').addEventListener('click', () => { setHood(false); select(null, null); setMode('exterior'); });
document.querySelectorAll('[data-paint]').forEach(b => b.addEventListener('click', () => {
    const entry = current();
    if (entry && entry.paint) {
        entry.color = b.dataset.paint; entry.paint.color.set(entry.color); if (entry.hoodPaint) entry.hoodPaint.color.set(entry.color); dirty = true;
        document.querySelectorAll('[data-paint]').forEach(x => x.classList.toggle('on', x === b));
    }
}));

/* ---------- picking parts on the model ---------- */
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
function pick(ev) {
    const r = canvas.getBoundingClientRect();
    pointer.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(Object.values(nodes), true);
    for (const h of hits) {
        let o = h.object; while (o.parent && !nodes[o.name]) o = o.parent;
        const name = o.name, isShell = starts(name, SHELL);
        if (h.object.material === GHOST || h.object.material === GHOST_BOX) continue;   // look through ghosted panels
        if (isShell && state.mode === 'exterior' && !partByNode[name]) return null;     // solid bodywork blocks the click
        if (partByNode[name]) return partByNode[name];
    }
    return null;
}
let down = null;
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;       // that was a drag, not a tap
    const hit = pick(e);
    if (hit) select(hit.system, hit.part);
});
canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') canvas.style.cursor = pick(e) ? 'pointer' : 'grab'; });

/* ---------- label that follows the selected part ---------- */
const labelPos = new THREE.Vector3();
function updateLabel() {
    if (!state.part || !Object.keys(nodes).length) { labelEl.hidden = true; return; }
    const box = new THREE.Box3();
    (state.part.focus || selectedNames()).forEach(n => { if (nodes[n]) box.expandByObject(nodes[n]); });
    if (box.isEmpty()) { labelEl.hidden = true; return; }
    box.getCenter(labelPos); labelPos.y = box.max.y;
    labelPos.project(camera);
    labelEl.hidden = labelPos.z > 1;
    labelEl.textContent = state.part.name;
    labelEl.style.transform = `translate(-50%, -100%) translate(${(labelPos.x * 0.5 + 0.5) * stage.clientWidth}px, ${(-labelPos.y * 0.5 + 0.5) * stage.clientHeight - 10}px)`;
}

/* ---------- frame loop ---------- */
function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    if (renderer) renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 44 : 32;
    camera.updateProjectionMatrix();
    dirty = true;
}
new ResizeObserver(resize).observe(stage);
resize();
const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function frame(now) {
    requestAnimationFrame(frame);
    if (tween) {
        const t = Math.min(1, (now - tween.start) / tween.ms), k = ease(t);
        camera.position.lerpVectors(tween.p0, tween.p1, k);
        controls.target.lerpVectors(tween.t0, tween.t1, k);
        if (t >= 1) tween = null;
        dirty = true;
    }
    const hood = nodes.hood, want = state.hoodOpen ? 0.95 : 0;
    if (hood && Math.abs(hoodAngle - want) > 0.001) {
        hoodAngle = reduceMotion ? want : hoodAngle + (want - hoodAngle) * 0.12;
        hood.rotation.z = hoodAngle; dirty = true;
    }
    controls.update();
    if (dirty && renderer) { renderer.render(scene, camera); updateLabel(); dirty = false; }
}
setVehicle(state.vehicle);
requestAnimationFrame(frame);
window.__xp = { state, get nodes() { return nodes; }, select, setMode, setHood, setVehicle, VEHICLES, camera, controls };   // handy for testing

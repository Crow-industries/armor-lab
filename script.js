
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js';

const viewport = document.getElementById('viewport');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x10151b);
scene.fog = new THREE.Fog(0x10151b, 35, 100);

const camera = new THREE.PerspectiveCamera(
  45, viewport.clientWidth / viewport.clientHeight, 0.1, 200
);
camera.position.set(9, 7, 11);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(viewport.clientWidth, viewport.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
viewport.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.set(0, 1, 0);
controls.minDistance = 5;
controls.maxDistance = 25;
controls.maxPolarAngle = Math.PI / 2 - 0.03;

// Lighting
scene.add(new THREE.AmbientLight(0xffffff, 1.8));

const directionalLight = new THREE.DirectionalLight(0xffffff, 2.4);
directionalLight.position.set(8, 12, 8);
directionalLight.castShadow = true;
scene.add(directionalLight);

// Ground
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 100),
  new THREE.MeshStandardMaterial({ color: 0x171c22, roughness: 0.9 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const grid = new THREE.GridHelper(100, 100, 0x394651, 0x252e37);
grid.position.y = 0.015;
scene.add(grid);

// Vehicle
const vehicle = new THREE.Group();
scene.add(vehicle);

const armorMaterial = new THREE.MeshStandardMaterial({
  color: 0x596b61,
  roughness: 0.85,
  metalness: 0.25
});

const darkMaterial = new THREE.MeshStandardMaterial({
  color: 0x252c30,
  roughness: 0.95
});

const detailMaterial = new THREE.MeshStandardMaterial({
  color: 0x78867c,
  roughness: 0.8,
  metalness: 0.2
});

const markerMaterial = new THREE.MeshStandardMaterial({
  color: 0xffb35c,
  emissive: 0x553000,
  roughness: 0.7
});

const selectableParts = [];

function addPart(name, geometry, material, position) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.surfaceName = name;

  vehicle.add(mesh);
  selectableParts.push(mesh);
  return mesh;
}

// Main hull
addPart('Lower hull', new THREE.BoxGeometry(4.2, 0.8, 2.6), armorMaterial, [0, 1, 0]);
addPart('Upper hull', new THREE.BoxGeometry(3.6, 0.9, 2.35), armorMaterial, [0, 1.75, 0]);

// Decorative front and rear regions
const frontPlate = addPart(
  'Front hull region',
  new THREE.BoxGeometry(3.5, 0.75, 0.25),
  detailMaterial,
  [0, 2.05, 1.18]
);
frontPlate.rotation.x = -0.25;

addPart(
  'Rear hull region',
  new THREE.BoxGeometry(3.4, 0.65, 0.25),
  detailMaterial,
  [0, 1.75, -1.18]
);

// Turret
const turret = new THREE.Group();
turret.position.set(0, 2.35, -0.1);
vehicle.add(turret);

const turretBody = new THREE.Mesh(
  new THREE.BoxGeometry(2.4, 0.8, 2),
  armorMaterial
);
turretBody.castShadow = true;
turretBody.receiveShadow = true;
turretBody.userData.surfaceName = 'Turret';
turret.add(turretBody);
selectableParts.push(turretBody);

// Roof detail
const roofDetail = new THREE.Mesh(
  new THREE.BoxGeometry(1.1, 0.15, 0.9),
  detailMaterial
);
roofDetail.position.y = 0.48;
turret.add(roofDetail);

// Decorative barrel
const barrel = new THREE.Mesh(
  new THREE.CylinderGeometry(0.12, 0.16, 2.8, 12),
  darkMaterial
);
barrel.rotation.x = Math.PI / 2;
barrel.position.set(0, 0.1, 1.7);
barrel.castShadow = true;
turret.add(barrel);

// Tracks and wheels
for (const side of [-1, 1]) {
  const track = new THREE.Mesh(
    new THREE.BoxGeometry(4.5, 0.7, 0.45),
    darkMaterial
  );

  track.position.set(side * 1.15, 0.65, 0);
  track.castShadow = true;
  track.receiveShadow = true;
  vehicle.add(track);

  for (let i = -2; i <= 2; i++) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.15, 16),
      detailMaterial
    );

    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(side * 1.4, 0.65, i * 0.75);
    wheel.castShadow = true;
    vehicle.add(wheel);
  }
}

// Hatches and markings
const hatch = new THREE.Mesh(
  new THREE.BoxGeometry(0.65, 0.12, 0.65),
  darkMaterial
);
hatch.position.set(0.6, 2.85, -0.2);
hatch.castShadow = true;
vehicle.add(hatch);

const marking = new THREE.Mesh(
  new THREE.BoxGeometry(0.65, 0.03, 0.65),
  detailMaterial
);
marking.position.set(-0.6, 2.81, -0.2);
vehicle.add(marking);

// Test range structures
const rangeObjects = new THREE.Group();
scene.add(rangeObjects);

function createRangeBlock(x, z, sx, sy, sz) {
  const block = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    new THREE.MeshStandardMaterial({ color: 0x222b33, roughness: 0.9 })
  );

  block.position.set(x, sy / 2, z);
  block.castShadow = true;
  block.receiveShadow = true;
  rangeObjects.add(block);
}

createRangeBlock(-9, -8, 3, 3, 3);
createRangeBlock(9, -8, 3, 3, 3);
createRangeBlock(-9, 8, 3, 3, 3);
createRangeBlock(9, 8, 3, 3, 3);

// Surface selection
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let selectedObject = null;
let selectedSurface = null;
let selectedPoint = null;

const markers = [];

function updatePointer(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

renderer.domElement.addEventListener('click', (event) => {
  updatePointer(event);
  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObjects(selectableParts, false);
  if (!hits.length) return;

  const hit = hits[0];
  selectedObject = hit.object;
  selectedSurface = selectedObject.userData.surfaceName || 'Vehicle region';
  selectedPoint = hit.point.clone();

  document.getElementById('surfaceDisplay').textContent = selectedSurface;
  document.getElementById('testPoint').textContent = selectedSurface;
  document.getElementById('selectionStatus').textContent = 'Selected';
  document.getElementById('coordinateDisplay').textContent =
    'SURFACE: ' + selectedSurface.toUpperCase();
  document.getElementById('sessionStatus').textContent = 'Surface selected';

  addLog('Surface selected: ' + selectedSurface);
});

// Marker placement
function placeMarker() {
  if (!selectedPoint || !selectedObject) {
    addLog('Select a vehicle surface first.');
    return;
  }

  const marker = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 16, 16),
    markerMaterial
  );

  marker.position.copy(selectedPoint);
  marker.position.y += 0.08;

  scene.add(marker);
  markers.push(marker);

  addLog('Visual test marker placed.');
  document.getElementById('sessionStatus').textContent = 'Marker placed';
}

document.getElementById('impactButton').addEventListener('click', placeMarker);

document.getElementById('clearButton').addEventListener('click', () => {
  for (const marker of markers) {
    scene.remove(marker);
    marker.geometry.dispose();
    marker.material.dispose();
  }

  markers.length = 0;
  addLog('Markers cleared.');
  document.getElementById('sessionStatus').textContent = 'Markers cleared';
});

// Session logging
function addLog(message) {
  const log = document.getElementById('log');
  const entry = document.createElement('div');
  entry.className = 'log-entry';

  const time = document.createElement('span');
  time.className = 'log-time';

  time.textContent = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  const text = document.createElement('span');
  text.textContent = message;

  entry.append(time, text);
  log.prepend(entry);
}

// Resizing
function resize() {
  const width = viewport.clientWidth;
  const height = viewport.clientHeight;

  if (!width || !height) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

window.addEventListener('resize', resize);
const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(viewport);

// Animation
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

animate();
addLog('3D test environment online.');

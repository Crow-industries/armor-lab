
async function startEngine() {
  const viewport = document.getElementById('viewport');
  const loading = document.getElementById('loadingMessage');
  const status = document.getElementById('engineStatus');

  try {
    // Dynamically load modules so import errors can be caught
    const THREE = await import('three');
    const { OrbitControls } = await import(
      'three/addons/controls/OrbitControls.js'
    );

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x10151b);

    const camera = new THREE.PerspectiveCamera(
      45,
      viewport.clientWidth / viewport.clientHeight,
      0.1,
      100
    );

    camera.position.set(6, 5, 8);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(viewport.clientWidth, viewport.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    viewport.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 2));

    const light = new THREE.DirectionalLight(0xffffff, 3);
    light.position.set(5, 10, 5);
    scene.add(light);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 20),
      new THREE.MeshStandardMaterial({ color: 0x303840 })
    );

    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const cube = new THREE.Mesh(
      new THREE.BoxGeometry(2, 2, 2),
      new THREE.MeshStandardMaterial({ color: 0x5ed69a })
    );

    cube.position.y = 1;
    scene.add(cube);

    const grid = new THREE.GridHelper(20, 20);
    scene.add(grid);

    loading.remove();
    status.textContent = 'ACTIVE';

    function animate() {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }

    animate();

    window.addEventListener('resize', () => {
      const width = viewport.clientWidth;
      const height = viewport.clientHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });

    console.log('ARMOR LAB: Three.js successfully initialized.');

  } catch (error) {
    console.error('ARMOR LAB ENGINE ERROR:', error);

    loading.className = 'error';
    loading.style.display = 'grid';

    loading.textContent =
      'ENGINE ERROR: ' + error.message;

    status.textContent = 'ERROR';
  }
}

startEngine();

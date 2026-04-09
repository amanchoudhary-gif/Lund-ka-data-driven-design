/* ══════════════════════════════════════════
   CITY.JS — Three.js Ahmedabad city scene
   Low-poly + detail: buildings, roads, cars,
   construction crane, dust atmosphere
══════════════════════════════════════════ */

(function() {
  let scene, camera, renderer, clock;
  let cars = [], crane = null;
  let animId = null;
  let running = false;

  // ── Colour palette (muted earthy) ──
  const C = {
    sky_top:    0x7a6240,
    sky_bot:    0xc4956a,
    ground:     0x5a4a32,
    road:       0x3a3228,
    road_line:  0x6a5c44,
    bld_a:      0xb09070,  // warm sandstone
    bld_b:      0x9a8060,
    bld_c:      0x8a7050,
    bld_new:    0xd4b888,  // lighter under-construction
    window_lit: 0xffe8a0,
    window_dark:0x3a3020,
    crane_beam: 0xe8b840,
    crane_cab:  0x2a2218,
    road_dust:  0xb09060,
    smog:       0x8a7040,
    car_a:      0x8a6030,
    car_b:      0x6a4020,
    car_c:      0xa07840,
    car_d:      0x4a3820,
    pavement:   0x6a5c48,
  };

  function hexColor(h) { return new THREE.Color(h); }

  function init() {
    const canvas = document.getElementById('city-canvas');
    if (!canvas) return;

    // ── Scene ──
    scene = new THREE.Scene();
    scene.background = new THREE.Color(C.sky_bot);
    scene.fog = new THREE.Fog(0xb08840, 40, 180);

    clock = new THREE.Clock();

    // ── Camera ──
    camera = new THREE.PerspectiveCamera(55, canvas.clientWidth / canvas.clientHeight, 0.1, 300);
    camera.position.set(0, 12, 38);
    camera.lookAt(0, 4, 0);

    // ── Renderer ──
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.shadowMap.enabled  = true;
    renderer.shadowMap.type     = THREE.PCFSoftShadowMap;
    renderer.toneMapping        = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure= 0.9;

    // ── Lights ──
    const ambient = new THREE.AmbientLight(0xd4a870, 0.8);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xffe8c0, 1.4);
    sun.position.set(30, 60, 20);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far  = 200;
    sun.shadow.camera.left = sun.shadow.camera.bottom = -60;
    sun.shadow.camera.right = sun.shadow.camera.top   = 60;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0xa08050, 0.4);
    fill.position.set(-20, 10, -10);
    scene.add(fill);

    // ── Build city ──
    buildGround();
    buildRoads();
    buildBuildings();
    buildConstruction();
    buildCars();
    buildSmogPlane();

    // ── Resize ──
    window.addEventListener('resize', onResize);

    running = true;
    animate();
  }

  // ────────────────────────────────────
  function buildGround() {
    const geo = new THREE.PlaneGeometry(200, 200);
    const mat = new THREE.MeshLambertMaterial({ color: C.ground });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }

  function buildRoads() {
    const roadMat = new THREE.MeshLambertMaterial({ color: C.road });
    const paveMat = new THREE.MeshLambertMaterial({ color: C.pavement });

    // Main horizontal road
    addBox(scene, 200, 0.08, 9, roadMat, 0, 0.04, 0);
    // Vertical cross-road
    addBox(scene, 9, 0.08, 200, roadMat, 0, 0.04, 0);

    // Pavements
    addBox(scene, 200, 0.06, 1.5, paveMat, 0, 0.03, 5.25);
    addBox(scene, 200, 0.06, 1.5, paveMat, 0, 0.03, -5.25);
    addBox(scene, 1.5, 0.06, 200, paveMat, 5.25, 0.03, 0);
    addBox(scene, 1.5, 0.06, 200, paveMat, -5.25, 0.03, 0);

    // Road markings
    const dashMat = new THREE.MeshLambertMaterial({ color: C.road_line });
    for (let z = -80; z < 80; z += 6) {
      addBox(scene, 3, 0.09, 0.18, dashMat, 0, 0.04, z);
    }
    for (let x = -80; x < 80; x += 6) {
      addBox(scene, 0.18, 0.09, 3, dashMat, x, 0.04, 0);
    }
  }

  function buildBuildings() {
    const bldData = [
      // [x, z, w, d, h, colorKey, windows]
      // Far left cluster
      [-26, -18, 8, 7,  22, 'bld_a', true],
      [-18, -24, 6, 6,  16, 'bld_b', true],
      [-34, -12, 7, 8,  28, 'bld_a', true],
      [-28, -28, 9, 7,  14, 'bld_c', false],
      [-40, -22, 6, 6,  18, 'bld_b', true],

      // Right cluster
      [22, -16, 8, 7, 24, 'bld_b', true],
      [30, -24, 6, 6, 32, 'bld_a', true],
      [18, -26, 7, 8, 12, 'bld_c', true],
      [36, -14, 8, 7, 20, 'bld_b', false],
      [28, -8,  6, 7, 18, 'bld_a', true],

      // Behind road (far)
      [-12, -36, 10, 8, 26, 'bld_a', true],
      [0,   -40, 9,  9, 30, 'bld_b', true],
      [14,  -36, 8,  7, 22, 'bld_c', true],
      [26,  -40, 7,  8, 18, 'bld_a', false],
      [-24, -44, 8,  7, 34, 'bld_b', true],

      // Near foreground sides
      [-38,  2,  7, 6, 10, 'bld_c', true],
      [-32,  8,  6, 7, 14, 'bld_b', true],
      [32,   4,  7, 6, 16, 'bld_a', true],
      [38,   10, 6, 7, 10, 'bld_c', false],

      // Small structures
      [-14, -18, 5, 5, 8,  'bld_c', true],
      [10,  -18, 5, 5, 9,  'bld_b', true],
      [-6,  -20, 4, 4, 6,  'bld_c', false],
    ];

    const mats = {
      bld_a: new THREE.MeshLambertMaterial({ color: C.bld_a }),
      bld_b: new THREE.MeshLambertMaterial({ color: C.bld_b }),
      bld_c: new THREE.MeshLambertMaterial({ color: C.bld_c }),
    };

    for (const [x, z, w, d, h, ck, hasWindows] of bldData) {
      const group = new THREE.Group();
      const geo   = new THREE.BoxGeometry(w, h, d);
      const mesh  = new THREE.Mesh(geo, mats[ck]);
      mesh.position.set(0, h / 2, 0);
      mesh.castShadow    = true;
      mesh.receiveShadow = true;
      group.add(mesh);

      if (hasWindows) addWindows(group, w, h, d);

      group.position.set(x, 0, z);
      scene.add(group);
    }
  }

  function addWindows(parent, w, h, d) {
    const winMat = new THREE.MeshBasicMaterial({ color: C.window_lit });
    const darkMat= new THREE.MeshBasicMaterial({ color: C.window_dark });
    const cols = Math.max(2, Math.floor(w / 2.2));
    const rows = Math.max(3, Math.floor(h / 3));
    const ww = 0.7, wh = 0.9;

    for (let face of [[0, 0, d / 2 + 0.05, 0], [Math.PI, 0, -d / 2 - 0.05, 0]]) {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const lit = Math.random() > 0.35;
          const geo = new THREE.PlaneGeometry(ww, wh);
          const mesh = new THREE.Mesh(geo, lit ? winMat : darkMat);
          const px = -w / 2 + (c + 0.8) * (w / cols);
          const py = 1.5 + r * 3.0;
          mesh.position.set(px, py, face[2]);
          mesh.rotation.y = face[0];
          parent.add(mesh);
        }
      }
    }
  }

  function buildConstruction() {
    // Under-construction building (no roof, exposed rebar feel)
    const grp = new THREE.Group();
    grp.position.set(-8, 0, -14);

    const mat  = new THREE.MeshLambertMaterial({ color: C.bld_new });
    const floor= new THREE.MeshLambertMaterial({ color: C.road });

    // Floors as separate slabs
    for (let f = 0; f < 6; f++) {
      const fh = 2.8;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(10, fh, 8), mat);
      slab.position.set(0, f * fh + fh / 2, 0);
      slab.castShadow    = true;
      slab.receiveShadow = true;
      grp.add(slab);

      // Floor slab edge
      const edge = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.3, 8.4), floor);
      edge.position.set(0, f * fh, 0);
      grp.add(edge);
    }

    // Rebar rods at top
    const rebarMat = new THREE.MeshLambertMaterial({ color: 0x5a4838 });
    for (let i = 0; i < 6; i++) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5, 6), rebarMat);
      const rx = -4 + i * 1.6;
      rod.position.set(rx, 6 * 2.8 + 2.5, 0);
      grp.add(rod);
    }

    scene.add(grp);

    // ── Tower Crane ──
    crane = new THREE.Group();
    crane.position.set(-8, 0, -14);

    const craneMat  = new THREE.MeshLambertMaterial({ color: C.crane_beam });
    const craneGray = new THREE.MeshLambertMaterial({ color: 0x6a5a40 });

    // Mast
    const mast = new THREE.Mesh(new THREE.BoxGeometry(0.5, 36, 0.5), craneMat);
    mast.position.set(8, 18, 0);
    mast.castShadow = true;
    crane.add(mast);

    // Jib (horizontal arm)
    const jib = new THREE.Mesh(new THREE.BoxGeometry(22, 0.4, 0.4), craneMat);
    jib.position.set(8, 36, 0);
    jib.castShadow = true;
    crane.add(jib);

    // Counter jib
    const cjib = new THREE.Mesh(new THREE.BoxGeometry(8, 0.4, 0.4), craneMat);
    cjib.position.set(1, 36, 0);
    cjib.castShadow = true;
    crane.add(cjib);

    // Cab
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.6, 1.4),
      new THREE.MeshLambertMaterial({ color: C.crane_cab }));
    cab.position.set(8, 34.8, 0);
    crane.add(cab);

    // Hook line
    const lineMat = new THREE.LineBasicMaterial({ color: 0x9a8060 });
    const pts = [new THREE.Vector3(16, 36, 0), new THREE.Vector3(16, 24, 0)];
    crane.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat));

    // Hook
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.08, 8, 12, Math.PI), craneMat);
    hook.position.set(16, 23.7, 0);
    hook.rotation.x = Math.PI;
    crane.add(hook);

    scene.add(crane);

    // Scaffold
    buildScaffold(-20, 0, -20);
  }

  function buildScaffold(x, y, z) {
    const mat = new THREE.MeshLambertMaterial({ color: 0x6a5a38 });
    const grp = new THREE.Group();
    grp.position.set(x, y, z);

    for (let f = 0; f < 4; f++) {
      for (let c = 0; c < 4; c++) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 8, 6), mat);
        pole.position.set(c * 1.8, 4, 0);
        pole.position.y = f * 2.2 + 1;
        grp.add(pole);
      }
      const plank = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.12, 0.5), mat);
      plank.position.set(2.7, f * 2.2 + 2, 0);
      grp.add(plank);
    }
    scene.add(grp);
  }

  function buildCars() {
    // Car paths along the main road
    const carConfigs = [
      { color: C.car_a, z: 2.2, dir: 1,  speed: 0.06,  startX: -50 },
      { color: C.car_b, z: -2.2, dir: -1, speed: 0.05, startX: 40  },
      { color: C.car_c, z: 2.2,  dir: 1,  speed: 0.08, startX: -20 },
      { color: C.car_d, z: -2.2, dir: -1, speed: 0.04, startX: 20  },
      { color: C.car_a, z: 2.2,  dir: 1,  speed: 0.055,startX: 10  },
      // On cross road (vertical)
      { color: C.car_b, x: 2.2,  dir2: 1,  speed: 0.05, startZ: -50, vertical: true },
      { color: C.car_c, x: -2.2, dir2: -1, speed: 0.07, startZ: 30,  vertical: true },
    ];

    for (const cfg of carConfigs) {
      const group = buildCar(cfg.color);
      if (cfg.vertical) {
        group.position.set(cfg.x, 0.45, cfg.startZ);
        group.rotation.y = Math.PI / 2;
        group._vertical = true;
        group._dir2  = cfg.dir2;
        group._speed = cfg.speed;
      } else {
        group.position.set(cfg.startX, 0.45, cfg.z);
        group._dir   = cfg.dir;
        group._speed = cfg.speed;
        if (cfg.dir < 0) group.rotation.y = Math.PI;
      }
      scene.add(group);
      cars.push(group);
    }
  }

  function buildCar(color) {
    const group = new THREE.Group();
    const bodyMat  = new THREE.MeshLambertMaterial({ color });
    const glassMat = new THREE.MeshLambertMaterial({ color: 0x4a6080, transparent: true, opacity: 0.7 });
    const tireMat  = new THREE.MeshLambertMaterial({ color: 0x1a1410 });
    const rimMat   = new THREE.MeshLambertMaterial({ color: 0x8a7858 });

    // Body
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.7, 1.8), bodyMat);
    body.position.y = 0.1;
    body.castShadow = true;
    group.add(body);

    // Cabin
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.65, 1.6), bodyMat);
    cabin.position.set(-0.2, 0.675, 0);
    cabin.castShadow = true;
    group.add(cabin);

    // Windows
    const windshield = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55), glassMat);
    windshield.position.set(0.82, 0.68, 0);
    windshield.rotation.y = Math.PI / 2;
    group.add(windshield);

    // Wheels (4)
    const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.22, 12);
    const rimGeo   = new THREE.CylinderGeometry(0.15, 0.15, 0.24, 8);
    const positions = [
      [ 1.1, -0.22,  0.95],
      [ 1.1, -0.22, -0.95],
      [-1.1, -0.22,  0.95],
      [-1.1, -0.22, -0.95],
    ];
    for (const [px, py, pz] of positions) {
      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(px, py, pz);
      group.add(wheel);
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(px, py, pz);
      group.add(rim);
    }

    return group;
  }

  function buildSmogPlane() {
    // Atmospheric haze layer
    const geo = new THREE.PlaneGeometry(300, 300);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xb09050,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y  = 14;
    scene.add(mesh);

    // Particle dust plane near ground
    const mat2 = new THREE.MeshBasicMaterial({
      color: 0xc0a060,
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
    });
    const mesh2 = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), mat2);
    mesh2.rotation.x = -Math.PI / 2;
    mesh2.position.y  = 1.2;
    scene.add(mesh2);
  }

  // ────────────────────────────────────
  function addBox(scene, w, h, d, mat, x, y, z) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  }

  // ────────────────────────────────────
  function animate() {
    if (!running) return;
    animId = requestAnimationFrame(animate);

    const delta = clock.getDelta();
    const elapsed = clock.getElapsedTime();

    // Move cars
    for (const car of cars) {
      if (car._vertical) {
        car.position.z += car._dir2 * car._speed;
        if (car.position.z > 60)  car.position.z = -60;
        if (car.position.z < -60) car.position.z =  60;
      } else {
        car.position.x += car._dir * car._speed;
        if (car.position.x > 60)  car.position.x = -60;
        if (car.position.x < -60) car.position.x =  60;
      }
    }

    // Slowly rotate crane jib
    if (crane) {
      crane.rotation.y = Math.sin(elapsed * 0.08) * 0.4;
    }

    // Gently sway camera
    camera.position.x = Math.sin(elapsed * 0.05) * 1.5;
    camera.position.y = 12 + Math.sin(elapsed * 0.03) * 0.5;
    camera.lookAt(0, 4, 0);

    renderer.render(scene, camera);
  }

  function onResize() {
    const canvas = document.getElementById('city-canvas');
    if (!canvas || !renderer) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function destroy() {
    running = false;
    cancelAnimationFrame(animId);
    window.removeEventListener('resize', onResize);
    if (renderer) renderer.dispose();
  }

  // ── Particle canvas (city section) ──
  function initCityParticles() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ps = new ParticleSystem(canvas, {
      count: 20000,
      minSize: 0.5,
      maxSize: 2.5,
      minOpacity: 0.04,
      maxOpacity: 0.18,
      speedX: 0.08,
      speedY: 0.06,
      wiggle: 0.05,
    });
    ps.init();
    ps.start();
    window._cityParticleSystem = ps;
  }

  // ── Boot ──
  window.addEventListener('DOMContentLoaded', () => {
    init();
    initCityParticles();
  });

  window.CityScene = { destroy, init };
})();

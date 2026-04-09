/* ══════════════════════════════════════════
   PERSONAS.JS — Three.js 3D human figures
   Office Worker · Traffic Police · Construction Worker
   Semi-realistic, rounded, muted earthy style
══════════════════════════════════════════ */

(function() {

  const PERSONAS = [
    {
      id:       'canvas-office',
      type:     'office',
      skinTone: 0xd4a070,
      shirtCol: 0x5a7a9a,   // blue-grey office shirt
      pantCol:  0x3a3a5a,   // dark trousers
      shoeCol:  0x1a1410,
      hairCol:  0x2a1810,
      accessory:'briefcase',
    },
    {
      id:       'canvas-traffic',
      type:     'traffic',
      skinTone: 0xc89060,
      shirtCol: 0x5a6820,   // khaki uniform
      pantCol:  0x4a5218,
      shoeCol:  0x2a2010,
      hairCol:  0x1a1008,
      accessory:'helmet',
      helmetCol:0xd4b840,
      hasBelt:  true,
      hasVest:  true,
      vestCol:  0xd47820,  // hi-vis orange
    },
    {
      id:           'canvas-construction',
      type:         'construction',
      skinTone:     0xb88050,
      shirtCol:     0x5a7040,
      pantCol:      0x3a4828,
      shoeCol:      0x3a2810,
      hairCol:      0x1a1008,
      accessory:    'hardhat',
      helmetCol:    0xe8b020,
      hasMask:      true,
      maskCol:      0xc0b090,
    },
  ];

  function initPersona(cfg) {
    const canvas = document.getElementById(cfg.id);
    if (!canvas) return;

    const scene    = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1410);

    const camera = new THREE.PerspectiveCamera(40, canvas.width / canvas.height, 0.1, 100);
    camera.position.set(0, 1.6, 5.5);
    camera.lookAt(0, 0.8, 0);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    // ── Lights ──
    scene.add(new THREE.AmbientLight(0xd4b880, 0.9));

    const key = new THREE.DirectionalLight(0xfff0e0, 1.4);
    key.position.set(3, 6, 4);
    key.castShadow = true;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x8090b0, 0.5);
    fill.position.set(-3, 2, 2);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xc8a060, 0.4);
    rim.position.set(0, 4, -4);
    scene.add(rim);

    // ── Floor ──
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 6),
      new THREE.MeshLambertMaterial({ color: 0x2a2218 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.35;
    floor.receiveShadow = true;
    scene.add(floor);

    // Subtle shadow disk
    const shadowDisk = new THREE.Mesh(
      new THREE.CircleGeometry(0.6, 24),
      new THREE.MeshBasicMaterial({ color: 0x100c08, transparent: true, opacity: 0.5 })
    );
    shadowDisk.rotation.x = -Math.PI / 2;
    shadowDisk.position.y = -1.34;
    scene.add(shadowDisk);

    // ── Build figure ──
    const figure = buildFigure(cfg);
    scene.add(figure);

    // ── Breathing animation data ──
    let breathT = 0;
    let inhaling = true;

    // ── Render loop ──
    const clock = new THREE.Clock();

    function loop() {
      requestAnimationFrame(loop);
      const dt = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Gentle idle sway
      figure.rotation.y = Math.sin(elapsed * 0.4) * 0.08;

      // Breathing: chest rises
      const chest = figure.getObjectByName('chest');
      if (chest) {
        const breathScale = 1 + Math.sin(elapsed * 1.5) * 0.018;
        chest.scale.set(breathScale, 1 + Math.sin(elapsed * 1.5) * 0.01, breathScale);
      }

      // Head slight bob
      const head = figure.getObjectByName('head');
      if (head) {
        head.position.y = 1.58 + Math.sin(elapsed * 0.7) * 0.008;
        head.rotation.x = Math.sin(elapsed * 0.5) * 0.04;
      }

      // Arms swing gently
      const armL = figure.getObjectByName('armL');
      const armR = figure.getObjectByName('armR');
      if (armL) armL.rotation.x = Math.sin(elapsed * 0.7) * 0.12;
      if (armR) armR.rotation.x = -Math.sin(elapsed * 0.7) * 0.12;

      renderer.render(scene, camera);
    }
    loop();
  }

  // ──────────────────────────────────────────
  //  BUILD FIGURE
  // ──────────────────────────────────────────
  function buildFigure(cfg) {
    const group = new THREE.Group();

    const skin  = new THREE.MeshLambertMaterial({ color: cfg.skinTone });
    const shirt = new THREE.MeshLambertMaterial({ color: cfg.shirtCol });
    const pants = new THREE.MeshLambertMaterial({ color: cfg.pantCol  });
    const shoes = new THREE.MeshLambertMaterial({ color: cfg.shoeCol  });
    const hair  = new THREE.MeshLambertMaterial({ color: cfg.hairCol  });

    // ── FEET / SHOES ──
    const shoeGeo = new THREE.BoxGeometry(0.22, 0.14, 0.36);
    shoeGeo.translate(0, 0, 0.06);
    for (const sx of [-0.15, 0.15]) {
      const shoe = new THREE.Mesh(shoeGeo, shoes);
      shoe.position.set(sx, -1.35, 0);
      shoe.castShadow = true;
      group.add(shoe);
    }

    // ── LOWER LEGS ──
    for (const lx of [-0.15, 0.15]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.55, 10), pants);
      leg.position.set(lx, -0.97, 0);
      leg.castShadow = true;
      group.add(leg);
    }

    // ── UPPER LEGS / HIPS ──
    const hips = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.44, 0.28), pants);
    hips.position.set(0, -0.56, 0);
    hips.castShadow = true;
    group.add(hips);

    for (const lx of [-0.15, 0.15]) {
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.5, 10), pants);
      thigh.position.set(lx, -0.46, 0);
      thigh.castShadow = true;
      group.add(thigh);
    }

    // ── TORSO (chest) ──
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.68, 0.3), shirt);
    chest.position.set(0, 0.14, 0);
    chest.castShadow = true;
    chest.name = 'chest';
    group.add(chest);

    // Belt if traffic police
    if (cfg.hasBelt) {
      const beltMat = new THREE.MeshLambertMaterial({ color: 0x1a1410 });
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.32), beltMat);
      belt.position.set(0, -0.18, 0);
      group.add(belt);
    }

    // Hi-vis vest
    if (cfg.hasVest) {
      const vestMat = new THREE.MeshLambertMaterial({ color: cfg.vestCol, transparent: true, opacity: 0.85 });
      const vest = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.60, 0.32), vestMat);
      vest.position.set(0, 0.14, 0.008);
      group.add(vest);
      // Vest stripes
      const stripeMat = new THREE.MeshLambertMaterial({ color: 0xf0e060 });
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 0.33), stripeMat);
      stripe.position.set(0, 0.02, 0.01);
      group.add(stripe);
    }

    // ── NECK ──
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.085, 0.18, 10), skin);
    neck.position.set(0, 0.58, 0);
    group.add(neck);

    // ── HEAD ──
    const headGeo = new THREE.BoxGeometry(0.36, 0.40, 0.32);
    // Chamfer top corners with a smaller box stacked
    const head = new THREE.Mesh(headGeo, skin);
    head.position.set(0, 1.58, 0);
    head.name = 'head';
    head.castShadow = true;
    group.add(head);

    // ── HAIR (cap on top) ──
    const hairMesh = new THREE.Mesh(new THREE.SphereGeometry(0.195, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), hair);
    hairMesh.position.set(0, 1.78, 0);
    group.add(hairMesh);

    // ── EYES ──
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a1008 });
    for (const ex of [-0.1, 0.1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), eyeMat);
      eye.position.set(ex, 1.60, 0.16);
      group.add(eye);
    }

    // ── ARMS ──
    for (const side of [-1, 1]) {
      const armGrp = new THREE.Group();
      armGrp.position.set(side * 0.35, 0.35, 0);
      armGrp.name = side === -1 ? 'armL' : 'armR';

      // Upper arm
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.44, 10), shirt);
      upper.position.set(side * 0.05, -0.22, 0);
      upper.castShadow = true;
      armGrp.add(upper);

      // Lower arm
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.42, 10), skin);
      lower.position.set(side * 0.06, -0.58, 0);
      lower.castShadow = true;
      armGrp.add(lower);

      // Hand
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), skin);
      hand.position.set(side * 0.07, -0.82, 0);
      armGrp.add(hand);

      group.add(armGrp);
    }

    // ── ACCESSORIES ──
    if (cfg.accessory === 'briefcase') {
      addBriefcase(group, cfg);
    } else if (cfg.accessory === 'helmet' || cfg.accessory === 'hardhat') {
      addHelmet(group, cfg);
    }

    if (cfg.hasMask) {
      addMask(group, cfg);
    }

    group.position.y = 0.15;
    return group;
  }

  function addBriefcase(group, cfg) {
    const mat = new THREE.MeshLambertMaterial({ color: 0x2a1810 });
    const brief = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.1), mat);
    brief.position.set(0.54, -0.5, 0.05);
    brief.castShadow = true;
    group.add(brief);
    // Handle
    const hMat = new THREE.MeshLambertMaterial({ color: 0x4a3020 });
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 6, 12, Math.PI), hMat);
    handle.position.set(0.54, -0.38, 0.11);
    group.add(handle);
  }

  function addHelmet(group, cfg) {
    const mat = new THREE.MeshLambertMaterial({ color: cfg.helmetCol || 0xd4b840 });

    if (cfg.accessory === 'hardhat') {
      // Hard hat — flat brim
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), mat);
      dome.position.set(0, 1.82, 0);
      dome.castShadow = true;
      group.add(dome);
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.04, 16), mat);
      brim.position.set(0, 1.78, 0);
      group.add(brim);
    } else {
      // Traffic police peaked cap
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.18, 12), mat);
      cap.position.set(0, 1.85, 0);
      cap.castShadow = true;
      group.add(cap);
      const peak = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.24), mat);
      peak.position.set(0, 1.78, 0.18);
      group.add(peak);
      // Badge
      const badgeMat = new THREE.MeshLambertMaterial({ color: 0xd4a820 });
      const badge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.04), badgeMat);
      badge.position.set(0, 1.88, 0.2);
      group.add(badge);
    }
  }

  function addMask(group, cfg) {
    const mat = new THREE.MeshLambertMaterial({ color: cfg.maskCol || 0xc0b090 });
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.14), mat);
    mask.position.set(0, 1.50, 0.16);
    mask.castShadow = true;
    group.add(mask);
    // Straps
    const strapMat = new THREE.MeshLambertMaterial({ color: 0x9a8870 });
    for (const sy of [1.54, 1.46]) {
      for (const sx of [-0.15, 0.15]) {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.18), strapMat);
        strap.position.set(sx, sy, 0.08);
        group.add(strap);
      }
    }
  }

  // ── Boot: init all three personas ──
  window.addEventListener('DOMContentLoaded', () => {
    for (const cfg of PERSONAS) {
      initPersona(cfg);
    }
  });

  window.PersonaScenes = { PERSONAS };
})();

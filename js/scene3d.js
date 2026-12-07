/* ==========================================================================
   THREE.JS REAL-TIME 3D SCROLL-CHOREOGRAPHED UNIVERSE
   Palette: Deep Obsidian Black, Royal/Cobalt Dark Blue, Pure Crisp White
   ========================================================================== */

(function () {
    const canvas = document.getElementById('webgl-canvas');
    if (!canvas || typeof THREE === 'undefined') {
        return;
    }

    let renderer, scene, camera;
    try {
        renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });
    } catch (err) {
        console.warn('WebGL unavailable, skipping 3D canvas:', err);
        return;
    }

    const isMobile = () => window.innerWidth < 768;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020409, 0.028);

    camera = new THREE.PerspectiveCamera(
        isMobile() ? 58 : 46,
        window.innerWidth / window.innerHeight,
        0.1,
        160
    );
    camera.position.set(0, 0.5, isMobile() ? 16 : 12.5);

    // ----------------------------------------------------------------------
    // LIGHTING (Dark Blue + Pure White Studio Rim Lighting)
    // ----------------------------------------------------------------------
    const ambientLight = new THREE.AmbientLight(0x1e3a8a, 1.35);
    scene.add(ambientLight);

    const keyWhiteLight = new THREE.DirectionalLight(0xffffff, 2.6);
    keyWhiteLight.position.set(8, 10, 10);
    scene.add(keyWhiteLight);

    const royalBlueLight = new THREE.PointLight(0x2563eb, 5.5, 45);
    royalBlueLight.position.set(-7, -3, 7);
    scene.add(royalBlueLight);

    const iceBlueRim = new THREE.PointLight(0x93c5fd, 3.8, 40);
    iceBlueRim.position.set(7, 5, -6);
    scene.add(iceBlueRim);

    // ----------------------------------------------------------------------
    // MASTER WORLD GROUP (Responds to Pointer & Scroll)
    // ----------------------------------------------------------------------
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // ----------------------------------------------------------------------
    // 1. QUANTUM CORE SCULPTURE (HERO & GLOBAL ANCHOR)
    // ----------------------------------------------------------------------
    const coreGroup = new THREE.Group();
    coreGroup.position.set(isMobile() ? 0 : 2.8, 0.2, 0);
    worldGroup.add(coreGroup);

    // Inner faceted royal-blue crystal
    const innerGeo = new THREE.IcosahedronGeometry(1.65, 1);
    const innerMat = new THREE.MeshStandardMaterial({
        color: 0x0a1e4a,
        emissive: 0x1d4ed8,
        emissiveIntensity: 0.55,
        roughness: 0.18,
        metalness: 0.88,
        flatShading: true
    });
    const innerCore = new THREE.Mesh(innerGeo, innerMat);
    coreGroup.add(innerCore);

    // Outer crisp white architectural wireframe cage
    const cageGeo = new THREE.IcosahedronGeometry(2.15, 1);
    const cageMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.34
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    coreGroup.add(cageMesh);

    // Inner glowing white nucleus
    const nucleusGeo = new THREE.OctahedronGeometry(0.75, 0);
    const nucleusMat = new THREE.MeshBasicMaterial({
        color: 0xeff6ff,
        wireframe: true,
        transparent: true,
        opacity: 0.85
    });
    const nucleusMesh = new THREE.Mesh(nucleusGeo, nucleusMat);
    coreGroup.add(nucleusMesh);

    // Gyroscopic Orbit Rings
    const rings = [];
    const ringConfigs = [
        { radius: 2.95, tube: 0.022, color: 0xffffff, opacity: 0.65, rx: 1.15, ry: 0.35 },
        { radius: 3.45, tube: 0.028, color: 0x3b82f6, opacity: 0.72, rx: -0.75, ry: 0.9 },
        { radius: 4.05, tube: 0.016, color: 0x93c5fd, opacity: 0.42, rx: 0.45, ry: -1.1 }
    ];

    ringConfigs.forEach((cfg) => {
        const rGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 16, 120);
        const rMat = new THREE.MeshBasicMaterial({
            color: cfg.color,
            transparent: true,
            opacity: cfg.opacity
        });
        const ring = new THREE.Mesh(rGeo, rMat);
        ring.rotation.set(cfg.rx, cfg.ry, 0);
        coreGroup.add(ring);
        rings.push(ring);
    });

    // ----------------------------------------------------------------------
    // 2. SCULPTED TORUS KNOT HELIX (MID-PAGE 3D FOCAL OBJECT)
    // ----------------------------------------------------------------------
    const knotGroup = new THREE.Group();
    knotGroup.position.set(-4.2, -1.5, -14);
    worldGroup.add(knotGroup);

    const knotGeo = new THREE.TorusKnotGeometry(1.75, 0.42, 140, 24, 2, 3);
    const knotMat = new THREE.MeshStandardMaterial({
        color: 0x0b1f47,
        emissive: 0x1e40af,
        emissiveIntensity: 0.42,
        roughness: 0.22,
        metalness: 0.85
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    knotGroup.add(knotMesh);

    const knotWireMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 0.14
    });
    const knotWire = new THREE.Mesh(knotGeo, knotWireMat);
    knotWire.scale.setScalar(1.015);
    knotGroup.add(knotWire);

    // ----------------------------------------------------------------------
    // 3. 3D DEPTH TUNNEL MONOLITHS (PROJECTS & SERVICES FLY-THROUGH)
    // ----------------------------------------------------------------------
    const tunnelGroup = new THREE.Group();
    worldGroup.add(tunnelGroup);

    const monoliths = [];
    const monoGeos = [
        new THREE.OctahedronGeometry(0.55, 0),
        new THREE.BoxGeometry(0.85, 0.85, 0.85),
        new THREE.TetrahedronGeometry(0.65, 0)
    ];

    const monoCount = isMobile() ? 16 : 26;
    for (let i = 0; i < monoCount; i++) {
        const angle = i * 0.62;
        const radius = 5.2 + (i % 3) * 1.9;
        const zPos = -4 - i * 2.1;

        const isWhiteWire = i % 3 === 0;
        const mat = isWhiteWire
            ? new THREE.MeshBasicMaterial({
                  color: 0xffffff,
                  wireframe: true,
                  transparent: true,
                  opacity: 0.35
              })
            : new THREE.MeshStandardMaterial({
                  color: 0x091a3e,
                  emissive: 0x2563eb,
                  emissiveIntensity: 0.45,
                  roughness: 0.25,
                  metalness: 0.82
              });

        const mesh = new THREE.Mesh(monoGeos[i % monoGeos.length], mat);
        mesh.position.set(
            Math.cos(angle) * radius,
            Math.sin(angle) * (radius * 0.58),
            zPos
        );
        mesh.userData = {
            baseY: mesh.position.y,
            speed: 0.4 + (i % 5) * 0.18,
            phase: i * 0.7
        };
        tunnelGroup.add(mesh);
        monoliths.push(mesh);
    }

    // ----------------------------------------------------------------------
    // 4. INTERCONNECTED 3D NEURAL SKILL SPHERE (DEEP Z ZONE)
    // ----------------------------------------------------------------------
    const neuralGroup = new THREE.Group();
    neuralGroup.position.set(2.5, 0.4, -34);
    worldGroup.add(neuralGroup);

    const neuralGeo = new THREE.IcosahedronGeometry(3.1, 2);
    const neuralWire = new THREE.Mesh(
        neuralGeo,
        new THREE.MeshBasicMaterial({
            color: 0x3b82f6,
            wireframe: true,
            transparent: true,
            opacity: 0.32
        })
    );
    neuralGroup.add(neuralWire);

    const neuralPointsMat = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.11,
        transparent: true,
        opacity: 0.9
    });
    const neuralNodes = new THREE.Points(neuralGeo, neuralPointsMat);
    neuralGroup.add(neuralNodes);

    // ----------------------------------------------------------------------
    // 5. VOLUMETRIC STARFIELD & UNDULATING 3D WAVE GRID
    // ----------------------------------------------------------------------
    const starCount = isMobile() ? 1000 : 2200;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);

    const whiteCol = new THREE.Color(0xffffff);
    const iceCol = new THREE.Color(0x93c5fd);
    const blueCol = new THREE.Color(0x2563eb);

    for (let i = 0; i < starCount; i++) {
        const i3 = i * 3;
        starPositions[i3] = (Math.random() - 0.5) * 65;
        starPositions[i3 + 1] = (Math.random() - 0.5) * 44;
        starPositions[i3 + 2] = 14 - Math.random() * 80;

        const c = i % 5 === 0 ? whiteCol : i % 2 === 0 ? iceCol : blueCol;
        starColors[i3] = c.r;
        starColors[i3 + 1] = c.g;
        starColors[i3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    const starMat = new THREE.PointsMaterial({
        size: isMobile() ? 0.11 : 0.085,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });
    const starField = new THREE.Points(starGeo, starMat);
    worldGroup.add(starField);

    // 3D Wave Lattice Floor
    const waveCols = isMobile() ? 28 : 48;
    const waveRows = isMobile() ? 22 : 36;
    const waveCount = waveCols * waveRows;
    const wavePos = new Float32Array(waveCount * 3);
    let idx = 0;
    for (let x = 0; x < waveCols; x++) {
        for (let z = 0; z < waveRows; z++) {
            wavePos[idx * 3] = (x - waveCols / 2) * 0.95;
            wavePos[idx * 3 + 1] = -5.5;
            wavePos[idx * 3 + 2] = 6 - z * 1.6;
            idx++;
        }
    }
    const waveGeo = new THREE.BufferGeometry();
    waveGeo.setAttribute('position', new THREE.BufferAttribute(wavePos, 3));
    const waveMat = new THREE.PointsMaterial({
        color: 0x3b82f6,
        size: 0.065,
        transparent: true,
        opacity: 0.5
    });
    const waveMesh = new THREE.Points(waveGeo, waveMat);
    worldGroup.add(waveMesh);

    // ----------------------------------------------------------------------
    // INTERACTION STATE (SCROLL + POINTER + VOICE PULSE)
    // ----------------------------------------------------------------------
    let scrollProgress = 0;
    let smoothScrollProgress = 0;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let isSpeakingPulse = false;

    window.setSceneSpeaking = function (active) {
        isSpeakingPulse = Boolean(active);
    };

    window.addEventListener('pointermove', (e) => {
        pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
        pointer.ty = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    const updateScrollTarget = () => {
        const maxScroll = Math.max(
            document.documentElement.scrollHeight - window.innerHeight,
            1
        );
        const currentY = window.scrollY;
        scrollVelocity = Math.min(Math.abs(currentY - lastScrollY) * 0.025, 1.5);
        lastScrollY = currentY;
        scrollProgress = Math.min(Math.max(currentY / maxScroll, 0), 1);
    };

    window.addEventListener('scroll', updateScrollTarget, { passive: true });
    updateScrollTarget();

    // ----------------------------------------------------------------------
    // RESIZE HANDLER
    // ----------------------------------------------------------------------
    window.addEventListener('resize', () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.fov = isMobile() ? 58 : 46;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        coreGroup.position.x = isMobile() ? 0 : 2.8;
    });

    // ----------------------------------------------------------------------
    // ANIMATION LOOP (60FPS LERP CHOREOGRAPHY)
    // ----------------------------------------------------------------------
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);

        const elapsed = clock.getElapsedTime();
        const motionFactor = prefersReducedMotion ? 0.15 : 1;

        // Smooth pointer & scroll interpolation
        pointer.x += (pointer.tx - pointer.x) * 0.055;
        pointer.y += (pointer.ty - pointer.y) * 0.055;
        smoothScrollProgress += (scrollProgress - smoothScrollProgress) * 0.06;
        scrollVelocity *= 0.92;

        // Scroll-choreographed camera flight through 3D Z-space
        const targetCamZ = (isMobile() ? 15.5 : 12.2) - smoothScrollProgress * 46;
        const targetCamX =
            Math.sin(smoothScrollProgress * Math.PI * 2.2) * (isMobile() ? 1.0 : 2.4) +
            pointer.x * 0.9;
        const targetCamY =
            0.5 - Math.sin(smoothScrollProgress * Math.PI) * 1.1 + pointer.y * 0.65;

        camera.position.x += (targetCamX - camera.position.x) * 0.06;
        camera.position.y += (targetCamY - camera.position.y) * 0.06;
        camera.position.z += (targetCamZ - camera.position.z) * 0.07;

        camera.lookAt(
            camera.position.x * 0.25,
            camera.position.y * 0.2,
            camera.position.z - 14
        );

        // Hero Quantum Core rotation & speech reactivity
        const voiceScaleBoost = isSpeakingPulse
            ? 1 + Math.sin(elapsed * 9) * 0.055
            : 1 + Math.sin(elapsed * 1.4) * 0.02;

        coreGroup.scale.setScalar(voiceScaleBoost);
        innerCore.rotation.y = elapsed * 0.28 * motionFactor + smoothScrollProgress * 4;
        innerCore.rotation.x = elapsed * 0.16 * motionFactor;
        cageMesh.rotation.y = -elapsed * 0.2 * motionFactor;
        cageMesh.rotation.z = elapsed * 0.14 * motionFactor;
        nucleusMesh.rotation.x = elapsed * 0.65 * motionFactor;
        nucleusMesh.rotation.y = elapsed * 0.55 * motionFactor;

        rings.forEach((ring, i) => {
            ring.rotation.z += (0.004 + i * 0.002 + scrollVelocity * 0.015) * motionFactor;
            ring.rotation.x += (i % 2 === 0 ? 0.002 : -0.002) * motionFactor;
        });

        // Torus Knot Helix animation
        knotGroup.rotation.y = elapsed * 0.24 * motionFactor + smoothScrollProgress * 3.5;
        knotGroup.rotation.x = Math.sin(elapsed * 0.35) * 0.35;

        // Monolith Tunnel subtle bobbing & rotation
        monoliths.forEach((m) => {
            m.rotation.x += 0.006 * m.userData.speed * motionFactor;
            m.rotation.y += 0.008 * m.userData.speed * motionFactor;
            m.position.y =
                m.userData.baseY +
                Math.sin(elapsed * m.userData.speed + m.userData.phase) * 0.35;
        });

        // Neural Sphere rotation
        neuralGroup.rotation.y = elapsed * 0.18 * motionFactor;
        neuralGroup.rotation.z = Math.cos(elapsed * 0.2) * 0.25;

        // Starfield slow rotation
        starField.rotation.z = elapsed * 0.012 * motionFactor;

        // Undulating 3D Wave Lattice
        const wavePositions = waveGeo.attributes.position.array;
        let wIdx = 0;
        for (let x = 0; x < waveCols; x++) {
            for (let z = 0; z < waveRows; z++) {
                const px = wavePositions[wIdx * 3];
                const pz = wavePositions[wIdx * 3 + 2];
                wavePositions[wIdx * 3 + 1] =
                    -5.4 +
                    Math.sin(px * 0.35 + elapsed * 1.2) * 0.45 +
                    Math.cos(pz * 0.28 + elapsed * 0.9) * 0.45;
                wIdx++;
            }
        }
        waveGeo.attributes.position.needsUpdate = true;

        // Dynamic light orbit
        royalBlueLight.position.x = Math.sin(elapsed * 0.5) * 8;
        royalBlueLight.position.z = camera.position.z - 4;
        iceBlueRim.position.z = camera.position.z - 12;

        renderer.render(scene, camera);
    }

    animate();
})();

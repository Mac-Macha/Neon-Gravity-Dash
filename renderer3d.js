/**
 * Neon Gravity Dash V3 — Three.js 3D WebGL Renderer
 * Syncs seamlessly with GameEngine physics/state with pooled 3D meshes (zero GC stutter)
 * and graceful fallback to 2D Canvas if WebGL is unavailable.
 */
(function () {
    let isReady = false;
    let renderer = null;
    let scene = null;
    let camera = null;
    let webglCanvas = null;

    // Lighting & Environment
    let ambientLight = null;
    let dirLight = null;
    let playerLight = null;
    let floorRail = null;
    let ceilRail = null;
    let floorGrid = null;
    let ceilGrid = null;
    let sunMesh = null;
    let tunnelArches = [];
    let cityTowers = [];

    // Player 3D Craft
    let craftGroup = null;
    let hullMat = null;
    let accentMat = null;
    let thrusterMat = null;
    let shieldSphere = null;
    let bossGroup = null;

    // Pooled 3D Meshes
    const pools = {
        blocks: [],
        partitions: [],
        diamonds: [],
        drones: [],
        platforms: [],
        boostGates: [],
        orbs: [],
        particles: []
    };

    const SKIN_COLORS = {
        viper:   { hull: 0x0f2a4a, accent: 0x00f0ff, flame: 0x00ffff },
        shadow:  { hull: 0x24103a, accent: 0xbf00ff, flame: 0xff00aa },
        solar:   { hull: 0x3b1f08, accent: 0xffaa00, flame: 0xffdd00 },
        matrix:  { hull: 0x072b18, accent: 0x00ff88, flame: 0x44ffaa },
        crimson: { hull: 0x3b0718, accent: 0xff0055, flame: 0xff4477 }
    };

    function hexToNum(hexStr, fallback) {
        if (!hexStr || typeof hexStr !== "string") return fallback;
        const clean = hexStr.replace("#", "");
        const n = parseInt(clean, 16);
        return Number.isFinite(n) ? n : fallback;
    }

    function createCraft3D() {
        const g = new THREE.Group();

        hullMat = new THREE.MeshStandardMaterial({
            color: 0x0f2a4a,
            metalness: 0.7,
            roughness: 0.25
        });
        accentMat = new THREE.MeshStandardMaterial({
            color: 0x00f0ff,
            emissive: 0x00f0ff,
            emissiveIntensity: 0.85,
            metalness: 0.4,
            roughness: 0.2
        });
        thrusterMat = new THREE.MeshBasicMaterial({ color: 0x00ffff });

        // Main fuselage nose cone pointing +X
        const bodyGeo = new THREE.ConeGeometry(0.45, 1.8, 6);
        bodyGeo.rotateZ(-Math.PI / 2);
        const body = new THREE.Mesh(bodyGeo, hullMat);
        g.add(body);

        // Swept delta wings
        const wingGeo = new THREE.BoxGeometry(0.95, 0.08, 1.65);
        const wings = new THREE.Mesh(wingGeo, hullMat);
        wings.position.set(-0.25, 0, 0);
        g.add(wings);

        // Wingtip neon strips
        const tipGeo = new THREE.BoxGeometry(0.85, 0.1, 0.12);
        const tipL = new THREE.Mesh(tipGeo, accentMat);
        tipL.position.set(-0.25, 0, 0.82);
        const tipR = new THREE.Mesh(tipGeo, accentMat);
        tipR.position.set(-0.25, 0, -0.82);
        g.add(tipL, tipR);

        // Glowing cockpit canopy
        const canopyGeo = new THREE.BoxGeometry(0.6, 0.24, 0.36);
        const canopy = new THREE.Mesh(canopyGeo, accentMat);
        canopy.position.set(0.1, 0.22, 0);
        g.add(canopy);

        // Plasma thruster cone
        const flameGeo = new THREE.ConeGeometry(0.24, 0.9, 8);
        flameGeo.rotateZ(Math.PI / 2);
        const flame = new THREE.Mesh(flameGeo, thrusterMat);
        flame.position.set(-1.15, 0, 0);
        flame.name = "thruster";
        g.add(flame);

        // Shield wireframe sphere
        const shieldGeo = new THREE.SphereGeometry(1.15, 14, 10);
        const shieldMat = new THREE.MeshBasicMaterial({
            color: 0x00ff88,
            wireframe: true,
            transparent: true,
            opacity: 0.45
        });
        shieldSphere = new THREE.Mesh(shieldGeo, shieldMat);
        shieldSphere.visible = false;
        g.add(shieldSphere);

        return g;
    }

    function createBoss3D() {
        const g = new THREE.Group();
        const coreGeo = new THREE.IcosahedronGeometry(2.1, 0);
        const coreMat = new THREE.MeshStandardMaterial({
            color: 0x440018,
            emissive: 0xff0055,
            emissiveIntensity: 0.9,
            metalness: 0.6,
            roughness: 0.2
        });
        const core = new THREE.Mesh(coreGeo, coreMat);
        const wire = new THREE.LineSegments(
            new THREE.EdgesGeometry(coreGeo),
            new THREE.LineBasicMaterial({ color: 0xff88aa })
        );
        core.add(wire);
        g.add(core);

        const ringGeo = new THREE.TorusGeometry(3.1, 0.14, 8, 32);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xff0055 });
        const ring1 = new THREE.Mesh(ringGeo, ringMat);
        const ring2 = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffaa00 }));
        ring2.rotation.x = Math.PI / 2;
        g.add(ring1, ring2);
        g.userData = { core, ring1, ring2 };
        g.visible = false;
        return g;
    }

    function buildEnvironment() {
        // Floor & Ceiling glowing rails (y = -9 and +9 in 3D space)
        const railGeo = new THREE.BoxGeometry(80, 0.35, 3.2);
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0x00f0ff,
            emissive: 0x00f0ff,
            emissiveIntensity: 0.7
        });
        const ceilMat = new THREE.MeshStandardMaterial({
            color: 0xff0077,
            emissive: 0xff0077,
            emissiveIntensity: 0.7
        });
        floorRail = new THREE.Mesh(railGeo, floorMat);
        floorRail.position.set(0, -9.15, 0);
        ceilRail = new THREE.Mesh(railGeo, ceilMat);
        ceilRail.position.set(0, 9.15, 0);
        scene.add(floorRail, ceilRail);

        // Scrolling 3D Floor & Ceiling Grids
        floorGrid = new THREE.GridHelper(90, 30, 0x00f0ff, 0x0b2a4a);
        floorGrid.position.set(0, -9.3, -2);
        ceilGrid = new THREE.GridHelper(90, 30, 0xff0077, 0x2a0b3a);
        ceilGrid.position.set(0, 9.3, -2);
        scene.add(floorGrid, ceilGrid);

        // 3D Tunnel Arches for speed perception
        const archGeo = new THREE.BoxGeometry(0.35, 18.6, 4.4);
        const archMat = new THREE.MeshBasicMaterial({
            color: 0x00f0ff,
            wireframe: true,
            transparent: true,
            opacity: 0.16
        });
        for (let i = 0; i < 10; i++) {
            const arch = new THREE.Mesh(archGeo, archMat);
            arch.position.set(-28 + i * 7, 0, -2.5);
            scene.add(arch);
            tunnelArches.push(arch);
        }

        // Distant 3D Synthwave Sun
        const sunGeo = new THREE.CircleGeometry(7.5, 32);
        const sunMat = new THREE.MeshBasicMaterial({
            color: 0xff00aa,
            transparent: true,
            opacity: 0.35
        });
        sunMesh = new THREE.Mesh(sunGeo, sunMat);
        sunMesh.position.set(2, 0, -26);
        scene.add(sunMesh);

        // Distant 3D Cyber City Towers
        const towerMat = new THREE.MeshStandardMaterial({
            color: 0x091326,
            emissive: 0x002244,
            emissiveIntensity: 0.5,
            roughness: 0.7
        });
        for (let i = 0; i < 16; i++) {
            const h = 4 + (i % 5) * 2.4;
            const tGeo = new THREE.BoxGeometry(2.4, h, 2.4);
            const t = new THREE.Mesh(tGeo, towerMat);
            t.position.set(-36 + i * 5.2, -9 + h * 0.5, -15 - (i % 3) * 3);
            scene.add(t);
            cityTowers.push(t);
        }
    }

    function getPooled(pool, factory) {
        for (let i = 0; i < pool.length; i++) {
            if (!pool[i].userData.inUse) {
                pool[i].userData.inUse = true;
                pool[i].visible = true;
                return pool[i];
            }
        }
        const mesh = factory();
        mesh.userData.inUse = true;
        scene.add(mesh);
        pool.push(mesh);
        return mesh;
    }

    function resetPools() {
        Object.keys(pools).forEach(k => {
            const arr = pools[k];
            for (let i = 0; i < arr.length; i++) {
                arr[i].userData.inUse = false;
                arr[i].visible = false;
            }
        });
    }

    function makeBlockMesh() {
        const g = new THREE.Group();
        const geo = new THREE.BoxGeometry(1, 1, 1.8);
        const mat = new THREE.MeshStandardMaterial({
            color: 0x220033,
            emissive: 0xff0055,
            emissiveIntensity: 0.75,
            metalness: 0.4,
            roughness: 0.25
        });
        const box = new THREE.Mesh(geo, mat);
        const edges = new THREE.LineSegments(
            new THREE.EdgesGeometry(geo),
            new THREE.LineBasicMaterial({ color: 0xff99bb })
        );
        box.add(edges);
        g.add(box);
        return g;
    }

    function makePartitionMesh() {
        const geo = new THREE.CylinderGeometry(0.28, 0.28, 1, 10);
        const mat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
        return new THREE.Mesh(geo, mat);
    }

    function makeDiamondMesh() {
        const g = new THREE.Group();
        const geo = new THREE.OctahedronGeometry(0.7, 0);
        const mat = new THREE.MeshStandardMaterial({
            color: 0x440011,
            emissive: 0xff2266,
            emissiveIntensity: 0.9
        });
        const core = new THREE.Mesh(geo, mat);
        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.95, 0.06, 6, 18),
            new THREE.MeshBasicMaterial({ color: 0xffaa00 })
        );
        g.add(core, ring);
        return g;
    }

    function makeDroneMesh() {
        const g = new THREE.Group();
        const body = new THREE.Mesh(
            new THREE.SphereGeometry(0.55, 12, 10),
            new THREE.MeshStandardMaterial({ color: 0x220022, emissive: 0xff0077, emissiveIntensity: 0.85 })
        );
        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.85, 0.07, 6, 20),
            new THREE.MeshBasicMaterial({ color: 0x00ffff })
        );
        ring.rotation.x = Math.PI / 2;
        g.add(body, ring);
        return g;
    }

    function makePlatformMesh() {
        const g = new THREE.Group();
        const geo = new THREE.BoxGeometry(1, 0.45, 2.2);
        const mat = new THREE.MeshStandardMaterial({
            color: 0x0e223d,
            emissive: 0x00ccff,
            emissiveIntensity: 0.45,
            metalness: 0.7,
            roughness: 0.2
        });
        const slab = new THREE.Mesh(geo, mat);
        const edges = new THREE.LineSegments(
            new THREE.EdgesGeometry(geo),
            new THREE.LineBasicMaterial({ color: 0x00f0ff })
        );
        slab.add(edges);
        g.add(slab);
        return g;
    }

    function makeBoostGateMesh() {
        const geo = new THREE.TorusGeometry(1.1, 0.14, 10, 24);
        const mat = new THREE.MeshBasicMaterial({ color: 0x00ff88 });
        const m = new THREE.Mesh(geo, mat);
        m.rotation.y = Math.PI / 2;
        return m;
    }

    function makeOrbMesh() {
        const geo = new THREE.OctahedronGeometry(0.45, 0);
        const mat = new THREE.MeshStandardMaterial({
            color: 0xffcc00,
            emissive: 0xffaa00,
            emissiveIntensity: 0.9,
            metalness: 0.8,
            roughness: 0.1
        });
        return new THREE.Mesh(geo, mat);
    }

    function makeParticleMesh() {
        const geo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
        const mat = new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.9 });
        return new THREE.Mesh(geo, mat);
    }

    window.Renderer3D = {
        get isReady() {
            return isReady;
        },

        init: function () {
            if (isReady) return true;
            if (typeof THREE === "undefined") return false;
            webglCanvas = document.getElementById("webglCanvas");
            if (!webglCanvas) return false;

            try {
                renderer = new THREE.WebGLRenderer({
                    canvas: webglCanvas,
                    antialias: true,
                    alpha: false,
                    powerPreference: "high-performance"
                });
                renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
                renderer.setSize(window.innerWidth, window.innerHeight, false);

                scene = new THREE.Scene();
                scene.background = new THREE.Color(0x050a14);
                scene.fog = new THREE.FogExp2(0x050a14, 0.018);

                camera = new THREE.PerspectiveCamera(
                    52,
                    window.innerWidth / Math.max(1, window.innerHeight),
                    0.5,
                    120
                );
                camera.position.set(-1.6, 0.3, 22.5);
                camera.lookAt(2.2, 0, 0);

                ambientLight = new THREE.AmbientLight(0x88bbff, 0.9);
                dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
                dirLight.position.set(8, 16, 18);
                playerLight = new THREE.PointLight(0x00f0ff, 2.5, 16);
                scene.add(ambientLight, dirLight, playerLight);

                buildEnvironment();
                craftGroup = createCraft3D();
                scene.add(craftGroup);
                bossGroup = createBoss3D();
                scene.add(bossGroup);

                isReady = true;
                return true;
            } catch (e) {
                console.warn("[Renderer3D] WebGL init failed, using 2D fallback:", e);
                if (webglCanvas) webglCanvas.style.display = "none";
                isReady = false;
                return false;
            }
        },

        resize: function (w, h) {
            if (!isReady || !renderer || !camera) return;
            renderer.setSize(w, h, false);
            camera.aspect = w / Math.max(1, h);
            camera.updateProjectionMatrix();
        },

        render: function (snap) {
            if (!isReady || !renderer || !scene || !camera) return;

            const trackH = Math.max(140, snap.floorY - snap.ceilingY);
            const scale = 18.0 / trackH;
            const cx = snap.width * 0.5;
            const cy = (snap.ceilingY + snap.floorY) * 0.5;
            const toX = (px) => (px - cx) * scale;
            const toY = (py) => -(py - cy) * scale;

            // Theme colors & fog
            const bgColor = snap.isHyper ? 0x1a062b : hexToNum(snap.theme.bgBot, 0x050a14);
            scene.background.setHex(bgColor);
            scene.fog.color.setHex(bgColor);

            const railCol = hexToNum(snap.theme.rail, 0x00f0ff);
            floorRail.material.color.setHex(railCol);
            floorRail.material.emissive.setHex(railCol);

            // Dynamic Camera FOV Warp + Screen Shake
            const targetFov = snap.isHyper ? 64 : (snap.turboBoostTimer > 0 ? 58 : 52);
            if (Math.abs(camera.fov - targetFov) > 0.1) {
                camera.fov += (targetFov - camera.fov) * 0.12;
                camera.updateProjectionMatrix();
            }
            const shakeX = snap.screenShake > 0.5 ? (Math.random() - 0.5) * snap.screenShake * 0.04 : 0;
            const shakeY = snap.screenShake > 0.5 ? (Math.random() - 0.5) * snap.screenShake * 0.04 : 0;
            camera.position.set(-1.6 + shakeX, 0.3 + shakeY, 22.5);
            camera.lookAt(2.2, 0, 0);

            // Scroll Grids & Tunnel Arches
            const gridSpan = 3.0;
            const scroll3D = (snap.gridScrollOffset * 0.08) % gridSpan;
            floorGrid.position.x = -scroll3D;
            ceilGrid.position.x = -scroll3D;
            for (let i = 0; i < tunnelArches.length; i++) {
                const ax = ((-28 + i * 7 - (snap.distanceTraveled * 0.06) % 70) + 70) % 70 - 30;
                tunnelArches[i].position.x = ax;
            }
            for (let i = 0; i < cityTowers.length; i++) {
                const tx = ((-36 + i * 5.2 - (snap.distanceTraveled * 0.02) % 83.2) + 83.2) % 83.2 - 38;
                cityTowers[i].position.x = tx;
            }

            // Player 3D Craft
            const px = toX(snap.player.x);
            const py = toY(snap.player.y);
            craftGroup.visible = snap.state !== "GAMEOVER";
            craftGroup.position.set(px, py, 0);
            playerLight.position.set(px + 1, py, 2.5);

            const skinPal = SKIN_COLORS[snap.skinId] || SKIN_COLORS.viper;
            hullMat.color.setHex(skinPal.hull);
            accentMat.color.setHex(snap.isHyper ? 0xffea00 : skinPal.accent);
            accentMat.emissive.setHex(snap.isHyper ? 0xffea00 : skinPal.accent);
            thrusterMat.color.setHex(snap.isHyper ? 0xff00ff : skinPal.flame);

            const targetRotX = snap.player.isCeiling ? Math.PI : 0;
            craftGroup.rotation.x += (targetRotX - craftGroup.rotation.x) * 0.25;
            craftGroup.rotation.z = -snap.player.angle * 0.9;
            const thruster = craftGroup.getObjectByName("thruster");
            if (thruster) {
                const pulse = 0.85 + Math.sin(Date.now() * 0.03) * 0.25 + (snap.isHyper ? 0.6 : 0);
                thruster.scale.set(1, pulse, 1);
            }
            if (shieldSphere) {
                shieldSphere.visible = snap.invulnerableTimer > 0 || snap.isHyper;
                shieldSphere.material.color.setHex(snap.isHyper ? 0xffea00 : 0x00ff88);
                shieldSphere.rotation.y += 0.06;
            }

            // Boss Core on Boss Sectors (5, 10, 15) during Surge
            if (bossGroup) {
                bossGroup.visible = Boolean(snap.bossSurge && snap.state === "PLAYING");
                if (bossGroup.visible) {
                    const t = Date.now() * 0.002;
                    bossGroup.position.set(toX(snap.width * 0.84), Math.sin(t * 1.5) * 3.5, -1.5);
                    bossGroup.userData.core.rotation.y += 0.03;
                    bossGroup.userData.core.rotation.x += 0.02;
                    bossGroup.userData.ring1.rotation.z += 0.04;
                    bossGroup.userData.ring2.rotation.y -= 0.05;
                }
            }

            // Sync Pooled 3D Obstacles, Platforms, Boost Gates, Orbs & Particles
            resetPools();

            for (let i = 0; i < snap.platforms.length; i++) {
                const p = snap.platforms[i];
                const m = getPooled(pools.platforms, makePlatformMesh);
                m.position.set(toX(p.x), toY(p.y), 0);
                m.scale.set(Math.max(0.5, p.width * scale), 1, 1);
            }

            for (let i = 0; i < snap.boostGates.length; i++) {
                const bg = snap.boostGates[i];
                const m = getPooled(pools.boostGates, makeBoostGateMesh);
                m.position.set(toX(bg.x), toY(bg.y), 0);
                m.rotation.x += 0.04;
            }

            for (let i = 0; i < snap.obstacles.length; i++) {
                const obs = snap.obstacles[i];
                if (obs.type === "block" || obs.type === "crusher") {
                    const m = getPooled(pools.blocks, makeBlockMesh);
                    const h3 = Math.max(0.4, obs.height * scale);
                    const w3 = Math.max(0.4, obs.width * scale);
                    const centerPy = obs.isCeiling ? (obs.y + obs.height * 0.5) : (obs.y - obs.height * 0.5);
                    m.position.set(toX(obs.x), toY(centerPy), 0);
                    m.scale.set(w3, h3, 1);
                } else if (obs.type === "partition") {
                    const m = getPooled(pools.partitions, makePartitionMesh);
                    const h3 = Math.max(0.5, obs.wallHeight * scale);
                    m.position.set(toX(obs.x), toY(obs.wallY + obs.wallHeight * 0.5), 0);
                    m.scale.set(1, h3, 1);
                } else if (obs.type === "diamond") {
                    const m = getPooled(pools.diamonds, makeDiamondMesh);
                    m.position.set(toX(obs.x), toY(obs.y), 0);
                    m.rotation.z = obs.rotation;
                    m.rotation.y += 0.05;
                } else if (obs.type === "drone") {
                    const m = getPooled(pools.drones, makeDroneMesh);
                    m.position.set(toX(obs.x), toY(obs.y), 0);
                    m.rotation.y += 0.08;
                }
            }

            for (let i = 0; i < snap.collectibles.length; i++) {
                const c = snap.collectibles[i];
                const m = getPooled(pools.orbs, makeOrbMesh);
                m.position.set(toX(c.x), toY(c.y), 0);
                m.rotation.y += 0.08;
            }

            const pLimit = Math.min(snap.particles.length, 70);
            for (let i = 0; i < pLimit; i++) {
                const pt = snap.particles[i];
                const m = getPooled(pools.particles, makeParticleMesh);
                m.position.set(toX(pt.x), toY(pt.y), (Math.random() - 0.5) * 0.5);
                m.material.opacity = Math.max(0, pt.life);
                const s = Math.max(0.3, pt.size * 0.25);
                m.scale.set(s, s, s);
            }

            renderer.render(scene, camera);
        }
    };
})();

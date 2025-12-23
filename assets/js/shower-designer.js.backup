/**
 * Shower Designer Pro - 3D Configurator
 */

(function($) {
    'use strict';

    // State
    const state = {
        layout: 'corner',
        glass: 'clear',
        hardware: 'brushedNickel',
        handle: 'dPull',
        walls: 'wireframe',
        grid: false,
        armorCoating: false,
        steamShower: false,
        gridFinish: false,
        width: 48,
        height: 80
    };

    // Three.js vars
    let scene, camera, renderer, controls;
    let objects = [];
    let mats = {};

    // Constants
    const H = 2.0;
    const THICK = 0.012;

    // Hardware colors (will be populated from config)
    let HARDWARE_COLORS = {};
    
    // Glass settings
    const GLASS_SETTINGS = {
        clear: { color: 0xffffff, trans: 0.5, rough: 0.0, opacity: 0.5 },
        starphire: { color: 0xf8fcff, trans: 0.6, rough: 0.0, opacity: 0.45 },
        frosted: { color: 0xdce8f0, trans: 0.0, rough: 1.0, opacity: 0.95 },
        gray: { color: 0x3a4a5a, trans: 0.4, rough: 0.0, opacity: 0.6 },
        bronze: { color: 0x6a5035, trans: 0.4, rough: 0.0, opacity: 0.6 }
    };

    /**
     * Initialize the designer
     */
    function init() {
        console.log('Shower Designer Pro: Initializing...');

        if (!$('#sdp-viewport').length) {
            console.error('Shower Designer Pro: Viewport element not found');
            return;
        }

        if (typeof sdpConfig === 'undefined') {
            console.error('Shower Designer Pro: sdpConfig not loaded');
            return;
        }

        console.log('sdpConfig:', sdpConfig);

        // Populate hardware colors from config
        if (sdpConfig.hardware) {
            sdpConfig.hardware.forEach(hw => {
                HARDWARE_COLORS[hw.id] = hw.color;
            });
        }

        try {
            initThreeJS();
            initMaterials();
            buildScene();
            initUI();
            animate();
            console.log('Shower Designer Pro: Initialized successfully');
        } catch (error) {
            console.error('Shower Designer Pro: Initialization error:', error);
        }
    }

    /**
     * Initialize Three.js scene
     */
    function initThreeJS() {
        const container = document.getElementById('sdp-viewport');
        if (!container) {
            console.error('Viewport container not found');
            return;
        }

        const w = container.clientWidth || 800;
        const h = container.clientHeight || 600;

        console.log('Initializing Three.js with dimensions:', w, 'x', h);

        // Scene
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0f172a);

        // Camera
        camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
        camera.position.set(3, 2.5, 3);

        // Renderer
        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(w, h);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputEncoding = THREE.sRGBEncoding;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 0.9;
        container.appendChild(renderer.domElement);

        // Controls
        controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.minDistance = 2;
        controls.maxDistance = 8;
        controls.target.set(0, 1, 0);
        controls.maxPolarAngle = Math.PI / 2 + 0.1;

        // Lighting
        setupLighting();

        // Ground
        setupGround();

        // Resize handler
        window.addEventListener('resize', onResize);
    }

    function setupLighting() {
        // Environment map
        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        const envScene = new THREE.Scene();
        envScene.background = new THREE.Color(0x303030);
        
        const envLight1 = new THREE.RectAreaLight(0xffffff, 1.5, 10, 10);
        envLight1.position.set(0, 5, 5);
        envScene.add(envLight1);
        
        const envMap = pmremGenerator.fromScene(envScene).texture;
        scene.environment = envMap;

        // Ambient
        scene.add(new THREE.AmbientLight(0xffffff, 0.25));

        // Key light
        const sun = new THREE.DirectionalLight(0xffffff, 0.8);
        sun.position.set(5, 10, 5);
        sun.castShadow = true;
        sun.shadow.mapSize.width = 2048;
        sun.shadow.mapSize.height = 2048;
        scene.add(sun);

        // Fill light
        const fill = new THREE.DirectionalLight(0xffffff, 0.2);
        fill.position.set(-4, 3, -2);
        scene.add(fill);
    }

    function setupGround() {
        const groundGeo = new THREE.PlaneGeometry(20, 20);
        const groundMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 });
        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -0.01;
        ground.receiveShadow = true;
        scene.add(ground);

        const gridHelper = new THREE.GridHelper(10, 20, 0x334155, 0x1e3a5f);
        gridHelper.position.y = 0.001;
        scene.add(gridHelper);
    }

    function onResize() {
        const container = document.getElementById('sdp-viewport');
        const w = container.clientWidth;
        const h = container.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }

    function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
    }

    /**
     * Materials
     */
    function initMaterials() {
        updateGlassMaterial();
        updateHardwareMaterial();

        mats.wireframe = new THREE.LineBasicMaterial({ color: 0x475569 });
        mats.wireframeDark = new THREE.LineBasicMaterial({ color: 0x64748b });
        mats.grid = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, metalness: 0.0, roughness: 0.9 });
        mats.whiteTile = new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.15 });
        mats.darkTile = new THREE.MeshStandardMaterial({ color: 0x1a2a3a, roughness: 0.2 });
        mats.grout = new THREE.MeshStandardMaterial({ color: 0x666666, roughness: 0.9 });
    }

    function updateGlassMaterial() {
        const gl = GLASS_SETTINGS[state.glass] || GLASS_SETTINGS.clear;
        const isFrosted = state.glass === 'frosted';

        if (!mats.glass) {
            mats.glass = new THREE.MeshPhysicalMaterial({});
        }

        Object.assign(mats.glass, {
            color: new THREE.Color(gl.color),
            transmission: isFrosted ? 0.0 : gl.trans,
            roughness: gl.rough,
            thickness: isFrosted ? 5.0 : 1.2,
            ior: isFrosted ? 1.4 : 1.52,
            transparent: true,
            opacity: gl.opacity,
            side: THREE.DoubleSide,
            envMapIntensity: isFrosted ? 0.2 : 1.0,
            clearcoat: isFrosted ? 0.0 : 0.8,
            clearcoatRoughness: isFrosted ? 1.0 : 0.1
        });
    }

    function updateHardwareMaterial() {
        const color = HARDWARE_COLORS[state.hardware] || '#8a8a7e';
        
        if (!mats.hardware) {
            mats.hardware = new THREE.MeshStandardMaterial({});
        }

        mats.hardware.color = new THREE.Color(color);
        mats.hardware.metalness = state.hardware === 'matteBlack' ? 0.0 : 0.7;
        mats.hardware.roughness = state.hardware === 'matteBlack' ? 0.9 : 0.3;
    }

    /**
     * Build Scene
     */
    function buildScene() {
        clear();
        updateGlassMaterial();
        updateHardwareMaterial();

        const builders = {
            inline: buildInline,
            doorPanel: buildDoorPanel,
            corner: buildCorner,
            cornerDouble: buildCornerDouble,
            neoAngle: buildNeoAngle,
            walkIn: buildWalkIn,
            slider: buildSlider,
            curved: buildCurved
        };

        if (builders[state.layout]) {
            builders[state.layout]();
        }

        updatePrice();
    }

    function clear() {
        objects.forEach(obj => scene.remove(obj));
        objects = [];
    }

    function add(obj) {
        scene.add(obj);
        objects.push(obj);
        return obj;
    }

    // Builder functions (simplified versions)
    function buildWalls(type, W, D) {
        if (state.walls === 'wireframe') {
            buildWireframeWalls(type, W, D);
        } else {
            buildTileWalls(type, W, D);
        }
    }

    function buildWireframeWalls(type, W, D) {
        const h = 2.5;
        const edges = [];

        if (type === 'alcove') {
            edges.push([[-W/2, 0, -D/2], [W/2, 0, -D/2]]);
            edges.push([[-W/2, h, -D/2], [W/2, h, -D/2]]);
            edges.push([[-W/2, 0, -D/2], [-W/2, h, -D/2]]);
            edges.push([[W/2, 0, -D/2], [W/2, h, -D/2]]);
            edges.push([[-W/2, 0, -D/2], [-W/2, 0, D/2 + 0.3]]);
            edges.push([[-W/2, h, -D/2], [-W/2, h, D/2 + 0.3]]);
            edges.push([[-W/2, 0, D/2 + 0.3], [-W/2, h, D/2 + 0.3]]);
            edges.push([[W/2, 0, -D/2], [W/2, 0, D/2 + 0.3]]);
            edges.push([[W/2, h, -D/2], [W/2, h, D/2 + 0.3]]);
            edges.push([[W/2, 0, D/2 + 0.3], [W/2, h, D/2 + 0.3]]);
        } else {
            edges.push([[-W - 0.3, 0, -D], [W * 0.3, 0, -D]]);
            edges.push([[-W - 0.3, h, -D], [W * 0.3, h, -D]]);
            edges.push([[-W - 0.3, 0, -D], [-W - 0.3, h, -D]]);
            edges.push([[W * 0.3, 0, -D], [W * 0.3, h, -D]]);
            edges.push([[-W, 0, -D], [-W, 0, D * 0.3]]);
            edges.push([[-W, h, -D], [-W, h, D * 0.3]]);
            edges.push([[-W, 0, D * 0.3], [-W, h, D * 0.3]]);
        }

        edges.forEach(([p1, p2]) => {
            const geo = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(...p1),
                new THREE.Vector3(...p2)
            ]);
            add(new THREE.Line(geo, mats.wireframe));
        });
    }

    function buildTileWalls(type, W, D) {
        const h = 2.5;
        const tileMat = state.walls === 'whiteTile' ? mats.whiteTile : mats.darkTile;
        
        // Simplified tile walls
        if (type === 'alcove') {
            // Back wall
            const backWall = new THREE.Mesh(new THREE.PlaneGeometry(W, h), tileMat);
            backWall.position.set(0, h/2, -D/2);
            add(backWall);
            // Side walls
            const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(D + 0.8, h), tileMat);
            leftWall.position.set(-W/2, h/2, 0.1);
            leftWall.rotation.y = Math.PI/2;
            add(leftWall);
            const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(D + 0.8, h), tileMat);
            rightWall.position.set(W/2, h/2, 0.1);
            rightWall.rotation.y = -Math.PI/2;
            add(rightWall);
        } else {
            // Corner walls
            const backWall = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.6, h), tileMat);
            backWall.position.set(-W/2 + 0.15, h/2, -D);
            add(backWall);
            const sideWall = new THREE.Mesh(new THREE.PlaneGeometry(D + 0.6, h), tileMat);
            sideWall.position.set(-W, h/2, -D/2 + 0.15);
            sideWall.rotation.y = Math.PI/2;
            add(sideWall);
        }

        // Floor
        const floor = new THREE.Mesh(
            new THREE.PlaneGeometry(type === 'alcove' ? W : W + 0.6, type === 'alcove' ? D + 0.8 : D + 0.6),
            tileMat
        );
        floor.rotation.x = -Math.PI/2;
        floor.position.y = 0.01;
        if (type === 'alcove') {
            floor.position.set(0, 0.01, 0.1);
        } else {
            floor.position.set(-W/2 + 0.15, 0.01, -D/2 + 0.15);
        }
        add(floor);
    }

    function buildGlass(w, h, x, y, z, rotY = 0) {
        const geo = new THREE.BoxGeometry(w, h, THICK);
        const mesh = new THREE.Mesh(geo, mats.glass);
        mesh.position.set(x, y, z);
        mesh.rotation.y = rotY;
        mesh.castShadow = true;
        add(mesh);

        // Edge highlight
        const edgeGeo = new THREE.EdgesGeometry(geo);
        const edges = new THREE.LineSegments(edgeGeo, mats.wireframeDark);
        edges.position.copy(mesh.position);
        edges.rotation.y = rotY;
        add(edges);

        if (state.gridFinish) buildGrid(w, h, x, y, z, rotY);

        return mesh;
    }

    function buildGrid(w, h, x, y, z, rotY = 0) {
        const group = new THREE.Group();
        const barW = 0.015;
        
        // Vertical bars
        const cols = Math.floor(w / 0.25);
        for (let i = 1; i < cols; i++) {
            const bar = new THREE.Mesh(
                new THREE.BoxGeometry(barW, h - 0.1, barW),
                mats.grid
            );
            bar.position.x = -w/2 + (w / cols) * i;
            group.add(bar);
        }
        
        // Horizontal bars
        const rows = Math.floor(h / 0.3);
        for (let i = 1; i < rows; i++) {
            const bar = new THREE.Mesh(
                new THREE.BoxGeometry(w - 0.1, barW, barW),
                mats.grid
            );
            bar.position.y = -h/2 + (h / rows) * i;
            group.add(bar);
        }

        group.position.set(x, y, z + THICK/2 + barW/2);
        group.rotation.y = rotY;
        add(group);
    }

    function buildHinge(x, y, z, rotY = 0, isGlassToGlass = false) {
        const group = new THREE.Group();
        
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.006), mats.hardware);
        plate.position.z = -0.008;
        group.add(plate);

        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.075, 16), mats.hardware);
        barrel.position.set(0.028, 0, 0);
        group.add(barrel);

        if (isGlassToGlass) {
            const plate2 = plate.clone();
            plate2.position.z = 0.008;
            group.add(plate2);
        }

        group.position.set(x, y, z);
        group.rotation.y = rotY;
        return add(group);
    }

    function buildClamp(x, y, z, rotY = 0) {
        const group = new THREE.Group();
        
        const body = new THREE.Mesh(
            new THREE.BoxGeometry(0.04, 0.06, 0.025),
            mats.hardware
        );
        group.add(body);

        group.position.set(x, y, z);
        group.rotation.y = rotY;
        return add(group);
    }

    function buildHandle(x, y, z, rotY = 0) {
        const group = new THREE.Group();

        // Simple ladder pull handle
        const bar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.012, 0.012, 0.18, 12),
            mats.hardware
        );
        bar.rotation.x = Math.PI / 2;
        bar.position.z = 0.04;
        group.add(bar);

        const mount1 = new THREE.Mesh(
            new THREE.CylinderGeometry(0.008, 0.008, 0.04, 12),
            mats.hardware
        );
        mount1.rotation.x = Math.PI / 2;
        mount1.position.set(0, 0.07, 0.02);
        group.add(mount1);

        const mount2 = mount1.clone();
        mount2.position.y = -0.07;
        group.add(mount2);

        group.position.set(x, y, z);
        group.rotation.y = rotY;
        return add(group);
    }

    // Layout builders
    function buildInline() {
        const W = 0.9, D = 1.1;
        const CY = H/2;
        buildWalls('alcove', W, D);
        const doorW = W - 0.03;
        buildGlass(doorW, H, 0, CY, D/2 - 0.04);
        buildHinge(-W/2 + 0.01, CY - H/2 + 0.15, D/2 - 0.04);
        buildHinge(-W/2 + 0.01, CY + H/2 - 0.15, D/2 - 0.04);
        buildHandle(W/2 - 0.1, CY, D/2 - 0.04);
    }

    function buildDoorPanel() {
        const W = 1.2, D = 1.1;
        const CY = H/2;
        const panelW = 0.35, doorW = W - panelW - 0.03;
        buildWalls('alcove', W, D);
        const panelX = -W/2 + panelW/2 + 0.01;
        buildGlass(panelW, H, panelX, CY, D/2 - 0.04);
        buildClamp(-W/2 + 0.01, CY - H/2 + 0.15, D/2 - 0.04, Math.PI/2);
        buildClamp(-W/2 + 0.01, CY + H/2 - 0.15, D/2 - 0.04, Math.PI/2);
        const doorX = -W/2 + panelW + doorW/2 + 0.02;
        buildGlass(doorW, H, doorX, CY, D/2 - 0.04);
        buildHinge(-W/2 + panelW + 0.01, CY - H/2 + 0.15, D/2 - 0.04, 0, true);
        buildHinge(-W/2 + panelW + 0.01, CY + H/2 - 0.15, D/2 - 0.04, 0, true);
        buildHandle(doorX + doorW/2 - 0.1, CY, D/2 - 0.04);
    }

    function buildCorner() {
        const W = 1.0, D = 1.0;
        const CY = H/2;
        buildWalls('corner', W, D);
        buildGlass(D, H, 0, CY, -D/2, Math.PI/2);
        buildClamp(0, CY - H/2 + 0.15, -D + 0.08);
        buildClamp(0, CY + H/2 - 0.15, -D + 0.08);
        buildGlass(W, H, -W/2, CY, 0);
        buildHinge(0, CY - H/2 + 0.15, 0, 0, true);
        buildHinge(0, CY + H/2 - 0.15, 0, 0, true);
        buildHandle(-W + 0.12, CY, 0.02);
    }

    function buildCornerDouble() {
        const W = 1.0, D = 1.0;
        const CY = H/2;
        buildWalls('corner', W, D);
        buildGlass(D, H, 0, CY, -D/2, Math.PI/2);
        buildHinge(0.01, CY - H/2 + 0.15, -D + 0.03, Math.PI/2);
        buildHinge(0.01, CY + H/2 - 0.15, -D + 0.03, Math.PI/2);
        buildHandle(0.02, CY, -0.12, Math.PI/2);
        buildGlass(W, H, -W/2, CY, 0);
        buildHinge(-W + 0.03, CY - H/2 + 0.15, 0.01);
        buildHinge(-W + 0.03, CY + H/2 - 0.15, 0.01);
    }

    function buildNeoAngle() {
        const S = 1.0, P = 0.42;
        const CY = H/2;
        buildWalls('corner', S, S);
        buildGlass(P, H, 0, CY, -S + P/2, Math.PI/2);
        buildClamp(0, CY - H/2 + 0.15, -S + 0.08, Math.PI/2);
        buildClamp(0, CY + H/2 - 0.15, -S + 0.08, Math.PI/2);
        buildGlass(P, H, -S + P/2, CY, 0);
        buildClamp(-S + 0.08, CY - H/2 + 0.15, 0);
        buildClamp(-S + 0.08, CY + H/2 - 0.15, 0);
        const p1 = { x: 0, z: -S + P };
        const p2 = { x: -S + P, z: 0 };
        const dx = p2.x - p1.x, dz = p2.z - p1.z;
        const diagLen = Math.sqrt(dx*dx + dz*dz);
        const angle = Math.atan2(dz, dx);
        buildGlass(diagLen - 0.02, H, (p1.x + p2.x)/2, CY, (p1.z + p2.z)/2, -angle);
        buildHinge(0, CY - H/2 + 0.15, -S + P, Math.PI/2, true);
        buildHinge(0, CY + H/2 - 0.15, -S + P, Math.PI/2, true);
        buildHandle((p1.x + p2.x)/2 - 0.05, CY, (p1.z + p2.z)/2 + 0.05, -angle);
    }

    function buildWalkIn() {
        const W = 1.0, D = 1.2, panelW = 0.6;
        const CY = H/2;
        buildWalls('corner', W, D);
        buildGlass(panelW, H, -W + panelW/2 + 0.01, CY, 0, 0);
        buildClamp(-W + 0.02, CY - H/2 + 0.15, 0);
        buildClamp(-W + 0.02, CY + H/2 - 0.15, 0);
    }

    function buildSlider() {
        const W = 1.4, D = 1.1;
        const CY = H/2;
        buildWalls('alcove', W, D);
        const fixedW = W * 0.4;
        buildGlass(fixedW, H, W/2 - fixedW/2 - 0.02, CY, D/2 - 0.04);
        const slideW = W * 0.52;
        const slideX = -W/2 + slideW/2 + 0.1;
        buildGlass(slideW, H, slideX, CY, D/2 - 0.01);
        buildHandle(slideX + slideW/2 - 0.12, CY, D/2);
    }

    function buildCurved() {
        const R = 0.80, sideLen = 0.35;
        const CY = H/2;
        const S = R + sideLen;
        const segs = 32;
        buildWalls('corner', S, S);
        
        // Side panels
        buildGlass(sideLen, H, 0, CY, -S + sideLen/2, Math.PI/2);
        buildGlass(sideLen, H, -S + sideLen/2, CY, 0);
        
        // Curved glass
        const center = { x: -R, z: -R };
        const curveGeo = new THREE.CylinderGeometry(R, R, H, segs, 1, true, 0, Math.PI/2);
        const curveMesh = new THREE.Mesh(curveGeo, mats.glass);
        curveMesh.position.set(center.x, CY, center.z);
        add(curveMesh);
        
        buildHandle(-R + (R + 0.03) * Math.cos(Math.PI/4 + Math.PI/8), CY, -R + (R + 0.03) * Math.sin(Math.PI/4 + Math.PI/8));
    }

    /**
     * Pricing
     */
    function updatePrice() {
        if (typeof sdpConfig === 'undefined' || !sdpConfig.pricing) return;

        const pricing = sdpConfig.pricing;
        const sqft = (state.width / 12) * (state.height / 12);
        
        let total = (pricing.base_prices && pricing.base_prices[state.layout]) || 1000;
        total += sqft * (pricing.price_per_sqft || 45);
        total += (pricing.glass_upcharges && pricing.glass_upcharges[state.glass]) || 0;
        total += (pricing.hardware_upcharges && pricing.hardware_upcharges[state.hardware]) || 0;
        
        if (state.armorCoating) total += pricing.armor_coating || 200;
        if (state.steamShower) total += pricing.steam_shower || 300;
        if (state.gridFinish) total += pricing.grid_finish || 200;

        total = Math.round(total / 50) * 50;

        $('#sdp-price-value').text('$' + total.toLocaleString());
        
        // Update summary
        const layoutName = sdpConfig.layouts?.find(l => l.id === state.layout)?.name || state.layout;
        const glassName = sdpConfig.glass?.find(g => g.id === state.glass)?.name || state.glass;
        $('#sdp-config-summary').text(`${layoutName} • ${glassName}`);
    }

    /**
     * UI Initialization
     */
    function initUI() {
        // Layout buttons
        if (sdpConfig.layouts) {
            const layoutGrid = $('#sdp-layout-grid');
            sdpConfig.layouts.forEach(layout => {
                const btn = $(`
                    <button class="sdp-layout-btn ${state.layout === layout.id ? 'active' : ''}" data-layout="${layout.id}">
                        <div class="name">${layout.name}</div>
                        <div class="desc">${layout.desc}</div>
                    </button>
                `);
                layoutGrid.append(btn);
            });
        }

        // Glass buttons
        if (sdpConfig.glass) {
            const glassGrid = $('#sdp-glass-grid');
            sdpConfig.glass.forEach(glass => {
                const btn = $(`
                    <button class="sdp-option-btn ${state.glass === glass.id ? 'active' : ''}" data-glass="${glass.id}">
                        ${glass.name}
                    </button>
                `);
                glassGrid.append(btn);
            });
        }

        // Hardware buttons
        if (sdpConfig.hardware) {
            const hwGrid = $('#sdp-hardware-grid');
            sdpConfig.hardware.forEach(hw => {
                const btn = $(`
                    <button class="sdp-hardware-btn ${state.hardware === hw.id ? 'active' : ''}" data-hardware="${hw.id}">
                        ${hw.image ? `<img src="${hw.image}" alt="${hw.name}">` : `<div style="width:60px;height:60px;background:${hw.color};border-radius:8px;"></div>`}
                        <div class="name">${hw.name}</div>
                    </button>
                `);
                hwGrid.append(btn);
            });
        }

        // Handle buttons
        if (sdpConfig.handles) {
            const handleGrid = $('#sdp-handle-grid');
            sdpConfig.handles.forEach(handle => {
                const btn = $(`
                    <button class="sdp-handle-btn ${state.handle === handle.id ? 'active' : ''}" data-handle="${handle.id}">
                        ${handle.image ? `<img src="${handle.image}" alt="${handle.name}">` : ''}
                        <div class="name">${handle.name}</div>
                    </button>
                `);
                handleGrid.append(btn);
            });
        }

        // Event handlers
        bindEvents();
    }

    function bindEvents() {
        // Layout selection
        $(document).on('click', '.sdp-layout-btn', function() {
            state.layout = $(this).data('layout');
            $('.sdp-layout-btn').removeClass('active');
            $(this).addClass('active');
            buildScene();
        });

        // Glass selection
        $(document).on('click', '.sdp-option-btn[data-glass]', function() {
            state.glass = $(this).data('glass');
            $('.sdp-option-btn[data-glass]').removeClass('active');
            $(this).addClass('active');
            buildScene();
        });

        // Hardware selection
        $(document).on('click', '.sdp-hardware-btn', function() {
            state.hardware = $(this).data('hardware');
            $('.sdp-hardware-btn').removeClass('active');
            $(this).addClass('active');
            buildScene();
        });

        // Handle selection
        $(document).on('click', '.sdp-handle-btn', function() {
            state.handle = $(this).data('handle');
            $('.sdp-handle-btn').removeClass('active');
            $(this).addClass('active');
            buildScene();
        });

        // Wall style
        $(document).on('click', '.sdp-wall-btn', function() {
            state.walls = $(this).data('wall');
            $('.sdp-wall-btn').removeClass('active');
            $(this).addClass('active');
            buildScene();
        });

        // Options checkboxes
        $('#sdp-armor-coating').on('change', function() {
            state.armorCoating = $(this).is(':checked');
            updatePrice();
        });

        $('#sdp-steam-shower').on('change', function() {
            state.steamShower = $(this).is(':checked');
            updatePrice();
        });

        $('#sdp-grid-finish').on('change', function() {
            state.gridFinish = $(this).is(':checked');
            buildScene();
        });

        // Dimensions
        $('#sdp-width, #sdp-height').on('change', function() {
            state.width = parseInt($('#sdp-width').val()) || 48;
            state.height = parseInt($('#sdp-height').val()) || 80;
            updatePrice();
        });

        // Reset view
        $('#sdp-reset-view').on('click', function() {
            camera.position.set(3, 2.5, 3);
            controls.target.set(0, 1, 0);
            controls.update();
        });

        // Fullscreen
        $('#sdp-fullscreen').on('click', function() {
            const viewport = document.getElementById('sdp-viewport');
            if (viewport.requestFullscreen) {
                viewport.requestFullscreen();
            }
        });

        // Get Quote button
        $('#sdp-get-quote').on('click', function() {
            generateQuoteURL();
        });

        // Photo upload
        $('#sdp-photo-upload').on('change', function(e) {
            if (e.target.files && e.target.files[0]) {
                analyzePhoto(e.target.files[0]);
            }
        });
    }

    /**
     * Generate quote URL for Go High Level
     */
    function generateQuoteURL() {
        const baseURL = sdpConfig.reviewPageUrl || '';
        if (!baseURL) {
            alert('Quote review page not configured. Please contact us directly.');
            return;
        }

        const layoutName = sdpConfig.layouts?.find(l => l.id === state.layout)?.name || state.layout;
        const glassName = sdpConfig.glass?.find(g => g.id === state.glass)?.name || state.glass;
        const hardwareName = sdpConfig.hardware?.find(h => h.id === state.hardware)?.name || state.hardware;
        const handleName = sdpConfig.handles?.find(h => h.id === state.handle)?.name || state.handle;

        const params = new URLSearchParams({
            quote_type: 'Glass Showers',
            product_type: layoutName,
            glass_type: glassName,
            hardware_finish: hardwareName,
            handle_type: handleName,
            armor_coating: state.armorCoating ? 'With Coating' : 'Without Coating',
            steam_shower: state.steamShower ? 'Yes' : 'No',
            grid_finish: state.gridFinish ? 'With Grid Finish' : 'Without Grid Finish',
            width: state.width,
            height: state.height
        });

        window.location.href = baseURL + '?' + params.toString();
    }

    /**
     * Analyze photo with AI
     */
    function analyzePhoto(file) {
        const formData = new FormData();
        formData.append('image', file);
        formData.append('action', 'sdp_analyze_image');
        formData.append('nonce', sdpConfig.nonce);

        // Show loading in chatbot
        if ($('#sdp-chatbot-panel').hasClass('active')) {
            appendMessage('Analyzing your photo...', 'bot');
        }

        $.ajax({
            url: sdpConfig.ajaxUrl,
            type: 'POST',
            data: formData,
            processData: false,
            contentType: false,
            success: function(response) {
                if (response.success) {
                    handleImageAnalysis(response.data);
                }
            }
        });
    }

    function handleImageAnalysis(data) {
        if (data.dimensions) {
            if (data.dimensions.width) {
                state.width = data.dimensions.width;
                $('#sdp-width').val(data.dimensions.width);
            }
            if (data.dimensions.height) {
                state.height = data.dimensions.height;
                $('#sdp-height').val(data.dimensions.height);
            }
            updatePrice();
        }

        if (data.analysis && $('#sdp-chatbot-panel').hasClass('active')) {
            appendMessage(data.analysis, 'bot');
        }
    }

    function appendMessage(text, type) {
        const msgClass = type === 'bot' ? 'sdp-message-bot' : 'sdp-message-user';
        $('#sdp-chatbot-messages').append(`
            <div class="sdp-message ${msgClass}">
                <p>${text}</p>
            </div>
        `);
        $('#sdp-chatbot-messages').scrollTop($('#sdp-chatbot-messages')[0].scrollHeight);
    }

    // Initialize on document ready
    $(document).ready(init);

})(jQuery);

/**
 * Shower Designer Pro - Exact 3D Engine from Working Sample
 * WordPress-Compatible Version
 */

console.log('=== SHOWER DESIGNER JS LOADED ===');

(function($) {
    'use strict';

    console.log('=== INSIDE JQUERY WRAPPER ===');

    // ============================================
    // DATA
    // ============================================

    // Use layout options from backend (with fallback defaults)
    const LAYOUTS = window.sdpConfig && window.sdpConfig.layouts ? window.sdpConfig.layouts.map(l => ({
      ...l,
      price: l.price || 950 // Add default price if not set
    })) : [
      { id: 'inline', name: 'Single Door', desc: 'Alcove', price: 950, type: 'alcove', image: '' },
      { id: 'doorPanel', name: 'Door + Panel', desc: 'Wide Opening', price: 1250, type: 'alcove', image: '' },
      { id: 'corner', name: '90° Corner', desc: 'L-Shape', price: 1450, type: 'corner', image: '' },
      { id: 'cornerDouble', name: '90° Hinge', desc: 'Center Open', price: 1650, type: 'corner', image: '' },
      { id: 'neoAngle', name: 'Neo Angle', desc: 'Diamond', price: 1650, type: 'corner', image: '' },
      { id: 'walkIn', name: 'Walk-In', desc: 'Open Entry', price: 850, type: 'corner', image: '' },
      { id: 'slider', name: 'Barn Door', desc: 'Sliding', price: 1550, type: 'alcove', image: '' },
      { id: 'curved', name: 'Curved', desc: 'Radius', price: 2200, type: 'corner', image: '' },
    ];

    // Use hardware options from backend (with fallback defaults)
    const HARDWARE = window.sdpConfig && window.sdpConfig.hardware ? window.sdpConfig.hardware : [
      { id: 'polishedChrome', name: 'Polished Chrome', color: '#e8e8e8', metal: 1.0, rough: 0.1, price: 0 },
      { id: 'brushedNickel', name: 'Brushed Nickel', color: '#b5b5a8', metal: 0.85, rough: 0.35, price: 0 },
      { id: 'matteBlack', name: 'Matte Black', color: '#2a2a2a', metal: 0.1, rough: 0.85, price: 100 },
      { id: 'oilRubbedBronze', name: 'Oil Rubbed Bronze', color: '#4a3428', metal: 0.6, rough: 0.5, price: 125 },
      { id: 'satinBrass', name: 'Satin Brass', color: '#dbb968', metal: 0.75, rough: 0.3, price: 150 },
      { id: 'brushedGold', name: 'Brushed Gold', color: '#d4af37', metal: 0.8, rough: 0.3, price: 175 },
    ];

    const GLASS = [
      { id: 'clear', name: 'Clear', color: 0xffffff, trans: 0.5, rough: 0.0, opacity: 0.5, price: 0 },
      { id: 'lowIron', name: 'Starphire', color: 0xf8fcff, trans: 0.6, rough: 0.0, opacity: 0.45, price: 150 },
      { id: 'frosted', name: 'Frosted', color: 0xdce8f0, trans: 0.0, rough: 1.0, opacity: 0.95, price: 100 },
      { id: 'gray', name: 'Gray Tint', color: 0x3a4a5a, trans: 0.4, rough: 0.0, opacity: 0.6, price: 75 },
      { id: 'bronze', name: 'Bronze', color: 0x6a5035, trans: 0.4, rough: 0.0, opacity: 0.6, price: 75 },
    ];

    // Use handle options from backend (with fallback defaults)
    const HANDLES = window.sdpConfig && window.sdpConfig.handles ? window.sdpConfig.handles : [
      { id: 'ladder', name: 'Ladder Pull', price: 0 },
      { id: 'cPull', name: 'C-Pull', price: 25 },
      { id: 'knob', name: 'Round Knob', price: 0 },
      { id: 'towelBar', name: 'Towel Bar', price: 50 },
    ];

    const WALLS = [
      { id: 'wireframe', name: 'Wireframe' },
      { id: 'whiteTile', name: 'White Tile' },
      { id: 'lightTile', name: 'Light Tile' },
      { id: 'darkTile', name: 'Dark Tile' },
    ];

    let state = {
      layout: 'corner',
      hardware: 'brushedNickel',
      glass: 'clear',
      handle: 'ladder',
      grid: false,
      walls: 'lightTile'  // Set Light Tile as default
    };

    // ============================================
    // THREE.JS
    // ============================================

    const THREE = window.THREE;
    let scene, camera, renderer, controls;
    let objects = [];

    const H = 2.0;      // Glass height (2m / ~80")
    const THICK = 0.012; // Glass thickness

    // Material cache
    let mats = {};

    function initMaterials() {
      const hw = HARDWARE.find(h => h.id === state.hardware);
      const gl = GLASS.find(g => g.id === state.glass);

      // Premium glass - simple and clean without reflections
      const isFrosted = gl.id === 'frosted';
      const isClear = gl.id === 'clear';

      mats.glass = new THREE.MeshPhysicalMaterial({
        color: isClear ? 0xe0f0ff : gl.color,  // Light blue tint for clear glass
        transmission: isFrosted ? 0.2 : 0.85,  // High transmission for clear, low for frosted
        roughness: isFrosted ? 1.0 : 0.08,  // Frosted gets maximum roughness for blur
        thickness: 0.3,
        ior: 1.5,  // Glass index of refraction
        transparent: true,
        opacity: isFrosted ? 0.6 : 0.3,
        side: THREE.DoubleSide,
        metalness: 0.0,
        reflectivity: 0.0,  // No reflections
        clearcoat: 0.0,  // No clearcoat to avoid double reflections
        emissive: isClear ? 0x88bbee : 0x000000,  // Subtle blue glow for clear glass
        emissiveIntensity: isClear ? 0.03 : 0.0,
      });

      // Hardware material - accurate colors, no environment map
      mats.hardware = new THREE.MeshStandardMaterial({
        color: hw.color,
        metalness: hw.metal,
        roughness: hw.rough,
      });

      mats.wireframe = new THREE.LineBasicMaterial({
        color: 0x475569,
        linewidth: 1,
      });

      mats.wireframeDark = new THREE.LineBasicMaterial({
        color: 0x64748b,
        linewidth: 1.5,
      });

      // Grid material - always black
      mats.grid = new THREE.MeshStandardMaterial({
        color: 0x0a0a0a,
        metalness: 0.0,
        roughness: 0.9,
        envMapIntensity: 0.1,
      });

      // Tile materials
      mats.whiteTile = new THREE.MeshStandardMaterial({
        color: 0xf5f5f5,
        roughness: 0.15,
        metalness: 0.0,
        envMapIntensity: 0.3,
      });

      mats.lightTile = new THREE.MeshStandardMaterial({
        color: 0xe8e4d8,  // Warm beige/cream tile
        roughness: 0.18,
        metalness: 0.0,
        envMapIntensity: 0.4,
      });

      mats.darkTile = new THREE.MeshStandardMaterial({
        color: 0x1a2a3a,
        roughness: 0.2,
        metalness: 0.1,
        envMapIntensity: 0.3,
      });

      // Grout material
      mats.grout = new THREE.MeshStandardMaterial({
        color: 0x666666,
        roughness: 0.9,
        metalness: 0.0,
        envMapIntensity: 0.1,
      });
    }

    function updateMaterials() {
      const hw = HARDWARE.find(h => h.id === state.hardware);
      const gl = GLASS.find(g => g.id === state.glass);
      const isFrosted = gl.id === 'frosted';

      // Update glass - simple clean appearance without reflections
      const isClear = gl.id === 'clear';
      mats.glass.color.set(isClear ? 0xe0f0ff : gl.color);
      mats.glass.transmission = isFrosted ? 0.2 : 0.85;
      mats.glass.roughness = isFrosted ? 1.0 : 0.08;
      mats.glass.opacity = isFrosted ? 0.6 : 0.3;
      mats.glass.thickness = 0.3;
      mats.glass.ior = 1.5;
      mats.glass.reflectivity = 0.0;
      mats.glass.clearcoat = 0.0;
      mats.glass.emissive.set(isClear ? 0x88bbee : 0x000000);
      mats.glass.emissiveIntensity = isClear ? 0.03 : 0.0;
      mats.glass.metalness = 0.0;

      // Update hardware
      mats.hardware.color.set(hw.color);
      mats.hardware.metalness = hw.metal;
      mats.hardware.roughness = hw.rough;
    }

    function init() {
      const container = document.getElementById('sdp-viewport');
      if (!container) {
        console.error('Viewport not found');
        return;
      }
      const w = container.clientWidth, h = container.clientHeight;

      scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0f172a);

      camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
      camera.position.set(3.5, 2.5, 3.5);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.physicallyCorrectLights = true;
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.9;
      container.appendChild(renderer.domElement);

      // OrbitControls - compatible with r146
      if (THREE.OrbitControls) {
        controls = new THREE.OrbitControls(camera, renderer.domElement);
      } else if (window.OrbitControls) {
        controls = new window.OrbitControls(camera, renderer.domElement);
      } else {
        console.error('OrbitControls not found - mouse interaction will not work');
        return;
      }

      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.minDistance = 2;
      controls.maxDistance = 8;
      controls.target.set(0, 1, 0);
      controls.maxPolarAngle = Math.PI / 2 + 0.1;

      // Debug: Test if canvas receives mouse events
      renderer.domElement.addEventListener('mousedown', function testMouse(e) {
        renderer.domElement.removeEventListener('mousedown', testMouse);
      });

      // Lighting - set to maximum brightness by default (2.0x multiplier)
      scene.add(new THREE.AmbientLight(0xffffff, 0.5));

      // Main key light - maximum brightness
      const sun = new THREE.DirectionalLight(0xffffff, 1.6);
      sun.position.set(5, 10, 5);
      sun.castShadow = true;
      sun.shadow.mapSize.width = 2048;
      sun.shadow.mapSize.height = 2048;
      sun.shadow.camera.near = 1;
      sun.shadow.camera.far = 25;
      sun.shadow.camera.left = -5;
      sun.shadow.camera.right = 5;
      sun.shadow.camera.top = 5;
      sun.shadow.camera.bottom = -5;
      scene.add(sun);

      // Neutral fill light - maximum brightness
      const fill = new THREE.DirectionalLight(0xffffff, 0.4);
      fill.position.set(-4, 3, -2);
      scene.add(fill);

      // Ground - lowered to avoid z-fighting with tiles
      const groundGeo = new THREE.PlaneGeometry(20, 20);
      const groundMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.95 });
      const ground = new THREE.Mesh(groundGeo, groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -0.01;
      ground.receiveShadow = true;
      scene.add(ground);

      // Ground grid
      const gridHelper = new THREE.GridHelper(10, 20, 0x334155, 0x1e3a5f);
      gridHelper.position.y = 0.001;
      scene.add(gridHelper);

      initMaterials();

      window.addEventListener('resize', () => {
        const w = container.clientWidth, h = container.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });

      let frameCount = 0;
      (function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);

        // Log first few frames to verify animation is running
        if (frameCount < 3) {
          frameCount++;
        }
      })();

      build();
    }

    window.resetView = () => {
      if (controls && camera) {
        controls.reset();
        camera.position.set(3.5, 2.5, 3.5);
        controls.target.set(0, 1, 0);
      }
    };

    // Add reset button handler for WordPress
    function addResetHandler() {
      const resetBtn = document.getElementById('sdp-reset-view');
      if (resetBtn) {
        resetBtn.onclick = window.resetView;
      }
    }

    // ============================================
    // BUILDERS
    // ============================================

    function clear() {
      objects.forEach(o => scene.remove(o));
      objects.length = 0;
    }

    function add(obj) {
      scene.add(obj);
      objects.push(obj);
      return obj;
    }

    // Walls - wireframe, white tile, or dark tile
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
      const tileMat = state.walls === 'whiteTile' ? mats.whiteTile :
                      state.walls === 'lightTile' ? mats.lightTile :
                      mats.darkTile;
      const tileSize = 0.15;  // 15cm tiles
      const groutWidth = 0.004;

      function createTiledWall(width, height, position, rotation) {
        const group = new THREE.Group();
        
        // Base wall
        const wallGeo = new THREE.PlaneGeometry(width, height);
        const wall = new THREE.Mesh(wallGeo, mats.grout);
        wall.receiveShadow = true;
        group.add(wall);

        // Tiles
        const cols = Math.floor(width / tileSize);
        const rows = Math.floor(height / tileSize);
        const tileGeo = new THREE.PlaneGeometry(tileSize - groutWidth, tileSize - groutWidth);
        
        for (let c = 0; c < cols; c++) {
          for (let r = 0; r < rows; r++) {
            const tile = new THREE.Mesh(tileGeo, tileMat);
            tile.position.x = -width/2 + tileSize/2 + c * tileSize;
            tile.position.y = -height/2 + tileSize/2 + r * tileSize;
            tile.position.z = 0.001;
            tile.receiveShadow = true;
            group.add(tile);
          }
        }

        group.position.copy(position);
        group.rotation.set(rotation.x || 0, rotation.y || 0, rotation.z || 0);
        return add(group);
      }

      if (type === 'alcove') {
        // Back wall
        createTiledWall(W, h, 
          new THREE.Vector3(0, h/2, -D/2), 
          { x: 0, y: 0, z: 0 });
        // Left wall
        createTiledWall(D + 0.8, h, 
          new THREE.Vector3(-W/2, h/2, 0.1), 
          { x: 0, y: Math.PI/2, z: 0 });
        // Right wall  
        createTiledWall(D + 0.8, h, 
          new THREE.Vector3(W/2, h/2, 0.1), 
          { x: 0, y: -Math.PI/2, z: 0 });
      } else {
        // Corner - back wall
        createTiledWall(W + 0.6, h, 
          new THREE.Vector3(-W/2 + 0.15, h/2, -D), 
          { x: 0, y: 0, z: 0 });
        // Corner - side wall
        createTiledWall(D + 0.6, h, 
          new THREE.Vector3(-W, h/2, -D/2 + 0.15), 
          { x: 0, y: Math.PI/2, z: 0 });
      }

      // Floor tiles
      const floorWidth = type === 'alcove' ? W : W + 0.6;
      const floorDepth = type === 'alcove' ? D + 0.8 : D + 0.6;
      const floorGroup = new THREE.Group();
      
      const floorBase = new THREE.Mesh(
        new THREE.PlaneGeometry(floorWidth, floorDepth),
        mats.grout
      );
      floorBase.rotation.x = -Math.PI/2;
      floorBase.receiveShadow = true;
      floorGroup.add(floorBase);

      const floorCols = Math.floor(floorWidth / tileSize);
      const floorRows = Math.floor(floorDepth / tileSize);
      const floorTileGeo = new THREE.PlaneGeometry(tileSize - groutWidth, tileSize - groutWidth);
      
      for (let c = 0; c < floorCols; c++) {
        for (let r = 0; r < floorRows; r++) {
          const tile = new THREE.Mesh(floorTileGeo, tileMat);
          tile.rotation.x = -Math.PI/2;
          tile.position.x = -floorWidth/2 + tileSize/2 + c * tileSize;
          tile.position.z = -floorDepth/2 + tileSize/2 + r * tileSize;
          tile.position.y = 0.002;
          tile.receiveShadow = true;
          floorGroup.add(tile);
        }
      }

      if (type === 'alcove') {
        floorGroup.position.set(0, 0.01, 0.1);
      } else {
        floorGroup.position.set(-W/2 + 0.15, 0.01, -D/2 + 0.15);
      }
      add(floorGroup);
    }

    // Glass panel
    function buildGlass(w, h, x, y, z, rotY = 0) {
      const geo = new THREE.BoxGeometry(w, h, THICK);
      const mesh = new THREE.Mesh(geo, mats.glass);
      mesh.position.set(x, y, z);
      mesh.rotation.y = rotY;
      mesh.castShadow = true;
      add(mesh);

      // Glass edge highlight
      const edgeGeo = new THREE.EdgesGeometry(geo);
      const edges = new THREE.LineSegments(edgeGeo, mats.wireframeDark);
      edges.position.copy(mesh.position);
      edges.rotation.y = rotY;
      add(edges);

      if (state.grid) buildGrid(w, h, x, y, z, rotY);

      return mesh;
    }

    // Grid frame
    function buildGrid(w, h, x, y, z, rotY = 0) {
      const group = new THREE.Group();
      const t = 0.015;
      const d = THICK + 0.003;

      // Frame
      const frame = [
        { pos: [0, h/2 - t/2, 0], size: [w, t, d] },
        { pos: [0, -h/2 + t/2, 0], size: [w, t, d] },
        { pos: [-w/2 + t/2, 0, 0], size: [t, h, d] },
        { pos: [w/2 - t/2, 0, 0], size: [t, h, d] },
      ];

      frame.forEach(f => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(...f.size), mats.grid);
        mesh.position.set(...f.pos);
        group.add(mesh);
      });

      // Grid lines
      const cols = Math.max(2, Math.round(w / 0.3));
      const rows = Math.max(3, Math.round(h / 0.5));

      for (let i = 1; i < cols; i++) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(t * 0.7, h, d * 0.7), mats.grid);
        mesh.position.x = -w/2 + (w / cols) * i;
        group.add(mesh);
      }

      for (let i = 1; i < rows; i++) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, t * 0.7, d * 0.7), mats.grid);
        mesh.position.y = -h/2 + (h / rows) * i;
        group.add(mesh);
      }

      group.position.set(x, y, z);
      group.rotation.y = rotY;
      return add(group);
    }

    // Hinge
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
      } else {
        const mount = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.08, 0.015), mats.hardware);
        mount.position.set(0.035, 0, -0.008);
        group.add(mount);
      }

      group.position.set(x, y, z);
      group.rotation.y = rotY;
      return add(group);
    }

    // Handle
    function buildHandle(x, y, z, rotY = 0) {
      const group = new THREE.Group();
      const type = state.handle;

      if (type === 'knob') {
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.02, 16, 16), mats.hardware);
        knob.position.z = 0.025;
        group.add(knob);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.02, 12), mats.hardware);
        stem.rotation.x = Math.PI / 2;
        stem.position.z = 0.012;
        group.add(stem);

        // Back side
        const knob2 = knob.clone();
        knob2.position.z = -0.025;
        group.add(knob2);
        const stem2 = stem.clone();
        stem2.position.z = -0.012;
        group.add(stem2);
      }
      else if (type === 'towelBar') {
        // Towel bar - properly connected assembly
        const barLength = 0.30;
        const barRadius = 0.008;
        const barDistance = 0.04; // Distance from glass (40mm) - closer to glass
        const plateThickness = 0.003;
        const armRadius = 0.007;

        // Main horizontal bar (the actual towel bar)
        const bar = new THREE.Mesh(
          new THREE.CylinderGeometry(barRadius, barRadius, barLength, 16),
          mats.hardware
        );
        bar.rotation.z = Math.PI / 2;
        bar.position.z = barDistance;
        group.add(bar);

        // Create mounting brackets at each end
        const bracketPositions = [-barLength / 2, barLength / 2];
        bracketPositions.forEach(xPos => {
          // Base mounting plate (circular, flat against glass)
          const basePlate = new THREE.Mesh(
            new THREE.CylinderGeometry(0.016, 0.016, plateThickness, 16),
            mats.hardware
          );
          basePlate.rotation.x = Math.PI / 2;
          basePlate.position.set(xPos, 0, plateThickness / 2);
          group.add(basePlate);

          // Support arm (connects plate to bar)
          const armStart = plateThickness;
          const armEnd = barDistance;
          const armLength = armEnd - armStart;

          const supportArm = new THREE.Mesh(
            new THREE.CylinderGeometry(armRadius, armRadius, armLength, 12),
            mats.hardware
          );
          supportArm.rotation.x = Math.PI / 2;
          supportArm.position.set(xPos, 0, armStart + (armLength / 2));
          group.add(supportArm);

          // End cap where arm meets bar
          const endCap = new THREE.Mesh(
            new THREE.SphereGeometry(armRadius * 1.4, 12, 12),
            mats.hardware
          );
          endCap.position.set(xPos, 0, barDistance);
          group.add(endCap);
        });
      }
      else if (type === 'cPull') {
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(0, -0.06, 0.01),
          new THREE.Vector3(0, 0, 0.04),
          new THREE.Vector3(0, 0.06, 0.01)
        );
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.006, 8, false), mats.hardware);
        group.add(tube);
        [-0.06, 0.06].forEach(off => {
          const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.01, 12), mats.hardware);
          mount.rotation.x = Math.PI / 2;
          mount.position.set(0, off, 0.005);
          group.add(mount);
        });

        // Back side
        const tube2 = tube.clone();
        tube2.rotation.y = Math.PI;
        group.add(tube2);
      }
      else {
        // Ladder pull
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.20, 12), mats.hardware);
        bar.position.z = 0.03;
        group.add(bar);
        [-0.09, 0.09].forEach(off => {
          const conn = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.025, 12), mats.hardware);
          conn.rotation.x = Math.PI / 2;
          conn.position.set(0, off, 0.015);
          group.add(conn);
        });

        // Back side
        const bar2 = bar.clone();
        bar2.position.z = -0.03;
        group.add(bar2);
        [-0.09, 0.09].forEach(off => {
          const conn = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.025, 12), mats.hardware);
          conn.rotation.x = Math.PI / 2;
          conn.position.set(0, off, -0.015);
          group.add(conn);
        });
      }

      group.position.set(x, y, z);
      group.rotation.y = rotY;
      return add(group);
    }

    // Clamp
    function buildClamp(x, y, z, rotY = 0) {
      const group = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.025), mats.hardware);
      group.add(body);
      group.position.set(x, y, z);
      group.rotation.y = rotY;
      return add(group);
    }

    // Track (for barn door)
    function buildTrack(w, x, y, z) {
      const group = new THREE.Group();
      const bar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, 0.05), mats.hardware);
      group.add(bar);

      // End caps
      [-w/2 - 0.015, w/2 + 0.015].forEach(off => {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.05, 12), mats.hardware);
        cap.rotation.x = Math.PI / 2;
        cap.position.x = off;
        group.add(cap);
      });

      group.position.set(x, y, z);
      return add(group);
    }

    // Roller
    function buildRoller(x, y, z) {
      const group = new THREE.Group();
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.02), mats.hardware);
      bracket.position.y = -0.01;
      group.add(bracket);

      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 16), mats.hardware);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.y = 0.02;
      group.add(wheel);

      group.position.set(x, y, z);
      return add(group);
    }

    // Support bar
    function buildSupportBar(x1, y1, z1, x2, y2, z2) {
      const group = new THREE.Group();
      const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
      const len = Math.sqrt(dx*dx + dy*dy + dz*dz);

      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, len, 12), mats.hardware);
      bar.position.set((x1+x2)/2, (y1+y2)/2, (z1+z2)/2);
      bar.lookAt(x2, y2, z2);
      bar.rotateX(Math.PI / 2);
      group.add(bar);

      [[x1, y1, z1], [x2, y2, z2]].forEach(([px, py, pz]) => {
        const mount = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.012), mats.hardware);
        mount.position.set(px, py, pz);
        group.add(mount);
      });

      return add(group);
    }

    // ============================================
    // LAYOUTS
    // ============================================

    function buildInline() {
      const W = 0.9, D = 1.1;
      const CY = H/2;

      buildWalls('alcove', W, D);

      const doorW = W - 0.03;
      buildGlass(doorW, H, 0, CY, D/2 - 0.04);

      buildHinge(-W/2 + 0.01, CY - H/2 + 0.15, D/2 - 0.04);
      buildHinge(-W/2 + 0.01, CY + H/2 - 0.15, D/2 - 0.04);
      buildHandle(W/2 - 0.25, CY, D/2 - 0.04);
    }

    function buildDoorPanel() {
      const W = 1.2, D = 1.1;
      const CY = H/2;
      const panelW = 0.35, doorW = W - panelW - 0.03;

      buildWalls('alcove', W, D);

      // Fixed panel (left side)
      const panelX = -W/2 + panelW/2 + 0.01;
      buildGlass(panelW, H, panelX, CY, D/2 - 0.04);
      buildClamp(-W/2 + 0.01, CY - H/2 + 0.15, D/2 - 0.04, Math.PI/2);
      buildClamp(-W/2 + 0.01, CY + H/2 - 0.15, D/2 - 0.04, Math.PI/2);

      // Door (hinged from panel)
      const doorX = -W/2 + panelW + doorW/2 + 0.02;
      buildGlass(doorW, H, doorX, CY, D/2 - 0.04);
      buildHinge(-W/2 + panelW + 0.01, CY - H/2 + 0.15, D/2 - 0.04, 0, true);
      buildHinge(-W/2 + panelW + 0.01, CY + H/2 - 0.15, D/2 - 0.04, 0, true);
      buildHandle(doorX + doorW/2 - 0.25, CY, D/2 - 0.04);
    }

    function buildCorner() {
      // 90° corner shower - sits in corner, glass forms L at open side
      const W = 1.0;
      const D = 1.0;
      const CY = H/2;

      buildWalls('corner', W, D);

      // Return panel - fixed glass on the front edge, runs along Z
      // Extends from back wall to the corner (full length)
      const returnLen = D;
      buildGlass(returnLen, H, 0, CY, -D/2, Math.PI/2);
      
      // Clamps for return panel (at back wall)
      buildClamp(0, CY - H/2 + 0.15, -D + 0.08);
      buildClamp(0, CY + H/2 - 0.15, -D + 0.08);

      // Door panel - hinged at corner (glass-to-glass), runs along X
      // Extends from corner toward side wall
      const doorLen = W;
      buildGlass(doorLen, H, -W/2, CY, 0);
      
      // Glass-to-glass hinges at corner where panels meet
      buildHinge(0, CY - H/2 + 0.15, 0, 0, true);
      buildHinge(0, CY + H/2 - 0.15, 0, 0, true);

      // Handle on door - left side of panel (near side wall)
      buildHandle(-W + 0.25, CY, 0.02);
    }

    function buildCornerDouble() {
      // 90° corner with double doors - both panels hinge from walls, open at center
      const W = 1.0;
      const D = 1.0;
      const CY = H/2;

      buildWalls('corner', W, D);

      // Right panel (door 1) - hinged at back wall, runs along Z toward center
      const door1Len = D;
      buildGlass(door1Len, H, 0, CY, -D/2, Math.PI/2);
      
      // Hinges for door 1 at back wall
      buildHinge(0.01, CY - H/2 + 0.15, -D + 0.03, Math.PI/2);
      buildHinge(0.01, CY + H/2 - 0.15, -D + 0.03, Math.PI/2);
      
      // Handle on right panel only - near the center/corner
      buildHandle(0.02, CY, -0.12, Math.PI/2);

      // Left panel (door 2) - hinged at side wall, runs along X toward center
      const door2Len = W;
      buildGlass(door2Len, H, -W/2, CY, 0);
      
      // Hinges for door 2 at side wall
      buildHinge(-W + 0.03, CY - H/2 + 0.15, 0.01);
      buildHinge(-W + 0.03, CY + H/2 - 0.15, 0.01);
      
      // No handle on left panel - only right panel has handles
    }

    function buildNeoAngle() {
      // Neo angle - pentagon shape, sits in corner
      const S = 1.0;
      const P = 0.42;  // Panel length
      const CY = H/2;

      buildWalls('corner', S, S);

      // Right panel - at X=0, runs in Z direction from back wall
      buildGlass(P, H, 0, CY, -S + P/2, Math.PI/2);
      buildClamp(0, CY - H/2 + 0.15, -S + 0.08, Math.PI/2);
      buildClamp(0, CY + H/2 - 0.15, -S + 0.08, Math.PI/2);

      // Front panel - at Z=0, runs in X direction from side wall
      buildGlass(P, H, -S + P/2, CY, 0);
      buildClamp(-S + 0.08, CY - H/2 + 0.15, 0);
      buildClamp(-S + 0.08, CY + H/2 - 0.15, 0);

      // Diagonal door - connects the two panel ends
      const p1 = { x: 0, z: -S + P };
      const p2 = { x: -S + P, z: 0 };
      const dx = p2.x - p1.x, dz = p2.z - p1.z;
      const diagLen = Math.sqrt(dx*dx + dz*dz);
      const angle = Math.atan2(dz, dx);

      buildGlass(diagLen - 0.02, H, (p1.x + p2.x)/2, CY, (p1.z + p2.z)/2, -angle);

      // Hinges - glass to glass at right panel end
      buildHinge(0, CY - H/2 + 0.15, -S + P, Math.PI/2, true);
      buildHinge(0, CY + H/2 - 0.15, -S + P, Math.PI/2, true);

      buildHandle((p1.x + p2.x)/2 - 0.05, CY, (p1.z + p2.z)/2 + 0.05, -angle);
    }

    function buildWalkIn() {
      // Walk-in shower with fixed splash panel
      // Panel acts as splash guard at entry, no door needed
      const W = 1.0;   // Shower width
      const D = 1.2;   // Shower depth
      const panelW = 0.6;  // Splash panel width
      const CY = H/2;  // Glass centered at half height

      buildWalls('corner', W, D);

      // Fixed splash panel - perpendicular to side wall
      // Creates a partial barrier at the shower entry
      // Panel is at Z=0 (front edge), extends from wall into opening
      buildGlass(panelW, H, -W + panelW/2 + 0.01, CY, 0, 0);

      // Wall clamps (at side wall)
      buildClamp(-W + 0.02, CY - H/2 + 0.15, 0);
      buildClamp(-W + 0.02, CY + H/2 - 0.15, 0);

      // Diagonal support bar - from top outer corner of glass to back wall
      buildSupportBar(
        -W + panelW, H - 0.08, THICK/2 + 0.01,   // outer edge of glass, near top
        -W + panelW, H - 0.08, -D + 0.1          // to back wall
      );
    }

    function buildSlider() {
      const W = 1.4, D = 1.1;
      const CY = H/2;

      buildWalls('alcove', W, D);

      // Track at top
      buildTrack(W + 0.08, 0, H + 0.02, D/2 - 0.04);

      // Fixed panel (right side)
      const fixedW = W * 0.4;
      buildGlass(fixedW, H, W/2 - fixedW/2 - 0.02, CY, D/2 - 0.04);

      // Sliding panel (left, slightly in front of fixed)
      const slideW = W * 0.52;
      const slideX = -W/2 + slideW/2 + 0.1;
      buildGlass(slideW, H, slideX, CY, D/2 - 0.01);

      // Rollers on sliding panel
      buildRoller(slideX - slideW/2 + 0.08, H + 0.01, D/2 + 0.01);
      buildRoller(slideX + slideW/2 - 0.08, H + 0.01, D/2 + 0.01);

      buildHandle(slideX + slideW/2 - 0.25, CY, D/2);
    }

    function buildCurved() {
      // Curved shower - corner with side panels and split curved door
      const R = 0.80;         // Curve radius  
      const sideLen = 0.35;   // Side panel length
      const CY = H/2;
      const segs = 32;

      // Total size: S = R + sideLen
      const S = R + sideLen;
      buildWalls('corner', S, S);

      // Curve centered at (-R, -R) so it connects to panels properly
      // At θ=0: curve point is (0, -R) - connects to panel 1
      // At θ=90°: curve point is (-R, 0) - connects to panel 2
      const center = { x: -R, z: -R };

      // Side panel 1 - perpendicular to back wall, at X=0
      // Runs from Z = -S (wall) to Z = -R (curve start)
      buildGlass(sideLen, H, 0, CY, -S + sideLen/2, Math.PI/2);
      buildClamp(0, CY - H/2 + 0.15, -S + 0.05, Math.PI/2);
      buildClamp(0, CY + H/2 - 0.15, -S + 0.05, Math.PI/2);

      // Side panel 2 - perpendicular to side wall, at Z=0
      // Runs from X = -S (wall) to X = -R (curve start)
      buildGlass(sideLen, H, -S + sideLen/2, CY, 0);
      buildClamp(-S + 0.05, CY - H/2 + 0.15, 0);
      buildClamp(-S + 0.05, CY + H/2 - 0.15, 0);

      // Fixed curved panel (first half: 0° to 45°)
      // At θ=0, point is at (0, -R) which connects to panel 1
      const fixedGeo = new THREE.CylinderGeometry(R, R, H, segs/2, 1, true, 0, Math.PI/4);
      const fixedMesh = new THREE.Mesh(fixedGeo, mats.glass);
      fixedMesh.position.set(center.x, CY, center.z);
      fixedMesh.castShadow = true;
      add(fixedMesh);

      // Curved door (second half: 45° to 90°)
      // At θ=90°, point is at (-R, 0) which connects to panel 2
      const doorGeo = new THREE.CylinderGeometry(R, R, H, segs/2, 1, true, Math.PI/4, Math.PI/4);
      const doorMesh = new THREE.Mesh(doorGeo, mats.glass);
      doorMesh.position.set(center.x, CY, center.z);
      doorMesh.castShadow = true;
      add(doorMesh);

      // Frame arcs at top and bottom
      const frameGeo = new THREE.TorusGeometry(R, 0.012, 8, segs, Math.PI/2);
      
      const frameTop = new THREE.Mesh(frameGeo, mats.hardware);
      frameTop.rotation.x = Math.PI / 2;
      frameTop.position.set(center.x, H, center.z);
      add(frameTop);

      const frameBot = new THREE.Mesh(frameGeo, mats.hardware);
      frameBot.rotation.x = Math.PI / 2;
      frameBot.position.set(center.x, 0, center.z);
      add(frameBot);

      // Clamps where curve meets side panels
      // At θ=0: point (0, -R) meets panel 1
      buildClamp(0, CY - H/2 + 0.15, -R);
      buildClamp(0, CY + H/2 - 0.15, -R);
      
      // At θ=90°: point (-R, 0) meets panel 2
      buildClamp(-R, CY - H/2 + 0.15, 0, Math.PI/2);
      buildClamp(-R, CY + H/2 - 0.15, 0, Math.PI/2);

      // Hinges at 45° junction between fixed and door
      const hingeAngle = Math.PI/4;
      const hx = center.x + R * Math.cos(hingeAngle);
      const hz = center.z + R * Math.sin(hingeAngle);
      buildHinge(hx, CY - H/2 + 0.15, hz, hingeAngle, true);
      buildHinge(hx, CY + H/2 - 0.15, hz, hingeAngle, true);

      // Handle on door (at 67.5° = center of door arc)
      const handleAngle = Math.PI/4 + Math.PI/8;
      const handleX = center.x + (R + 0.03) * Math.cos(handleAngle);
      const handleZ = center.z + (R + 0.03) * Math.sin(handleAngle);
      buildHandle(handleX, CY, handleZ, handleAngle);
    }

    // ============================================
    // BUILD SCENE
    // ============================================

    function build() {
      clear();
      updateMaterials();

      switch (state.layout) {
        case 'inline': buildInline(); break;
        case 'doorPanel': buildDoorPanel(); break;
        case 'corner': buildCorner(); break;
        case 'cornerDouble': buildCornerDouble(); break;
        case 'neoAngle': buildNeoAngle(); break;
        case 'walkIn': buildWalkIn(); break;
        case 'slider': buildSlider(); break;
        case 'curved': buildCurved(); break;
      }

      updateUI();
    }

    // ============================================
    // UI
    // ============================================

    function calcPrice() {
      const layout = LAYOUTS.find(l => l.id === state.layout);
      const hw = HARDWARE.find(h => h.id === state.hardware);
      const glass = GLASS.find(g => g.id === state.glass);
      const handle = HANDLES.find(h => h.id === state.handle);

      let total = layout.price + hw.price + glass.price + handle.price;
      if (state.grid) total += 200;

      return total;
    }

    function updateUI() {
      const layout = LAYOUTS.find(l => l.id === state.layout);
      const hw = HARDWARE.find(h => h.id === state.hardware);
      const glass = GLASS.find(g => g.id === state.glass);

      const priceEl = document.getElementById('sdp-price-value');
      if (priceEl) priceEl.textContent = `$${calcPrice().toLocaleString()}`;

      const configEl = document.getElementById('sdp-config-summary');
      if (configEl) configEl.textContent = `${layout.name} • ${hw.name} • ${glass.name}`;

      const hwNameEl = document.getElementById('sdp-hw-name');
      if (hwNameEl) hwNameEl.textContent = hw.name;

      // Grid section visibility
      const gridSection = document.getElementById('sdp-grid-section');
      if (gridSection) gridSection.style.display = state.layout === 'curved' ? 'none' : 'block';
    }

    function setupUI() {

      // Layouts with info icons
      const layoutGrid = document.getElementById('sdp-layout-grid');
      if (!layoutGrid) return;

      layoutGrid.innerHTML = '';
      LAYOUTS.forEach(l => {
        const btn = document.createElement('button');
        btn.className = `layout-btn ${state.layout === l.id ? 'active' : ''}`;
        btn.setAttribute('data-layout', l.id);

        // Add layout image if available
        const imageHtml = l.image ? `<div class="layout-image" style="background-image: url(${l.image});"></div>` : '';

        btn.innerHTML = `
          <div class="layout-image-wrapper">
            ${imageHtml}
          </div>
          <div class="layout-content">
            <div class="layout-name">
              ${l.name}
              <span class="sdp-info-icon" data-type="layout" data-id="${l.id}">i</span>
            </div>
            <div class="layout-desc">${l.desc}</div>
            <div class="layout-price">From $${l.price.toLocaleString()}</div>
          </div>
        `;

        layoutGrid.appendChild(btn);

        // Add info icon click handler AFTER appending to DOM
        const infoIcon = btn.querySelector('.sdp-info-icon');
        if (infoIcon) {
          infoIcon.onclick = (e) => {
            e.stopPropagation();
            e.preventDefault();
            console.log('Layout info icon clicked:', l.id);
            openInfoModal('layout', l.id);
          };
        }

        // Button click handler
        btn.onclick = (e) => {
          // Don't trigger if clicking info icon
          if (e.target.closest('.sdp-info-icon')) {
            return;
          }
          state.layout = l.id;
          if (l.id === 'curved') {
            state.grid = false;
            if (state.handle === 'towelBar') state.handle = 'ladder';
          }
          setupUI();
          build();
        };
      });

      // Hardware with tooltips
      const hwSwatches = document.getElementById('sdp-hardware-grid');
      if (!hwSwatches) return;

      hwSwatches.innerHTML = '';
      HARDWARE.forEach(h => {
        const wrapper = document.createElement('div');
        wrapper.className = 'sdp-hardware-item';

        const swatch = document.createElement('div');
        swatch.className = `swatch ${state.hardware === h.id ? 'active' : ''}`;

        // If image available, use it as background; otherwise use color
        if (h.image) {
          swatch.style.backgroundImage = `url(${h.image})`;
          swatch.style.backgroundSize = 'cover';
          swatch.style.backgroundPosition = 'center';
        } else {
          swatch.style.backgroundColor = h.color;
        }

        // Add info icon
        const infoIcon = document.createElement('span');
        infoIcon.className = 'sdp-info-icon sdp-swatch-info';
        infoIcon.dataset.type = 'hardware';
        infoIcon.dataset.id = h.id;
        infoIcon.textContent = 'i';

        // Add click handler to info icon
        infoIcon.onclick = (e) => {
          e.stopPropagation();
          e.preventDefault();
          console.log('Hardware info icon clicked:', h.id);
          openInfoModal('hardware', h.id);
        };

        swatch.appendChild(infoIcon);

        // Swatch click handler
        swatch.onclick = (e) => {
          // Don't trigger if clicking info icon
          if (e.target.closest('.sdp-info-icon')) {
            return;
          }
          state.hardware = h.id;
          setupUI();
          build();
        };

        const label = document.createElement('div');
        label.className = 'sdp-hardware-label';
        label.textContent = h.name;

        wrapper.appendChild(swatch);
        wrapper.appendChild(label);
        hwSwatches.appendChild(wrapper);
      });

      // Handles
      const handleGrid = document.getElementById('sdp-handle-grid');
      if (!handleGrid) return;
      handleGrid.innerHTML = '';
      const handles = state.layout === 'curved' ? HANDLES.filter(h => h.id !== 'towelBar') : HANDLES;
      handles.forEach(h => {
        const btn = document.createElement('button');
        btn.className = `option-btn sdp-handle-btn ${state.handle === h.id ? 'active' : ''}`;

        // If image available, show image + text; otherwise just text
        if (h.image) {
          btn.innerHTML = `
            <div class="sdp-handle-image">
              <img src="${h.image}" alt="${h.name}">
            </div>
            <span>${h.name}</span>
          `;
        } else {
          btn.textContent = h.name;
        }

        btn.onclick = () => { state.handle = h.id; setupUI(); build(); };
        handleGrid.appendChild(btn);
      });

      // Glass with info icons
      const glassGrid = document.getElementById('sdp-glass-grid');
      if (!glassGrid) return;
      glassGrid.innerHTML = '';
      GLASS.forEach(g => {
        const btn = document.createElement('button');
        btn.className = `option-btn ${state.glass === g.id ? 'active' : ''}`;
        btn.setAttribute('data-glass', g.id);

        btn.innerHTML = `
          ${g.name}
          <span class="sdp-info-icon" data-type="glass" data-id="${g.id}">i</span>
        `;

        glassGrid.appendChild(btn);

        // Add info icon click handler AFTER appending to DOM
        const glassInfoIcon = btn.querySelector('.sdp-info-icon');
        if (glassInfoIcon) {
          glassInfoIcon.onclick = (e) => {
            e.stopPropagation();
            e.preventDefault();
            console.log('Glass info icon clicked:', g.id);
            openInfoModal('glass', g.id);
          };
        }

        // Button click handler
        btn.onclick = (e) => {
          if (e.target.closest('.sdp-info-icon')) {
            return;
          }
          state.glass = g.id;
          setupUI();
          build();
        };
      });

      // Grid checkbox
      const gridCheckbox = document.getElementById('sdp-grid-finish');
      if (gridCheckbox) {
        gridCheckbox.checked = state.grid;
        gridCheckbox.onchange = () => {
          state.grid = gridCheckbox.checked;
          build();
        };
      }

      // Custom Dimensions - Knee Wall
      const kneeWallCheckbox = document.getElementById('sdp-has-knee-wall');
      const kneeWallOptions = document.getElementById('sdp-knee-wall-options');
      const kneeWallDims = document.getElementById('sdp-knee-wall-dims');
      if (kneeWallCheckbox && kneeWallOptions) {
        kneeWallCheckbox.onchange = () => {
          kneeWallOptions.style.display = kneeWallCheckbox.checked ? 'block' : 'none';
          if (!kneeWallCheckbox.checked && kneeWallDims) {
            kneeWallDims.style.display = 'none';
          }
        };
        // Radio buttons for knee wall position
        const kneeWallRadios = document.querySelectorAll('input[name="knee-wall-position"]');
        kneeWallRadios.forEach(radio => {
          radio.onchange = () => {
            if (kneeWallDims) {
              kneeWallDims.style.display = 'block';
            }
          };
        });
      }

      // Custom Dimensions - Sloped Ceiling
      const ceilingCheckbox = document.getElementById('sdp-has-ceiling-slope');
      const ceilingOptions = document.getElementById('sdp-ceiling-slope-options');
      if (ceilingCheckbox && ceilingOptions) {
        ceilingCheckbox.onchange = () => {
          ceilingOptions.style.display = ceilingCheckbox.checked ? 'block' : 'none';
        };
      }

      // Custom Dimensions - Curb
      const curbCheckbox = document.getElementById('sdp-has-curb');
      const curbOptions = document.getElementById('sdp-curb-options');
      if (curbCheckbox && curbOptions) {
        curbCheckbox.onchange = () => {
          curbOptions.style.display = curbCheckbox.checked ? 'block' : 'none';
        };
      }

      // View Mode Buttons - 3D Viewport Controls (new location)
      const viewButtons = document.querySelectorAll('.sdp-view-btn[data-wall]');
      viewButtons.forEach(btn => {
        const wallType = btn.getAttribute('data-wall');
        btn.className = `sdp-view-btn ${state.walls === wallType ? 'active' : ''}`;
        btn.onclick = () => {
          state.walls = wallType;
          build();
          setupUI();
        };
      });

      // Lighting Control
      const lightingSlider = document.getElementById('sdp-lighting');
      if (lightingSlider && scene) {
        lightingSlider.oninput = (e) => {
          const intensity = parseFloat(e.target.value);
          scene.children.forEach(child => {
            if (child.isLight) {
              child.intensity = intensity;
            }
          });
        };
      }

      // FOV Control
      const fovSlider = document.getElementById('sdp-fov');
      if (fovSlider && camera) {
        fovSlider.oninput = (e) => {
          const fov = parseFloat(e.target.value);
          camera.fov = fov;
          camera.updateProjectionMatrix();
        };
      }

      // Dynamic Dimensions - Show/hide based on layout type
      const layoutData = LAYOUTS.find(l => l.id === state.layout);
      const alcoveDims = document.querySelector('.sdp-alcove-dims');
      const cornerDims = document.querySelector('.sdp-corner-dims');

      if (alcoveDims && cornerDims && layoutData) {
        if (layoutData.type === 'alcove') {
          alcoveDims.style.display = 'grid';
          cornerDims.style.display = 'none';
        } else {
          alcoveDims.style.display = 'none';
          cornerDims.style.display = 'grid';
        }
      }

      updateUI();
    }

    // ============================================
    // TOOLTIP DATA
    // ============================================

    // Comprehensive info content generator
    function getInfoContent(type, id) {
      console.log('getInfoContent called:', type, id);
      const data = getDetailedInfo(type, id);
      console.log('Data retrieved:', data ? 'found' : 'not found');
      if (!data) {
        console.error('No data found for type:', type, 'id:', id);
        return '<p>Information not available</p>';
      }

      return `
        <div class="sdp-info-header">
          <div class="sdp-info-badge">${data.badge}</div>
          <h2>${data.title}</h2>
          <p class="sdp-info-subtitle">${data.subtitle}</p>
        </div>

        ${data.image ? `<div class="sdp-info-image"><img src="${data.image}" alt="${data.title}"></div>` : ''}

        <div class="sdp-info-body">
          <div class="sdp-info-overview">
            <h3>📋 Overview</h3>
            <p>${data.overview}</p>
          </div>

          <div class="sdp-info-section">
            <h3>✅ Pros</h3>
            <ul class="sdp-pros">
              ${data.pros.map(pro => `<li>${pro}</li>`).join('')}
            </ul>
          </div>

          <div class="sdp-info-section">
            <h3>⚠️ Considerations</h3>
            <ul class="sdp-cons">
              ${data.cons.map(con => `<li>${con}</li>`).join('')}
            </ul>
          </div>

          ${data.pricing ? `
            <div class="sdp-info-pricing">
              <h3>💰 Pricing Guide</h3>
              <div class="sdp-price-range">
                <span class="sdp-price-label">${data.pricing.label}</span>
                <span class="sdp-price-value">${data.pricing.range}</span>
              </div>
              <p class="sdp-price-note">${data.pricing.note}</p>
            </div>
          ` : ''}

          ${data.maintenance ? `
            <div class="sdp-info-maintenance">
              <h3>🧽 Maintenance</h3>
              <p>${data.maintenance}</p>
            </div>
          ` : ''}

          <div class="sdp-info-faqs">
            <h3>❓ Common Questions</h3>
            ${data.faqs.map(faq => `
              <div class="sdp-faq-item">
                <strong>${faq.q}</strong>
                <p>${faq.a}</p>
              </div>
            `).join('')}
          </div>

          <div class="sdp-info-cta">
            <button class="sdp-info-select-btn" onclick="window.closeInfoModal()">
              Select This Option
            </button>
            <p class="sdp-info-help">Need help deciding? <a href="#" class="sdp-chat-link" data-question="I'm looking at ${data.title} and need help deciding if it's right for my bathroom. Can you help?">Chat with our experts</a></p>
          </div>
        </div>
      `;
    }

    // Make closeInfoModal available globally
    window.closeInfoModal = closeInfoModal;

    // Chat link click handler
    $(document).on('click', '.sdp-chat-link', function(e) {
      e.preventDefault();
      const question = $(this).data('question');

      // Close info modal
      closeInfoModal();

      // Open chat with pre-filled question
      if (window.sdpOpenChatWithQuestion) {
        window.sdpOpenChatWithQuestion(question);
      } else {
        // Fallback: open chat panel and set input
        $('#sdp-chat-panel').addClass('active');
        const chatInput = $('#sdp-chat-input');
        if (chatInput.length) {
          chatInput.val(question);
          chatInput.focus();
        }
      }
    });

    // Guidance button click handler
    $(document).on('click', '.sdp-guidance-link', function(e) {
      e.preventDefault();
      e.stopPropagation();
      const question = $(this).data('question');

      console.log('Guidance button clicked:', question);

      // Open chat with pre-filled question
      if (window.sdpOpenChatWithQuestion) {
        window.sdpOpenChatWithQuestion(question);
      } else {
        // Fallback: open chat panel and set input
        $('#sdp-chat-panel').addClass('active');
        const chatInput = $('#sdp-chat-input');
        if (chatInput.length) {
          chatInput.val(question);
          chatInput.focus();
        }
      }
    });

    // Detailed information database
    function getDetailedInfo(type, id) {
      const database = {
        layout: {
          inline: {
            badge: 'Most Popular',
            title: 'Single Door Alcove',
            subtitle: 'The classic frameless shower for standard tub replacements',
            overview: 'Perfect for standard 60" tub-to-shower conversions. Features a single hinged door that swings outward, providing easy access while maintaining a clean, minimalist look. This is our most economical frameless option.',
            pros: [
              'Most affordable frameless option',
              'Simple, clean design that fits any bathroom style',
              'Easy installation in standard alcove spaces',
              'Wide variety of hardware finish options',
              'Ideal for tub-to-shower conversions'
            ],
            cons: [
              'Door swing requires clearance space outside shower',
              'Narrower entry than door+panel configurations',
              'Not ideal for very small bathrooms with limited floor space'
            ],
            pricing: {
              label: 'Typical Range',
              range: '$950 - $1,400',
              note: 'Price varies based on glass type, hardware finish, and installation complexity. Includes professional measurement and installation.'
            },
            maintenance: 'Clean glass weekly with squeegee after use. Monthly deep clean with non-abrasive glass cleaner. Hardware requires minimal maintenance - wipe with damp cloth.',
            faqs: [
              { q: 'What size opening do I need?', a: '48" to 60" width is standard. We can accommodate custom sizes.' },
              { q: 'Can it fit in my tub space?', a: 'Yes! This design is specifically made for standard tub alcoves.' },
              { q: 'Does the door swing in or out?', a: 'Doors swing outward for safety and easier entry.' }
            ]
          },
          doorPanel: {
            badge: 'Wider Entry',
            title: 'Door + Panel',
            subtitle: 'Combines fixed panel with hinged door for wider access',
            overview: 'Features a fixed glass panel on one side with a hinged door, creating a 24-inch or wider entry. Perfect for larger alcove spaces (60-72") and provides easier access than single door configurations. Popular choice for master bathrooms.',
            pros: [
              'Wider 24"+ entry for easier access',
              'More open, luxurious feel',
              'Great for accessibility needs',
              'Fixed panel adds visual interest',
              'Perfect for 60-72" openings'
            ],
            cons: [
              'Higher cost than single door',
              'Requires larger alcove opening',
              'Door still needs swing clearance',
              'More glass means more cleaning'
            ],
            pricing: {
              label: 'Typical Range',
              range: '$1,250 - $1,800',
              note: 'Includes custom sizing, professional installation, and your choice of hardware finish.'
            },
            maintenance: 'Same as single door. The fixed panel is easy to clean with a squeegee. Hardware stays cleaner due to less frequent movement.',
            faqs: [
              { q: 'How wide is the entry?', a: 'Typically 24-30 inches, much wider than a single door.' },
              { q: 'Is this ADA compliant?', a: 'Can be configured for ADA compliance with proper dimensions.' },
              { q: 'Can I add a towel bar?', a: 'Yes! Towel bars install beautifully on the door.' }
            ]
          },
          corner: {
            badge: 'Space Saver',
            title: '90° Corner L-Shape',
            subtitle: 'Elegant two-wall design that maximizes bathroom space',
            overview: 'Glass panels on two perpendicular walls create an open L-shape configuration. Perfect for corner shower installations. One panel is fixed to the back wall, while the other panel hinges at the corner for entry. Typical sizes: 36"x36" to 48"x48".',
            pros: [
              'Maximizes small bathroom spaces',
              'Clean, modern aesthetic',
              'Glass on two sides creates open feel',
              'Fits in corner installations',
              'More affordable than neo-angle'
            ],
            cons: [
              'Requires corner space',
              'Glass-to-glass hinge at entry point',
              'Door entry from corner may feel tight',
              'Not suitable for alcove installations'
            ],
            pricing: {
              label: 'Typical Range',
              range: '$1,450 - $2,100',
              note: 'Custom corner installations include precise measurement and professional glass-to-glass hinge installation.'
            },
            maintenance: 'Corner design allows easy access to all glass surfaces. Clean regularly to prevent buildup in corner areas.',
            faqs: [
              { q: 'What size corner do I need?', a: 'Minimum 36"x36". We recommend 42"x42" or larger for comfort.' },
              { q: 'Is this easy to get in and out of?', a: 'Yes! The hinged panel opens wide from the corner.' },
              { q: 'Can I add bench seating?', a: 'Absolutely! Corner showers are perfect for built-in benches.' }
            ]
          },
          cornerDouble: {
            badge: 'Ultimate Access',
            title: '90° Double Hinge',
            subtitle: 'Both panels swing open for maximum entry width',
            overview: 'Revolutionary design where BOTH glass panels are hinged doors that swing from the walls, meeting at the corner. Opens from the center for ultra-wide entry. No fixed panels to navigate around - both sides swing open for maximum accessibility.',
            pros: [
              'Widest possible entry for corner showers',
              'Both panels swing for easy access',
              'No fixed panels to work around',
              'Perfect for accessibility needs',
              'Dramatic, luxurious appearance'
            ],
            cons: [
              'Premium price point',
              'Both doors need clearance to swing',
              'More complex installation',
              'Requires precise alignment'
            ],
            pricing: {
              label: 'Typical Range',
              range: '$1,650 - $2,400',
              note: 'Premium design with dual hinge system. Professional installation ensures perfect alignment and smooth operation.'
            },
            maintenance: 'Both hinges require periodic lubrication for smooth operation. Otherwise same care as standard corner showers.',
            faqs: [
              { q: 'How wide does it open?', a: 'Full width of both panels - typically 30-40 inches!' },
              { q: 'Is this wheelchair accessible?', a: 'Yes! Can be configured for full wheelchair access.' },
              { q: 'Do both doors need to open?', a: 'No, you can open just one side for normal use.' }
            ]
          },
          neoAngle: {
            badge: 'Designer Choice',
            title: 'Neo Angle Diamond',
            subtitle: 'Five-sided European elegance for corner installations',
            overview: 'Sophisticated five-panel design with angled front creates a diamond-shaped entry. Classic European styling that saves space while making a design statement. Two fixed side panels, two fixed angle panels, and one hinged door at the front angle.',
            pros: [
              'Saves more corner space than L-shape',
              'Elegant, distinctive European style',
              'Feels more spacious inside',
              'Front entry is easier to access',
              'Classic, timeless design'
            ],
            cons: [
              'Premium price for custom angles',
              'Requires precise corner measurements',
              'More glass panels = more cleaning',
              'Not suitable for very small spaces'
            ],
            pricing: {
              label: 'Typical Range',
              range: '$1,650 - $2,600',
              note: 'Custom angled panels require precise fabrication. Price includes professional template and installation.'
            },
            maintenance: 'Five glass panels require more cleaning surface. Use squeegee daily on all panels for best results.',
            faqs: [
              { q: 'What corner size do I need?', a: 'Typically 36"x36" to 48"x48" corner space.' },
              { q: 'Is this style outdated?', a: 'Not at all! Neo-angle is a timeless classic that never goes out of style.' },
              { q: 'Can I use clear glass?', a: 'Yes! Clear glass shows off the elegant angles beautifully.' }
            ]
          },
          walkIn: {
            badge: 'Modern Spa',
            title: 'Walk-In Open Entry',
            subtitle: 'Barrier-free luxury with no door to swing or slide',
            overview: 'Pure modern luxury - a fixed glass panel acts as a splash guard with completely open entry. No door to open, close, or maintain. Creates a spa-like wet room experience. Requires proper floor slope and drain placement for water control.',
            pros: [
              'Ultimate modern spa aesthetic',
              'No door to maintain or clean',
              'Fully ADA wheelchair accessible',
              'Makes bathroom feel larger',
              'No door swing or slide clearance needed'
            ],
            cons: [
              'Requires proper floor slope (critical!)',
              'Some water may escape if not designed correctly',
              'Less privacy than enclosed showers',
              'May require bathroom renovation',
              'Not suitable for all floor plans'
            ],
            pricing: {
              label: 'Typical Range',
              range: '$850 - $1,600',
              note: 'Glass panel and installation only. Does NOT include floor slope work or drain relocation - consult contractor.'
            },
            maintenance: 'Easiest to clean - no door hardware! Just squeegee the single panel. Floor requires regular cleaning to prevent buildup.',
            faqs: [
              { q: 'Will water spray everywhere?', a: 'Not with proper design! Floor slope and panel placement control water.' },
              { q: 'Do I need to renovate my bathroom?', a: 'Usually yes - proper floor slope is critical for walk-in showers.' },
              { q: 'How big should the shower be?', a: 'Minimum 36"x48". Larger is better for walk-in designs.' }
            ]
          },
          slider: {
            badge: 'Space Smart',
            title: 'Barn Door Sliding',
            subtitle: 'Sliding panels save space in tight bathrooms',
            overview: 'Bypass sliding doors mounted on overhead track - like a barn door for your shower. Panels slide past each other for entry. Perfect for bathrooms with limited floor space where swing doors won\'t work. Popular in urban apartments and condos.',
            pros: [
              'No swing clearance needed',
              'Perfect for small bathrooms',
              'Smooth, quiet sliding action',
              'Modern, contemporary look',
              'Great for tight spaces'
            ],
            cons: [
              'Track requires regular cleaning',
              'Never fully open (one panel always blocks)',
              'Rollers need occasional maintenance',
              'Premium price vs. hinged doors'
            ],
            pricing: {
              label: 'Typical Range',
              range: '$1,550 - $2,200',
              note: 'Includes premium sliding track system and professional installation. Hardware finish choice included.'
            },
            maintenance: 'Clean track monthly to ensure smooth sliding. Rollers are self-lubricating but check annually. Glass cleaning same as other doors.',
            faqs: [
              { q: 'Is the track hard to clean?', a: 'No! Modern tracks are designed for easy cleaning with minimal buildup.' },
              { q: 'How smooth does it slide?', a: 'Very smooth! Premium roller systems glide effortlessly.' },
              { q: 'Can I add towel bar?', a: 'Yes! Towel bars can be installed on the outer sliding panel.' }
            ]
          },
          curved: {
            badge: 'Ultra Premium',
            title: 'Curved Radius Glass',
            subtitle: 'Dramatic curved glass for luxury bathroom statements',
            overview: 'Spectacular custom-curved glass panels create a breathtaking architectural element. Ultimate luxury statement piece. Each panel is custom-fabricated to your exact radius specification. For homeowners who want the absolute finest.',
            pros: [
              'Stunning architectural statement',
              'Unique, one-of-a-kind appearance',
              'Smooth, flowing aesthetic',
              'Premium luxury positioning',
              'Dramatic visual impact'
            ],
            cons: [
              'Significant premium cost',
              'Longer lead time for fabrication',
              'Complex professional installation required',
              'Curved glass is heavier',
              'Limited DIY repair options'
            ],
            pricing: {
              label: 'Typical Range',
              range: '$2,200 - $4,500+',
              note: 'Custom curved glass fabrication. Price varies with radius, size, and complexity. Includes professional template, fabrication, and installation.'
            },
            maintenance: 'Clean curved glass same as flat panels. Take extra care with curved edges. Professional service recommended for hardware adjustment.',
            faqs: [
              { q: 'How long does fabrication take?', a: '4-6 weeks typically for custom curved glass.' },
              { q: 'Is curved glass fragile?', a: 'No! It\'s the same 3/8" or 1/2" tempered safety glass, just curved.' },
              { q: 'Can I choose the curve?', a: 'Yes! We create custom radius based on your space and preferences.' }
            ]
          }
        },
        glass: {
          clear: {
            badge: 'Most Popular',
            title: 'Clear Glass',
            subtitle: 'Classic transparent glass - the standard choice',
            overview: 'Standard 3/8" tempered safety glass with complete transparency. Shows off your beautiful tile work and creates an open, bright bathroom. The most popular choice for frameless showers.',
            pros: [
              'Most affordable glass option',
              'Maximum light transmission - brightens bathroom',
              'Showcases tile and stonework',
              'Timeless, never goes out of style',
              'Available with protective coating'
            ],
            cons: [
              'Shows water spots and soap buildup',
              'Requires regular cleaning',
              'Slight green tint on edges (normal)',
              'Less privacy than frosted options'
            ],
            pricing: {
              label: 'Standard Glass',
              range: 'Included',
              note: 'Clear glass is our standard option - no additional cost. Upgrade to protective coating for +$100-200.'
            },
            maintenance: 'Squeegee after each use. Weekly cleaning with glass cleaner. Consider EnduroShield protective coating for easier maintenance.',
            faqs: [
              { q: 'Why does it have a green tint?', a: 'Normal iron content in glass creates slight green on edges. Upgrade to Starphire for crystal clear.' },
              { q: 'How do I prevent water spots?', a: 'Daily squeegeeing is key! Protective coating also helps significantly.' },
              { q: 'Is it safe?', a: 'Yes! All our glass is tempered safety glass that meets building codes.' }
            ]
          },
          lowIron: {
            badge: 'Premium',
            title: 'Starphire Low-Iron Glass',
            subtitle: 'Ultra-clear glass with no green tint',
            overview: 'Premium low-iron glass with exceptional clarity. No greenish edge tint - just pure, crystal-clear transparency. Perfect for white marble, Carrara tile, or any bathroom where true color rendering matters.',
            pros: [
              'Absolutely crystal clear - no green tint',
              'True color rendering of tile work',
              'Premium, luxury appearance',
              'Perfect for white/light colored bathrooms',
              'Makes bathroom feel even more spacious'
            ],
            cons: [
              'Premium price upgrade',
              'Still shows water spots (all clear glass does)',
              'May show imperfections more clearly',
              'Longer lead time for fabrication'
            ],
            pricing: {
              label: 'Upgrade Cost',
              range: '+$150 - $300',
              note: 'Added to base shower price. Worth it for high-end bathrooms with white/light tile.'
            },
            maintenance: 'Same as clear glass. Squeegee daily, clean weekly. Protective coating highly recommended for this premium glass.',
            faqs: [
              { q: 'Is the clarity difference noticeable?', a: 'Absolutely! Side-by-side comparison is dramatic, especially with white tile.' },
              { q: 'Worth the upgrade?', a: 'For luxury bathrooms with white/light tile - definitely yes. Standard bathrooms - personal preference.' },
              { q: 'Stronger than regular glass?', a: 'Same strength - it\'s the clarity that\'s different, not the durability.' }
            ]
          },
          frosted: {
            badge: 'Privacy',
            title: 'Frosted Glass',
            subtitle: 'Acid-etched privacy glass with soft diffused light',
            overview: 'Permanently acid-etched glass provides excellent privacy while still allowing light through. Hides water spots and soap buildup better than clear glass. Popular for shared bathrooms and master suites.',
            pros: [
              'Excellent privacy - can\'t see through',
              'Hides water spots and soap buildup',
              'Still allows light transmission',
              'Low maintenance - spots don\'t show',
              'Modern, spa-like aesthetic'
            ],
            cons: [
              'Can\'t see tile work from outside',
              'Slight cost increase vs clear',
              'Makes shower feel slightly darker',
              'Can show fingerprints on exterior'
            ],
            pricing: {
              label: 'Upgrade Cost',
              range: '+$100 - $250',
              note: 'Acid-etched frosting is permanent and durable. Will not peel or fade like film.'
            },
            maintenance: 'Easiest glass to maintain! Water spots barely visible. Clean monthly or as needed. Squeegee optional but still recommended.',
            faqs: [
              { q: 'How much privacy does it provide?', a: 'Excellent - you can see silhouettes but no details. Perfect privacy.' },
              { q: 'Does it make shower dark?', a: 'Slightly dimmer than clear, but light still comes through nicely.' },
              { q: 'Can I do partial frosting?', a: 'Yes! Many choose frosted lower panels with clear top for light and privacy.' }
            ]
          },
          gray: {
            badge: 'Modern',
            title: 'Gray Tint Glass',
            subtitle: 'Smoke gray color with contemporary appeal',
            overview: 'Consistent gray/smoke tint throughout the glass. Modern, contemporary look that hides water spots better than clear while still showing tile. Popular in urban modern and industrial style bathrooms.',
            pros: [
              'Contemporary modern aesthetic',
              'Hides water marks better than clear',
              'Moderate privacy (can see shapes)',
              'Complements modern fixtures',
              'Unique, distinctive look'
            ],
            cons: [
              'Reduces light transmission slightly',
              'Not suitable for all decor styles',
              'Shows white soap residue more than clear',
              'May not match all tile colors'
            ],
            pricing: {
              label: 'Upgrade Cost',
              range: '+$75 - $200',
              note: 'Tinted glass upgrade. Works best with modern, contemporary bathrooms.'
            },
            maintenance: 'Squeegee after use. Water spots less visible than on clear glass. White soap residue shows more - use colored/clear soaps.',
            faqs: [
              { q: 'Does it match black fixtures?', a: 'Perfect match! Gray tint looks amazing with matte black hardware.' },
              { q: 'Will it make shower too dark?', a: 'No - it\'s a tint, not opaque. Still plenty of light.' },
              { q: 'Good for privacy?', a: 'Moderate privacy - better than clear, not as private as frosted.' }
            ]
          },
          bronze: {
            badge: 'Classic',
            title: 'Bronze Tint Glass',
            subtitle: 'Warm amber tone for traditional bathrooms',
            overview: 'Warm bronze/amber tint creates vintage, traditional look. Perfect complement to oil-rubbed bronze hardware. Popular in Mediterranean, traditional, and transitional style bathrooms.',
            pros: [
              'Warm, inviting traditional look',
              'Perfect with oil-rubbed bronze fixtures',
              'Hides hard water spots well',
              'Adds warmth to cool-toned bathrooms',
              'Classic, timeless appearance'
            ],
            cons: [
              'Not suitable for modern styles',
              'Reduces light slightly',
              'May clash with chrome/nickel',
              'Less popular than clear or frosted'
            ],
            pricing: {
              label: 'Upgrade Cost',
              range: '+$75 - $200',
              note: 'Bronze tint pairs beautifully with warm hardware finishes.'
            },
            maintenance: 'Water spots less visible. Squeegee regularly. Works well with protective coating. Avoid harsh cleaners that may affect tint.',
            faqs: [
              { q: 'Does it match ORB fixtures?', a: 'Yes! Bronze glass and ORB hardware are a perfect traditional pairing.' },
              { q: 'Will it look dated?', a: 'Not in traditional bathrooms! It\'s a classic look that fits certain styles perfectly.' },
              { q: 'Can I use with brushed nickel?', a: 'Possible but not ideal. Bronze glass looks best with bronze/gold hardware.' }
            ]
          }
        },
        hardware: {
          polishedChrome: {
            badge: 'Classic',
            title: 'Polished Chrome',
            subtitle: 'Mirror-bright traditional finish',
            overview: 'Mirror-polished chrome finish - the timeless classic. Bright, reflective surface matches most bathroom fixtures. Most popular hardware choice for frameless showers.',
            pros: [
              'Most versatile - matches everything',
              'Classic, never out of style',
              'Easy to find matching accessories',
              'Bright, clean appearance',
              'Standard option - no extra cost'
            ],
            cons: [
              'Shows water spots and fingerprints',
              'Requires regular wiping/cleaning',
              'Very common - less unique'
            ],
            pricing: {
              label: 'Standard Finish',
              range: 'Included',
              note: 'Polished chrome is our standard hardware finish at no additional cost.'
            },
            maintenance: 'Wipe with soft cloth after use to prevent water spots. Clean with glass cleaner. Very easy to maintain.',
            faqs: [
              { q: 'Will it match my faucets?', a: 'Almost certainly! Polished chrome is the universal standard.' },
              { q: 'Does it tarnish?', a: 'No - quality chrome is very durable and corrosion resistant.' }
            ]
          },
          brushedNickel: {
            badge: 'Most Popular',
            title: 'Brushed Nickel',
            subtitle: 'Satin pewter finish - low maintenance favorite',
            overview: 'Satin brushed finish with warm pewter tone. Hides fingerprints and water marks better than polished finishes. Most popular premium upgrade choice.',
            pros: [
              'Hides fingerprints and water spots',
              'Low maintenance finish',
              'Warm, sophisticated look',
              'Matches most modern fixtures',
              'Versatile style - works with any decor'
            ],
            cons: [
              'Slight premium vs. chrome',
              'Can vary between manufacturers',
              'Not as bright/reflective as polished'
            ],
            pricing: {
              label: 'Standard Finish',
              range: 'Included',
              note: 'Brushed nickel is included as a standard finish option - no additional cost.'
            },
            maintenance: 'Very low maintenance! Wipe occasionally with damp cloth. Doesn\'t show spots like polished finishes.',
            faqs: [
              { q: 'Better than chrome?', a: 'Not "better" but lower maintenance. Personal preference!' },
              { q: 'Matches stainless steel?', a: 'Yes! Brushed nickel coordinates beautifully with stainless fixtures.' }
            ]
          },
          matteBlack: {
            badge: 'Trending',
            title: 'Matte Black',
            subtitle: 'Modern flat black powder coat finish',
            overview: 'Flat black powder coat finish - the hottest trend in bathroom design. Bold, dramatic statement. Perfect for modern, industrial, and contemporary bathrooms.',
            pros: [
              'Stunning modern statement',
              'Hides water spots very well',
              'On-trend contemporary look',
              'Dramatic visual impact',
              'Works with black fixtures/tile'
            ],
            cons: [
              'Premium price upgrade',
              'Very bold - may not suit all styles',
              'Shows white soap residue',
              'May go out of style eventually'
            ],
            pricing: {
              label: 'Upgrade Cost',
              range: '+$100 - $250',
              note: 'Premium powder coat finish. Worth it for modern bathrooms with black accents.'
            },
            maintenance: 'Water spots don\'t show! White soap residue visible - use clear soaps. Wipe with microfiber cloth.',
            faqs: [
              { q: 'Is matte black a fad?', a: 'It\'s trending now but black is classic. Won\'t look dated in quality bathrooms.' },
              { q: 'Does it scratch easily?', a: 'Quality powder coat is very durable. Avoid abrasive cleaners.' }
            ]
          },
          oilRubbedBronze: {
            badge: 'Traditional',
            title: 'Oil Rubbed Bronze',
            subtitle: 'Living finish with copper highlights',
            overview: 'Dark bronze with copper highlights - a living finish that develops character over time. Perfect for traditional, Mediterranean, and transitional bathrooms.',
            pros: [
              'Rich, warm traditional look',
              'Living finish develops patina',
              'Perfect with bronze fixtures',
              'Hides water spots well',
              'Classic traditional choice'
            ],
            cons: [
              'Premium price point',
              'Finish changes over time',
              'Only works with certain styles',
              'Not suitable for modern bathrooms'
            ],
            pricing: {
              label: 'Upgrade Cost',
              range: '+$125 - $300',
              note: 'Premium traditional finish. Best paired with ORB plumbing fixtures.'
            },
            maintenance: 'Let it patina naturally! Don\'t over-clean. Wipe with soft damp cloth only. Avoid harsh cleaners.',
            faqs: [
              { q: 'Will the finish wear off?', a: 'It develops a living patina - this is normal and desired!' },
              { q: 'Can I stop the patina?', a: 'Yes, with regular waxing. But patina is part of the authentic ORB look.' }
            ]
          },
          satinBrass: {
            badge: 'Elegant',
            title: 'Satin Brass',
            subtitle: 'Brushed gold with warm undertones',
            overview: 'Brushed gold finish with warm, elegant appearance. Transitional style that works with both traditional and modern. Growing in popularity.',
            pros: [
              'Elegant, sophisticated look',
              'Warm gold tone adds luxury',
              'Transitional - works with many styles',
              'Coordinates with gold plumbing',
              'Less common than chrome/nickel'
            ],
            cons: [
              'Premium upgrade cost',
              'Must match other fixtures',
              'Can look dated if not done right',
              'Not suitable for all color schemes'
            ],
            pricing: {
              label: 'Upgrade Cost',
              range: '+$150 - $350',
              note: 'Premium brass finish. Best in bathrooms with warm gold/brass fixtures throughout.'
            },
            maintenance: 'Low maintenance satin finish. Wipe with soft cloth. Avoid abrasive cleaners that may scratch.',
            faqs: [
              { q: 'Is brass coming back?', a: 'Yes! Warm metals are trending. Choose quality finishes that won\'t look dated.' },
              { q: 'Match with what fixtures?', a: 'Pairs with champagne bronze, brass, or warm gold plumbing fixtures.' }
            ]
          },
          brushedGold: {
            badge: 'Luxury',
            title: 'Brushed Gold',
            subtitle: 'Premium brushed gold finish',
            overview: 'True brushed gold finish - the ultimate luxury statement. For high-end bathrooms where only the finest will do. Makes a bold, luxurious impression.',
            pros: [
              'Ultimate luxury appearance',
              'Stunning visual impact',
              'Perfect for high-end renovations',
              'Coordinates with gold fixtures',
              'Unique, distinctive look'
            ],
            cons: [
              'Highest price point',
              'Must coordinate with other finishes',
              'Very bold choice',
              'Requires committed design vision'
            ],
            pricing: {
              label: 'Upgrade Cost',
              range: '+$175 - $400',
              note: 'Premium luxury finish for high-end bathrooms. Worth the investment in luxury renovations.'
            },
            maintenance: 'Premium finish requires gentle care. Wipe with soft microfiber. Use pH-neutral cleaners only.',
            faqs: [
              { q: 'Real gold?', a: 'High-quality PVD coating in gold tone - extremely durable and long-lasting.' },
              { q: 'Worth the cost?', a: 'For luxury bathrooms with gold fixtures throughout - absolutely yes!' }
            ]
          }
        },
        option: {
          armorCoating: {
            badge: 'Popular Upgrade',
            title: 'Armor Protective Coating',
            subtitle: 'Easy-clean nanotechnology coating',
            overview: 'Revolutionary protective coating creates an invisible barrier that repels water, soap scum, and mineral deposits. Reduces cleaning time by 80% and keeps your glass crystal clear with minimal effort. Like a shield for your shower glass.',
            pros: [
              'Drastically reduces cleaning time (80% less effort)',
              'Water beads up and runs off - prevents water spots',
              'Soap scum wipes away with just water',
              'Protects glass from mineral buildup and etching',
              'Maintains like-new appearance for years',
              'Eco-friendly - reduces need for harsh chemicals'
            ],
            cons: [
              'Additional upfront cost',
              'Needs reapplication every 3-5 years',
              'Not a substitute for all cleaning',
              'Results vary with water hardness'
            ],
            pricing: {
              label: 'One-Time Application',
              range: '+$200',
              note: 'Applied during installation. Lasts 3-5 years with normal use. Reapplication available for $150.'
            },
            maintenance: 'Simply squeegee after each use. Weekly wipe-down with water only. Avoid abrasive cleaners that can damage coating. Clean with pH-neutral solutions only.',
            faqs: [
              { q: 'How long does it last?', a: '3-5 years with proper care. Avoid abrasive cleaners and it will last even longer.' },
              { q: 'Can I add it later?', a: 'Yes, but best applied during installation for even coverage. Post-installation available for $250.' },
              { q: 'Does it really work?', a: 'Absolutely! Our customers rave about how much easier cleaning becomes. Night and day difference.' }
            ]
          },
          steamShower: {
            badge: 'Luxury Upgrade',
            title: 'Steam Shower Ready',
            subtitle: 'Extended panels for steam containment',
            overview: 'Extended glass panels reach ceiling or 8ft+ height to contain steam for a luxurious spa experience. Transforms your shower into a personal steam room. Requires steam generator (sold separately) but we provide the perfect enclosure.',
            pros: [
              'Creates private spa experience at home',
              'Extended panels reach ceiling for full containment',
              'Increases home resale value significantly',
              'Health benefits: opens pores, relieves stress',
              'Great for sore muscles and respiratory health',
              'Adds luxury statement to bathroom'
            ],
            cons: [
              'Requires steam generator purchase ($800-2000)',
              'Needs dedicated electrical circuit',
              'Extended glass panels cost more',
              'Not suitable for all ceiling heights',
              'Requires waterproof ceiling materials'
            ],
            pricing: {
              label: 'Panel Extension',
              range: '+$300 - $600',
              note: 'Glass panels extended to ceiling height. Does NOT include steam generator - sold separately. Professional installation required.'
            },
            maintenance: 'Same as standard shower. Squeegee after steam sessions. Monthly deep clean to prevent mineral buildup. Descale steam generator quarterly.',
            faqs: [
              { q: 'What else do I need?', a: 'Steam generator ($800-2000), dedicated electrical circuit, and waterproof ceiling. We can refer qualified installers.' },
              { q: 'How tall are the panels?', a: 'Typically 96" (8 feet) or ceiling height. We custom measure to ensure perfect steam containment.' },
              { q: 'Is it worth it?', a: 'If you use steam regularly - absolutely! Adds luxury and increases home value by $5000-10,000.' }
            ]
          },
          gridFinish: {
            badge: 'Modern Style',
            title: 'Black Grid Frame',
            subtitle: 'Industrial modern grid pattern overlay',
            overview: 'Bold black grid pattern overlay creates stunning industrial-modern aesthetic. Thin metal strips create window-pane effect on your glass. Perfect for contemporary, farmhouse, or industrial style bathrooms. Major design statement.',
            pros: [
              'Dramatic modern industrial look',
              'Trending in new construction',
              'Hides minor water spots between grids',
              'Creates visual interest and depth',
              'Complements modern black fixtures',
              'Unique, custom appearance'
            ],
            cons: [
              'Very bold - not for traditional styles',
              'Grid strips require cleaning',
              'May go out of style eventually',
              'Not suitable for all bathroom designs',
              'Reduces full view of tile'
            ],
            pricing: {
              label: 'Grid Application',
              range: '+$200 - $300',
              note: 'Powder-coated aluminum grid strips. Typically 8-12 inch spacing. Custom patterns available for additional cost.'
            },
            maintenance: 'Clean grid strips during regular glass cleaning. Use soft cloth to avoid scratching powder coat. Standard glass cleaner safe for black finish.',
            faqs: [
              { q: 'What size are the grids?', a: 'Typically 8-12 inch squares. We can customize spacing based on your door size and preference.' },
              { q: 'Can I get other colors?', a: 'Black is standard and most popular. Other powder-coat colors available for additional $100.' },
              { q: 'Is this trendy or timeless?', a: 'Trending now but black framing is fairly timeless. Complements modern and industrial styles well.' }
            ]
          }
        }
      };

      return database[type]?.[id] || null;
    }

    // ============================================
    // CONFIG EXPORT FOR WIZARD
    // ============================================

    window.sdpGetCurrentConfig = function() {
      const layoutData = LAYOUTS.find(l => l.id === state.layout);
      const glassData = GLASS.find(g => g.id === state.glass);
      const hardwareData = HARDWARE.find(h => h.id === state.hardware);
      const handleData = HANDLES.find(h => h.id === state.handle);

      return {
        layout: state.layout,
        layoutName: layoutData ? layoutData.name : state.layout,
        glass: state.glass,
        glassName: glassData ? glassData.name : state.glass,
        hardware: state.hardware,
        hardwareName: hardwareData ? hardwareData.name : state.hardware,
        handle: state.handle,
        handleName: handleData ? handleData.name : state.handle,
        grid: state.grid,
        walls: state.walls
      };
    };

    // ============================================
    // INIT
    // ============================================

    // Removed window.onload - using WordPress integration below

    // ============================================
    // LEARN MORE - CHATBOT INTEGRATION
    // ============================================

    // Wire up Learn More links to open chat with question
    document.addEventListener('click', function(e) {
      const learnMore = e.target.closest('.sdp-tooltip-learn-more');
      if (learnMore) {
        e.preventDefault();
        e.stopPropagation();
        const question = learnMore.getAttribute('data-question');
        if (question && window.sdpOpenChatWithQuestion) {
          window.sdpOpenChatWithQuestion(question);
        }
      }
    });

    // ============================================
    // INFO MODAL SYSTEM - Slide-out educational panels
    // ============================================

    // Create modal structure
    function createInfoModal() {
      console.log('Creating info modal...');
      const modal = document.createElement('div');
      modal.id = 'sdp-info-modal';
      modal.className = 'sdp-info-modal';
      modal.innerHTML = `
        <div class="sdp-info-overlay"></div>
        <div class="sdp-info-panel">
          <button class="sdp-info-close">&times;</button>
          <div class="sdp-info-content"></div>
        </div>
      `;
      document.body.appendChild(modal);
      console.log('Modal appended to body');

      // Close handlers
      modal.querySelector('.sdp-info-close').onclick = closeInfoModal;
      modal.querySelector('.sdp-info-overlay').onclick = closeInfoModal;

      console.log('Modal created successfully:', modal);
      return modal;
    }

    function openInfoModal(type, id) {
      console.log('openInfoModal called:', type, id);

      let modal = document.getElementById('sdp-info-modal');
      if (!modal) {
        console.log('Creating new modal');
        modal = createInfoModal();
      }

      const content = modal.querySelector('.sdp-info-content');
      const htmlContent = getInfoContent(type, id);
      console.log('Content generated:', htmlContent ? 'success' : 'failed');
      content.innerHTML = htmlContent;

      console.log('Adding active class to modal');
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function closeInfoModal() {
      const modal = document.getElementById('sdp-info-modal');
      if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
      }
    }

    // Click handlers for info icons - using event delegation on document
    console.log('=== REGISTERING INFO ICON CLICK HANDLER ===');
    $(document).on('click', '.sdp-info-icon', function(e) {
      e.stopPropagation();
      e.preventDefault();

      const icon = this;
      const type = icon.dataset.type;
      const id = icon.dataset.id;

      console.log('=== INFO ICON CLICKED ===');
      console.log('Type:', type);
      console.log('ID:', id);
      console.log('Icon element:', icon);

      if (type && id) {
        console.log('Opening modal...');
        openInfoModal(type, id);
      } else {
        console.error('Info icon missing data attributes:', icon);
      }
    });
    console.log('=== CLICK HANDLER REGISTERED ===');

    // Test: Add a window function to manually test modal
    window.testModal = function() {
      console.log('Manual test - opening modal for inline layout');
      openInfoModal('layout', 'inline');
    };
    console.log('=== window.testModal() AVAILABLE ===');

    // WordPress Integration - Init when modal opens (not on page load)
    let initialized = false;

    window.sdpInitDesigner = function() {
        if (initialized) {
            return;
        }
        initialized = true;

        const viewport = document.getElementById('sdp-viewport');
        if (viewport) {
            // Wait for modal to be fully visible and sized
            setTimeout(() => {
                init();
                setupUI();
                addResetHandler();
            }, 500);
        } else {
            console.error('Viewport element #sdp-viewport not found');
        }
    };

})(typeof jQuery !== 'undefined' ? jQuery : function() {});

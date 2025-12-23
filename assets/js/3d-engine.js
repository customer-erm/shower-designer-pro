    // ============================================
    // DATA
    // ============================================

    const LAYOUTS = [
      { id: 'inline', name: 'Single Door', desc: 'Alcove', price: 950, type: 'alcove' },
      { id: 'doorPanel', name: 'Door + Panel', desc: 'Wide Opening', price: 1250, type: 'alcove' },
      { id: 'corner', name: '90° Corner', desc: 'L-Shape', price: 1450, type: 'corner' },
      { id: 'cornerDouble', name: '90° Hinge', desc: 'Center Open', price: 1650, type: 'corner' },
      { id: 'neoAngle', name: 'Neo Angle', desc: 'Diamond', price: 1650, type: 'corner' },
      { id: 'walkIn', name: 'Walk-In', desc: 'Open Entry', price: 850, type: 'corner' },
      { id: 'slider', name: 'Barn Door', desc: 'Sliding', price: 1550, type: 'alcove' },
      { id: 'curved', name: 'Curved', desc: 'Radius', price: 2200, type: 'corner' },
    ];

    // Use backend data if available (managed via WordPress admin)
    const HARDWARE = window.sdpConfig && window.sdpConfig.hardware ? window.sdpConfig.hardware : [
      { id: 'chrome', name: 'Polished Chrome', color: '#a8a8a8', metal: 0.9, rough: 0.1, price: 0 },
      { id: 'nickel', name: 'Brushed Nickel', color: '#8a8a7e', metal: 0.7, rough: 0.4, price: 75 },
      { id: 'black', name: 'Matte Black', color: '#0a0a0a', metal: 0.0, rough: 0.9, price: 100 },
      { id: 'brass', name: 'Satin Brass', color: '#a89030', metal: 0.6, rough: 0.35, price: 150 },
      { id: 'gold', name: 'Polished Gold', color: '#c9a227', metal: 0.8, rough: 0.15, price: 200 },
    ];

    const GLASS = window.sdpConfig && window.sdpConfig.glass ? window.sdpConfig.glass : [
      { id: 'clear', name: 'Clear', color: 0xffffff, trans: 0.5, rough: 0.0, opacity: 0.5, price: 0 },
      { id: 'lowIron', name: 'Starphire', color: 0xf8fcff, trans: 0.6, rough: 0.0, opacity: 0.45, price: 150 },
      { id: 'frosted', name: 'Frosted', color: 0xdce8f0, trans: 0.0, rough: 1.0, opacity: 0.95, price: 100 },
      { id: 'gray', name: 'Gray Tint', color: 0x3a4a5a, trans: 0.4, rough: 0.0, opacity: 0.6, price: 75 },
      { id: 'bronze', name: 'Bronze', color: 0x6a5035, trans: 0.4, rough: 0.0, opacity: 0.6, price: 75 },
    ];

    const HANDLES = window.sdpConfig && window.sdpConfig.handles ? window.sdpConfig.handles : [
      { id: 'ladder', name: 'Ladder Pull', price: 0 },
      { id: 'cPull', name: 'C-Pull', price: 25 },
      { id: 'knob', name: 'Round Knob', price: 0 },
      { id: 'towelBar', name: 'Towel Bar', price: 50 },
    ];

    const WALLS = [
      { id: 'wireframe', name: 'Wireframe' },
      { id: 'whiteTile', name: 'White Tile' },
      { id: 'darkTile', name: 'Dark Tile' },
    ];

    let state = {
      layout: 'corner',
      hardware: 'chrome',
      glass: 'clear',
      handle: 'ladder',
      grid: false,
      walls: 'wireframe'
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

      // Enhanced glass material with shine and caustic-like effect
      const isFrosted = gl.id === 'frosted';
      mats.glass = new THREE.MeshPhysicalMaterial({
        color: gl.color,
        transmission: isFrosted ? 0.0 : gl.trans,
        roughness: gl.rough,
        thickness: isFrosted ? 5.0 : 1.2,
        ior: isFrosted ? 1.4 : 1.52,
        transparent: true,
        opacity: gl.opacity,
        side: THREE.DoubleSide,
        envMapIntensity: isFrosted ? 0.2 : 1.0,
        clearcoat: isFrosted ? 0.0 : 0.8,
        clearcoatRoughness: isFrosted ? 1.0 : 0.1,
        attenuationColor: isFrosted ? new THREE.Color(0xc8d8e8) : new THREE.Color(0xffffff),
        attenuationDistance: isFrosted ? 0.05 : 2.0,
        reflectivity: isFrosted ? 0.2 : 0.8,
        specularIntensity: isFrosted ? 0.1 : 1.0,
        specularColor: new THREE.Color(0xffffff),
      });

      // Hardware material - accurate colors, reduced env map influence
      mats.hardware = new THREE.MeshStandardMaterial({
        color: hw.color,
        metalness: hw.metal,
        roughness: hw.rough,
        envMapIntensity: 0.3,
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

      // Update glass
      mats.glass.color.set(gl.color);
      mats.glass.transmission = isFrosted ? 0.0 : gl.trans;
      mats.glass.roughness = gl.rough;
      mats.glass.opacity = gl.opacity;
      mats.glass.thickness = isFrosted ? 5.0 : 1.2;
      mats.glass.ior = isFrosted ? 1.4 : 1.52;
      mats.glass.envMapIntensity = isFrosted ? 0.2 : 1.0;
      mats.glass.clearcoat = isFrosted ? 0.0 : 0.8;
      mats.glass.clearcoatRoughness = isFrosted ? 1.0 : 0.1;
      mats.glass.attenuationDistance = isFrosted ? 0.05 : 2.0;
      mats.glass.reflectivity = isFrosted ? 0.2 : 0.8;
      mats.glass.specularIntensity = isFrosted ? 0.1 : 1.0;

      // Update hardware
      mats.hardware.color.set(hw.color);
      mats.hardware.metalness = hw.metal;
      mats.hardware.roughness = hw.rough;
      mats.hardware.envMapIntensity = 0.3;

      // Grid stays black - no update needed
    }

    function init() {
      const container = document.getElementById('viewport');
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

      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;
      controls.minDistance = 2;
      controls.maxDistance = 8;
      controls.target.set(0, 1, 0);
      controls.maxPolarAngle = Math.PI / 2 + 0.1;

      // Create neutral environment map for reflections (no blue tint)
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x303030);
      
      // Neutral white lights for environment - reduced intensity
      const envLight1 = new THREE.RectAreaLight(0xffffff, 1.5, 10, 10);
      envLight1.position.set(0, 5, 5);
      envLight1.lookAt(0, 0, 0);
      envScene.add(envLight1);
      
      const envLight2 = new THREE.RectAreaLight(0xffffff, 1.0, 10, 10);
      envLight2.position.set(-5, 3, -3);
      envLight2.lookAt(0, 0, 0);
      envScene.add(envLight2);
      
      const envMap = pmremGenerator.fromScene(envScene).texture;
      scene.environment = envMap;

      // Lighting - reduced to prevent washout
      scene.add(new THREE.AmbientLight(0xffffff, 0.25));

      // Main key light - reduced
      const sun = new THREE.DirectionalLight(0xffffff, 0.8);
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

      // Neutral fill light - reduced
      const fill = new THREE.DirectionalLight(0xffffff, 0.2);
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

      (function animate() {
        requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
      })();

      build();
    }

    window.resetView = () => {
      controls.reset();
      camera.position.set(3.5, 2.5, 3.5);
      controls.target.set(0, 1, 0);
    };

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
      const tileMat = state.walls === 'whiteTile' ? mats.whiteTile : mats.darkTile;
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
        const barDistance = 0.06; // Moved further from glass (was 0.04)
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

          // Support arm (connects plate to bar) - length calculated to reach from plate to bar
          const armStart = plateThickness;
          const armEnd = barDistance;
          const armLength = armEnd - armStart;

          const supportArm = new THREE.Mesh(
            new THREE.CylinderGeometry(armRadius, armRadius, armLength, 12),
            mats.hardware
          );
          supportArm.rotation.x = Math.PI / 2;
          // Position at midpoint between plate and bar
          supportArm.position.set(xPos, 0, armStart + (armLength / 2));
          group.add(supportArm);

          // End cap/ring where arm meets bar (creates visual connection)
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
      buildHandle(W/2 - 0.1, CY, D/2 - 0.04);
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
      buildHandle(doorX + doorW/2 - 0.1, CY, D/2 - 0.04);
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
      buildHandle(-W + 0.12, CY, 0.02);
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

      buildHandle(slideX + slideW/2 - 0.12, CY, D/2);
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

      document.getElementById('priceDisplay').textContent = `$${calcPrice().toLocaleString()}`;
      document.getElementById('configText').textContent = `${layout.name} • ${hw.name} • ${glass.name}`;
      document.getElementById('hwName').textContent = hw.name;

      // Grid section visibility
      document.getElementById('gridSection').style.display = state.layout === 'curved' ? 'none' : 'block';
    }

    function setupUI() {
      // Layouts
      const layoutGrid = document.getElementById('layoutGrid');
      layoutGrid.innerHTML = '';
      LAYOUTS.forEach(l => {
        const btn = document.createElement('button');
        btn.className = `layout-btn ${state.layout === l.id ? 'active' : ''}`;
        btn.innerHTML = `
          <div class="text-sm font-semibold text-slate-800">${l.name}</div>
          <div class="text-xs text-slate-500 mt-1">${l.desc}</div>
          <div class="text-xs font-medium text-blue-600 mt-2">From $${l.price}</div>
        `;
        btn.onclick = () => {
          state.layout = l.id;
          if (l.id === 'curved') {
            state.grid = false;
            if (state.handle === 'towelBar') state.handle = 'ladder';
          }
          setupUI();
          build();
        };
        layoutGrid.appendChild(btn);
      });

      // Hardware
      const hwSwatches = document.getElementById('hwSwatches');
      hwSwatches.innerHTML = '';
      HARDWARE.forEach(h => {
        const swatch = document.createElement('div');
        swatch.className = `swatch ${state.hardware === h.id ? 'active' : ''}`;
        swatch.style.backgroundColor = h.color;
        swatch.title = h.name;
        swatch.onclick = () => { state.hardware = h.id; setupUI(); build(); };
        hwSwatches.appendChild(swatch);
      });

      // Handles
      const handleGrid = document.getElementById('handleGrid');
      handleGrid.innerHTML = '';
      const handles = state.layout === 'curved' ? HANDLES.filter(h => h.id !== 'towelBar') : HANDLES;
      handles.forEach(h => {
        const btn = document.createElement('button');
        btn.className = `option-btn ${state.handle === h.id ? 'active' : ''}`;
        btn.textContent = h.name;
        btn.onclick = () => { state.handle = h.id; setupUI(); build(); };
        handleGrid.appendChild(btn);
      });

      // Glass
      const glassGrid = document.getElementById('glassGrid');
      glassGrid.innerHTML = '';
      GLASS.forEach(g => {
        const btn = document.createElement('button');
        btn.className = `option-btn ${state.glass === g.id ? 'active' : ''}`;
        btn.textContent = g.name;
        btn.onclick = () => { state.glass = g.id; setupUI(); build(); };
        glassGrid.appendChild(btn);
      });

      // Grid buttons
      document.getElementById('gridOff').className = `option-btn flex-1 ${!state.grid ? 'active' : ''}`;
      document.getElementById('gridOn').className = `option-btn flex-1 ${state.grid ? 'active' : ''}`;
      document.getElementById('gridOff').onclick = () => { state.grid = false; build(); setupUI(); };
      document.getElementById('gridOn').onclick = () => { state.grid = true; build(); setupUI(); };

      // Wall style buttons
      const wallGrid = document.getElementById('wallGrid');
      wallGrid.innerHTML = '';
      WALLS.forEach(w => {
        const btn = document.createElement('button');
        btn.className = `option-btn flex-1 ${state.walls === w.id ? 'active' : ''}`;
        btn.textContent = w.name;
        btn.onclick = () => { state.walls = w.id; setupUI(); build(); };
        wallGrid.appendChild(btn);
      });

      updateUI();
    }

    // ============================================
    // INIT
    // ============================================

    window.onload = () => {
      init();
      setupUI();
    };

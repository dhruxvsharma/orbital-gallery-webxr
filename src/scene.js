import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { EXPLORER_DATA, OBJECTS, OBJECT_KEYS, PLANET_KEYS } from './data.js';

export class MuseumScene {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.objects = new Map();
    this.pedestals = new Map();
    this.activeKeys = [];
    this.pointer = new THREE.Vector2();
    this.raycaster = new THREE.Raycaster();
    this.clock = new THREE.Clock();
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    this.focusedKey = 'earth';
    this.inspectedKey = null;
    this.pointerState = null;
    this.lastTap = { key: null, time: 0, timer: null };
    this.explorer = {
      active: false,
      overview: false,
      lens: 'natural',
      timeScale: 0.28,
      angles: new Map(),
      overlays: { orbits: true, labels: false, moons: false, distances: false },
      distanceOrigin: 'earth',
      distanceTarget: 'sun',
    };
    this.eclipse = { active: false, type: null, progress: 0 };
    this.orbitGuides = new Map();
    this.bodyLabels = new Map();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x02050d);
    this.scene.fog = new THREE.FogExp2(0x030714, 0.032);
    this.camera = new THREE.PerspectiveCamera(46, 1, 0.1, 160);
    this.camera.position.set(0, 3.1, 9.8);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.xr.enabled = true;
    this.composer = new EffectComposer(this.renderer);
    this.composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.1, 0.64, 0.96);
    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.bloomPass);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.set(0, 1.45, 0);
    this.controls.enableDamping = true;
    this.controls.enablePan = false;
    this.controls.minDistance = 7;
    this.controls.maxDistance = 13;
    this.controls.minPolarAngle = Math.PI * 0.28;
    this.controls.maxPolarAngle = Math.PI * 0.6;
    this.controls.minAzimuthAngle = -0.45;
    this.controls.maxAzimuthAngle = 0.45;

    this.buildEnvironment();
    this.bindEvents();
    this.resize();
  }

  buildEnvironment() {
    this.hemisphereLight = new THREE.HemisphereLight(0x9bc8ff, 0x050713, 1.55);
    this.scene.add(this.hemisphereLight);
    const keyLight = new THREE.DirectionalLight(0xffdfb0, 4);
    keyLight.position.set(1, 7, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight = keyLight;
    this.scene.add(keyLight);
    const blue = new THREE.PointLight(0x397dff, 42, 20, 2);
    blue.position.set(-5, 3, 1);
    const violet = new THREE.PointLight(0x9b5cff, 32, 18, 2);
    violet.position.set(5, 4, -1);
    this.blueLight = blue;
    this.violetLight = violet;
    this.eclipseSunLight = new THREE.PointLight(0xffb74f, 0, 26, 1.45);
    this.eclipseRimLight = new THREE.PointLight(0x6eb6ff, 0, 14, 1.8);
    this.eclipseRimLight.position.set(1.8, 4.4, 7.2);
    this.scene.add(blue, violet, this.eclipseSunLight, this.eclipseRimLight);

    this.museumEnvironment = new THREE.Group();
    this.museumEnvironment.name = 'museum-environment';
    this.deepSpaceEnvironment = new THREE.Group();
    this.deepSpaceEnvironment.name = 'deep-space-environment';
    this.deepSpaceEnvironment.visible = false;
    this.scene.add(this.museumEnvironment, this.deepSpaceEnvironment);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(13, 96),
      new THREE.MeshPhysicalMaterial({ color: 0x07101f, roughness: 0.2, metalness: 0.65, clearcoat: 0.8 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.museumEnvironment.add(floor);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(5.9, 0.026, 10, 128),
      new THREE.MeshBasicMaterial({ color: 0xf2c078, toneMapped: false }),
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.22;
    this.museumEnvironment.add(ring);
    this.addArchitecture(this.museumEnvironment);
    this.addStarfield();
    this.addDeepSpaceBackdrop();
    this.addOrbitGuides();
    this.addMeasurementOverlay();
    this.addEclipseLaboratory();
  }

  addEclipseLaboratory() {
    const group = new THREE.Group();
    group.name = 'eclipse-laboratory';
    group.visible = false;
    const penumbra = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 0.42, 1, 48, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x6d89b8, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }),
    );
    const umbra = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.045, 1, 48, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x111827, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    );
    const shadowSpot = new THREE.Mesh(
      new THREE.CircleGeometry(0.42, 64),
      new THREE.MeshBasicMaterial({ color: 0x01030a, transparent: true, opacity: 0.72, depthWrite: false, toneMapped: false }),
    );
    const penumbraSpot = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.82, 64),
      new THREE.MeshBasicMaterial({ color: 0x263752, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    );
    const corona = new THREE.Mesh(
      new THREE.RingGeometry(0.48, 0.72, 96),
      new THREE.MeshBasicMaterial({ color: 0xffe4a8, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }),
    );
    const redGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 48, 32),
      new THREE.MeshBasicMaterial({ color: 0xd65b3f, transparent: true, opacity: 0, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, toneMapped: false }),
    );
    const sunGlowInner = new THREE.Sprite(new THREE.SpriteMaterial({
      map: createRadialGlowTexture('rgba(255,250,224,1)', 'rgba(255,184,74,.44)', 'rgba(255,135,38,0)'),
      color: 0xffe1a0, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    }));
    const sunGlowOuter = new THREE.Sprite(new THREE.SpriteMaterial({
      map: createRadialGlowTexture('rgba(255,233,173,.78)', 'rgba(255,154,48,.16)', 'rgba(255,120,20,0)'),
      color: 0xffaa45, transparent: true, opacity: 0.62, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    }));
    sunGlowInner.scale.setScalar(4.4);
    sunGlowOuter.scale.setScalar(8.2);
    sunGlowInner.renderOrder = -3;
    sunGlowOuter.renderOrder = -4;

    const earthShade = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), createTerminatorMaterial(0.78));
    const moonShade = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), createTerminatorMaterial(0.84));
    earthShade.renderOrder = 8;
    moonShade.renderOrder = 8;
    const earthAtmosphere = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), createAtmosphereMaterial());
    earthAtmosphere.renderOrder = 9;

    const dustCount = 460;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let index = 0; index < dustCount; index += 1) {
      const depth = THREE.MathUtils.randFloatSpread(18);
      dustPositions[index * 3] = THREE.MathUtils.randFloatSpread(19) + depth * 0.22;
      dustPositions[index * 3 + 1] = THREE.MathUtils.randFloatSpread(9) + 2.2;
      dustPositions[index * 3 + 2] = depth;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const depthDust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({
      color: 0xffd18a, size: 0.032, sizeAttenuation: true, transparent: true, opacity: 0.42,
      depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    }));
    const trackGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-0.7, 2.85, 1.1),
      new THREE.Vector3(-0.7, 1.6, 1.1),
      new THREE.Vector3(-0.7, 0.35, 1.1),
    ]);
    const moonTrack = new THREE.Line(trackGeometry, new THREE.LineDashedMaterial({ color: 0x73c7ff, dashSize: 0.12, gapSize: 0.09, transparent: true, opacity: 0.48, toneMapped: false }));
    moonTrack.computeLineDistances();
    group.add(
      depthDust, sunGlowOuter, sunGlowInner, penumbra, umbra, shadowSpot, penumbraSpot,
      corona, redGlow, earthShade, moonShade, earthAtmosphere, moonTrack,
    );
    this.eclipseVisuals = {
      group, penumbra, umbra, shadowSpot, penumbraSpot, corona, redGlow, moonTrack,
      sunGlowInner, sunGlowOuter, earthShade, moonShade, earthAtmosphere, depthDust,
    };
    this.scene.add(group);
  }

  addOrbitGuides() {
    PLANET_KEYS.forEach((key) => {
      const radius = EXPLORER_DATA[key].orbitRadius;
      const guide = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.008, 6, 160),
        new THREE.MeshBasicMaterial({ color: 0x315fba, transparent: true, opacity: 0.18, toneMapped: false }),
      );
      guide.rotation.x = Math.PI / 2;
      guide.position.y = 0.34;
      guide.visible = false;
      this.orbitGuides.set(key, guide);
      this.deepSpaceEnvironment.add(guide);
    });
  }

  addArchitecture(parent = this.scene) {
    const material = new THREE.MeshStandardMaterial({ color: 0x07101b, metalness: 0.78, roughness: 0.24 });
    [-1, 1].forEach((side) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.35, 7, 0.55), material);
      pillar.position.set(side * 6.1, 3.25, -1.8);
      pillar.rotation.z = side * -0.13;
      parent.add(pillar);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 5.9, 0.58), new THREE.MeshBasicMaterial({ color: 0x315fba, toneMapped: false }));
      strip.position.set(side * 5.88, 3.35, -1.78);
      strip.rotation.z = side * -0.13;
      parent.add(strip);
    });
    const ceiling = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.12, 18, 96, Math.PI), material);
    ceiling.position.set(0, 5.6, -1.6);
    ceiling.rotation.z = Math.PI;
    parent.add(ceiling);
  }

  addStarfield() {
    const count = 1800;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const blue = new THREE.Color(0x78a9ff);
    const violet = new THREE.Color(0xc59cff);
    for (let i = 0; i < count; i += 1) {
      const radius = 18 + Math.random() * 38;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = Math.abs(radius * Math.cos(phi)) * 0.75 + 1;
      positions[i * 3 + 2] = -Math.abs(radius * Math.sin(phi) * Math.sin(theta)) - 2;
      const color = blue.clone().lerp(violet, Math.random());
      colors.set([color.r, color.g, color.b], i * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.stars = new THREE.Points(geometry, new THREE.PointsMaterial({ size: 0.055, vertexColors: true, transparent: true, opacity: 0.9 }));
    this.scene.add(this.stars);
  }

  addDeepSpaceBackdrop() {
    const geometry = new THREE.SphereGeometry(72, 48, 32);
    const material = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color(0x09142c) },
        middleColor: { value: new THREE.Color(0x120a2a) },
        bottomColor: { value: new THREE.Color(0x010207) },
      },
      vertexShader: 'varying vec3 vPosition; void main(){ vPosition = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec3 vPosition; uniform vec3 topColor; uniform vec3 middleColor; uniform vec3 bottomColor; void main(){ float h = normalize(vPosition).y * .5 + .5; vec3 color = mix(bottomColor, middleColor, smoothstep(.08,.5,h)); color = mix(color, topColor, smoothstep(.5,.94,h)); float band = exp(-pow((h-.52)*8.0,2.0)); color += vec3(.025,.018,.07)*band; gl_FragColor = vec4(color,1.0); }',
    });
    const sky = new THREE.Mesh(geometry, material);
    sky.name = 'deep-space-sky';
    this.deepSpaceEnvironment.add(sky);
  }

  addMeasurementOverlay() {
    const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const line = new THREE.Line(
      geometry,
      new THREE.LineDashedMaterial({ color: 0x73c7ff, dashSize: 0.22, gapSize: 0.12, transparent: true, opacity: 0.78, toneMapped: false }),
    );
    line.computeLineDistances();
    const start = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), new THREE.MeshBasicMaterial({ color: 0x73c7ff, toneMapped: false }));
    const end = start.clone();
    const label = this.makeTextSprite('', { width: 560, height: 118, fontSize: 34, accent: '#73c7ff' });
    label.scale.set(2.8, 0.59, 1);
    const group = new THREE.Group();
    group.name = 'distance-measurement';
    group.visible = false;
    group.add(line, start, end, label);
    this.measurement = { group, line, start, end, label, text: '' };
    this.deepSpaceEnvironment.add(group);
  }

  makeTextSprite(text, { width = 420, height = 100, fontSize = 30, accent = '#8fcfff' } = {}) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    sprite.userData.labelCanvas = canvas;
    sprite.userData.labelAccent = accent;
    sprite.userData.labelFontSize = fontSize;
    this.drawTextSprite(sprite, text);
    return sprite;
  }

  drawTextSprite(sprite, text) {
    const canvas = sprite.userData.labelCanvas;
    const context = canvas.getContext('2d');
    const accent = sprite.userData.labelAccent;
    const fontSize = sprite.userData.labelFontSize;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = 'rgba(2,7,18,.78)';
    context.strokeStyle = 'rgba(115,199,255,.42)';
    context.lineWidth = 2;
    roundRect(context, 2, 2, canvas.width - 4, canvas.height - 4, 18);
    context.fill();
    context.stroke();
    context.fillStyle = accent;
    context.font = `600 ${fontSize}px Inter, Arial, sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    const lines = String(text).split('\n');
    const lineHeight = fontSize * 1.15;
    const startY = canvas.height / 2 - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((line, index) => context.fillText(line, canvas.width / 2, startY + index * lineHeight));
    sprite.material.map.needsUpdate = true;
  }

  async loadAssets(onProgress) {
    const manager = new THREE.LoadingManager();
    manager.onProgress = (_url, loaded, total) => onProgress?.(loaded / total);
    const loader = new GLTFLoader(manager);
    const jobs = Object.entries(OBJECTS).map(async ([key, data]) => {
      try {
        const gltf = await loader.loadAsync(data.model);
        this.addObject(key, gltf.scene);
      } catch (error) {
        console.warn('Could not load ' + key + '; using fallback geometry.', error);
        this.addObject(key, this.createFallback(key));
      }
    });
    jobs.push(loader.loadAsync('/models/telescope.glb').then((gltf) => this.addTelescope(gltf.scene)).catch(() => {}));
    jobs.push(loader.loadAsync('/models/need-some-space.glb').then((gltf) => this.addGalaxyCloud(gltf.scene)).catch((error) => {
      console.warn('Galaxy point cloud could not be loaded; using the procedural deep-space background.', error);
    }));
    await Promise.all(jobs);
    this.setCollection(['sun', 'earth', 'mars', 'jupiter', 'saturn', 'neptune']);
    onProgress?.(1);
  }

  addObject(key, model) {
    const data = OBJECTS[key];
    const group = new THREE.Group();
    group.name = 'object-' + key;
    group.userData.objectKey = key;
    group.userData.targetPosition = new THREE.Vector3(0, 1.4, 0);
    group.userData.home = new THREE.Vector3(0, 1.4, 0);
    group.userData.targetScale = 1;
    group.userData.floatOffset = Math.random() * Math.PI * 2;
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    model.position.sub(center);
    model.scale.setScalar(data.displaySize / (Math.max(size.x, size.y, size.z) || 1));
    model.traverse((child) => {
      if (!child.isMesh) return;
      child.castShadow = true;
      child.receiveShadow = true;
      child.userData.objectKey = key;
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((material) => {
        if (!material) return;
        material.envMapIntensity = 1.05;
        material.needsUpdate = true;
      });
    });
    group.add(model);
    const hitRadius = Math.max(0.42, data.displaySize * 0.52);
    const hitArea = new THREE.Mesh(
      new THREE.SphereGeometry(hitRadius, 20, 14),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }),
    );
    hitArea.userData.objectKey = key;
    hitArea.name = 'hit-area-' + key;
    group.add(hitArea);
    const moonMarkers = new THREE.Group();
    moonMarkers.name = 'moon-markers-' + key;
    (EXPLORER_DATA[key]?.majorMoons ?? []).slice(0, 4).forEach((moonName, index) => {
      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(0.045 + index * 0.006, 16, 10),
        new THREE.MeshBasicMaterial({ color: index === 0 ? 0xeef6ff : 0x8ea9c8, toneMapped: false }),
      );
      const angle = (index / Math.max(1, Math.min(4, EXPLORER_DATA[key].majorMoons.length))) * Math.PI * 2;
      const radius = 0.62 + index * 0.13;
      marker.position.set(Math.cos(angle) * radius, Math.sin(angle * 1.7) * 0.15, Math.sin(angle) * radius);
      marker.userData.moonName = moonName;
      moonMarkers.add(marker);
    });
    moonMarkers.visible = false;
    group.userData.moonMarkers = moonMarkers;
    group.add(moonMarkers);
    if (key === 'saturn') group.rotation.x = 0.32;
    if (key === 'uranus') group.rotation.z = Math.PI * 0.47;
    this.objects.set(key, group);
    this.scene.add(group);
    const label = this.makeTextSprite(data.name, { width: 360, height: 88, fontSize: 30, accent: data.accent });
    label.name = 'label-' + key;
    label.scale.set(1.25, 0.31, 1);
    label.visible = false;
    this.bodyLabels.set(key, label);
    this.scene.add(label);
    this.createPedestal(key);
  }

  createPedestal(key) {
    const pedestal = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.64, 0.18, 40), new THREE.MeshStandardMaterial({ color: 0x0a1425, metalness: 0.9, roughness: 0.2 }));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.025, 10, 64), new THREE.MeshBasicMaterial({ color: OBJECTS[key].accent, toneMapped: false, transparent: true }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.11;
    pedestal.add(base, ring);
    pedestal.userData.base = base;
    pedestal.userData.ring = ring;
    this.pedestals.set(key, pedestal);
    this.scene.add(pedestal);
  }

  createFallback(key) {
    const data = OBJECTS[key];
    const group = new THREE.Group();
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.5, 64, 32), new THREE.MeshStandardMaterial({ color: data.accent, roughness: key === 'sun' ? 0.4 : 0.72, emissive: key === 'sun' ? data.accent : 0x000000, emissiveIntensity: key === 'sun' ? 1.5 : 0 }));
    group.add(sphere);
    if (key === 'saturn') {
      const rings = new THREE.Mesh(new THREE.RingGeometry(0.65, 1, 96), new THREE.MeshStandardMaterial({ color: 0xcbb88d, side: THREE.DoubleSide, transparent: true, opacity: 0.88 }));
      rings.rotation.x = Math.PI / 2.4;
      group.add(rings);
    }
    return group;
  }

  addTelescope(model) {
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    model.position.sub(center);
    model.scale.setScalar(2.4 / (Math.max(size.x, size.y, size.z) || 1));
    model.traverse((child) => { if (child.isMesh) child.castShadow = true; });
    const display = new THREE.Group();
    display.add(model);
    display.position.set(5.5, 1.15, -2.25);
    display.rotation.y = -0.55;
    this.telescopeDisplay = display;
    this.museumEnvironment.add(display);
  }

  addGalaxyCloud(model) {
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    model.position.sub(center);
    model.scale.setScalar(62 / (Math.max(size.x, size.y, size.z) || 1));
    model.rotation.set(-0.28, 0.35, -0.12);
    model.traverse((child) => {
      if (!child.isPoints) return;
      child.material.size = 0.085;
      child.material.sizeAttenuation = true;
      child.material.vertexColors = true;
      child.material.transparent = true;
      child.material.opacity = 0.72;
      child.material.blending = THREE.AdditiveBlending;
      child.material.depthWrite = false;
      child.material.toneMapped = false;
      child.material.needsUpdate = true;
    });
    model.name = 'supplied-galaxy-cloud';
    this.galaxyCloud = model;
    this.deepSpaceEnvironment.add(model);
  }

  layout(keys) {
    const positions = new Map();
    if (keys.length <= 6) {
      const centres = collisionSafeCentres(keys, 0.5);
      keys.forEach((key, index) => positions.set(key, new THREE.Vector3(centres[index], 1.32 + (index % 2) * 0.13, 0)));
    } else {
      keys.forEach((key, index) => {
        const row = index < 5 ? 0 : 1;
        const rowKeys = row === 0 ? keys.slice(0, 5) : keys.slice(5);
        const local = row === 0 ? index : index - 5;
        const centres = collisionSafeCentres(rowKeys, 0.46);
        positions.set(key, new THREE.Vector3(centres[local], row === 0 ? 1.18 : 2.8, row === 0 ? 0.35 : -2));
      });
    }
    return positions;
  }

  setMenuCollection(keys) {
    this.endEclipse();
    this.explorer.active = false;
    this.explorer.overview = false;
    this.setEnvironment('menu');
    this.closeInspection(false);
    this.activeKeys = keys.filter((key) => this.objects.has(key));
    this.controls.enabled = true;
    this.controls.minAzimuthAngle = -0.42;
    this.controls.maxAzimuthAngle = 0.42;
    this.controls.minDistance = 9;
    this.controls.maxDistance = 17;
    this.camera.position.set(0, 3.35, 13.2);
    this.controls.target.set(0, 1.75, 0);
    this.controls.update();
    this.orbitGuides.forEach((guide) => { guide.visible = false; });
    this.bodyLabels.forEach((label) => { label.visible = false; });
    if (this.measurement) this.measurement.group.visible = false;
    const centres = collisionSafeCentres(this.activeKeys, 0.62);
    this.objects.forEach((object, key) => {
      const active = this.activeKeys.includes(key);
      object.visible = active;
      const pedestal = this.pedestals.get(key);
      pedestal.visible = false;
      object.userData.moonMarkers.visible = false;
      if (!active) return;
      const index = this.activeKeys.indexOf(key);
      const x = centres[index];
      const y = 1.62 + Math.cos((index / Math.max(1, this.activeKeys.length - 1) - 0.5) * Math.PI) * 0.42;
      const z = -0.25 + Math.abs(x) * 0.035;
      object.userData.home.set(x, y, z);
      object.userData.targetPosition.copy(object.userData.home);
      object.userData.targetScale = key === 'sun' ? 0.92 : 0.96;
    });
    if (!this.activeKeys.includes(this.focusedKey)) this.focusObject(this.activeKeys[0]);
  }

  setCollection(keys, { offsetX = 0 } = {}) {
    this.endEclipse();
    this.explorer.active = false;
    this.explorer.overview = false;
    this.setEnvironment('museum');
    this.orbitGuides.forEach((guide) => { guide.visible = false; });
    this.bodyLabels.forEach((label) => { label.visible = false; });
    if (this.measurement) this.measurement.group.visible = false;
    this.controls.minAzimuthAngle = -0.45;
    this.controls.maxAzimuthAngle = 0.45;
    this.closeInspection(false);
    this.activeKeys = keys.filter((key) => this.objects.has(key));
    const positions = this.layout(this.activeKeys);
    this.objects.forEach((object, key) => {
      const active = this.activeKeys.includes(key);
      object.visible = active;
      const pedestal = this.pedestals.get(key);
      pedestal.visible = active;
      pedestal.userData.base.visible = true;
      pedestal.userData.ring.material.color.set(OBJECTS[key].accent);
      object.userData.moonMarkers.visible = false;
      if (!active) return;
      const home = positions.get(key).clone();
      home.x += offsetX;
      object.userData.home.copy(home);
      object.userData.targetPosition.copy(home);
      object.userData.targetScale = 1;
      pedestal.position.set(home.x, rowBase(home.y), home.z);
    });
    if (!this.activeKeys.includes(this.focusedKey)) this.focusObject(this.activeKeys[0]);
  }

  setExplorerOverview({ lens = this.explorer.lens, timeScale = this.explorer.timeScale, overlays = this.explorer.overlays } = {}) {
    this.endEclipse();
    this.closeInspection(false);
    this.explorer.active = true;
    this.explorer.overview = true;
    this.explorer.lens = lens;
    this.explorer.timeScale = timeScale;
    this.explorer.overlays = { ...this.explorer.overlays, ...overlays };
    this.setEnvironment('deepSpace');
    this.activeKeys = OBJECT_KEYS;
    this.controls.enabled = true;
    this.controls.minAzimuthAngle = -Infinity;
    this.controls.maxAzimuthAngle = Infinity;
    this.controls.minDistance = 11;
    this.controls.maxDistance = 45;
    this.positionExplorerCamera();
    this.controls.target.set(0, 1.15, 0);
    this.controls.update();
    OBJECT_KEYS.forEach((key) => {
      const object = this.objects.get(key);
      const pedestal = this.pedestals.get(key);
      if (!object || !pedestal) return;
      object.visible = true;
      if (!this.explorer.angles.has(key)) this.explorer.angles.set(key, EXPLORER_DATA[key]?.phase ?? 0);
      pedestal.userData.base.visible = false;
      pedestal.visible = false;
      object.userData.targetScale = EXPLORER_DATA[key].readableScale;
    });
    this.setExplorerLens(lens);
    Object.entries(this.explorer.overlays).forEach(([name, enabled]) => this.setExplorerOverlay(name, enabled));
  }

  setExplorerLens(lens) {
    if (!['natural', 'scale', 'temperature'].includes(lens)) return;
    this.explorer.lens = lens;
    this.orbitGuides.forEach((guide) => {
      guide.visible = this.explorer.active && this.explorer.overview && this.explorer.overlays.orbits;
      guide.material.opacity = this.explorer.overlays.orbits ? 0.42 : 0;
      guide.material.color.set(lens === 'temperature' ? 0x6f8fb8 : 0x315fba);
    });
    OBJECT_KEYS.forEach((key) => {
      const object = this.objects.get(key);
      const pedestal = this.pedestals.get(key);
      if (!object || !pedestal) return;
      const data = EXPLORER_DATA[key];
      object.userData.moonMarkers.visible = this.explorer.overlays.moons && object.userData.moonMarkers.children.length > 0;
      if (this.explorer.overview) {
        object.userData.targetScale = lens === 'scale' ? data.scale : data.readableScale;
        pedestal.visible = false;
      }
    });
  }

  setExplorerOverlay(name, enabled) {
    if (!Object.prototype.hasOwnProperty.call(this.explorer.overlays, name)) return;
    this.explorer.overlays[name] = Boolean(enabled);
    if (name === 'orbits') {
      this.orbitGuides.forEach((guide) => {
        guide.visible = this.explorer.active && this.explorer.overview && this.explorer.overlays.orbits;
      });
    }
    if (name === 'labels') {
      this.bodyLabels.forEach((label) => { label.visible = this.explorer.active && this.explorer.overview && this.explorer.overlays.labels; });
    }
    if (name === 'moons') {
      this.objects.forEach((object) => {
        object.userData.moonMarkers.visible = this.explorer.active && this.explorer.overview && this.explorer.overlays.moons && object.userData.moonMarkers.children.length > 0;
      });
    }
    if (name === 'distances' && this.measurement) {
      this.measurement.group.visible = this.explorer.active && this.explorer.overview && this.explorer.overlays.distances;
    }
  }

  setEnvironment(mode) {
    const deepSpace = mode !== 'museum';
    this.museumEnvironment.visible = !deepSpace;
    this.deepSpaceEnvironment.visible = deepSpace;
    this.scene.fog.density = deepSpace ? 0.0025 : 0.032;
    this.renderer.toneMappingExposure = deepSpace ? 1.12 : 1.18;
    if (this.galaxyCloud) {
      this.galaxyCloud.traverse((child) => {
        if (child.isPoints) child.material.opacity = mode === 'menu' ? 0.42 : 0.72;
      });
    }
  }

  setExplorerTimeScale(value) {
    this.explorer.timeScale = Math.max(0, Math.min(2.5, Number(value) || 0));
  }

  startEclipse(type) {
    if (!['solar', 'lunar'].includes(type) || !this.eclipseVisuals) return;
    this.closeInspection(false);
    this.eclipse = { active: true, type, progress: 0 };
    this.explorer.active = true;
    this.explorer.overview = false;
    this.inspectedKey = null;
    this.setEnvironment('deepSpace');
    this.hemisphereLight.intensity = 0.24;
    this.keyLight.intensity = 0.48;
    this.blueLight.intensity = 4.5;
    this.violetLight.intensity = 2.8;
    this.eclipseSunLight.intensity = type === 'solar' ? 118 : 92;
    this.eclipseRimLight.intensity = type === 'solar' ? 7.5 : 10;
    this.renderer.toneMappingExposure = type === 'solar' ? 1.04 : 0.96;
    this.bloomPass.strength = type === 'solar' ? 0.56 : 0.34;
    this.bloomPass.radius = type === 'solar' ? 0.72 : 0.62;
    this.bloomPass.threshold = type === 'solar' ? 0.94 : 0.96;
    this.activeKeys = ['earth'];
    this.controls.enabled = true;
    this.controls.enablePan = false;
    this.controls.minDistance = 7;
    this.controls.maxDistance = 17;
    this.controls.minAzimuthAngle = -0.72;
    this.controls.maxAzimuthAngle = 0.72;
    this.controls.minPolarAngle = Math.PI * 0.27;
    this.controls.maxPolarAngle = Math.PI * 0.64;
    this.positionEclipseCamera();
    this.controls.target.set(type === 'solar' ? 0.35 : 0.05, 1.5, 0.35);
    this.controls.update();
    this.orbitGuides.forEach((guide) => { guide.visible = false; });
    this.bodyLabels.forEach((label) => { label.visible = false; });
    if (this.measurement) this.measurement.group.visible = false;
    this.objects.forEach((object, key) => {
      object.visible = ['sun', 'earth', 'moon'].includes(key);
      this.pedestals.get(key).visible = false;
      object.userData.moonMarkers.visible = false;
    });
    this.eclipseVisuals.group.visible = true;
    this.setEclipseProgress(type, 0);
  }

  setEclipseProgress(type, progress) {
    if (!this.eclipse.active || this.eclipse.type !== type || !this.eclipseVisuals) return;
    const t = THREE.MathUtils.clamp(Number(progress) || 0, 0, 1);
    this.eclipse.progress = t;
    const sun = this.objects.get('sun');
    const earth = this.objects.get('earth');
    const moon = this.objects.get('moon');
    if (!sun || !earth || !moon) return;
    const crossing = (0.5 - t) * 2.45;
    const alignment = 1 - Math.min(1, Math.abs(t - 0.5) / 0.38);
    const totality = 1 - Math.min(1, Math.abs(t - 0.5) / 0.085);
    const visuals = this.eclipseVisuals;
    if (type === 'solar') {
      sun.userData.targetPosition.set(-3.25, 2.15, -2.7);
      sun.userData.targetScale = 1.12;
      earth.userData.targetPosition.set(2.2, 1.32, 1.28);
      earth.userData.targetScale = 1.72;
      moon.userData.targetPosition.set(-0.42, 1.68 + crossing, 0.28);
      moon.userData.targetScale = 0.74;
      const shadowTarget = new THREE.Vector3(2.2, 1.32 + crossing * 0.31, 1.93);
      placeCylinderBetween(visuals.penumbra, moon.userData.targetPosition, shadowTarget, 1.05);
      placeCylinderBetween(visuals.umbra, moon.userData.targetPosition, shadowTarget, 1.02);
      visuals.shadowSpot.position.copy(shadowTarget);
      visuals.penumbraSpot.position.copy(shadowTarget).add(new THREE.Vector3(0, 0, -0.006));
      visuals.shadowSpot.material.opacity = 0.76 * alignment;
      visuals.penumbraSpot.material.opacity = 0.3 * alignment;
      visuals.shadowSpot.visible = alignment > 0.02;
      visuals.penumbraSpot.visible = alignment > 0.02;
      visuals.corona.position.copy(sun.userData.targetPosition).add(new THREE.Vector3(0, 0, 0.12));
      visuals.corona.scale.setScalar(1.85 + totality * 0.38);
      visuals.corona.material.opacity = 0.08 + totality * 0.48;
      visuals.corona.visible = totality > 0.01;
      visuals.redGlow.visible = false;
      visuals.moonTrack.position.x = 0.35;
    } else {
      sun.userData.targetPosition.set(-3.65, 2.2, -3.05);
      sun.userData.targetScale = 1.02;
      earth.userData.targetPosition.set(-0.48, 1.48, 0.18);
      earth.userData.targetScale = 1.58;
      moon.userData.targetPosition.set(2.82, 1.58 + crossing, 1.72);
      moon.userData.targetScale = 0.94;
      placeCylinderBetween(visuals.penumbra, earth.userData.targetPosition, moon.userData.targetPosition, 1.16);
      placeCylinderBetween(visuals.umbra, earth.userData.targetPosition, moon.userData.targetPosition, 1.1);
      visuals.shadowSpot.visible = false;
      visuals.penumbraSpot.visible = false;
      visuals.corona.visible = false;
      visuals.redGlow.position.copy(moon.userData.targetPosition);
      visuals.redGlow.scale.setScalar(0.98 + totality * 0.12);
      visuals.redGlow.material.opacity = totality * 0.2;
      visuals.redGlow.visible = alignment > 0.18;
      visuals.moonTrack.position.x = 3.42;
    }
    const earthRadius = OBJECTS.earth.displaySize * earth.userData.targetScale * 0.505;
    const moonRadius = OBJECTS.moon.displaySize * moon.userData.targetScale * 0.51;
    const earthLightDirection = sun.userData.targetPosition.clone().sub(earth.userData.targetPosition).normalize();
    const moonLightDirection = sun.userData.targetPosition.clone().sub(moon.userData.targetPosition).normalize();
    visuals.earthShade.position.copy(earth.userData.targetPosition);
    visuals.earthShade.scale.setScalar(earthRadius);
    visuals.earthShade.material.uniforms.lightDirection.value.copy(earthLightDirection);
    visuals.earthShade.material.uniforms.strength.value = type === 'solar' ? 0.8 : 0.86;
    visuals.earthShade.material.uniforms.coverage.value = 0;
    visuals.earthShade.material.uniforms.shadowColor.value.setRGB(0.006, 0.012, 0.027);
    visuals.moonShade.position.copy(moon.userData.targetPosition);
    visuals.moonShade.scale.setScalar(moonRadius);
    visuals.moonShade.material.uniforms.lightDirection.value.copy(moonLightDirection);
    visuals.moonShade.material.uniforms.strength.value = type === 'lunar' ? 0.78 : 0.84;
    visuals.moonShade.material.uniforms.coverage.value = type === 'lunar' ? alignment * 0.94 : 0;
    visuals.moonShade.material.uniforms.shadowColor.value.setRGB(
      type === 'lunar' ? 0.24 * alignment + 0.006 : 0.006,
      type === 'lunar' ? 0.032 * alignment + 0.012 : 0.012,
      type === 'lunar' ? 0.012 * alignment + 0.027 : 0.027,
    );
    visuals.earthAtmosphere.position.copy(earth.userData.targetPosition);
    visuals.earthAtmosphere.scale.setScalar(earthRadius * 1.055);
    visuals.earthAtmosphere.material.uniforms.lightDirection.value.copy(earthLightDirection);
    visuals.earthAtmosphere.material.uniforms.intensity.value = 0.52 + alignment * 0.28;
    visuals.sunGlowInner.position.copy(sun.userData.targetPosition);
    visuals.sunGlowOuter.position.copy(sun.userData.targetPosition);
    visuals.sunGlowInner.scale.setScalar(4.7 + totality * 0.75);
    visuals.sunGlowOuter.scale.setScalar(8.4 + totality * 1.6);
    visuals.sunGlowInner.material.opacity = type === 'solar' ? 0.82 + totality * 0.18 : 0.72;
    visuals.sunGlowOuter.material.opacity = type === 'solar' ? 0.46 + totality * 0.22 : 0.34;
    this.eclipseSunLight.position.copy(sun.userData.targetPosition);
    this.eclipseSunLight.intensity = (type === 'solar' ? 110 : 86) + totality * 24;
    visuals.moonTrack.visible = true;
    visuals.penumbra.material.opacity = 0.045 + alignment * 0.09;
    visuals.umbra.material.opacity = 0.2 + alignment * 0.26;
  }

  endEclipse() {
    if (!this.eclipseVisuals) return;
    this.eclipse = { active: false, type: null, progress: 0 };
    this.eclipseVisuals.group.visible = false;
    this.hemisphereLight.intensity = 1.55;
    this.keyLight.intensity = 4;
    this.blueLight.intensity = 42;
    this.violetLight.intensity = 32;
    this.eclipseSunLight.intensity = 0;
    this.eclipseRimLight.intensity = 0;
    this.bloomPass.strength = 0.1;
    this.bloomPass.radius = 0.64;
    this.bloomPass.threshold = 0.96;
  }

  focusExplorerObject(key) {
    this.endEclipse();
    if (!this.objects.has(key)) return;
    this.explorer.active = true;
    this.explorer.overview = false;
    this.inspectedKey = key;
    this.controls.enabled = false;
    this.orbitGuides.forEach((guide) => { guide.visible = false; });
    this.bodyLabels.forEach((label) => { label.visible = false; });
    if (this.measurement) this.measurement.group.visible = false;
    this.objects.forEach((object, objectKey) => {
      object.visible = true;
      this.pedestals.get(objectKey).visible = false;
      if (objectKey === key) {
        object.userData.targetPosition.set(0, 1.65, 2.35);
        object.userData.targetScale = key === 'sun' ? 1.05 : 1.6;
        object.userData.moonMarkers.visible = object.userData.moonMarkers.children.length > 0;
      } else {
        const home = object.userData.home;
        object.userData.targetPosition.set(home.x * 0.65, Math.max(1.05, home.y), -3.4);
        object.userData.targetScale = 0.24;
        object.userData.moonMarkers.visible = false;
      }
    });
    this.focusObject(key);
  }

  compareExplorerObjects(firstKey, secondKey) {
    this.endEclipse();
    this.explorer.active = true;
    this.explorer.overview = false;
    this.inspectedKey = secondKey;
    this.controls.enabled = false;
    this.orbitGuides.forEach((guide) => { guide.visible = false; });
    this.bodyLabels.forEach((label) => { label.visible = false; });
    if (this.measurement) this.measurement.group.visible = false;
    this.activeKeys = [firstKey, secondKey];
    this.objects.forEach((object, key) => {
      const active = this.activeKeys.includes(key);
      object.visible = active;
      this.pedestals.get(key).visible = false;
      if (!active) return;
      const first = key === firstKey;
      object.userData.targetPosition.set(first ? -1.55 : 1.55, 1.6, 2.15);
      object.userData.targetScale = key === 'sun' ? 0.82 : 1.22;
      object.userData.moonMarkers.visible = false;
    });
  }

  bindEvents() {
    this.canvas.addEventListener('pointermove', (event) => this.onPointerMove(event));
    this.canvas.addEventListener('pointerdown', (event) => this.onPointerDown(event));
    this.canvas.addEventListener('pointerup', (event) => this.onPointerUp(event));
    this.canvas.addEventListener('pointercancel', () => this.cancelPointer());
    this.canvas.addEventListener('pointerleave', () => this.callbacks.onHover?.(null));
    window.addEventListener('resize', () => this.resize());
  }

  updatePointer(event) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  pick(event) {
    this.updatePointer(event);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.activeKeys.map((key) => this.objects.get(key)), true);
    return hits[0]?.object?.userData?.objectKey ?? null;
  }

  onPointerMove(event) {
    if (this.pointerState?.key) {
      const dx = event.clientX - this.pointerState.lastX;
      const dy = event.clientY - this.pointerState.lastY;
      if (Math.hypot(event.clientX - this.pointerState.startX, event.clientY - this.pointerState.startY) > 12) this.pointerState.dragged = true;
      if (this.pointerState.dragged) {
        const object = this.objects.get(this.pointerState.key);
        object.rotation.y += dx * 0.012;
        object.rotation.x += dy * 0.007;
      }
      this.pointerState.lastX = event.clientX;
      this.pointerState.lastY = event.clientY;
      return;
    }
    const key = this.pick(event);
    if (key && this.explorer.active && this.explorer.overview && this.explorer.overlays.distances && key !== this.explorer.distanceOrigin) {
      this.explorer.distanceTarget = key;
    }
    this.canvas.style.cursor = key ? 'pointer' : 'grab';
    this.callbacks.onHover?.(key, { x: event.clientX, y: event.clientY });
  }

  onPointerDown(event) {
    if (event.button !== 0) return;
    const key = this.pick(event);
    this.pointerState = { key, startX: event.clientX, startY: event.clientY, lastX: event.clientX, lastY: event.clientY, dragged: false };
    if (key) {
      this.controls.enabled = false;
      this.canvas.setPointerCapture(event.pointerId);
      this.focusObject(key);
      this.callbacks.onGrab?.(key);
    }
  }

  onPointerUp(event) {
    if (!this.pointerState) return;
    const state = this.pointerState;
    this.pointerState = null;
    this.controls.enabled = !this.inspectedKey;
    if (this.canvas.hasPointerCapture(event.pointerId)) this.canvas.releasePointerCapture(event.pointerId);
    if (!state.key || state.dragged) return;
    const now = performance.now();
    if (this.lastTap.key === state.key && now - this.lastTap.time < 350) {
      clearTimeout(this.lastTap.timer);
      this.lastTap = { key: null, time: 0, timer: null };
      this.inspectObject(state.key);
      return;
    }
    this.lastTap.key = state.key;
    this.lastTap.time = now;
    this.lastTap.timer = window.setTimeout(() => {
      this.callbacks.onSelect?.(state.key);
      this.lastTap = { key: null, time: 0, timer: null };
    }, 350);
  }

  cancelPointer() {
    this.pointerState = null;
    this.controls.enabled = !this.inspectedKey;
  }

  focusObject(key) {
    if (!this.objects.has(key)) return;
    this.focusedKey = key;
    this.callbacks.onFocus?.(key);
  }

  presentObject(key) {
    if (!this.activeKeys.includes(key)) return;
    this.inspectedKey = null;
    this.controls.enabled = true;
    this.focusObject(key);
    this.objects.forEach((object, objectKey) => {
      if (!object.visible) return;
      if (objectKey === key) {
        object.userData.targetPosition.set(0, 1.72, 1.25);
        object.userData.targetScale = key === 'sun' ? 1.12 : 1.55;
      } else {
        const home = object.userData.home;
        object.userData.targetPosition.set(home.x * 0.9, home.y, -1.45);
        object.userData.targetScale = 0.72;
      }
    });
  }

  setTourPull(key, pulled) {
    if (!this.objects.has(key)) return;
    const object = this.objects.get(key);
    this.inspectedKey = null;
    this.controls.enabled = true;
    object.userData.targetPosition.set(0, pulled ? 1.78 : 1.72, pulled ? 2.55 : 1.25);
    object.userData.targetScale = key === 'sun' ? (pulled ? 1.34 : 1.12) : (pulled ? 1.92 : 1.55);
  }

  inspectFocused() {
    this.inspectObject(this.focusedKey);
  }

  inspectObject(key) {
    if (!this.activeKeys.includes(key)) return;
    this.inspectedKey = key;
    this.focusObject(key);
    this.controls.enabled = false;
    this.objects.forEach((object, objectKey) => {
      if (!object.visible) return;
      if (objectKey === key) {
        object.userData.targetPosition.set(0, 1.7, 3.2);
        object.userData.targetScale = key === 'sun' ? 1.05 : 1.65;
      } else {
        const home = object.userData.home;
        object.userData.targetPosition.set(home.x * 1.12, home.y, -1.3);
        object.userData.targetScale = 0.72;
      }
    });
    this.callbacks.onInspect?.(key);
  }

  closeInspection(emit = true) {
    this.inspectedKey = null;
    this.controls.enabled = true;
    this.objects.forEach((object) => {
      object.userData.targetPosition.copy(object.userData.home);
      object.userData.targetScale = 1;
    });
    if (emit) this.callbacks.onInspectClose?.();
  }

  setFeedback(correctKey, incorrectKey) {
    this.pedestals.forEach((pedestal, key) => {
      if (key === correctKey) pedestal.userData.ring.material.color.set(0x40e0b0);
      else if (key === incorrectKey) pedestal.userData.ring.material.color.set(0xff725e);
      else pedestal.userData.ring.material.color.set(OBJECTS[key].accent);
    });
  }

  raycastController(controller) {
    const rotation = new THREE.Matrix4().extractRotation(controller.matrixWorld);
    const raycaster = new THREE.Raycaster();
    raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld);
    raycaster.ray.direction.set(0, 0, -1).applyMatrix4(rotation);
    const hits = raycaster.intersectObjects(this.activeKeys.map((key) => this.objects.get(key)), true);
    return hits[0]?.object?.userData?.objectKey ?? null;
  }

  selectFromController(controller) {
    const key = this.raycastController(controller);
    if (key) {
      this.focusObject(key);
      this.callbacks.onSelect?.(key);
    }
  }

  resize() {
    const width = this.canvas.clientWidth || window.innerWidth;
    const height = this.canvas.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.composer.setSize(width, height);
    if (this.eclipse.active) {
      this.positionEclipseCamera();
      this.controls.update();
    } else if (this.explorer.active && this.explorer.overview) {
      this.positionExplorerCamera();
      this.controls.update();
    }
  }

  positionExplorerCamera() {
    const aspect = this.camera.aspect || 1;
    if (aspect < 0.7) this.camera.position.set(0, 23, 34);
    else if (aspect < 1) this.camera.position.set(0, 17, 26);
    else this.camera.position.set(0, 12.8, 20.5);
  }

  positionEclipseCamera() {
    const aspect = this.camera.aspect || 1;
    if (aspect < 0.7) this.camera.position.set(0.45, 6.2, 15.6);
    else if (aspect < 1) this.camera.position.set(0.6, 5.05, 14.2);
    else this.camera.position.set(0.75, 4.15, 12.65);
  }

  updateExplorerOverlays() {
    if (!this.explorer.active || !this.explorer.overview) return;
    this.bodyLabels.forEach((label, key) => {
      if (!this.explorer.overlays.labels) return;
      const object = this.objects.get(key);
      const index = OBJECT_KEYS.indexOf(key);
      const stagger = (index % 3) * 0.2;
      const height = (OBJECTS[key].displaySize * object.scale.y) / 2 + 0.3 + stagger;
      label.position.set(object.position.x, object.position.y + height, object.position.z);
    });
    if (!this.explorer.overlays.distances || !this.measurement) return;
    const originKey = this.explorer.distanceOrigin;
    const targetKey = this.explorer.distanceTarget;
    const origin = this.objects.get(originKey);
    const target = this.objects.get(targetKey);
    if (!origin || !target || originKey === targetKey) {
      this.measurement.group.visible = false;
      return;
    }
    this.measurement.group.visible = true;
    const startPoint = origin.position.clone();
    const endPoint = target.position.clone();
    const positions = this.measurement.line.geometry.getAttribute('position');
    positions.setXYZ(0, startPoint.x, startPoint.y, startPoint.z);
    positions.setXYZ(1, endPoint.x, endPoint.y, endPoint.z);
    positions.needsUpdate = true;
    this.measurement.line.computeLineDistances();
    this.measurement.start.position.copy(startPoint);
    this.measurement.end.position.copy(endPoint);
    this.measurement.label.position.copy(startPoint).lerp(endPoint, 0.5);
    this.measurement.label.position.y += 0.92;
    const distance = this.computeSimulatedDistance(originKey, targetKey);
    const text = `${OBJECTS[originKey].name} to ${OBJECTS[targetKey].name}\n${formatDistance(distance)}`;
    if (text !== this.measurement.text) {
      this.measurement.text = text;
      this.drawTextSprite(this.measurement.label, text);
    }
  }

  computeSimulatedDistance(firstKey, secondKey) {
    if ((firstKey === 'earth' && secondKey === 'moon') || (firstKey === 'moon' && secondKey === 'earth')) return EXPLORER_DATA.moon.distanceKm;
    const first = EXPLORER_DATA[firstKey];
    const second = EXPLORER_DATA[secondKey];
    if (!first || !second) return 0;
    const firstAngle = firstKey === 'sun' ? 0 : (this.explorer.angles.get(firstKey) ?? first.phase);
    const secondAngle = secondKey === 'sun' ? 0 : (this.explorer.angles.get(secondKey) ?? second.phase);
    const delta = firstAngle - secondAngle;
    return Math.sqrt(Math.max(0, first.distanceKm ** 2 + second.distanceKm ** 2 - 2 * first.distanceKm * second.distanceKm * Math.cos(delta)));
  }

  animate = () => {
    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;
    if (!this.renderer.xr.isPresenting) this.controls.update();
    this.stars.rotation.y = elapsed * 0.0025;
    if (this.galaxyCloud) this.galaxyCloud.rotation.y += delta * 0.0018;
    if (this.explorer.active && this.explorer.overview) {
      const sun = this.objects.get('sun');
      sun.userData.home.set(0, 1.42, 0);
      sun.userData.targetPosition.copy(sun.userData.home);
      PLANET_KEYS.forEach((key) => {
        const data = EXPLORER_DATA[key];
        const angle = (this.explorer.angles.get(key) ?? data.phase) + delta * data.orbitSpeed * this.explorer.timeScale * 0.22;
        this.explorer.angles.set(key, angle);
        const object = this.objects.get(key);
        const x = Math.cos(angle) * data.orbitRadius;
        const z = Math.sin(angle) * data.orbitRadius;
        const y = 1.12 + Math.sin(angle * 0.7) * 0.08;
        object.userData.home.set(x, y, z);
        object.userData.targetPosition.copy(object.userData.home);
        const pedestal = this.pedestals.get(key);
        if (pedestal.visible) pedestal.position.set(x, 0.38, z);
      });
      const earth = this.objects.get('earth');
      const moon = this.objects.get('moon');
      const moonAngle = elapsed * 0.52 * Math.max(0.2, this.explorer.timeScale);
      moon.userData.home.set(
        earth.userData.home.x + Math.cos(moonAngle) * 0.72,
        earth.userData.home.y + 0.12,
        earth.userData.home.z + Math.sin(moonAngle) * 0.72,
      );
      moon.userData.targetPosition.copy(moon.userData.home);
      moon.userData.targetScale = this.explorer.lens === 'scale' ? EXPLORER_DATA.moon.scale : EXPLORER_DATA.moon.readableScale;
    }
    this.objects.forEach((object, key) => {
      if (!object.visible) return;
      const dragging = this.pointerState?.key === key && this.pointerState.dragged;
      if (!dragging) object.rotation.y += delta * (this.inspectedKey === key ? 0.08 : 0.13);
      object.position.lerp(object.userData.targetPosition, 0.075);
      const scale = object.userData.targetScale;
      object.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.075);
      if (object.userData.moonMarkers?.visible) object.userData.moonMarkers.rotation.y += delta * 0.45;
      if (!this.inspectedKey && !this.eclipse.active) object.position.y = object.userData.targetPosition.y + Math.sin(elapsed * 0.75 + object.userData.floatOffset) * 0.045;
    });
    if (this.eclipse.active && this.eclipseVisuals) {
      const sun = this.objects.get('sun');
      const earth = this.objects.get('earth');
      const moon = this.objects.get('moon');
      const visuals = this.eclipseVisuals;
      if (sun && earth && moon) {
        const earthRadius = OBJECTS.earth.displaySize * earth.scale.x * 0.505;
        const moonRadius = OBJECTS.moon.displaySize * moon.scale.x * 0.51;
        const earthLightDirection = sun.position.clone().sub(earth.position).normalize();
        const moonLightDirection = sun.position.clone().sub(moon.position).normalize();
        visuals.earthShade.position.copy(earth.position);
        visuals.earthShade.scale.setScalar(earthRadius);
        visuals.earthShade.material.uniforms.lightDirection.value.copy(earthLightDirection);
        visuals.moonShade.position.copy(moon.position);
        visuals.moonShade.scale.setScalar(moonRadius);
        visuals.moonShade.material.uniforms.lightDirection.value.copy(moonLightDirection);
        visuals.earthAtmosphere.position.copy(earth.position);
        visuals.earthAtmosphere.scale.setScalar(earthRadius * 1.055);
        visuals.earthAtmosphere.material.uniforms.lightDirection.value.copy(earthLightDirection);
        visuals.sunGlowInner.position.copy(sun.position);
        visuals.sunGlowOuter.position.copy(sun.position);
        this.eclipseSunLight.position.copy(sun.position);
        if (this.eclipse.type === 'solar') visuals.corona.position.copy(sun.position).add(new THREE.Vector3(0, 0, 0.12));
        if (this.eclipse.type === 'lunar') visuals.redGlow.position.copy(moon.position);
      }
      if (!this.reducedMotion) {
        visuals.depthDust.rotation.y += delta * 0.006;
        visuals.depthDust.rotation.x = Math.sin(elapsed * 0.035) * 0.025;
      }
    }
    this.updateExplorerOverlays();
    this.pedestals.forEach((pedestal) => {
      if (!pedestal.visible) return;
      pedestal.userData.ring.material.opacity = 0.78 + Math.sin(elapsed * 2 + pedestal.position.x) * 0.18;
    });
    if (this.renderer.xr.isPresenting) this.renderer.render(this.scene, this.camera);
    else this.composer.render();
  };

  start() {
    this.renderer.setAnimationLoop(this.animate);
  }
}

function rowBase(y) {
  return y > 2 ? 1.8 : 0.33;
}

function collisionSafeCentres(keys, gap = 0.5) {
  if (!keys.length) return [];
  const centres = [0];
  for (let index = 1; index < keys.length; index += 1) {
    const previous = OBJECTS[keys[index - 1]].displaySize / 2;
    const current = OBJECTS[keys[index]].displaySize / 2;
    centres.push(centres[index - 1] + previous + current + gap);
  }
  const midpoint = (centres[0] + centres[centres.length - 1]) / 2;
  return centres.map((value) => value - midpoint);
}

function placeCylinderBetween(mesh, start, end, lengthScale = 1) {
  const midpoint = start.clone().lerp(end, 0.5);
  const direction = end.clone().sub(start);
  const length = Math.max(0.001, direction.length() * lengthScale);
  mesh.position.copy(midpoint);
  mesh.scale.set(1, length, 1);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
}

function createRadialGlowTexture(inner, middle, outer) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(128, 128, 4, 128, 128, 128);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(0.34, middle);
  gradient.addColorStop(1, outer);
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createTerminatorMaterial(strength) {
  return new THREE.ShaderMaterial({
    uniforms: {
      lightDirection: { value: new THREE.Vector3(-1, 0, 0) },
      strength: { value: strength },
      coverage: { value: 0 },
      shadowColor: { value: new THREE.Color(0.006, 0.012, 0.027) },
    },
    vertexShader: `
      varying vec3 vWorldNormal;
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 lightDirection;
      uniform float strength;
      uniform float coverage;
      uniform vec3 shadowColor;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPosition;
      void main() {
        vec3 normal = normalize(vWorldNormal);
        float lightAmount = dot(normal, normalize(lightDirection));
        float shadow = max(smoothstep(0.2, -0.24, lightAmount), coverage);
        vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
        float rim = pow(1.0 - max(dot(normal, viewDirection), 0.0), 2.5);
        float alpha = shadow * strength * (0.78 + rim * 0.18);
        gl_FragColor = vec4(shadowColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    toneMapped: false,
  });
}

function createAtmosphereMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      lightDirection: { value: new THREE.Vector3(-1, 0, 0) },
      intensity: { value: 0.72 },
    },
    vertexShader: `
      varying vec3 vWorldNormal;
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 lightDirection;
      uniform float intensity;
      varying vec3 vWorldNormal;
      varying vec3 vWorldPosition;
      void main() {
        vec3 normal = normalize(vWorldNormal);
        vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
        float fresnel = pow(1.0 - max(dot(normal, viewDirection), 0.0), 4.1);
        float daylight = smoothstep(-0.35, 0.5, dot(normal, normalize(lightDirection)));
        float alpha = fresnel * (0.24 + daylight * 0.76) * intensity;
        gl_FragColor = vec4(0.16, 0.52, 1.0, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
}

function roundRect(context, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

function formatDistance(km) {
  if (km < 1000000) return Math.round(km).toLocaleString('en-US') + ' km';
  if (km < 1000000000) return (km / 1000000).toFixed(1) + ' million km';
  return (km / 1000000000).toFixed(2) + ' billion km';
}

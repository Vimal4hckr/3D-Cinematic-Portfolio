import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface UniverseRuntimeState {
  scrollProgress: number; // 0..1 across full document
  mouseX: number; // -1..1
  mouseY: number; // -1..1
  activeSection: number; // 0..5
  activeSkillColor: string;
}

interface UniverseCanvasProps {
  runtimeRef: React.MutableRefObject<UniverseRuntimeState>;
  reducedMotion: boolean;
}

// Pre-allocated math helpers (zero GC inside render loop)
const _camTargetPos = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _colorTarget = new THREE.Color();
const _tempColor = new THREE.Color();

function createCircuitTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#030d11';
  ctx.fillRect(0, 0, size, size);

  // Subtle grid
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
  ctx.lineWidth = 1;
  const step = 32;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Circuit traces & nodes
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
  ctx.lineWidth = 2;
  const traces = [
    [64, 64, 192, 64, 224, 96, 352, 96],
    [128, 256, 256, 256, 288, 224, 448, 224],
    [96, 416, 224, 416, 256, 384, 384, 384],
    [320, 32, 320, 160, 352, 192, 352, 320],
  ];
  for (const pts of traces) {
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) {
      ctx.lineTo(pts[i], pts[i + 1]);
    }
    ctx.stroke();

    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(pts[0], pts[1], 4, 0, Math.PI * 2);
    ctx.arc(pts[pts.length - 2], pts[pts.length - 1], 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createHalftoneMetalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#0f2027');
  grad.addColorStop(0.5, '#192f38');
  grad.addColorStop(1, '#0b181d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = 'rgba(226, 232, 240, 0.08)';
  for (let y = 8; y < size; y += 16) {
    for (let x = 8; x < size; x += 16) {
      ctx.beginPath();
      ctx.arc(x, y, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createParticleGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.3, 'rgba(34,211,238,0.85)');
  grad.addColorStop(0.7, 'rgba(20,184,166,0.2)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createComicFrameAssembly(
  width: number,
  height: number,
  frameMat: THREE.Material,
  innerMat: THREE.Material,
  accentMat: THREE.Material,
  disposables: { geometries: THREE.BufferGeometry[] }
): THREE.Group {
  const group = new THREE.Group();
  const thickness = 0.14;

  // Outer bevelled frame via ExtrudeGeometry with hole
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  const hole = new THREE.Path();
  const inset = 0.16;
  hole.moveTo(-hw + inset, -hh + inset);
  hole.lineTo(hw - inset, -hh + inset);
  hole.lineTo(hw - inset, hh - inset);
  hole.lineTo(-hw + inset, hh - inset);
  hole.closePath();
  shape.holes.push(hole);

  const frameGeo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  frameGeo.center();
  disposables.geometries.push(frameGeo);

  const frameMesh = new THREE.Mesh(frameGeo, frameMat);
  group.add(frameMesh);

  // Inner backing panel
  const backingGeo = new THREE.BoxGeometry(width - inset * 2.1, height - inset * 2.1, 0.04);
  disposables.geometries.push(backingGeo);
  const backingMesh = new THREE.Mesh(backingGeo, innerMat);
  backingMesh.position.z = -0.02;
  group.add(backingMesh);

  // Top-right & bottom-left metallic corner brackets
  const bracketGeo = new THREE.BoxGeometry(0.45, 0.06, thickness + 0.08);
  disposables.geometries.push(bracketGeo);

  const topBracket = new THREE.Mesh(bracketGeo, accentMat);
  topBracket.position.set(hw - 0.25, hh + 0.02, 0);
  group.add(topBracket);

  const botBracket = new THREE.Mesh(bracketGeo, accentMat);
  botBracket.position.set(-hw + 0.25, -hh - 0.02, 0);
  group.add(botBracket);

  return group;
}

export const UniverseCanvas: React.FC<UniverseCanvasProps> = ({
  runtimeRef,
  reducedMotion,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL check from renderer string
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const scene = new THREE.Scene();
    const bgHex = 0x030b0e;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.028);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 180);
    camera.position.set(0, 0.6, 10);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // Studio reflection environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Track disposables
    const disposables: {
      geometries: THREE.BufferGeometry[];
      materials: THREE.Material[];
      textures: THREE.Texture[];
    } = {
      geometries: [],
      materials: [],
      textures: [],
    };

    const circuitTex = createCircuitTexture(maxAnisotropy);
    const halftoneTex = createHalftoneMetalTexture(maxAnisotropy);
    const glowTex = createParticleGlowTexture();
    disposables.textures.push(circuitTex, halftoneTex, glowTex);

    // Materials (varied roughness & metalness)
    const darkTitaniumMat = new THREE.MeshStandardMaterial({
      color: 0x0b1c22,
      metalness: 0.88,
      roughness: 0.28,
    });
    const brushedSilverMat = new THREE.MeshStandardMaterial({
      color: 0xb8c7d1,
      metalness: 0.92,
      roughness: 0.22,
    });
    const halftoneDarkMat = new THREE.MeshStandardMaterial({
      map: halftoneTex,
      metalness: 0.45,
      roughness: 0.62,
      transparent: true,
      opacity: 0.85,
    });
    const cyanEmissiveMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.4,
      metalness: 0.3,
      roughness: 0.2,
    });
    const circuitFloorMat = new THREE.MeshStandardMaterial({
      map: circuitTex,
      metalness: 0.72,
      roughness: 0.34,
    });
    const stageFloorMat = new THREE.MeshStandardMaterial({
      color: 0x051217,
      metalness: 0.9,
      roughness: 0.18,
    });
    disposables.materials.push(
      darkTitaniumMat,
      brushedSilverMat,
      halftoneDarkMat,
      cyanEmissiveMat,
      circuitFloorMat,
      stageFloorMat
    );

    // Three-point + chapter accent lighting
    const hemiLight = new THREE.HemisphereLight(0x94d2e6, 0x041014, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf1f5f9, 1.5);
    keyLight.position.set(8, 12, 10);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x22d3ee, 14, 48, 1.6);
    rimLight.position.set(0, 3, -6);
    scene.add(rimLight);

    const accentSpot = new THREE.PointLight(0x14b8a6, 12, 55, 1.5);
    accentSpot.position.set(-4, 4, -40);
    scene.add(accentSpot);

    // =========================================================================
    // CHAMBER 1: HERO METALLIC MONOLITHS & FLOATING COMIC FRAMES (z: 4 -> -12)
    // =========================================================================
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    const pillarGeo = new THREE.BoxGeometry(0.7, 9.5, 1.4);
    const trimGeo = new THREE.BoxGeometry(0.12, 9.6, 0.12);
    const beamGeo = new THREE.BoxGeometry(14, 0.45, 0.9);
    disposables.geometries.push(pillarGeo, trimGeo, beamGeo);

    // Composite twin gateway monoliths
    [-6.2, 6.2].forEach((xPos, idx) => {
      const monolith = new THREE.Group();
      const body = new THREE.Mesh(pillarGeo, darkTitaniumMat);
      const trim = new THREE.Mesh(trimGeo, brushedSilverMat);
      trim.position.set(idx === 0 ? 0.38 : -0.38, 0, 0.72);
      const cyanStrip = new THREE.Mesh(trimGeo, cyanEmissiveMat);
      cyanStrip.position.set(idx === 0 ? 0.38 : -0.38, 0, -0.72);
      monolith.add(body, trim, cyanStrip);
      monolith.position.set(xPos, 0, -4);
      monolith.rotation.y = idx === 0 ? 0.22 : -0.22;
      heroGroup.add(monolith);
    });

    const overheadBeam = new THREE.Mesh(beamGeo, darkTitaniumMat);
    overheadBeam.position.set(0, 4.9, -4);
    heroGroup.add(overheadBeam);

    // Floating angled comic frames in Hero & About
    const floatingFrames: { mesh: THREE.Group; basePos: THREE.Vector3; phase: number }[] = [];
    const frameConfigs = [
      { w: 2.6, h: 3.4, pos: new THREE.Vector3(-4.2, 1.4, -1.5), rot: [0.06, 0.35, -0.05] },
      { w: 2.2, h: 2.9, pos: new THREE.Vector3(4.6, -1.1, -6.5), rot: [-0.08, -0.32, 0.04] },
      { w: 3.2, h: 2.2, pos: new THREE.Vector3(-4.6, -0.8, -17.5), rot: [0.04, 0.28, 0.03] },
      { w: 2.5, h: 3.3, pos: new THREE.Vector3(4.2, 1.3, -22.5), rot: [-0.05, -0.28, -0.04] },
      { w: 3.0, h: 2.1, pos: new THREE.Vector3(-3.8, 1.8, -28.0), rot: [0.08, 0.24, 0.02] },
    ];
    frameConfigs.forEach((cfg, idx) => {
      const frame = createComicFrameAssembly(
        cfg.w,
        cfg.h,
        darkTitaniumMat,
        halftoneDarkMat,
        brushedSilverMat,
        disposables
      );
      frame.position.copy(cfg.pos);
      frame.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      scene.add(frame);
      floatingFrames.push({ mesh: frame, basePos: cfg.pos.clone(), phase: idx * 1.3 });
    });

    // =========================================================================
    // CHAMBER 3: SKILLS TECHNOLOGY DIMENSION (z: -34 -> -56)
    // =========================================================================
    const skillsGroup = new THREE.Group();
    scene.add(skillsGroup);

    const techFloorGeo = new THREE.PlaneGeometry(34, 34);
    disposables.geometries.push(techFloorGeo);
    const techFloor = new THREE.Mesh(techFloorGeo, circuitFloorMat);
    techFloor.rotation.x = -Math.PI / 2;
    techFloor.position.set(0, -3.4, -46);
    skillsGroup.add(techFloor);

    // 5 Composite 3D Tech Nodes (Pedestal + Core + Containment Ring)
    const techNodes: THREE.Group[] = [];
    const coreGeo = new THREE.IcosahedronGeometry(0.62, 0);
    const ringGeo = new THREE.TorusGeometry(0.95, 0.045, 12, 48);
    const pedGeo = new THREE.CylinderGeometry(0.55, 0.85, 0.32, 6);
    disposables.geometries.push(coreGeo, ringGeo, pedGeo);

    const nodePositions = [
      new THREE.Vector3(-4.5, -0.4, -39),
      new THREE.Vector3(4.5, 0.6, -42),
      new THREE.Vector3(-4.2, 1.0, -47),
      new THREE.Vector3(4.2, -0.6, -50),
      new THREE.Vector3(0, 2.2, -53),
    ];

    nodePositions.forEach((pos) => {
      const node = new THREE.Group();
      const core = new THREE.Mesh(coreGeo, brushedSilverMat);
      const ring = new THREE.Mesh(ringGeo, cyanEmissiveMat);
      ring.rotation.x = Math.PI / 3;
      const ped = new THREE.Mesh(pedGeo, darkTitaniumMat);
      ped.position.y = -1.25;
      node.add(core, ring, ped);
      node.position.copy(pos);
      skillsGroup.add(node);
      techNodes.push(node);
    });

    // =========================================================================
    // CHAMBER 4: PROJECTS 3D EXHIBITION HALL (z: -58 -> -82)
    // =========================================================================
    const galleryGroup = new THREE.Group();
    scene.add(galleryGroup);

    const pylonGeo = new THREE.BoxGeometry(0.45, 7.5, 0.45);
    const trussGeo = new THREE.BoxGeometry(12.8, 0.25, 0.35);
    disposables.geometries.push(pylonGeo, trussGeo);

    const bayCount = 5;
    const pylonInstanced = new THREE.InstancedMesh(pylonGeo, darkTitaniumMat, bayCount * 2);
    const dummy = new THREE.Object3D();
    let pIdx = 0;
    for (let i = 0; i < bayCount; i++) {
      const zPos = -60 - i * 5.2;
      [-6.2, 6.2].forEach((xPos) => {
        dummy.position.set(xPos, 0.35, zPos);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pylonInstanced.setMatrixAt(pIdx++, dummy.matrix);
      });
      const truss = new THREE.Mesh(trussGeo, brushedSilverMat);
      truss.position.set(0, 4.1, zPos);
      galleryGroup.add(truss);
    }
    pylonInstanced.instanceMatrix.needsUpdate = true;
    pylonInstanced.computeBoundingSphere();
    galleryGroup.add(pylonInstanced);

    // =========================================================================
    // CHAMBER 5: TIMELINE SPINE (z: -84 -> -104)
    // =========================================================================
    const splineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.5, -1.8, -84),
      new THREE.Vector3(2.5, -0.4, -90),
      new THREE.Vector3(-2.2, 0.9, -96),
      new THREE.Vector3(1.8, 0.2, -103),
    ]);
    const tubeGeo = new THREE.TubeGeometry(splineCurve, 48, 0.06, 8, false);
    const milestoneRingGeo = new THREE.TorusGeometry(0.68, 0.05, 12, 32);
    disposables.geometries.push(tubeGeo, milestoneRingGeo);

    const timelineSpine = new THREE.Mesh(tubeGeo, cyanEmissiveMat);
    scene.add(timelineSpine);

    [0.15, 0.42, 0.7, 0.92].forEach((t) => {
      const pt = splineCurve.getPoint(t);
      const mRing = new THREE.Mesh(milestoneRingGeo, brushedSilverMat);
      mRing.position.copy(pt);
      mRing.rotation.y = Math.PI / 6;
      scene.add(mRing);
    });

    // =========================================================================
    // CHAMBER 6: RESUME ARCHIVE & COMMUNITY EXHIBITION (z: -106 -> -138)
    // =========================================================================
    const archiveGroup = new THREE.Group();
    scene.add(archiveGroup);

    const archiveFrameA = createComicFrameAssembly(
      3.4,
      4.4,
      darkTitaniumMat,
      halftoneDarkMat,
      cyanEmissiveMat,
      disposables
    );
    archiveFrameA.position.set(-4.6, 0.4, -112);
    archiveFrameA.rotation.set(0.05, 0.34, -0.02);
    archiveGroup.add(archiveFrameA);
    floatingFrames.push({ mesh: archiveFrameA, basePos: archiveFrameA.position.clone(), phase: 2.1 });

    const archiveFrameB = createComicFrameAssembly(
      3.2,
      2.6,
      darkTitaniumMat,
      halftoneDarkMat,
      brushedSilverMat,
      disposables
    );
    archiveFrameB.position.set(4.5, 0.8, -126);
    archiveFrameB.rotation.set(-0.04, -0.32, 0.03);
    archiveGroup.add(archiveFrameB);
    floatingFrames.push({ mesh: archiveFrameB, basePos: archiveFrameB.position.clone(), phase: 3.4 });

    // =========================================================================
    // CHAMBER 7: CONTACT FINAL ARCHITECTURAL STAGE (z: -140 -> -158)
    // =========================================================================
    const stageFloorGeo = new THREE.CircleGeometry(18, 48);
    const archGeo = new THREE.TorusGeometry(6.5, 0.32, 12, 64, Math.PI);
    disposables.geometries.push(stageFloorGeo, archGeo);

    const stageFloor = new THREE.Mesh(stageFloorGeo, stageFloorMat);
    stageFloor.rotation.x = -Math.PI / 2;
    stageFloor.position.set(0, -3.2, -148);
    scene.add(stageFloor);

    const stageArch = new THREE.Mesh(archGeo, darkTitaniumMat);
    stageArch.position.set(0, -3.2, -152);
    scene.add(stageArch);

    const stageHalo = new THREE.Mesh(
      new THREE.TorusGeometry(6.1, 0.05, 8, 64, Math.PI),
      cyanEmissiveMat
    );
    disposables.geometries.push(stageHalo.geometry);
    stageHalo.position.set(0, -3.2, -151.7);
    scene.add(stageHalo);

    // =========================================================================
    // GLOBAL ATMOSPHERIC PARTICLE LAYER (Dust & Cyan Embers)
    // =========================================================================
    const particleCount = 460;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 24;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pPositions[i * 3 + 2] = 12 - Math.random() * 176;

      const isCyan = i % 3 === 0;
      pColors[i * 3] = isCyan ? 0.15 : 0.78;
      pColors[i * 3 + 1] = isCyan ? 0.85 : 0.86;
      pColors[i * 3 + 2] = isCyan ? 0.94 : 0.92;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.19,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    disposables.geometries.push(particleGeo);
    disposables.materials.push(particleMat);

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Pre-compile shaders on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Resize listener
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop
    let frameId = 0;
    let lastTime = performance.now();
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const elapsed = now * 0.001;

      const state = runtimeRef.current;
      const scrollZ = 9.5 - state.scrollProgress * 148; // Travels smoothly from +9.5 to -138.5
      const parallaxX = reducedMotion ? 0 : state.mouseX * 1.15;
      const parallaxY = reducedMotion ? 0 : -state.mouseY * 0.65;

      // Subtle cinematic lateral weave by chapter
      const chapterSway = Math.sin(state.scrollProgress * Math.PI * 3) * 0.9;
      _camTargetPos.set(chapterSway + parallaxX, 0.5 + parallaxY, scrollZ);
      _camLookTarget.set(parallaxX * 0.4, parallaxY * 0.35, scrollZ - 12);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 4.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 4.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 5.5, dt);
      camera.lookAt(_camLookTarget);

      // Update rim & accent lights smoothly
      rimLight.position.z = THREE.MathUtils.damp(rimLight.position.z, camera.position.z - 9, 4, dt);
      _colorTarget.set(state.activeSkillColor || '#22d3ee');
      _tempColor.copy(rimLight.color).lerp(_colorTarget, 1 - Math.exp(-3 * dt));
      rimLight.color.copy(_tempColor);
      cyanEmissiveMat.emissive.copy(_tempColor);

      if (!reducedMotion) {
        // Gentle float on comic frames
        for (let i = 0; i < floatingFrames.length; i++) {
          const item = floatingFrames[i];
          item.mesh.position.y = item.basePos.y + Math.sin(elapsed * 0.7 + item.phase) * 0.18;
        }
        // Tech nodes orbital rotation
        for (let i = 0; i < techNodes.length; i++) {
          const node = techNodes[i];
          node.children[0].rotation.y = elapsed * 0.45 + i;
          node.children[0].rotation.x = elapsed * 0.25;
          node.children[1].rotation.z = -elapsed * 0.55 - i;
        }
        particles.rotation.z = Math.sin(elapsed * 0.08) * 0.04;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      tick(performance.now());
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      disposables.textures.forEach((t) => t.dispose());
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion, runtimeRef]);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
      {!contextLost ? (
        <div ref={mountRef} className="w-full h-full" />
      ) : (
        <div className="w-full h-full bg-gradient-to-b from-[#030b0e] via-[#071c24] to-[#02080a]" />
      )}
      {/* Atmospheric halftone + vignette depth layer */}
      <div className="absolute inset-0 comic-halftone opacity-20 mix-blend-screen pointer-events-none" />
      <div className="absolute inset-0 cinematic-vignette pointer-events-none" />
    </div>
  );
};

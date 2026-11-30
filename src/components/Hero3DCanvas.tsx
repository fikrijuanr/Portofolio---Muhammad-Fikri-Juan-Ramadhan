import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface DomainNodeMeta {
  id: 'erp' | 'support' | 'network' | 'ai';
  label: string;
  sublabel: string;
  color: string;
  hex: number;
  position: [number, number, number];
  href: string;
}

const DOMAIN_NODES: DomainNodeMeta[] = [
  {
    id: 'erp',
    label: 'ERP & Operations',
    sublabel: 'Procurement · Inventory · Accounting',
    color: '#8B9CFF',
    hex: 0x8b9cff,
    position: [-2.05, 0.95, 0.45],
    href: '#domain-erp',
  },
  {
    id: 'support',
    label: 'IT Support',
    sublabel: 'Diagnostics · User Assistance',
    color: '#53D6BB',
    hex: 0x53d6bb,
    position: [2.05, 0.85, -0.35],
    href: '#domain-support',
  },
  {
    id: 'network',
    label: 'Network & NOC',
    sublabel: 'LAN/WAN · TCP/IP · Availability',
    color: '#53D6BB',
    hex: 0x53d6bb,
    position: [-1.85, -0.95, -0.55],
    href: '#domain-network',
  },
  {
    id: 'ai',
    label: 'AI-Assisted Apps',
    sublabel: 'Prototypes · Digital Tools',
    color: '#8B9CFF',
    hex: 0x8b9cff,
    position: [1.95, -0.9, 0.6],
    href: '#domain-ai',
  },
];

// Module-level reusable math helpers to avoid GC in animation loop
const _tmpVec = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const Hero3DCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeDomainId, setActiveDomainId] = useState<DomainNodeMeta['id']>('erp');
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const activeDomainRef = useRef<DomainNodeMeta['id']>('erp');
  activeDomainRef.current = activeDomainId;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || reducedMotion) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 480;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const handleContextRestored = () => {
      setWebglUnavailable(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x090b0f, 0.055);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 7.6);
    camera.lookAt(0, 0, 0);

    // Studio environment map for crisp metallic reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Balanced warm/cool 3-point lighting rig
    const hemiLight = new THREE.HemisphereLight(0x8b9cff, 0x11151c, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.2);
    keyLight.position.set(4.5, 5.5, 5.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x53d6bb, 1.45);
    rimLight.position.set(-5.0, -2.5, -4.0);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Shared materials (disposed cleanly on unmount)
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x171c25,
      metalness: 0.88,
      roughness: 0.24,
    });
    const brushedCollarMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b4559,
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 0.4,
    });
    const indigoGlowMat = new THREE.MeshStandardMaterial({
      color: 0x8b9cff,
      emissive: 0x8b9cff,
      emissiveIntensity: 0.85,
      metalness: 0.3,
      roughness: 0.2,
    });
    const mintGlowMat = new THREE.MeshStandardMaterial({
      color: 0x53d6bb,
      emissive: 0x53d6bb,
      emissiveIntensity: 0.85,
      metalness: 0.3,
      roughness: 0.2,
    });
    const conduitMat = new THREE.MeshStandardMaterial({
      color: 0x2a3345,
      metalness: 0.75,
      roughness: 0.32,
      transparent: true,
      opacity: 0.82,
    });

    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [
      darkMetalMat,
      brushedCollarMat,
      indigoGlowMat,
      mintGlowMat,
      conduitMat,
    ];

    // 1. Central Systems Core (Composite 5-part procedural assembly)
    const coreGroup = new THREE.Group();
    rootGroup.add(coreGroup);

    const coreHullGeo = new THREE.OctahedronGeometry(0.66, 0);
    geometriesToDispose.push(coreHullGeo);
    const coreHull = new THREE.Mesh(coreHullGeo, darkMetalMat);
    coreGroup.add(coreHull);

    const corePrismGeo = new THREE.OctahedronGeometry(0.42, 0);
    geometriesToDispose.push(corePrismGeo);
    const corePrism = new THREE.Mesh(corePrismGeo, indigoGlowMat);
    coreGroup.add(corePrism);

    const ringGeoA = new THREE.TorusGeometry(0.95, 0.025, 16, 64);
    geometriesToDispose.push(ringGeoA);
    const ringMeshA = new THREE.Mesh(ringGeoA, brushedCollarMat);
    ringMeshA.rotation.x = Math.PI * 0.35;
    coreGroup.add(ringMeshA);

    const ringGeoB = new THREE.TorusGeometry(1.18, 0.018, 16, 72);
    geometriesToDispose.push(ringGeoB);
    const ringMeshB = new THREE.Mesh(ringGeoB, brushedCollarMat);
    ringMeshB.rotation.y = Math.PI * 0.4;
    ringMeshB.rotation.x = -Math.PI * 0.2;
    coreGroup.add(ringMeshB);

    const capGeo = new THREE.CylinderGeometry(0.24, 0.32, 0.14, 8);
    geometriesToDispose.push(capGeo);
    const topCap = new THREE.Mesh(capGeo, brushedCollarMat);
    topCap.position.y = 0.72;
    const bottomCap = new THREE.Mesh(capGeo, brushedCollarMat);
    bottomCap.position.y = -0.72;
    bottomCap.rotation.z = Math.PI;
    coreGroup.add(topCap, bottomCap);

    // 2. Four Composite Domain Satellites + Curved Tube Conduits + Signal Pulses
    const nodeGroups: Record<string, THREE.Group> = {};
    const nodeRings: Record<string, THREE.Mesh> = {};
    const pulsePackets: { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; offset: number; speed: number }[] = [];

    const satBaseGeo = new THREE.CylinderGeometry(0.28, 0.34, 0.12, 8);
    const satCoreGeo = new THREE.OctahedronGeometry(0.22, 0);
    const satRingGeo = new THREE.TorusGeometry(0.4, 0.016, 12, 40);
    const packetGeo = new THREE.SphereGeometry(0.048, 12, 12);
    geometriesToDispose.push(satBaseGeo, satCoreGeo, satRingGeo, packetGeo);

    DOMAIN_NODES.forEach((node, idx) => {
      const nGroup = new THREE.Group();
      nGroup.position.set(...node.position);
      rootGroup.add(nGroup);
      nodeGroups[node.id] = nGroup;

      const baseMesh = new THREE.Mesh(satBaseGeo, darkMetalMat);
      baseMesh.position.y = -0.26;

      const accentMat = (node.id === 'erp' || node.id === 'ai' ? indigoGlowMat : mintGlowMat).clone();
      materialsToDispose.push(accentMat);

      const coreMesh = new THREE.Mesh(satCoreGeo, accentMat);
      const satRing = new THREE.Mesh(satRingGeo, brushedCollarMat);
      satRing.rotation.x = Math.PI * 0.42;
      nodeRings[node.id] = satRing;

      nGroup.add(baseMesh, coreMesh, satRing);

      // Curved fiber conduit from core to satellite
      const start = new THREE.Vector3(0, 0, 0);
      const end = new THREE.Vector3(...node.position);
      const mid = start.clone().lerp(end, 0.5);
      mid.y += idx % 2 === 0 ? 0.35 : -0.35;
      mid.z += 0.25;

      const curve = new THREE.CatmullRomCurve3([start, mid, end]);
      const tubeGeo = new THREE.TubeGeometry(curve, 28, 0.016, 8, false);
      geometriesToDispose.push(tubeGeo);
      const tubeMesh = new THREE.Mesh(tubeGeo, conduitMat);
      rootGroup.add(tubeMesh);

      const packetMesh = new THREE.Mesh(packetGeo, accentMat);
      rootGroup.add(packetMesh);
      pulsePackets.push({
        mesh: packetMesh,
        curve,
        offset: idx * 0.25,
        speed: 0.24 + idx * 0.03,
      });
    });

    // Cross-domain perimeter links connecting the 4 satellites
    const ringPairs: [number, number][] = [
      [0, 1],
      [1, 3],
      [3, 2],
      [2, 0],
    ];
    ringPairs.forEach(([a, b]) => {
      const pA = new THREE.Vector3(...DOMAIN_NODES[a].position);
      const pB = new THREE.Vector3(...DOMAIN_NODES[b].position);
      const mid = pA.clone().lerp(pB, 0.5).multiplyScalar(1.08);
      const curve = new THREE.CatmullRomCurve3([pA, mid, pB]);
      const tubeGeo = new THREE.TubeGeometry(curve, 20, 0.009, 6, false);
      geometriesToDispose.push(tubeGeo);
      rootGroup.add(new THREE.Mesh(tubeGeo, conduitMat));
    });

    // 3. Subtle Grounded Spatial Grid Plane
    const gridHelper = new THREE.GridHelper(11, 22, 0x263147, 0x141923);
    gridHelper.position.y = -2.25;
    const gridMaterials = Array.isArray(gridHelper.material)
      ? gridHelper.material
      : [gridHelper.material];
    gridMaterials.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.48;
      m.polygonOffset = true;
      m.polygonOffsetFactor = -1;
      m.polygonOffsetUnits = -1;
      materialsToDispose.push(m);
    });
    geometriesToDispose.push(gridHelper.geometry);
    scene.add(gridHelper);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer tracking for subtle mouse-responsive spatial tilt
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerTarget.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTarget.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    const handlePointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Animation loop with software WebGL pacing
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      pointerCurrent.x = THREE.MathUtils.damp(pointerCurrent.x, pointerTarget.x, 4.5, delta);
      pointerCurrent.y = THREE.MathUtils.damp(pointerCurrent.y, pointerTarget.y, 4.5, delta);

      rootGroup.rotation.y = pointerCurrent.x * 0.24 + Math.sin(elapsed * 0.25) * 0.08;
      rootGroup.rotation.x = pointerCurrent.y * 0.14 + Math.cos(elapsed * 0.2) * 0.04;

      coreHull.rotation.y += delta * 0.22;
      corePrism.rotation.y -= delta * 0.35;
      ringMeshA.rotation.z += delta * 0.28;
      ringMeshB.rotation.z -= delta * 0.18;

      const selectedId = activeDomainRef.current;
      DOMAIN_NODES.forEach((node, idx) => {
        const grp = nodeGroups[node.id];
        const ring = nodeRings[node.id];
        if (!grp || !ring) return;
        const isSelected = node.id === selectedId;
        const targetScale = isSelected ? 1.18 : 0.96;
        const nextScale = THREE.MathUtils.damp(grp.scale.x, targetScale, 6, delta);
        grp.scale.setScalar(nextScale);
        grp.position.y = node.position[1] + Math.sin(elapsed * 1.1 + idx * 1.4) * 0.07;
        ring.rotation.z += delta * (isSelected ? 0.9 : 0.35);
      });

      pulsePackets.forEach((packet) => {
        const t = (elapsed * packet.speed + packet.offset) % 1;
        packet.curve.getPointAt(t, _tmpVec);
        packet.mesh.position.copy(_tmpVec);
      });

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [reducedMotion]);

  const activeNode = DOMAIN_NODES.find((n) => n.id === activeDomainId) || DOMAIN_NODES[0];

  return (
    <div className="relative w-full h-full min-h-[400px] lg:min-h-[540px] rounded-2xl bg-[#11151C] border border-white/[0.08] overflow-hidden flex flex-col justify-between">
      {/* Dedicated WebGL Mount Container (never shares React children) */}
      {!webglUnavailable && !reducedMotion ? (
        <div
          ref={containerRef}
          aria-label="Interactive 3D digital infrastructure visualization connecting ERP, IT Support, Network & NOC, and AI-Assisted Development"
          className="absolute inset-0 w-full h-full"
        />
      ) : (
        /* Graceful 2D Spatial Architectural Fallback for reduced-motion or no-WebGL */
        <div className="absolute inset-0 flex items-center justify-center p-8 bg-architectural-grid">
          <svg
            viewBox="0 0 420 320"
            className="w-full max-w-[380px] h-auto"
            aria-label="Interconnected IT systems spatial diagram"
          >
            <line x1="210" y1="160" x2="95" y2="85" stroke="#8B9CFF" strokeWidth="1.5" strokeOpacity="0.65" />
            <line x1="210" y1="160" x2="325" y2="85" stroke="#53D6BB" strokeWidth="1.5" strokeOpacity="0.65" />
            <line x1="210" y1="160" x2="95" y2="235" stroke="#53D6BB" strokeWidth="1.5" strokeOpacity="0.65" />
            <line x1="210" y1="160" x2="325" y2="235" stroke="#8B9CFF" strokeWidth="1.5" strokeOpacity="0.65" />
            <polygon
              points="210,126 244,160 210,194 176,160"
              fill="#171C25"
              stroke="#8B9CFF"
              strokeWidth="1.5"
            />
            <circle cx="95" cy="85" r="22" fill="#171C25" stroke="#8B9CFF" strokeWidth="1.5" />
            <circle cx="325" cy="85" r="22" fill="#171C25" stroke="#53D6BB" strokeWidth="1.5" />
            <circle cx="95" cy="235" r="22" fill="#171C25" stroke="#53D6BB" strokeWidth="1.5" />
            <circle cx="325" cy="235" r="22" fill="#171C25" stroke="#8B9CFF" strokeWidth="1.5" />
            <text x="95" y="90" textAnchor="middle" fill="#F1F3F6" fontSize="10" fontFamily="JetBrains Mono">ERP</text>
            <text x="325" y="90" textAnchor="middle" fill="#F1F3F6" fontSize="10" fontFamily="JetBrains Mono">SUPPORT</text>
            <text x="95" y="240" textAnchor="middle" fill="#F1F3F6" fontSize="10" fontFamily="JetBrains Mono">NOC</text>
            <text x="325" y="240" textAnchor="middle" fill="#F1F3F6" fontSize="10" fontFamily="JetBrains Mono">AI APPS</text>
          </svg>
        </div>
      )}

      {/* Top Subtle Architectural Label (No backdrop-blur over WebGL, no pulsing dots) */}
      <div className="relative z-10 pointer-events-none flex items-center justify-between px-5 pt-4">
        <span className="font-mono-tech text-[11px] tracking-wider uppercase text-[#9AA4B2]">
          Spatial Systems Model
        </span>
        <span className="font-mono-tech text-[11px] text-[#9AA4B2]">
          Move cursor to inspect
        </span>
      </div>

      {/* Bottom Interactive Domain Selector Dock */}
      <div className="relative z-10 p-4 mt-auto">
        <div className="rounded-xl bg-[#090B0F]/90 border border-white/[0.08] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 px-1">
            <span className="text-xs font-medium text-[#F1F3F6]">{activeNode.label}</span>
            <a
              href={activeNode.href}
              className="font-mono-tech text-[11px] text-[#8B9CFF] hover:text-[#53D6BB] transition-colors whitespace-nowrap"
            >
              Inspect Domain →
            </a>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5" role="tablist" aria-label="Systems in 3D view">
            {DOMAIN_NODES.map((node) => {
              const selected = node.id === activeDomainId;
              return (
                <button
                  key={node.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveDomainId(node.id)}
                  className={`px-2.5 py-2 rounded-lg text-left transition-colors min-h-[40px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B9CFF] ${
                    selected
                      ? 'bg-[#171C25] text-[#F1F3F6] border border-[#8B9CFF]/50'
                      : 'bg-transparent text-[#9AA4B2] border border-transparent hover:bg-white/[0.04] hover:text-[#F1F3F6]'
                  }`}
                >
                  <span className="block text-[11px] font-medium truncate">{node.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

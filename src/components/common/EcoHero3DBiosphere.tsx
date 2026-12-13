import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import earthPhoto from '../../assets/images/mission_photo_earth_1795603120184.jpg';

interface EcoHero3DBiosphereProps {
  className?: string;
  interactive?: boolean;
}

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
    return (
      rendererStr.includes('swiftshader') ||
      rendererStr.includes('llvmpipe') ||
      rendererStr.includes('software')
    );
  } catch {
    return false;
  }
}

function createProceduralEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Deep oceanic obsidian-teal gradient
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, 256);
    oceanGrad.addColorStop(0, '#072a23');
    oceanGrad.addColorStop(0.5, '#04261c');
    oceanGrad.addColorStop(1, '#021510');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, 512, 256);

    // Subtle lat/long telemetry grid lines
    ctx.strokeStyle = 'rgba(0, 245, 160, 0.08)';
    ctx.lineWidth = 1;
    for (let y = 32; y < 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
    for (let x = 32; x < 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }

    // Stylized emerald continental landmasses (including Eurasia / Central Asia focus)
    const landClusters: [number, number, number, number, number][] = [
      [118, 86, 46, 26, -0.25],
      [142, 148, 28, 38, 0.2],
      [252, 74, 58, 28, 0.12],
      [268, 128, 36, 42, -0.05],
      [338, 84, 72, 34, 0.08], // Central Asia / Eurasia belt
      [356, 114, 34, 24, -0.15],
      [414, 158, 32, 22, 0.25],
    ];

    landClusters.forEach(([cx, cy, rx, ry, rot]) => {
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      grad.addColorStop(0, '#34d399');
      grad.addColorStop(0.55, '#10b981');
      grad.addColorStop(1, 'rgba(6, 78, 59, 0.0)');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Illuminated eco-hub dots
    const hubs = [
      [335, 86], // Tashkent / Central Asia beacon
      [258, 72],
      [130, 88],
      [388, 96],
      [285, 134],
    ];
    hubs.forEach(([hx, hy]) => {
      const glow = ctx.createRadialGradient(hx, hy, 1, hx, hy, 9);
      glow.addColorStop(0, '#fef08a');
      glow.addColorStop(0.45, 'rgba(0, 245, 160, 0.65)');
      glow.addColorStop(1, 'rgba(0, 245, 160, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(hx, hy, 9, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

export const EcoHero3DBiosphere: React.FC<EcoHero3DBiosphereProps> = ({
  className = '',
  interactive = true,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let pmrem: THREE.PMREMGenerator | null = null;
    let envRenderTarget: THREE.WebGLRenderTarget | null = null;
    let earthTexture: THREE.CanvasTexture | null = null;
    let rafId = 0;
    let disposed = false;

    const disposableGeometries: THREE.BufferGeometry[] = [];
    const disposableMaterials: THREE.Material[] = [];

    try {
      const width = Math.max(120, container.clientWidth || 220);
      const height = Math.max(120, container.clientHeight || 220);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });

      const isSoft = detectSoftwareWebGL(renderer.getContext());
      const dpr = isSoft ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.touchAction = 'pan-y';
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
      camera.position.set(0, 0.22, 4.4);

      if (!isSoft) {
        pmrem = new THREE.PMREMGenerator(renderer);
        const roomEnv = new RoomEnvironment();
        envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
        scene.environment = envRenderTarget.texture;
        roomEnv.dispose();
      }

      // Studio 3-point ecological lighting
      const ambient = new THREE.AmbientLight('#86efac', 0.65);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight('#ecfdf5', 2.4);
      keyLight.position.set(4.2, 3.4, 5.2);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight('#00f5a0', 1.8);
      rimLight.position.set(-4.5, -1.8, -3.5);
      scene.add(rimLight);

      const warmAccent = new THREE.PointLight('#fbbf24', 1.4, 9);
      warmAccent.position.set(2.4, -1.8, 2.6);
      scene.add(warmAccent);

      // Composite Multi-Part Biosphere Group
      const heroGroup = new THREE.Group();
      scene.add(heroGroup);

      // 1. Core Earth Sphere with procedural terrain + specular water sheen
      earthTexture = createProceduralEarthTexture();
      const earthGeo = new THREE.SphereGeometry(1.06, isSoft ? 32 : 48, isSoft ? 24 : 36);
      const earthMat = new THREE.MeshStandardMaterial({
        map: earthTexture,
        roughness: 0.36,
        metalness: 0.22,
        emissive: new THREE.Color('#042f20'),
        emissiveIntensity: 0.45,
      });
      disposableGeometries.push(earthGeo);
      disposableMaterials.push(earthMat);
      const earthMesh = new THREE.Mesh(earthGeo, earthMat);
      earthMesh.rotation.y = -2.3;
      earthMesh.rotation.x = 0.28;
      heroGroup.add(earthMesh);

      // 2. Translucent Fresnel Atmosphere Glass Shell
      const atmoGeo = new THREE.SphereGeometry(1.135, isSoft ? 28 : 40, isSoft ? 20 : 32);
      const atmoMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#34d399'),
        transparent: true,
        opacity: 0.16,
        roughness: 0.12,
        metalness: 0.05,
        transmission: 0.28,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        side: THREE.FrontSide,
      });
      disposableGeometries.push(atmoGeo);
      disposableMaterials.push(atmoMat);
      const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
      heroGroup.add(atmoMesh);

      // 3. Primary Brushed Emerald Orbital Telemetry Ring
      const ringGeo1 = new THREE.TorusGeometry(1.48, 0.022, 16, 84);
      const ringMat1 = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#00f5a0'),
        emissive: new THREE.Color('#059669'),
        emissiveIntensity: 0.75,
        metalness: 0.85,
        roughness: 0.18,
      });
      disposableGeometries.push(ringGeo1);
      disposableMaterials.push(ringMat1);
      const ringMesh1 = new THREE.Mesh(ringGeo1, ringMat1);
      ringMesh1.rotation.set(Math.PI * 0.41, 0.24, 0.12);
      heroGroup.add(ringMesh1);

      // 4. Secondary Tilted Amber Gold EcoCoin Orbit Ring
      const ringGeo2 = new THREE.TorusGeometry(1.66, 0.012, 12, 84);
      const ringMat2 = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#fbbf24'),
        emissive: new THREE.Color('#b45309'),
        emissiveIntensity: 0.5,
        metalness: 0.9,
        roughness: 0.2,
      });
      disposableGeometries.push(ringGeo2);
      disposableMaterials.push(ringMat2);
      const ringMesh2 = new THREE.Mesh(ringGeo2, ringMat2);
      ringMesh2.rotation.set(-Math.PI * 0.34, -0.42, 0.3);
      heroGroup.add(ringMesh2);

      // 5. Orbiting Eco-Satellite Nodes
      const satGroup = new THREE.Group();
      const satGeo = new THREE.OctahedronGeometry(0.075, 1);
      const satMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#fde68a'),
        emissive: new THREE.Color('#f59e0b'),
        emissiveIntensity: 1.2,
        metalness: 0.8,
        roughness: 0.15,
      });
      disposableGeometries.push(satGeo);
      disposableMaterials.push(satMat);
      const satNode = new THREE.Mesh(satGeo, satMat);
      satNode.position.set(1.48, 0, 0);
      satGroup.add(satNode);
      satGroup.rotation.copy(ringMesh1.rotation);
      heroGroup.add(satGroup);

      const nodeGeo2 = new THREE.SphereGeometry(0.052, 16, 16);
      const nodeMat2 = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#a7f3d0'),
        emissive: new THREE.Color('#00f5a0'),
        emissiveIntensity: 1.3,
        metalness: 0.4,
        roughness: 0.2,
      });
      disposableGeometries.push(nodeGeo2);
      disposableMaterials.push(nodeMat2);
      const satGroup2 = new THREE.Group();
      const satNode2 = new THREE.Mesh(nodeGeo2, nodeMat2);
      satNode2.position.set(-1.66, 0, 0);
      satGroup2.add(satNode2);
      satGroup2.rotation.copy(ringMesh2.rotation);
      heroGroup.add(satGroup2);

      // Pointer parallax tracking (subtle & buttery)
      let targetPointerX = 0;
      let targetPointerY = 0;
      const onPointerMove = (e: PointerEvent) => {
        if (!interactive) return;
        const rect = container.getBoundingClientRect();
        targetPointerX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 0.6;
        targetPointerY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 0.4;
      };
      const onPointerLeave = () => {
        targetPointerX = 0;
        targetPointerY = 0;
      };

      if (interactive) {
        container.addEventListener('pointermove', onPointerMove, { passive: true });
        container.addEventListener('pointerleave', onPointerLeave, { passive: true });
      }

      // Visibility & Viewport Pause Guard
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      let inViewport = true;
      const io = new IntersectionObserver(
        entries => {
          inViewport = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.05 }
      );
      io.observe(container);

      const ro = new ResizeObserver(() => {
        if (!renderer || disposed) return;
        const w = Math.max(120, container.clientWidth);
        const h = Math.max(120, container.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      });
      ro.observe(container);

      const clock = new THREE.Clock();
      let renderedStatic = false;

      const animate = () => {
        if (disposed || !renderer) return;
        rafId = requestAnimationFrame(animate);

        if (!inViewport || document.hidden) return;
        if (prefersReduced && renderedStatic) return;

        const dt = Math.min(0.05, clock.getDelta());
        const elapsed = clock.elapsedTime;

        earthMesh.rotation.y += dt * 0.22;
        satGroup.rotation.z += dt * 0.48;
        satGroup2.rotation.z -= dt * 0.34;
        heroGroup.position.y = Math.sin(elapsed * 1.3) * 0.045;

        heroGroup.rotation.y += (targetPointerX - heroGroup.rotation.y) * 0.06;
        heroGroup.rotation.x += (targetPointerY - heroGroup.rotation.x) * 0.06;

        renderer.render(scene, camera);
        renderedStatic = true;
      };

      animate();

      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        io.disconnect();
        ro.disconnect();
        if (interactive) {
          container.removeEventListener('pointermove', onPointerMove);
          container.removeEventListener('pointerleave', onPointerLeave);
        }
        disposableGeometries.forEach(g => g.dispose());
        disposableMaterials.forEach(m => m.dispose());
        earthTexture?.dispose();
        envRenderTarget?.dispose();
        pmrem?.dispose();
        renderer?.dispose();
        if (renderer?.domElement && renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      setWebglFailed(true);
      disposableGeometries.forEach(g => g.dispose());
      disposableMaterials.forEach(m => m.dispose());
      earthTexture?.dispose();
      envRenderTarget?.dispose();
      pmrem?.dispose();
      renderer?.dispose();
    }
  }, [interactive]);

  if (webglFailed) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <div className="relative w-40 h-40 sm:w-48 sm:h-48 rounded-full overflow-hidden border border-[#00F5A0]/45 shadow-[0_0_40px_rgba(0,245,160,0.3)]">
          <img
            src={earthPhoto}
            alt="EcoHero 3D Biosfera"
            className="w-full h-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-radial from-transparent via-transparent to-[#02120C]/70" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      aria-label="Interaktiv 3D EcoHero biosfera xaritasi"
      className={`relative select-none ${className}`}
    />
  );
};

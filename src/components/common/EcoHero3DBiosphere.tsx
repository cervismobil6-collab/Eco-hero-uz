import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import earthPhoto from '../../assets/images/mission_photo_earth_1795603120184.webp';
import {
  ANDIJAN_COORDS,
  EarthTextureBundle,
  GLOBAL_ECO_NODES,
  UZBEKISTAN_BORDER_COORDS,
  UZ_MONITORING_NODES,
  createProceduralEarthTextures,
  latLonToVector3,
} from './earthGlobeTextures';
import { computeDeviceProfile } from '../../utils/devicePerformance';

interface EcoHero3DBiosphereProps {
  className?: string;
  interactive?: boolean;
}

// Pre-allocated temporaries at module scope (zero GC inside animation loop)
const _upVec = new THREE.Vector3(0, 1, 0);
const _tmpVecA = new THREE.Vector3();
const _tmpVecB = new THREE.Vector3();
const _tmpMid = new THREE.Vector3();
const _tmpQuat = new THREE.Quaternion();

// Camera framing constants — guarantees 100% of globe + orbital rings fit without clipping
const GLOBE_FOV_DEG = 34;
const SCENE_BOUNDING_RADIUS = 1.48;
const EARTH_RADIUS = 1.0;

// Initial Y rotation aligning Uzbekistan (~69.5 deg E) directly toward +Z camera
const UZ_INITIAL_YAW = -2.784;

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
    return (
      rendererStr.includes('swiftshader') ||
      rendererStr.includes('llvmpipe') ||
      rendererStr.includes('softpipe') ||
      rendererStr.includes('software') ||
      rendererStr.includes('basic render')
    );
  } catch {
    return false;
  }
}

function computeCameraDistance(aspect: number): number {
  const halfTan = Math.tan(THREE.MathUtils.degToRad(GLOBE_FOV_DEG * 0.5));
  return SCENE_BOUNDING_RADIUS / (halfTan * Math.max(0.45, Math.min(1, aspect)));
}

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.25, 'rgba(0, 245, 160, 0.85)');
    grad.addColorStop(0.6, 'rgba(16, 185, 129, 0.24)');
    grad.addColorStop(1, 'rgba(0, 245, 160, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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
    let textures: EarthTextureBundle | null = null;
    let glowSpriteTex: THREE.CanvasTexture | null = null;
    let rafId = 0;
    let disposed = false;

    const disposableGeometries: THREE.BufferGeometry[] = [];
    const disposableMaterials: THREE.Material[] = [];

    const perfProfile = computeDeviceProfile();
    const isLowPerf = perfProfile.isLowPerf;

    try {
      const initW = Math.max(160, container.clientWidth || 280);
      const initH = Math.max(160, container.clientHeight || 280);
      const initAspect = initW / initH;

      renderer = new THREE.WebGLRenderer({
        antialias: !isLowPerf,
        alpha: true,
        powerPreference: isLowPerf ? 'default' : 'high-performance',
      });

      const isSoft = detectSoftwareWebGL(renderer.getContext());
      const dpr = isLowPerf || isSoft ? 1 : Math.min(window.devicePixelRatio || 1, perfProfile.perfTier === 'balanced' ? 1.5 : 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(initW, initH, false);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;

      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.touchAction = 'pan-y';
      renderer.domElement.style.cursor = interactive ? 'grab' : 'default';

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        setWebglFailed(true);
      };
      const handleContextRestored = () => {
        setWebglFailed(false);
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);
      renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored, false);

      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(GLOBE_FOV_DEG, initAspect, 0.1, 40);
      camera.position.set(0, 0.04, computeCameraDistance(initAspect));
      camera.lookAt(0, 0, 0);

      // Studio PBR Environment IBL (skip expensive PMREM generation on low-end devices)
      if (!isLowPerf) {
        pmrem = new THREE.PMREMGenerator(renderer);
        const roomEnv = new RoomEnvironment();
        envRenderTarget = pmrem.fromScene(roomEnv, 0.04);
        scene.environment = envRenderTarget.texture;
        scene.environmentIntensity = isSoft ? 0.5 : 0.72;
        roomEnv.dispose();
      }

      // Natural Sunlight + Cool Sky/Emerald Fill + Rim Light
      const hemiLight = new THREE.HemisphereLight('#a7f3d0', '#03150e', isLowPerf ? 1.15 : 0.65);
      scene.add(hemiLight);

      const sunDir = new THREE.Vector3(4.8, 2.4, 5.6).normalize();
      const sunLight = new THREE.DirectionalLight('#fffbeb', 2.6);
      sunLight.position.copy(sunDir).multiplyScalar(8);
      scene.add(sunLight);

      const emeraldRimLight = new THREE.DirectionalLight('#00f5a0', 1.45);
      emeraldRimLight.position.set(-5.5, -1.5, -4.0);
      scene.add(emeraldRimLight);

      const goldRimLight = new THREE.PointLight('#fbbf24', 1.1, 10);
      goldRimLight.position.set(2.8, -2.2, 2.4);
      scene.add(goldRimLight);

      // Root Floating Assembly
      const globeRoot = new THREE.Group();
      scene.add(globeRoot);

      // Axial Tilt Assembly (positions Northern Hemisphere / Uzbekistan naturally toward viewer)
      const earthTiltGroup = new THREE.Group();
      earthTiltGroup.rotation.x = 0.34;
      earthTiltGroup.rotation.z = -0.14;
      globeRoot.add(earthTiltGroup);

      // Spinning Planet Group (Earth + Clouds + Uzbekistan Neon Border + Markers + Arcs)
      const planetSpinGroup = new THREE.Group();
      planetSpinGroup.rotation.y = UZ_INITIAL_YAW;
      earthTiltGroup.add(planetSpinGroup);

      // 1. Realistic Earth Surface (Procedural Continents, Oceans, Relief Bump, Specular Roughness, Uzbekistan Glow)
      const isCompactMobile = typeof window !== 'undefined' && window.innerWidth < 640;
      const highDetail = !isLowPerf && !isSoft && !isCompactMobile;
      textures = createProceduralEarthTextures(highDetail);

      const segW = isLowPerf ? 28 : isSoft ? 40 : 64;
      const segH = isLowPerf ? 20 : isSoft ? 28 : 44;

      const earthGeo = new THREE.SphereGeometry(EARTH_RADIUS, segW, segH);
      const earthMat = new THREE.MeshStandardMaterial({
        map: textures.albedoMap,
        bumpMap: textures.bumpMap,
        bumpScale: 0.036,
        roughnessMap: textures.roughnessMap,
        roughness: 0.92,
        metalness: 0.08,
        emissive: new THREE.Color('#ffffff'),
        emissiveMap: textures.emissiveMap,
        emissiveIntensity: 0.92,
      });
      disposableGeometries.push(earthGeo);
      disposableMaterials.push(earthMat);
      const earthMesh = new THREE.Mesh(earthGeo, earthMat);
      planetSpinGroup.add(earthMesh);

      // 2. Dynamic Cloud Layer (rotates slightly faster than surface)
      const cloudGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.016, segW, segH);
      const cloudMat = new THREE.MeshStandardMaterial({
        map: textures.cloudMap,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        roughness: 0.95,
        metalness: 0.0,
      });
      disposableGeometries.push(cloudGeo);
      disposableMaterials.push(cloudMat);
      const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
      planetSpinGroup.add(cloudMesh);

      // 3. Subtle Digital Latitude / Longitude Telemetry Grid
      const gridPoints: THREE.Vector3[] = [];
      const gridR = EARTH_RADIUS * 1.004;
      for (let lat = -60; lat <= 60; lat += 30) {
        for (let lon = -180; lon < 180; lon += 6) {
          gridPoints.push(
            latLonToVector3(lat, lon, gridR, new THREE.Vector3()),
            latLonToVector3(lat, lon + 6, gridR, new THREE.Vector3())
          );
        }
      }
      for (let lon = -180; lon < 180; lon += 30) {
        for (let lat = -84; lat < 84; lat += 6) {
          gridPoints.push(
            latLonToVector3(lat, lon, gridR, new THREE.Vector3()),
            latLonToVector3(lat + 6, lon, gridR, new THREE.Vector3())
          );
        }
      }
      const gridGeo = new THREE.BufferGeometry().setFromPoints(gridPoints);
      const gridMat = new THREE.LineBasicMaterial({
        color: new THREE.Color('#00f5a0'),
        transparent: true,
        opacity: 0.06,
        depthWrite: false,
      });
      disposableGeometries.push(gridGeo);
      disposableMaterials.push(gridMat);
      const gridLines = new THREE.LineSegments(gridGeo, gridMat);
      planetSpinGroup.add(gridLines);

      // 4. Uzbekistan Territory Glowing Green Neon Contour
      const uzBorderVecs = UZBEKISTAN_BORDER_COORDS.map(([lon, lat]) =>
        latLonToVector3(lat, lon, EARTH_RADIUS * 1.008, new THREE.Vector3())
      );
      if (uzBorderVecs.length > 2) {
        uzBorderVecs.push(uzBorderVecs[0].clone());
        const uzCurve = new THREE.CatmullRomCurve3(uzBorderVecs, false);
        const uzTubeGeo = new THREE.TubeGeometry(uzCurve, 96, 0.0055, 6, false);
        const uzTubeMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color('#00f5a0'),
          transparent: true,
          opacity: 0.95,
        });
        disposableGeometries.push(uzTubeGeo);
        disposableMaterials.push(uzTubeMat);
        planetSpinGroup.add(new THREE.Mesh(uzTubeGeo, uzTubeMat));
      }

      // 5. Inner Surface Atmospheric Limb Scatter (Sun-Aware Fresnel)
      const innerAtmoGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.012, segW, segH);
      const innerAtmoMat = new THREE.ShaderMaterial({
        uniforms: {
          uSunDir: { value: sunDir.clone() },
          uColorDay: { value: new THREE.Color('#34d399') },
          uColorRim: { value: new THREE.Color('#38bdf8') },
        },
        vertexShader: `
          varying vec3 vNormalWorld;
          varying vec3 vViewDir;
          void main() {
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vNormalWorld = normalize(mat3(modelMatrix) * normal);
            vViewDir = normalize(cameraPosition - worldPos.xyz);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: `
          uniform vec3 uSunDir;
          uniform vec3 uColorDay;
          uniform vec3 uColorRim;
          varying vec3 vNormalWorld;
          varying vec3 vViewDir;
          void main() {
            float ndotv = clamp(dot(normalize(vNormalWorld), normalize(vViewDir)), 0.0, 1.0);
            float fresnel = pow(1.0 - ndotv, 3.2);
            float sunFactor = smoothstep(-0.35, 0.75, dot(normalize(vNormalWorld), uSunDir));
            vec3 col = mix(uColorRim, uColorDay, sunFactor * 0.65 + 0.25);
            float alpha = fresnel * (0.28 + 0.52 * sunFactor);
            gl_FragColor = vec4(col, alpha);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.FrontSide,
      });
      disposableGeometries.push(innerAtmoGeo);
      disposableMaterials.push(innerAtmoMat);
      planetSpinGroup.add(new THREE.Mesh(innerAtmoGeo, innerAtmoMat));

      // 6. Outer Atmospheric Halo Shell
      const outerAtmoGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.115, segW, segH);
      const outerAtmoMat = new THREE.ShaderMaterial({
        uniforms: {
          uGlowColor: { value: new THREE.Color('#00f5a0') },
          uCyanColor: { value: new THREE.Color('#0ea5e9') },
        },
        vertexShader: `
          varying vec3 vNormalWorld;
          varying vec3 vViewDir;
          void main() {
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vNormalWorld = normalize(mat3(modelMatrix) * normal);
            vViewDir = normalize(cameraPosition - worldPos.xyz);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: `
          uniform vec3 uGlowColor;
          uniform vec3 uCyanColor;
          varying vec3 vNormalWorld;
          varying vec3 vViewDir;
          void main() {
            float viewDot = dot(normalize(vNormalWorld), normalize(vViewDir));
            float rim = pow(clamp(0.62 - viewDot, 0.0, 1.0), 2.8);
            vec3 col = mix(uCyanColor, uGlowColor, 0.62);
            gl_FragColor = vec4(col, rim * 0.55);
          }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.BackSide,
      });
      disposableGeometries.push(outerAtmoGeo);
      disposableMaterials.push(outerAtmoMat);
      earthTiltGroup.add(new THREE.Mesh(outerAtmoGeo, outerAtmoMat));

      // 7. Andijan Primary Beacon + Regional & Global Monitoring Nodes
      glowSpriteTex = createGlowSpriteTexture();
      const nodeGeo = new THREE.SphereGeometry(0.014, 12, 12);
      const uzNodeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#6ee7b7') });
      const globalNodeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#fbbf24') });
      disposableGeometries.push(nodeGeo);
      disposableMaterials.push(uzNodeMat, globalNodeMat);

      // Uzbekistan nodes
      UZ_MONITORING_NODES.forEach(node => {
        if (node.isPrimary) return;
        const pos = latLonToVector3(node.lat, node.lon, EARTH_RADIUS * 1.008, new THREE.Vector3());
        const dot = new THREE.Mesh(nodeGeo, uzNodeMat);
        dot.position.copy(pos);
        planetSpinGroup.add(dot);
      });

      // Global eco-hub nodes
      GLOBAL_ECO_NODES.forEach(node => {
        const pos = latLonToVector3(node.lat, node.lon, EARTH_RADIUS * 1.008, new THREE.Vector3());
        const dot = new THREE.Mesh(nodeGeo, globalNodeMat);
        dot.position.copy(pos);
        planetSpinGroup.add(dot);
      });

      // Andijan Bright Beacon Pin (40.7821 N, 72.3442 E)
      const andijanSurfacePos = latLonToVector3(
        ANDIJAN_COORDS.lat,
        ANDIJAN_COORDS.lon,
        EARTH_RADIUS * 1.006,
        new THREE.Vector3()
      );
      const andijanNormal = andijanSurfacePos.clone().normalize();
      const andijanGroup = new THREE.Group();
      andijanGroup.position.copy(andijanSurfacePos);
      andijanGroup.quaternion.setFromUnitVectors(_upVec, andijanNormal);
      planetSpinGroup.add(andijanGroup);

      // Base glowing ring + animated radar pulse ring
      const beaconRingGeo = new THREE.RingGeometry(0.018, 0.032, 28);
      beaconRingGeo.rotateX(-Math.PI / 2);
      const beaconRingMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#fbbf24'),
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      disposableGeometries.push(beaconRingGeo);
      disposableMaterials.push(beaconRingMat);
      const beaconBaseRing = new THREE.Mesh(beaconRingGeo, beaconRingMat);
      beaconBaseRing.position.y = 0.004;
      andijanGroup.add(beaconBaseRing);

      const pulseRingGeo = new THREE.RingGeometry(0.025, 0.04, 32);
      pulseRingGeo.rotateX(-Math.PI / 2);
      const pulseRingMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#00f5a0'),
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      disposableGeometries.push(pulseRingGeo);
      disposableMaterials.push(pulseRingMat);
      const pulseRingMesh = new THREE.Mesh(pulseRingGeo, pulseRingMat);
      pulseRingMesh.position.y = 0.006;
      andijanGroup.add(pulseRingMesh);

      // Vertical telemetry light stem
      const stemGeo = new THREE.CylinderGeometry(0.004, 0.01, 0.16, 10);
      stemGeo.translate(0, 0.08, 0);
      const stemMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#00f5a0'),
        transparent: true,
        opacity: 0.9,
      });
      disposableGeometries.push(stemGeo);
      disposableMaterials.push(stemMat);
      andijanGroup.add(new THREE.Mesh(stemGeo, stemMat));

      // Bright gold-emerald beacon diamond tip + radial halo sprite
      const tipGeo = new THREE.OctahedronGeometry(0.032, 0);
      const tipMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#fef08a'),
        emissive: new THREE.Color('#00f5a0'),
        emissiveIntensity: 2.2,
        roughness: 0.15,
        metalness: 0.5,
      });
      disposableGeometries.push(tipGeo);
      disposableMaterials.push(tipMat);
      const andijanTip = new THREE.Mesh(tipGeo, tipMat);
      andijanTip.position.y = 0.17;
      andijanGroup.add(andijanTip);

      const haloSpriteMat = new THREE.SpriteMaterial({
        map: glowSpriteTex,
        color: new THREE.Color('#00f5a0'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.9,
      });
      disposableMaterials.push(haloSpriteMat);
      const andijanHalo = new THREE.Sprite(haloSpriteMat);
      andijanHalo.position.y = 0.17;
      andijanHalo.scale.set(0.24, 0.24, 1);
      andijanGroup.add(andijanHalo);

      // 8. Geodesic Telemetry Network Arcs connecting Andijan to key monitoring stations
      const arcTargets: ReadonlyArray<{ lat: number; lon: number; isGold?: boolean; height: number }> = [
        { lat: 41.2995, lon: 69.2401, height: 1.12 }, // Tashkent
        { lat: 42.4619, lon: 59.6166, height: 1.2 }, // Nukus
        { lat: 39.6542, lon: 66.9597, height: 1.13 }, // Samarkand
        { lat: 50.11, lon: 8.682, isGold: true, height: 1.38 }, // Frankfurt
        { lat: 25.204, lon: 55.27, height: 1.22 }, // Dubai
        { lat: 35.676, lon: 139.65, isGold: true, height: 1.4 }, // Tokyo
        { lat: 1.352, lon: 103.819, height: 1.35 }, // Singapore
      ];

      const packetCurves: THREE.QuadraticBezierCurve3[] = [];
      const packetMeshes: THREE.Mesh[] = [];
      const packetGeo = new THREE.SphereGeometry(0.013, 10, 10);
      const packetMatGreen = new THREE.MeshBasicMaterial({ color: new THREE.Color('#a7f3d0') });
      const packetMatGold = new THREE.MeshBasicMaterial({ color: new THREE.Color('#fde68a') });
      disposableGeometries.push(packetGeo);
      disposableMaterials.push(packetMatGreen, packetMatGold);

      arcTargets.forEach((target, idx) => {
        latLonToVector3(ANDIJAN_COORDS.lat, ANDIJAN_COORDS.lon, EARTH_RADIUS * 1.008, _tmpVecA);
        latLonToVector3(target.lat, target.lon, EARTH_RADIUS * 1.008, _tmpVecB);
        _tmpMid
          .addVectors(_tmpVecA, _tmpVecB)
          .multiplyScalar(0.5)
          .normalize()
          .multiplyScalar(target.height);

        const curve = new THREE.QuadraticBezierCurve3(
          _tmpVecA.clone(),
          _tmpMid.clone(),
          _tmpVecB.clone()
        );
        const arcPts = curve.getPoints(36);
        const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPts);
        const arcMat = new THREE.LineBasicMaterial({
          color: new THREE.Color(target.isGold ? '#fbbf24' : '#00f5a0'),
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
        });
        disposableGeometries.push(arcGeo);
        disposableMaterials.push(arcMat);
        planetSpinGroup.add(new THREE.Line(arcGeo, arcMat));

        if (idx % 2 === 0 || target.isGold) {
          packetCurves.push(curve);
          const pkt = new THREE.Mesh(packetGeo, target.isGold ? packetMatGold : packetMatGreen);
          planetSpinGroup.add(pkt);
          packetMeshes.push(pkt);
        }
      });

      // 9. Twin Refined Orbital Rings (Emerald + Gold) + Orbiting Telemetry Satellites
      const ringGeo1 = new THREE.TorusGeometry(1.26, 0.0065, 12, 120);
      const ringMat1 = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#00f5a0'),
        emissive: new THREE.Color('#059669'),
        emissiveIntensity: 0.9,
        metalness: 0.85,
        roughness: 0.2,
        transparent: true,
        opacity: 0.85,
      });
      disposableGeometries.push(ringGeo1);
      disposableMaterials.push(ringMat1);
      const ringMesh1 = new THREE.Mesh(ringGeo1, ringMat1);
      ringMesh1.rotation.set(Math.PI * 0.43, 0.22, 0.14);
      globeRoot.add(ringMesh1);

      const ringGeo2 = new THREE.TorusGeometry(1.36, 0.005, 12, 120);
      const ringMat2 = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#fbbf24'),
        emissive: new THREE.Color('#d97706'),
        emissiveIntensity: 0.75,
        metalness: 0.9,
        roughness: 0.18,
        transparent: true,
        opacity: 0.78,
      });
      disposableGeometries.push(ringGeo2);
      disposableMaterials.push(ringMat2);
      const ringMesh2 = new THREE.Mesh(ringGeo2, ringMat2);
      ringMesh2.rotation.set(-Math.PI * 0.36, -0.38, 0.28);
      globeRoot.add(ringMesh2);

      // Orbiting satellites on both rings
      const satGeo1 = new THREE.OctahedronGeometry(0.036, 0);
      const satMat1 = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#a7f3d0'),
        emissive: new THREE.Color('#00f5a0'),
        emissiveIntensity: 1.5,
        metalness: 0.6,
        roughness: 0.2,
      });
      disposableGeometries.push(satGeo1);
      disposableMaterials.push(satMat1);
      const satOrbit1 = new THREE.Group();
      satOrbit1.rotation.copy(ringMesh1.rotation);
      const satNode1 = new THREE.Mesh(satGeo1, satMat1);
      satNode1.position.set(1.26, 0, 0);
      satOrbit1.add(satNode1);
      globeRoot.add(satOrbit1);

      const satGeo2 = new THREE.SphereGeometry(0.028, 12, 12);
      const satMat2 = new THREE.MeshStandardMaterial({
        color: new THREE.Color('#fde68a'),
        emissive: new THREE.Color('#fbbf24'),
        emissiveIntensity: 1.4,
        metalness: 0.7,
        roughness: 0.2,
      });
      disposableGeometries.push(satGeo2);
      disposableMaterials.push(satMat2);
      const satOrbit2 = new THREE.Group();
      satOrbit2.rotation.copy(ringMesh2.rotation);
      const satNode2 = new THREE.Mesh(satGeo2, satMat2);
      satNode2.position.set(-1.36, 0, 0);
      satOrbit2.add(satNode2);
      globeRoot.add(satOrbit2);

      // 10. Subtle Deep-Space Eco Particles (inside scene background depth)
      const starCount = isLowPerf ? 30 : isSoft ? 55 : 95;
      const starPositions = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 2.1 + Math.random() * 1.4;
        starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        starPositions[i * 3 + 1] = r * Math.cos(phi);
        starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
      const starMat = new THREE.PointsMaterial({
        color: new THREE.Color('#a7f3d0'),
        size: 0.022,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      });
      disposableGeometries.push(starGeo);
      disposableMaterials.push(starMat);
      const starField = new THREE.Points(starGeo, starMat);
      scene.add(starField);

      // Interactive Drag + Gentle Parallax Control
      let isDragging = false;
      let lastPointerX = 0;
      let lastPointerY = 0;
      let dragVelX = 0;
      let dragVelY = 0;
      let targetTiltX = 0;
      let targetTiltY = 0;

      const onPointerDown = (e: PointerEvent) => {
        if (!interactive) return;
        isDragging = true;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        dragVelX = 0;
        dragVelY = 0;
        renderer!.domElement.style.cursor = 'grabbing';
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!interactive) return;
        const rect = container.getBoundingClientRect();
        if (isDragging) {
          const dx = e.clientX - lastPointerX;
          const dy = e.clientY - lastPointerY;
          lastPointerX = e.clientX;
          lastPointerY = e.clientY;
          dragVelX = dx * 0.0085;
          dragVelY = dy * 0.0055;
          planetSpinGroup.rotation.y += dragVelX;
          earthTiltGroup.rotation.x = THREE.MathUtils.clamp(
            earthTiltGroup.rotation.x + dragVelY,
            -0.55,
            0.95
          );
        } else {
          targetTiltY = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 0.16;
          targetTiltX = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 0.12;
        }
      };

      const onPointerUp = () => {
        if (!interactive) return;
        isDragging = false;
        renderer!.domElement.style.cursor = 'grab';
      };

      const onPointerLeave = () => {
        isDragging = false;
        targetTiltX = 0;
        targetTiltY = 0;
        if (renderer) renderer.domElement.style.cursor = interactive ? 'grab' : 'default';
      };

      if (interactive) {
        container.addEventListener('pointerdown', onPointerDown, { passive: true });
        container.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('pointerup', onPointerUp, { passive: true });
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
        const w = Math.max(160, container.clientWidth);
        const h = Math.max(160, container.clientHeight);
        const aspect = w / h;
        camera.aspect = aspect;
        camera.position.z = computeCameraDistance(aspect);
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      });
      ro.observe(container);

      // Software WebGL Fence Scheduler (prevents software rasterizer queue backlog)
      const webgl2 = isSoft ? (renderer.getContext() as WebGL2RenderingContext) : null;
      const canFence = Boolean(webgl2 && typeof webgl2.fenceSync === 'function');
      const afterDraw = (cb: () => void) => {
        if (!isSoft || !canFence || !webgl2) {
          rafId = requestAnimationFrame(cb);
          return;
        }
        const sync = webgl2.fenceSync(webgl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (!sync) {
          rafId = requestAnimationFrame(cb);
          return;
        }
        webgl2.flush();
        const poll = () => {
          if (disposed) {
            webgl2.deleteSync(sync);
            return;
          }
          const status = webgl2.getSyncParameter(sync, webgl2.SYNC_STATUS);
          if (status === webgl2.SIGNALED || status === undefined) {
            webgl2.deleteSync(sync);
            rafId = requestAnimationFrame(cb);
          } else {
            rafId = requestAnimationFrame(poll);
          }
        };
        rafId = requestAnimationFrame(poll);
      };

      const clock = new THREE.Clock();
      let renderedStatic = false;
      let elapsedAccum = 0;
      let lowPerfThrottle = 0;

      const tick = () => {
        if (disposed || !renderer) return;

        if (!inViewport || document.hidden) {
          rafId = requestAnimationFrame(tick);
          return;
        }

        if (prefersReduced && renderedStatic) {
          rafId = requestAnimationFrame(tick);
          return;
        }

        const dt = Math.min(0.05, clock.getDelta());
        if (isLowPerf && renderedStatic && !isDragging) {
          lowPerfThrottle += dt;
          if (lowPerfThrottle < 0.06) {
            rafId = requestAnimationFrame(tick);
            return;
          }
          lowPerfThrottle = 0;
        }
        const effectiveDt = isLowPerf && !isDragging ? 0.055 : dt;
        elapsedAccum += effectiveDt;

        // Smooth continuous Earth + cloud rotation + drag inertia
        if (!isDragging) {
          dragVelX = THREE.MathUtils.damp(dragVelX, 0, 4.5, effectiveDt);
          planetSpinGroup.rotation.y += effectiveDt * 0.13 + dragVelX;
          earthTiltGroup.rotation.x = THREE.MathUtils.damp(earthTiltGroup.rotation.x, 0.34, 2.2, effectiveDt);
        }
        cloudMesh.rotation.y += effectiveDt * 0.032;

        // Subtle orbital ring satellites
        satOrbit1.rotation.z += effectiveDt * 0.42;
        satOrbit2.rotation.z -= effectiveDt * 0.31;

        // Smooth Andijan radar pulse & rotating diamond crystal
        const pulsePhase = (elapsedAccum * 0.72) % 1;
        const pulseScale = 1 + pulsePhase * 2.4;
        pulseRingMesh.scale.set(pulseScale, 1, pulseScale);
        pulseRingMat.opacity = (1 - pulsePhase) * 0.82;
        andijanTip.rotation.y += effectiveDt * 1.4;

        // Telemetry packets gliding along geopolitical eco arcs
        for (let i = 0; i < packetMeshes.length; i++) {
          const curve = packetCurves[i];
          const mesh = packetMeshes[i];
          const t = (elapsedAccum * (0.28 + i * 0.05) + i * 0.31) % 1;
          curve.getPointAt(t, _tmpVecA);
          mesh.position.copy(_tmpVecA);
        }

        // Subtle gentle float & pointer tilt
        globeRoot.position.y = Math.sin(elapsedAccum * 1.15) * 0.028;
        globeRoot.rotation.y = THREE.MathUtils.damp(globeRoot.rotation.y, targetTiltY, 4.5, effectiveDt);
        globeRoot.rotation.x = THREE.MathUtils.damp(globeRoot.rotation.x, targetTiltX, 4.5, effectiveDt);
        starField.rotation.y -= effectiveDt * 0.015;

        renderer.render(scene, camera);
        renderedStatic = true;

        afterDraw(tick);
      };

      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        io.disconnect();
        ro.disconnect();
        if (interactive) {
          container.removeEventListener('pointerdown', onPointerDown);
          container.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', onPointerUp);
          container.removeEventListener('pointerleave', onPointerLeave);
        }
        disposableGeometries.forEach(g => g.dispose());
        disposableMaterials.forEach(m => m.dispose());
        textures?.albedoMap.dispose();
        textures?.bumpMap.dispose();
        textures?.roughnessMap.dispose();
        textures?.emissiveMap.dispose();
        textures?.cloudMap.dispose();
        glowSpriteTex?.dispose();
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
      textures?.albedoMap.dispose();
      textures?.bumpMap.dispose();
      textures?.roughnessMap.dispose();
      textures?.emissiveMap.dispose();
      textures?.cloudMap.dispose();
      glowSpriteTex?.dispose();
      envRenderTarget?.dispose();
      pmrem?.dispose();
      renderer?.dispose();
    }
  }, [interactive]);

  if (webglFailed) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-full overflow-hidden border border-[#8CE09F]/45 shadow-[0_14px_34px_-12px_rgba(45,106,66,0.45)]">
          <img
            src={earthPhoto}
            alt="EcoHero 3D Yer sayyorasi"
            className="w-full h-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-radial from-transparent via-transparent to-[#0E1411]/55" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      aria-label="Interaktiv 3D EcoHero Yer sayyorasi va Andijon monitoring nuqtasi"
      className={`relative select-none ${className}`}
    />
  );
};

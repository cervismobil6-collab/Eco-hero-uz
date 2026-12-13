import * as THREE from 'three';

export interface GeoMonitoringNode {
  id: string;
  name: string;
  lat: number;
  lon: number;
  isPrimary?: boolean;
}

/**
 * Single source of truth for Uzbekistan border coordinates ([lon, lat] degrees)
 * Used both for procedural emissive surface mask and 3D neon border contour.
 */
export const UZBEKISTAN_BORDER_COORDS: ReadonlyArray<readonly [number, number]> = [
  [56.0, 45.1],
  [58.6, 45.6],
  [60.9, 44.3],
  [62.2, 43.4],
  [64.5, 42.6],
  [66.0, 41.3],
  [67.9, 41.0],
  [69.3, 41.9],
  [70.3, 42.1],
  [71.1, 41.4],
  [72.2, 41.2],
  [73.1, 40.8], // Eastern Fergana Valley / Andijan tip
  [72.7, 40.4],
  [71.8, 40.0],
  [70.6, 40.2],
  [69.4, 40.5],
  [68.7, 40.0],
  [67.7, 39.4],
  [68.1, 38.4],
  [67.7, 37.3],
  [66.5, 37.4],
  [64.9, 38.6],
  [62.4, 39.9],
  [60.3, 41.1],
  [58.0, 41.4],
  [56.9, 42.1],
  [56.0, 43.2],
];

export const ANDIJAN_COORDS = {
  lat: 40.7821,
  lon: 72.3442,
} as const;

export const UZ_MONITORING_NODES: ReadonlyArray<GeoMonitoringNode> = [
  { id: 'andijan', name: 'Andijon', lat: 40.7821, lon: 72.3442, isPrimary: true },
  { id: 'tashkent', name: 'Toshkent', lat: 41.2995, lon: 69.2401 },
  { id: 'fergana', name: "Farg'ona", lat: 40.3842, lon: 71.7843 },
  { id: 'namangan', name: 'Namangan', lat: 41.0011, lon: 71.6726 },
  { id: 'samarkand', name: 'Samarqand', lat: 39.6542, lon: 66.9597 },
  { id: 'bukhara', name: 'Buxoro', lat: 39.7747, lon: 64.4286 },
  { id: 'karshi', name: 'Qarshi', lat: 38.8606, lon: 65.7891 },
  { id: 'termez', name: 'Termiz', lat: 37.2242, lon: 67.2783 },
  { id: 'nukus', name: 'Nukus', lat: 42.4619, lon: 59.6166 },
];

export const GLOBAL_ECO_NODES: ReadonlyArray<GeoMonitoringNode> = [
  { id: 'almaty', name: 'Almati', lat: 43.238, lon: 76.945 },
  { id: 'dubai', name: 'Dubay', lat: 25.204, lon: 55.27 },
  { id: 'frankfurt', name: 'Frankfurt', lat: 50.11, lon: 8.682 },
  { id: 'singapore', name: 'Singapur', lat: 1.352, lon: 103.819 },
  { id: 'tokyo', name: 'Tokio', lat: 35.676, lon: 139.65 },
  { id: 'nairobi', name: 'Nayrobi', lat: -1.292, lon: 36.822 },
  { id: 'newyork', name: 'Nyu-York', lat: 40.712, lon: -74.006 },
  { id: 'saopaulo', name: 'San-Paulu', lat: -23.55, lon: -46.633 },
];

/**
 * Exact spherical projection matching Three.js SphereGeometry UV orientation.
 */
export function latLonToVector3(
  latDeg: number,
  lonDeg: number,
  radius: number,
  target = new THREE.Vector3()
): THREE.Vector3 {
  const phi = ((lonDeg + 180) * Math.PI) / 180;
  const theta = ((90 - latDeg) * Math.PI) / 180;
  const sinTheta = Math.sin(theta);

  target.set(
    -radius * Math.cos(phi) * sinTheta,
    radius * Math.cos(theta),
    radius * Math.sin(phi) * sinTheta
  );
  return target;
}

// World continent & major island polygons in [lon, lat] degrees
const WORLD_LANDMASSES: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  // North America
  [
    [-168, 65], [-162, 70], [-140, 70], [-125, 71], [-110, 74], [-92, 74], [-78, 72],
    [-64, 64], [-55, 52], [-66, 44], [-74, 40], [-81, 30], [-80, 25], [-83, 29],
    [-90, 29], [-97, 26], [-96, 19], [-90, 21], [-87, 21], [-88, 16], [-83, 14],
    [-83, 9], [-78, 8], [-80, 7], [-85, 10], [-92, 14], [-105, 19], [-110, 24],
    [-117, 32], [-124, 40], [-125, 48], [-135, 57], [-150, 60], [-161, 55], [-166, 60],
  ],
  // Greenland
  [
    [-56, 66], [-52, 73], [-38, 81], [-18, 82], [-16, 75], [-24, 70], [-36, 65], [-44, 60], [-52, 62],
  ],
  // Cuba & Hispaniola
  [[-84, 22], [-79, 23], [-74, 20], [-78, 20]],
  [[-74, 19], [-69, 19], [-69, 18], [-74, 18]],
  // South America
  [
    [-78, 9], [-72, 12], [-64, 10], [-58, 7], [-50, 1], [-42, -3], [-35, -6], [-38, -14],
    [-41, -22], [-48, -28], [-53, -34], [-62, -40], [-66, -47], [-68, -54], [-72, -54],
    [-75, -46], [-72, -36], [-71, -24], [-77, -12], [-81, -5], [-79, 2],
  ],
  // Eurasia (Europe + Asia)
  [
    [-9, 37], [-9, 43], [-2, 44], [-4, 48], [2, 51], [8, 54], [9, 57], [5, 61], [12, 66],
    [20, 70], [30, 71], [42, 68], [58, 70], [72, 73], [92, 76], [108, 77], [128, 73],
    [146, 71], [170, 68], [179, 65], [170, 60], [160, 56], [156, 51], [142, 54], [135, 44],
    [129, 40], [127, 35], [122, 37], [122, 30], [116, 23], [108, 21], [109, 12], [104, 10],
    [100, 13], [103, 2], [99, 7], [96, 16], [90, 22], [84, 18], [80, 12], [77, 8],
    [73, 18], [68, 23], [62, 25], [56, 27], [51, 26], [56, 23], [59, 21], [52, 15],
    [44, 12], [40, 18], [35, 28], [33, 31], [35, 36], [27, 37], [24, 38], [22, 37],
    [19, 40], [14, 45], [16, 40], [12, 42], [7, 44], [3, 42], [-5, 36],
  ],
  // UK & Ireland
  [[-6, 50], [-5, 55], [-6, 58], [-2, 58], [1, 53], [1, 51]],
  [[-10, 52], [-9, 55], [-6, 55], [-6, 52]],
  // Iceland
  [[-24, 65], [-19, 66], [-14, 65], [-18, 63]],
  // Africa
  [
    [-17, 15], [-17, 21], [-13, 28], [-6, 36], [4, 37], [10, 37], [12, 33], [22, 32],
    [32, 31], [36, 24], [41, 15], [44, 11], [51, 12], [47, 4], [41, -3], [40, -11],
    [35, -20], [31, -30], [23, -34], [18, -34], [14, -22], [12, -12], [9, -1],
    [8, 4], [2, 6], [-8, 5], [-14, 10],
  ],
  // Madagascar
  [[44, -25], [45, -18], [49, -12], [50, -16], [47, -24]],
  // Sri Lanka
  [[80, 9], [82, 8], [81, 6], [80, 7]],
  // Japan
  [[130, 32], [134, 34], [139, 36], [141, 41], [145, 44], [141, 45], [139, 39], [135, 36], [130, 34]],
  // Taiwan & Philippines
  [[120, 22], [122, 25], [121, 22]],
  [[120, 14], [122, 18], [124, 14], [126, 7], [122, 7]],
  // Sumatra, Java, Borneo, Sulawesi
  [[95, 5], [102, 1], [105, -5], [102, -4], [97, 2]],
  [[106, -7], [114, -8], [114, -7], [106, -6]],
  [[109, 1], [117, 6], [118, 1], [115, -3], [110, -2]],
  [[119, -5], [123, 1], [125, 1], [122, -4]],
  // New Guinea
  [[131, -2], [141, -3], [150, -10], [144, -8], [136, -5]],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [136, -12], [142, -11], [146, -18], [153, -26],
    [150, -35], [144, -38], [137, -35], [130, -32], [122, -34], [115, -34], [113, -26],
  ],
  // Tasmania & New Zealand
  [[145, -41], [148, -41], [147, -43]],
  [[172, -35], [178, -38], [174, -42], [167, -46], [170, -45], [176, -40]],
  // Antarctica continent edge
  [
    [-180, -76], [-150, -78], [-120, -74], [-90, -73], [-64, -64], [-55, -72], [-30, -76],
    [0, -70], [35, -69], [70, -68], [105, -67], [140, -67], [170, -72], [180, -76],
    [180, -90], [-180, -90],
  ],
];

// Major inland seas to carve out of Eurasia (Caspian Sea, Black Sea, Aral remnant, Mediterranean pockets)
const INLAND_SEAS: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  // Caspian Sea (west of Uzbekistan!)
  [[47.5, 45.5], [52.5, 46.5], [54.2, 42.2], [53.8, 37.5], [49.8, 36.8], [48.6, 39.8], [49.2, 42.8]],
  // Black Sea
  [[28.0, 42.0], [31.5, 46.2], [38.5, 45.5], [41.5, 41.8], [36.0, 41.2], [29.2, 41.3]],
  // Mediterranean Sea cut-in
  [[-5.2, 36.0], [2.5, 41.0], [8.5, 43.2], [13.5, 45.0], [18.5, 40.5], [24.0, 38.0], [35.5, 36.2], [34.0, 31.4], [20.0, 31.8], [10.8, 36.8], [-5.2, 35.8]],
  // Red Sea
  [[32.8, 29.5], [35.0, 27.5], [40.2, 19.0], [43.2, 12.8], [41.8, 13.5], [37.5, 20.5], [33.5, 27.8]],
  // Persian Gulf
  [[48.5, 30.0], [56.2, 26.5], [54.2, 24.4], [49.5, 27.5]],
  // Hudson Bay
  [[-94, 63], [-82, 63], [-78, 56], [-82, 52], [-90, 56]],
];

// Deterministic fast 3D hash noise (zero seams across +/-180 deg longitude and poles)
function hash3(ix: number, iy: number, iz: number): number {
  let n = (ix * 374761393 + iy * 668265263 + iz * 2147483647) | 0;
  n = ((n ^ (n >> 13)) * 1274126177) | 0;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function valueNoise3D(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);

  const fx = smoothstep(x - ix);
  const fy = smoothstep(y - iy);
  const fz = smoothstep(z - iz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * fx;
  const nx10 = n010 + (n110 - n010) * fx;
  const nx01 = n001 + (n101 - n001) * fx;
  const nx11 = n011 + (n111 - n011) * fx;

  const nxy0 = nx00 + (nx10 - nx00) * fy;
  const nxy1 = nx01 + (nx11 - nx01) * fy;

  return nxy0 + (nxy1 - nxy0) * fz;
}

function fbm3D(x: number, y: number, z: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * valueNoise3D(x * freq, y * freq, z * freq);
    freq *= 2.07;
    amp *= 0.5;
  }
  return value;
}

function drawGeoPolygon(
  ctx: CanvasRenderingContext2D,
  coords: ReadonlyArray<readonly [number, number]>,
  width: number,
  height: number
) {
  if (coords.length === 0) return;
  ctx.beginPath();
  coords.forEach(([lon, lat], idx) => {
    const x = ((lon + 180) / 360) * width;
    const y = ((90 - lat) / 180) * height;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fill();
}

function gaussianLatLon(lat: number, lon: number, cLat: number, cLon: number, rLat: number, rLon: number): number {
  const dLat = (lat - cLat) / rLat;
  const dLon = (lon - cLon) / rLon;
  const d2 = dLat * dLat + dLon * dLon;
  return d2 > 9 ? 0 : Math.exp(-d2);
}

export interface EarthTextureBundle {
  albedoMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
  cloudMap: THREE.CanvasTexture;
}

export function createProceduralEarthTextures(highDetail: boolean): EarthTextureBundle {
  const width = highDetail ? 1536 : 1024;
  const height = highDetail ? 768 : 512;

  // 1. Offscreen land + Uzbekistan masks
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = width;
  maskCanvas.height = height;
  const maskCtx = maskCanvas.getContext('2d');

  const uzCanvas = document.createElement('canvas');
  uzCanvas.width = width;
  uzCanvas.height = height;
  const uzCtx = uzCanvas.getContext('2d');

  if (maskCtx) {
    maskCtx.fillStyle = '#000000';
    maskCtx.fillRect(0, 0, width, height);

    // Slight coast softness before threshold creates natural bays & peninsulas with noise
    maskCtx.shadowColor = '#ffffff';
    maskCtx.shadowBlur = highDetail ? 7 : 5;
    maskCtx.fillStyle = '#ffffff';
    WORLD_LANDMASSES.forEach(poly => drawGeoPolygon(maskCtx, poly, width, height));

    maskCtx.shadowBlur = highDetail ? 4 : 3;
    maskCtx.shadowColor = '#000000';
    maskCtx.fillStyle = '#000000';
    INLAND_SEAS.forEach(sea => drawGeoPolygon(maskCtx, sea, width, height));
  }

  if (uzCtx) {
    uzCtx.fillStyle = '#000000';
    uzCtx.fillRect(0, 0, width, height);
    uzCtx.shadowColor = '#ffffff';
    uzCtx.shadowBlur = highDetail ? 8 : 5;
    uzCtx.fillStyle = '#ffffff';
    drawGeoPolygon(uzCtx, UZBEKISTAN_BORDER_COORDS, width, height);
  }

  const maskData = maskCtx?.getImageData(0, 0, width, height).data;
  const uzData = uzCtx?.getImageData(0, 0, width, height).data;

  // 2. Output Canvas Buffers
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const albedoCtx = albedoCanvas.getContext('2d')!;
  const albedoImg = albedoCtx.createImageData(width, height);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(width, height);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughImg = roughCtx.createImageData(width, height);

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = width;
  emissiveCanvas.height = height;
  const emissiveCtx = emissiveCanvas.getContext('2d')!;
  const emissiveImg = emissiveCtx.createImageData(width, height);

  const aBuf = albedoImg.data;
  const bBuf = bumpImg.data;
  const rBuf = roughImg.data;
  const eBuf = emissiveImg.data;

  // Precompute trig lookup tables per row/column for ultra-fast generation
  const cosLat = new Float32Array(height);
  const sinLat = new Float32Array(height);
  const latDegArr = new Float32Array(height);
  for (let py = 0; py < height; py++) {
    const latDeg = 90 - (py / height) * 180;
    latDegArr[py] = latDeg;
    const latRad = (latDeg * Math.PI) / 180;
    cosLat[py] = Math.cos(latRad);
    sinLat[py] = Math.sin(latRad);
  }

  const cosLon = new Float32Array(width);
  const sinLon = new Float32Array(width);
  const lonDegArr = new Float32Array(width);
  for (let px = 0; px < width; px++) {
    const lonDeg = (px / width) * 360 - 180;
    lonDegArr[px] = lonDeg;
    const lonRad = (lonDeg * Math.PI) / 180;
    cosLon[px] = Math.cos(lonRad);
    sinLon[px] = Math.sin(lonRad);
  }

  for (let py = 0; py < height; py++) {
    const cLat = cosLat[py];
    const ny = sinLat[py];
    const lat = latDegArr[py];
    const absLat = Math.abs(lat);

    for (let px = 0; px < width; px++) {
      const idx = (py * width + px) * 4;
      const nx = cLat * cosLon[px];
      const nz = cLat * sinLon[px];
      const lon = lonDegArr[px];

      const maskVal = maskData ? maskData[idx] / 255 : 0;
      const uzMask = uzData ? uzData[idx] / 255 : 0;

      // Multi-scale 3D spherical noise for realistic coastlines, relief, and ocean bathymetry
      const macroNoise = fbm3D(nx * 3.8 + 1.4, ny * 3.8 - 0.7, nz * 3.8 + 2.1, 3);
      const detailNoise = fbm3D(nx * 14.5 + 4.2, ny * 14.5 + 1.8, nz * 14.5 - 3.3, 3);
      const ridgeRaw = Math.abs(fbm3D(nx * 9.5 - 2.1, ny * 9.5 + 3.4, nz * 9.5 + 0.9, 2) - 0.5) * 2;
      const mountainRidge = Math.max(0, 1 - ridgeRaw * 2.2);

      // Perturb coastline gently using detailNoise
      const coastalSignal = maskVal + (detailNoise - 0.5) * 0.26 + (macroNoise - 0.5) * 0.12;
      const isLand = coastalSignal > 0.48;

      // Major real-world mountain belts (Himalayas/Pamir/Tian Shan, Alps/Caucasus, Rockies, Andes)
      const mountainWeight =
        gaussianLatLon(lat, lon, 35, 84, 7, 16) * 0.95 + // Himalayas / Tibetan Plateau
        gaussianLatLon(lat, lon, 40, 73.5, 4.5, 6.5) * 0.85 + // Tian Shan / Pamir east of Andijan
        gaussianLatLon(lat, lon, 42, 44, 3, 6) * 0.65 + // Caucasus
        gaussianLatLon(lat, lon, 46, 10, 3, 7) * 0.6 + // Alps
        gaussianLatLon(lat, lon, 44, -110, 14, 7) * 0.75 + // Rockies
        gaussianLatLon(lat, lon, -18, -69, 22, 4.5) * 0.85; // Andes

      if (isLand) {
        const inlandFactor = Math.min(1, (coastalSignal - 0.48) * 3.2);
        const elevation = Math.min(
          1,
          inlandFactor * 0.28 +
            macroNoise * 0.35 +
            mountainRidge * (0.24 + mountainWeight * 0.65) +
            mountainWeight * 0.4
        );

        // Biome coloring (blended smoothly so Earth feels natural & authentic)
        const aridBelt =
          (gaussianLatLon(lat, lon, 23, 14, 10, 26) + // Sahara
            gaussianLatLon(lat, lon, 23, 46, 8, 12) + // Arabia
            gaussianLatLon(lat, lon, 41, 63, 6, 9) * 0.75 + // Kyzylkum / Karakum
            gaussianLatLon(lat, lon, -24, 134, 8, 12) * 0.85) * // Outback
          (0.65 + macroNoise * 0.5);

        const polarWeight = Math.max(0, Math.min(1, (absLat - 66 + (macroNoise - 0.5) * 8) / 12));
        const snowWeight = Math.max(polarWeight, Math.max(0, (elevation - 0.72) * 3.2));

        // Base forest/steppe green
        let r = 24 + detailNoise * 32;
        let g = 74 + detailNoise * 44 + (1 - Math.min(1, absLat / 55)) * 22;
        let b = 44 + detailNoise * 20;

        // Blend semi-arid plateaus & deserts
        const aridClamp = Math.min(0.88, aridBelt * (1 - mountainWeight * 0.5));
        if (aridClamp > 0.02) {
          const dR = 138 + detailNoise * 32;
          const dG = 122 + detailNoise * 26;
          const dB = 82 + detailNoise * 18;
          r = r + (dR - r) * aridClamp;
          g = g + (dG - g) * aridClamp;
          b = b + (dB - b) * aridClamp;
        }

        // Rocky elevation shading
        const rockWeight = Math.max(0, Math.min(1, (elevation - 0.5) * 2.2));
        if (rockWeight > 0) {
          r = r + (108 - r) * rockWeight;
          g = g + (116 - g) * rockWeight;
          b = b + (104 - b) * rockWeight;
        }

        // Alpine snow & polar ice caps
        if (snowWeight > 0) {
          const sw = Math.min(1, snowWeight);
          r = r + (230 - r) * sw;
          g = g + (242 - g) * sw;
          b = b + (238 - b) * sw;
        }

        // Subtle green neon biosphere highlight over Uzbekistan's territory
        if (uzMask > 0.05) {
          const uzBlend = Math.min(1, uzMask) * 0.52;
          r = r + (16 - r) * uzBlend;
          g = g + (235 - g) * uzBlend;
          b = b + (148 - b) * uzBlend;
        }

        aBuf[idx] = Math.min(255, Math.max(0, r | 0));
        aBuf[idx + 1] = Math.min(255, Math.max(0, g | 0));
        aBuf[idx + 2] = Math.min(255, Math.max(0, b | 0));
        aBuf[idx + 3] = 255;

        const bumpByte = Math.min(255, Math.max(70, (82 + elevation * 170) | 0));
        bBuf[idx] = bumpByte;
        bBuf[idx + 1] = bumpByte;
        bBuf[idx + 2] = bumpByte;
        bBuf[idx + 3] = 255;

        // Land matte roughness (~205-238), icy areas slightly smoother
        const roughByte = Math.min(242, Math.max(125, (224 - snowWeight * 78) | 0));
        rBuf[idx] = roughByte;
        rBuf[idx + 1] = roughByte;
        rBuf[idx + 2] = roughByte;
        rBuf[idx + 3] = 255;

        // Emissive map: Uzbekistan neon glow + warm subtle city lights along twilight belts
        let eR = 0;
        let eG = 0;
        let eB = 0;

        if (uzMask > 0.03) {
          const uGlow = Math.min(1, uzMask);
          eR += 4 * uGlow;
          eG += 175 * uGlow;
          eB += 108 * uGlow;
        }

        // Andijan region extra radiant green-gold beacon base
        const andijanGlow = gaussianLatLon(lat, lon, ANDIJAN_COORDS.lat, ANDIJAN_COORDS.lon, 1.35, 1.8);
        if (andijanGlow > 0.02) {
          eR += 110 * andijanGlow;
          eG += 255 * andijanGlow;
          eB += 170 * andijanGlow;
        }

        // Subtle global city-lights clusters on habitable continents
        const cityFactor =
          (gaussianLatLon(lat, lon, 48, 12, 9, 18) +
            gaussianLatLon(lat, lon, 35, 114, 10, 14) +
            gaussianLatLon(lat, lon, 25, 79, 8, 9) +
            gaussianLatLon(lat, lon, 40, -82, 8, 14) +
            gaussianLatLon(lat, lon, 41, 69, 4, 6)) *
          Math.max(0, detailNoise - 0.56) *
          2.8;

        if (cityFactor > 0.04) {
          const cf = Math.min(1, cityFactor);
          eR += 210 * cf;
          eG += 170 * cf;
          eB += 75 * cf;
        }

        eBuf[idx] = Math.min(255, eR | 0);
        eBuf[idx + 1] = Math.min(255, eG | 0);
        eBuf[idx + 2] = Math.min(255, eB | 0);
        eBuf[idx + 3] = 255;
      } else {
        // Ocean bathymetry (continental shelf -> abyssal emerald-sapphire deep)
        const shelf = Math.max(0, Math.min(1, (coastalSignal - 0.16) / 0.32));
        const depthVar = macroNoise * 0.25 + detailNoise * 0.12;
        const seaIce = Math.max(0, Math.min(1, (absLat - 73 + (macroNoise - 0.5) * 6) / 9));

        let oR = 4 + shelf * 14 + depthVar * 8;
        let oG = 28 + shelf * 58 + depthVar * 16;
        let oB = 46 + shelf * 54 + depthVar * 22;

        if (seaIce > 0) {
          oR = oR + (212 - oR) * seaIce;
          oG = oG + (234 - oG) * seaIce;
          oB = oB + (230 - oB) * seaIce;
        }

        aBuf[idx] = oR | 0;
        aBuf[idx + 1] = oG | 0;
        aBuf[idx + 2] = oB | 0;
        aBuf[idx + 3] = 255;

        const oceanBump = Math.min(72, Math.max(12, (26 + shelf * 40) | 0));
        bBuf[idx] = oceanBump;
        bBuf[idx + 1] = oceanBump;
        bBuf[idx + 2] = oceanBump;
        bBuf[idx + 3] = 255;

        // Glossy ocean specular sheen (~64-92) vs sea ice
        const oceanRough = Math.min(210, Math.max(58, (66 + seaIce * 120) | 0));
        rBuf[idx] = oceanRough;
        rBuf[idx + 1] = oceanRough;
        rBuf[idx + 2] = oceanRough;
        rBuf[idx + 3] = 255;

        eBuf[idx] = 0;
        eBuf[idx + 1] = 0;
        eBuf[idx + 2] = 0;
        eBuf[idx + 3] = 255;
      }
    }
  }

  albedoCtx.putImageData(albedoImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);
  emissiveCtx.putImageData(emissiveImg, 0, 0);

  // 3. Swirling Volumetric Cloud Layer Texture
  const cloudW = highDetail ? 1024 : 512;
  const cloudH = highDetail ? 512 : 256;
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = cloudW;
  cloudCanvas.height = cloudH;
  const cloudCtx = cloudCanvas.getContext('2d')!;
  const cloudImg = cloudCtx.createImageData(cloudW, cloudH);
  const cBuf = cloudImg.data;

  for (let py = 0; py < cloudH; py++) {
    const lat = 90 - (py / cloudH) * 180;
    const latRad = (lat * Math.PI) / 180;
    const cLat = Math.cos(latRad);
    const ny = Math.sin(latRad);
    // Zonal trade-wind banding boost
    const band = 0.85 + 0.15 * Math.cos(latRad * 4.5);

    for (let px = 0; px < cloudW; px++) {
      const idx = (py * cloudW + px) * 4;
      const lonRad = (px / cloudW) * Math.PI * 2 - Math.PI;
      const nx = cLat * Math.cos(lonRad);
      const nz = cLat * Math.sin(lonRad);

      // Domain-warped cyclonic swirl
      const warpX = fbm3D(nx * 3.1 + 7.2, ny * 3.1, nz * 3.1 - 2.4, 2) * 0.7;
      const warpZ = fbm3D(nx * 3.1 - 1.9, ny * 3.1 + 5.1, nz * 3.1, 2) * 0.7;
      const cloudVal =
        fbm3D((nx + warpX) * 4.2, ny * 5.0, (nz + warpZ) * 4.2, 4) * band;

      const alpha = Math.max(0, Math.min(1, (cloudVal - 0.51) * 3.2));
      cBuf[idx] = 236;
      cBuf[idx + 1] = 252;
      cBuf[idx + 2] = 247;
      cBuf[idx + 3] = (alpha * 225) | 0;
    }
  }
  cloudCtx.putImageData(cloudImg, 0, 0);

  const albedoMap = new THREE.CanvasTexture(albedoCanvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.ClampToEdgeWrapping;
  albedoMap.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;

  const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.ClampToEdgeWrapping;

  const cloudMap = new THREE.CanvasTexture(cloudCanvas);
  cloudMap.colorSpace = THREE.SRGBColorSpace;
  cloudMap.wrapS = THREE.RepeatWrapping;
  cloudMap.wrapT = THREE.ClampToEdgeWrapping;

  return {
    albedoMap,
    bumpMap,
    roughnessMap,
    emissiveMap,
    cloudMap,
  };
}

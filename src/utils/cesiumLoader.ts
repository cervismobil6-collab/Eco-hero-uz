import type * as CesiumNS from 'cesium';

declare global {
  interface Window {
    CESIUM_BASE_URL?: string;
    Cesium?: typeof CesiumNS;
  }
}

const CESIUM_CDN_BASE = 'https://cdn.jsdelivr.net/npm/cesium@1.147.0/Build/Cesium';
let cesiumLoadPromise: Promise<typeof CesiumNS> | null = null;

function ensureCesiumCss(baseUrl: string) {
  const existing = document.querySelector<HTMLLinkElement>('link[data-eco-cesium-css="1"]');
  const targetHref = `${baseUrl}/Widgets/widgets.css`;
  if (existing) {
    existing.href = targetHref;
    return;
  }
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = targetHref;
  link.setAttribute('data-eco-cesium-css', '1');
  document.head.appendChild(link);
}

function loadCesiumScriptFromBase(baseUrl: string): Promise<typeof CesiumNS> {
  return new Promise<typeof CesiumNS>((resolve, reject) => {
    window.CESIUM_BASE_URL = baseUrl;
    ensureCesiumCss(baseUrl);

    document
      .querySelectorAll<HTMLScriptElement>('script[data-eco-cesium-js="1"]')
      .forEach((el) => el.remove());

    const script = document.createElement('script');
    script.src = `${baseUrl}/Cesium.js`;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-eco-cesium-js', '1');
    script.onload = () => {
      if (window.Cesium) {
        resolve(window.Cesium);
      } else {
        reject(new Error(`${baseUrl}/Cesium.js yuklandi lekin Cesium obyekti topilmadi`));
      }
    };
    script.onerror = () => {
      reject(new Error(`${baseUrl}/Cesium.js faylini yuklab bo‘lmadi`));
    };
    document.head.appendChild(script);
  });
}

export function isWebGLSupported(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function loadCesiumRuntime(): Promise<typeof CesiumNS> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Browser muhiti talab qilinadi'));
  }
  if (!isWebGLSupported()) {
    return Promise.reject(new Error('Qurilmada WebGL 3D grafika qo‘llab-quvvatlanmadi'));
  }
  if (window.Cesium) {
    return Promise.resolve(window.Cesium);
  }
  if (cesiumLoadPromise) {
    return cesiumLoadPromise;
  }

  cesiumLoadPromise = loadCesiumScriptFromBase('/cesium')
    .catch((localErr) => {
      console.warn('[EcoCesium] Local /cesium yuklanmadi, CDN zaxiradan yuklanmoqda:', localErr?.message);
      return loadCesiumScriptFromBase(CESIUM_CDN_BASE);
    })
    .catch((cdnErr) => {
      cesiumLoadPromise = null;
      throw cdnErr;
    });

  return cesiumLoadPromise;
}

export function resetCesiumLoadCache(): void {
  cesiumLoadPromise = null;
}

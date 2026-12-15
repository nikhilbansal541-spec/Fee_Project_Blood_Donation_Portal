import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

let cachedWebGLCaps = null;

export function getWebGLCapabilities() {
  if (cachedWebGLCaps) return cachedWebGLCaps;
  if (typeof document === "undefined") {
    cachedWebGLCaps = { available: false, isSoftwareGl: true, isMobile: false };
    return cachedWebGLCaps;
  }

  let available = false;
  let isSoftwareGl = true;

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });

    if (gl) {
      available = true;
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) || "");
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  } catch {
    available = false;
    isSoftwareGl = true;
  }

  const isMobile =
    typeof navigator !== "undefined" &&
    /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent);

  cachedWebGLCaps = { available, isSoftwareGl, isMobile };
  return cachedWebGLCaps;
}

export function prefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function createStudioEnvironment(renderer, scene) {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const roomEnv = new RoomEnvironment();
  const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envTarget.texture;
  roomEnv.dispose();
  pmremGenerator.dispose();
  return envTarget;
}

/**
 * Generates a bespoke dark-luxury clinical studio PMREM reflection environment
 * with obsidian walls, crisp neutral rim strips, and deep crimson bounce cards.
 * Eliminates washed-out white/pink reflections on dark crimson blood surfaces.
 */
export function createCrimsonStudioEnvironment(renderer, scene) {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0b060a);

  // Clean overhead studio softbox for crisp liquid crown specular
  const topCard = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 11),
    new THREE.MeshBasicMaterial({ color: 0x334155, side: THREE.DoubleSide })
  );
  topCard.position.set(0, 8, 1);
  topCard.rotation.x = Math.PI / 2;
  envScene.add(topCard);

  // Crisp upper-left front specular window strip for glossy wet reflection
  const keyStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 7.2),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  keyStrip.position.set(-4.2, 3.0, 5.2);
  keyStrip.lookAt(0, 0, 0);
  envScene.add(keyStrip);

  // Front-right secondary glossy reflection strip (subtle warm white-red)
  const frontBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 5.5),
    new THREE.MeshBasicMaterial({ color: 0xe60026, side: THREE.DoubleSide })
  );
  frontBounce.position.set(4.8, 1.4, 4.6);
  frontBounce.lookAt(0, 0, 0);
  envScene.add(frontBounce);

  // Vibrant crimson side/back bounce cards
  const crimsonBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(7.0, 7.0),
    new THREE.MeshBasicMaterial({ color: 0xe60026, side: THREE.DoubleSide })
  );
  crimsonBounce.position.set(-6.2, -0.5, -3.2);
  crimsonBounce.lookAt(0, 0, 0);
  envScene.add(crimsonBounce);

  // Bright blood-red rim accent strip
  const rimStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(2.0, 6.8),
    new THREE.MeshBasicMaterial({ color: 0xff334f, side: THREE.DoubleSide })
  );
  rimStrip.position.set(5.8, 1.6, -3.0);
  rimStrip.lookAt(0, 0, 0);
  envScene.add(rimStrip);

  // Rich red under-fill card so bottom belly stays #A8001D rather than black
  const baseFill = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 11),
    new THREE.MeshBasicMaterial({ color: 0xa8001d, side: THREE.DoubleSide })
  );
  baseFill.position.set(0, -6.8, 1.0);
  baseFill.rotation.x = -Math.PI / 2;
  envScene.add(baseFill);

  const envTarget = pmremGenerator.fromScene(envScene, 0.032);
  scene.environment = envTarget.texture;

  envScene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) obj.material.dispose();
  });
  pmremGenerator.dispose();
  return envTarget;
}

export function scheduleSoftwareDraw(renderer, timerRef, callback) {
  try {
    const gl = renderer.getContext();
    if (gl && "fenceSync" in gl && typeof gl.fenceSync === "function") {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          timerRef.current = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          timerRef.current = window.setTimeout(callback, 80);
        }
      };
      timerRef.current = window.setTimeout(poll, 6);
      return;
    }
  } catch {
    // Fallback below if WebGL1 context lacks fenceSync
  }
  timerRef.current = window.setTimeout(callback, 85);
}

const TEXTURE_PROP_KEYS = [
  "map",
  "normalMap",
  "roughnessMap",
  "metalnessMap",
  "emissiveMap",
  "aoMap",
  "alphaMap",
  "clearcoatMap",
  "clearcoatRoughnessMap",
  "clearcoatNormalMap"
];

export function disposeMaterial(material) {
  if (!material) return;
  for (const key of TEXTURE_PROP_KEYS) {
    if (material[key] && typeof material[key].dispose === "function") {
      material[key].dispose();
    }
  }
  material.dispose();
}

export function disposeObject3D(root) {
  if (!root) return;
  root.traverse((obj) => {
    if (obj.geometry && typeof obj.geometry.dispose === "function") {
      obj.geometry.dispose();
    }
    if (obj.material) {
      if (Array.isArray(obj.material)) {
        obj.material.forEach(disposeMaterial);
      } else {
        disposeMaterial(obj.material);
      }
    }
  });
}

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import {
  createBloodLiquidMaterial,
  createTeardropGeometry
} from "../../three/bloodGeometry";
import {
  createCrimsonStudioEnvironment,
  disposeObject3D,
  getWebGLCapabilities,
  prefersReducedMotion,
  scheduleSoftwareDraw
} from "../../three/webglUtils";

export function LoadingBloodDrop3D({ percentage = 0, fallback = null }) {
  const mountRef = useRef(null);
  const progressRef = useRef(percentage);
  const [webglFailed, setWebglFailed] = useState(
    () => !getWebGLCapabilities().available || prefersReducedMotion()
  );

  useEffect(() => {
    progressRef.current = percentage;
  }, [percentage]);

  useEffect(() => {
    const caps = getWebGLCapabilities();
    if (!caps.available || prefersReducedMotion() || !mountRef.current) {
      setWebglFailed(true);
      return;
    }

    const mountEl = mountRef.current;
    const width = Math.max(1, mountEl.clientWidth || 320);
    const height = Math.max(1, mountEl.clientHeight || 160);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !caps.isSoftwareGl,
        alpha: true,
        powerPreference: "high-performance"
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(
      caps.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mountEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 20);
    camera.position.set(0, 0.2, 4.1);

    const envTarget = createCrimsonStudioEnvironment(renderer, scene);

    const hemi = new THREE.HemisphereLight(0x94a3b8, 0x5c000f, 0.85);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xffffff, 2.05);
    key.position.set(2.4, 3.8, 4.8);
    scene.add(key);

    const frontFill = new THREE.DirectionalLight(0xfff5f6, 1.3);
    frontFill.position.set(-1.6, 1.0, 5.0);
    scene.add(frontFill);

    const crimsonPoint = new THREE.PointLight(0xff334f, 4.8, 11, 1.8);
    crimsonPoint.position.set(-2.2, 0.6, -1.8);
    scene.add(crimsonPoint);

    const redUnderFill = new THREE.PointLight(0xe60026, 3.8, 10, 1.8);
    redUnderFill.position.set(2.1, -0.4, 2.2);
    scene.add(redUnderFill);

    if (!caps.isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xffffff, 3.0, 0.9, 2.6);
      softbox.position.set(-2.2, 1.1, 2.5);
      softbox.lookAt(0, 0.15, 0);
      scene.add(softbox);
    }

    // Realistic 3D Bright-Red Blood Drop
    const dropGeo = createTeardropGeometry(72, 56);
    dropGeo.scale(0.86, 0.86, 0.86);
    const { material: dropMat, liquidUniforms } = createBloodLiquidMaterial();
    const dropMesh = new THREE.Mesh(dropGeo, dropMat);
    dropMesh.position.y = 0.18;
    scene.add(dropMesh);

    // Precision Dark-Titanium Orbital Ring
    const ringGeo = new THREE.TorusGeometry(0.78, 0.011, 12, 72);
    const ringMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x232b3b),
      emissive: new THREE.Color(0xa8001d),
      emissiveIntensity: 0.28,
      roughness: 0.24,
      metalness: 0.86
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.set(Math.PI * 0.42, 0.18, 0);
    scene.add(ringMesh);

    // Bright Red Pulse Ripple Ring underneath
    const rippleGeo = new THREE.RingGeometry(0.36, 0.4, 48);
    const rippleMat = new THREE.MeshBasicMaterial({
      color: 0xe60026,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide
    });
    const rippleMesh = new THREE.Mesh(rippleGeo, rippleMat);
    rippleMesh.rotation.x = -Math.PI / 2;
    rippleMesh.position.y = -0.68;
    scene.add(rippleMesh);

    const clock = new THREE.Clock();
    let frameId = 0;
    const timerRef = { current: 0 };

    const animate = () => {
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const pctNorm = Math.min(1, Math.max(0, progressRef.current / 100));

      liquidUniforms.uTime.value = elapsed;
      liquidUniforms.uRippleAmp.value = 0.001;

      dropMesh.rotation.y += delta * (0.8 + pctNorm * 0.9);
      dropMesh.position.y = 0.16 + Math.sin(elapsed * 2.2) * 0.048;
      const pulseScale = 0.96 + pctNorm * 0.07 + Math.sin(elapsed * 2.8) * 0.012;
      dropMesh.scale.setScalar(pulseScale);

      ringMesh.rotation.z = elapsed * 0.9;
      ringMesh.rotation.y = Math.sin(elapsed * 0.8) * 0.18;

      const ripplePhase = (elapsed * 0.8) % 1;
      rippleMesh.scale.setScalar(0.75 + ripplePhase * 1.3);
      rippleMat.opacity = (1 - ripplePhase) * 0.42;

      camera.lookAt(0, 0.06, 0);
      renderer.render(scene, camera);

      if (caps.isSoftwareGl) {
        scheduleSoftwareDraw(renderer, timerRef, animate);
      } else {
        frameId = window.requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerRef.current);
      disposeObject3D(scene);
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return fallback;
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="w-full h-40 relative overflow-hidden rounded-2xl"
    />
  );
}

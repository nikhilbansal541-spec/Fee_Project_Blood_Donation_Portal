import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import {
  createBloodDropGroup,
  createSoftGlowTexture
} from "../../three/bloodGeometry";
import {
  createCrimsonStudioEnvironment,
  disposeObject3D,
  getWebGLCapabilities,
  prefersReducedMotion,
  scheduleSoftwareDraw
} from "../../three/webglUtils";

gsap.registerPlugin(ScrollTrigger);

export function HeroBloodDropCanvas({ fallback = null }) {
  const containerRef = useRef(null);
  const mountRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(() => !getWebGLCapabilities().available);

  useEffect(() => {
    const caps = getWebGLCapabilities();
    if (!caps.available || !mountRef.current || !containerRef.current) {
      setWebglFailed(true);
      return;
    }

    const reduced = prefersReducedMotion();
    const mountEl = mountRef.current;
    const containerEl = containerRef.current;

    const width = Math.max(1, containerEl.clientWidth);
    const height = Math.max(1, containerEl.clientHeight);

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
      caps.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, caps.isMobile ? 1.5 : 2)
    );
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.shadowMap.enabled = !caps.isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mountEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x06080c, 0.042);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.08, 4.75);

    const envTarget = createCrimsonStudioEnvironment(renderer, scene);

    // Bright Front-Facing + Crimson Rim Studio Rig (clear visibility on dark canvas, zero pink)
    const hemiLight = new THREE.HemisphereLight(0x94a3b8, 0x5c000f, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.05);
    keyLight.position.set(2.4, 3.8, 4.8);
    keyLight.castShadow = !caps.isSoftwareGl;
    keyLight.shadow.mapSize.set(512, 512);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    const d = 2.0;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    // Front-facing key boost so #E60026 front face reads vibrantly bright
    const frontLight = new THREE.DirectionalLight(0xfff5f6, 1.35);
    frontLight.position.set(-1.6, 1.2, 5.2);
    scene.add(frontLight);

    const rimLight = new THREE.PointLight(0xff334f, 5.2, 12, 1.8);
    rimLight.position.set(-2.5, 1.2, -2.0);
    scene.add(rimLight);

    const redUnderFill = new THREE.PointLight(0xe60026, 4.2, 10, 1.8);
    redUnderFill.position.set(2.3, -0.5, 2.4);
    scene.add(redUnderFill);

    if (!caps.isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softboxLeft = new THREE.RectAreaLight(0xffffff, 3.2, 0.9, 3.0);
      softboxLeft.position.set(-2.4, 1.25, 2.8);
      softboxLeft.lookAt(0, 0.35, 0);
      scene.add(softboxLeft);

      const softboxRed = new THREE.RectAreaLight(0xe60026, 4.4, 1.2, 2.8);
      softboxRed.position.set(2.5, 0.4, 1.4);
      softboxRed.lookAt(0, 0.35, 0);
      scene.add(softboxRed);
    }

    // Shadow-catching floor plane
    const shadowFloorGeo = new THREE.PlaneGeometry(5, 5);
    const shadowFloorMat = new THREE.ShadowMaterial({ opacity: 0.28 });
    const shadowFloor = new THREE.Mesh(shadowFloorGeo, shadowFloorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -0.82;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    // Healthcare Hero 3D Blood Drop positioned cleanly in upper focal zone
    const bloodDrop = createBloodDropGroup({
      isSoftwareGl: caps.isSoftwareGl,
      isMobile: caps.isMobile
    });
    bloodDrop.root.position.set(0, 0.46, 0);
    scene.add(bloodDrop.root);

    // Subtle bright-red micro-particles
    const particleCount = caps.isMobile || caps.isSoftwareGl ? 14 : 24;
    const pPositions = new Float32Array(particleCount * 3);
    const pPhases = new Float32Array(particleCount);
    const pSpeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const r = 0.88 + Math.random() * 1.45;
      const theta = Math.random() * Math.PI * 2;
      pPositions[i * 3] = Math.cos(theta) * r;
      pPositions[i * 3 + 1] = -0.5 + Math.random() * 2.2;
      pPositions[i * 3 + 2] = Math.sin(theta) * r * 0.55 - 0.3;
      pPhases[i] = Math.random() * Math.PI * 2;
      pSpeeds[i] = 0.14 + Math.random() * 0.22;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    const particleTex = createSoftGlowTexture();
    const particleMat = new THREE.PointsMaterial({
      size: 0.048,
      map: particleTex,
      transparent: true,
      opacity: 0.44,
      blending: THREE.NormalBlending,
      depthWrite: false,
      color: new THREE.Color(0xff334f)
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Restrained high-threshold bloom strictly for subtle rim glint on desktop GPUs
    let composer = null;
    if (!caps.isSoftwareGl && !caps.isMobile) {
      try {
        composer = new EffectComposer(renderer);
        composer.addPass(new RenderPass(scene, camera));
        const bloomPass = new UnrealBloomPass(
          new THREE.Vector2(width, height),
          0.11,
          0.35,
          0.92
        );
        composer.addPass(bloomPass);
        composer.addPass(new OutputPass());
      } catch {
        composer = null;
      }
    }

    if (!caps.isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    const scrollState = { progress: 0 };
    let rippleImpulse = 0;
    let isVisible = true;
    let frameId = 0;
    const timerRef = { current: 0 };

    const scrollTrigger = ScrollTrigger.create({
      trigger: containerEl,
      start: "top top",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => {
        scrollState.progress = self.progress;
      }
    });

    const handlePointerMove = (e) => {
      if (e.pointerType === "touch") return;
      const rect = containerEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      pointerTarget.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTarget.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const handlePointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    const handlePointerDown = () => {
      rippleImpulse = 0.008;
    };

    containerEl.addEventListener("pointermove", handlePointerMove, { passive: true });
    containerEl.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    containerEl.addEventListener("pointerdown", handlePointerDown, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, Math.floor(entry.contentRect.width));
        const h = Math.max(1, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        composer?.setSize(w, h);
      }
    });
    resizeObserver.observe(containerEl);

    const clock = new THREE.Clock();

    const renderScene = () => {
      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    };

    if (reduced) {
      camera.lookAt(0, -0.1, 0);
      renderScene();
    }

    const animate = () => {
      if (!isVisible || document.hidden || reduced) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      pointerCurrent.x = THREE.MathUtils.damp(pointerCurrent.x, pointerTarget.x, 4.5, delta);
      pointerCurrent.y = THREE.MathUtils.damp(pointerCurrent.y, pointerTarget.y, 4.5, delta);

      rippleImpulse = THREE.MathUtils.damp(rippleImpulse, 0, 3.6, delta);
      bloodDrop.liquidUniforms.uTime.value = elapsed;
      bloodDrop.liquidUniforms.uRippleAmp.value = 0.001 + rippleImpulse * 0.5;

      // Subtle uniform pulse without distorting the teardrop silhouette
      const pulseScale = 1 + Math.sin(elapsed * 1.4) * 0.012;
      bloodDrop.dropMesh.scale.setScalar(pulseScale);

      // Gentle buoyant vertical float + silky slow rotation
      bloodDrop.root.position.y = 0.45 + Math.sin(elapsed * 1.25) * 0.048 + scrollState.progress * 0.34;
      bloodDrop.dropMesh.rotation.y = elapsed * 0.28 + pointerCurrent.x * 0.3 + scrollState.progress * 1.05;
      bloodDrop.dropMesh.rotation.x = THREE.MathUtils.damp(
        bloodDrop.dropMesh.rotation.x,
        -pointerCurrent.y * 0.1,
        5.5,
        delta
      );
      bloodDrop.dropMesh.rotation.z = THREE.MathUtils.damp(
        bloodDrop.dropMesh.rotation.z,
        -pointerCurrent.x * 0.07,
        5.5,
        delta
      );

      // Precision titanium/crimson caliper ring sway
      bloodDrop.outerRing.rotation.z = elapsed * 0.18;
      bloodDrop.innerAccentRing.rotation.z = elapsed * 0.18;
      bloodDrop.haloGroup.rotation.y = pointerCurrent.x * 0.14;
      bloodDrop.haloGroup.rotation.x = pointerCurrent.y * 0.1;

      // Wide calm RBC orbit
      for (const item of bloodDrop.orbitCells) {
        const angle = elapsed * item.speed + item.phase;
        item.mesh.position.set(
          Math.cos(angle) * item.radius,
          item.y + Math.sin(elapsed * 1.15 + item.phase) * 0.075,
          Math.sin(angle) * item.radius * 0.65
        );
        item.mesh.rotation.x = elapsed * 0.55 + item.phase;
        item.mesh.rotation.z = elapsed * 0.42;
      }

      // Gentle rising micro particles
      const posAttr = particleGeo.attributes.position;
      for (let i = 0; i < particleCount; i++) {
        let y = posAttr.getY(i) + delta * pSpeeds[i] * 0.38;
        if (y > 1.7) y = -0.6;
        posAttr.setY(i, y);
        const x = posAttr.getX(i) + Math.sin(elapsed + pPhases[i]) * 0.0007;
        posAttr.setX(i, x);
      }
      posAttr.needsUpdate = true;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointerCurrent.x * 0.22, 4.2, delta);
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        0.08 + pointerCurrent.y * 0.13 + scrollState.progress * 0.18,
        4.2,
        delta
      );
      camera.lookAt(0, -0.1, 0);

      renderScene();

      if (caps.isSoftwareGl) {
        scheduleSoftwareDraw(renderer, timerRef, animate);
      } else {
        frameId = window.requestAnimationFrame(animate);
      }
    };

    const startLoop = () => {
      if (reduced || !isVisible || document.hidden) return;
      clock.getDelta();
      if (caps.isSoftwareGl) {
        scheduleSoftwareDraw(renderer, timerRef, animate);
      } else {
        frameId = window.requestAnimationFrame(animate);
      }
    };

    const stopLoop = () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerRef.current);
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const nextVisible = Boolean(entry?.isIntersecting);
        if (nextVisible !== isVisible) {
          isVisible = nextVisible;
          if (isVisible) startLoop();
          else stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(containerEl);

    const handleVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else if (isVisible) startLoop();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (!reduced) {
      startLoop();
    }

    return () => {
      stopLoop();
      scrollTrigger.kill();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      containerEl.removeEventListener("pointermove", handlePointerMove);
      containerEl.removeEventListener("pointerleave", handlePointerLeave);
      containerEl.removeEventListener("pointerdown", handlePointerDown);

      composer?.dispose?.();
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
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full overflow-hidden"
    >
      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
}

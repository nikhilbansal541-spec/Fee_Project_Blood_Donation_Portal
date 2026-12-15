import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createBiconcaveRBCGeometry } from "../../three/bloodGeometry";
import {
  createCrimsonStudioEnvironment,
  disposeObject3D,
  getWebGLCapabilities,
  prefersReducedMotion,
  scheduleSoftwareDraw
} from "../../three/webglUtils";

gsap.registerPlugin(ScrollTrigger);

const _dummy = new THREE.Object3D();

export function AmbientRBCBackdrop({ paused = false }) {
  const mountRef = useRef(null);
  const pausedRef = useRef(paused);
  const [disabled, setDisabled] = useState(
    () => !getWebGLCapabilities().available || prefersReducedMotion()
  );

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const caps = getWebGLCapabilities();
    const reduced = prefersReducedMotion();
    if (!caps.available || reduced || !mountRef.current) {
      setDisabled(true);
      return;
    }

    const mountEl = mountRef.current;
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "low-power"
      });
    } catch {
      setDisabled(true);
      return;
    }

    renderer.setPixelRatio(
      caps.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5)
    );
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mountEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x06080c, 0.062);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 45);
    camera.position.set(0, 0, 8.5);

    const envTarget = createCrimsonStudioEnvironment(renderer, scene);

    const hemi = new THREE.HemisphereLight(0x475569, 0x1a0003, 0.55);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xf1f5f9, 1.45);
    key.position.set(4, 6, 5);
    scene.add(key);

    const crimsonFill = new THREE.PointLight(0xb00020, 3.8, 22, 2);
    crimsonFill.position.set(-5, -2, 3);
    scene.add(crimsonFill);

    // Single InstancedMesh for realistic floating biconcave Red Blood Cells
    const cellCount = caps.isSoftwareGl ? 14 : caps.isMobile ? 16 : 26;
    const rbcGeo = createBiconcaveRBCGeometry(24, 14);
    const rbcMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xb00020),
      emissive: new THREE.Color(0x280005),
      emissiveIntensity: 0.3,
      roughness: 0.24,
      metalness: 0.04,
      clearcoat: 0.78,
      clearcoatRoughness: 0.14,
      envMapIntensity: 0.72,
      transparent: true,
      opacity: 0.44
    });

    const instancedCells = new THREE.InstancedMesh(rbcGeo, rbcMat, cellCount);
    instancedCells.frustumCulled = false;

    const palette = [
      new THREE.Color(0x8b0000),
      new THREE.Color(0xb00020),
      new THREE.Color(0x6e0010),
      new THREE.Color(0xe32636)
    ];

    const cellsData = Array.from({ length: cellCount }, (_, i) => {
      const z = -10.5 + (i / cellCount) * 8.5; // varied depth
      const spreadX = 11 + Math.abs(z) * 0.65;
      const spreadY = 7 + Math.abs(z) * 0.4;
      const data = {
        x: (Math.random() - 0.5) * spreadX,
        y: (Math.random() - 0.5) * spreadY,
        z,
        scale: 0.34 + Math.random() * 0.46,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        vrx: (Math.random() - 0.5) * 0.38,
        vry: (Math.random() - 0.5) * 0.42,
        driftSpeed: 0.16 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
        spreadY
      };
      instancedCells.setColorAt(i, palette[i % palette.length]);
      return data;
    });
    if (instancedCells.instanceColor) {
      instancedCells.instanceColor.needsUpdate = true;
    }
    scene.add(instancedCells);

    if (!caps.isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const pointer = { targetX: 0, targetY: 0, curX: 0, curY: 0 };
    const scrollInfo = { progress: 0 };
    let frameId = 0;
    const timerRef = { current: 0 };

    const scrollTrigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        scrollInfo.progress = self.progress;
      }
    });

    const handlePointerMove = (e) => {
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handleResize = () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    const clock = new THREE.Clock();

    const animate = () => {
      if (document.hidden) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (!pausedRef.current) {
        pointer.curX = THREE.MathUtils.damp(pointer.curX, pointer.targetX, 3.2, delta);
        pointer.curY = THREE.MathUtils.damp(pointer.curY, pointer.targetY, 3.2, delta);

        const scrollOffsetY = scrollInfo.progress * 3.8;

        for (let i = 0; i < cellCount; i++) {
          const c = cellsData[i];
          c.y += delta * c.driftSpeed;
          if (c.y > c.spreadY * 0.55) {
            c.y = -c.spreadY * 0.55;
          }
          const swayX = Math.sin(elapsed * 0.55 + c.phase) * 0.35;
          const depthFactor = 1 + (c.z + 10) * 0.04;

          _dummy.position.set(
            c.x + swayX + pointer.curX * 0.45 * depthFactor,
            c.y + pointer.curY * 0.35 * depthFactor + (scrollOffsetY * depthFactor * 0.35) % 2.4,
            c.z
          );
          _dummy.rotation.set(
            c.rx + elapsed * c.vrx,
            c.ry + elapsed * c.vry,
            c.rz + Math.sin(elapsed * 0.4 + c.phase) * 0.25
          );
          _dummy.scale.setScalar(c.scale);
          _dummy.updateMatrix();
          instancedCells.setMatrixAt(i, _dummy.matrix);
        }
        instancedCells.instanceMatrix.needsUpdate = true;

        camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.curX * 0.28, 3, delta);
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          pointer.curY * 0.18 - scrollInfo.progress * 0.5,
          3,
          delta
        );
        camera.lookAt(0, -scrollInfo.progress * 0.3, -4);

        renderer.render(scene, camera);
      }

      if (caps.isSoftwareGl) {
        scheduleSoftwareDraw(renderer, timerRef, animate);
      } else {
        frameId = window.requestAnimationFrame(animate);
      }
    };

    const startLoop = () => {
      if (document.hidden) return;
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

    const handleVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    startLoop();

    return () => {
      stopLoop();
      scrollTrigger.kill();
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);

      disposeObject3D(scene);
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (disabled) return null;

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-85"
    />
  );
}

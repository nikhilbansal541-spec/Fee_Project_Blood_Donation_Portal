import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { createContactShadowTexture } from "../../three/bloodGeometry";
import {
  createCrimsonStudioEnvironment,
  disposeObject3D,
  getWebGLCapabilities,
  prefersReducedMotion,
  scheduleSoftwareDraw
} from "../../three/webglUtils";

function makeLabelTexture(text, active = false, hovered = false, maxAnisotropy = 1) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 112;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 256, 112);

    // Subtle dark pill backing for legibility
    ctx.fillStyle = active
      ? "rgba(176, 0, 32, 0.22)"
      : hovered
        ? "rgba(24, 29, 41, 0.85)"
        : "rgba(9, 12, 18, 0.65)";
    ctx.beginPath();
    ctx.roundRect(42, 18, 172, 68, 14);
    ctx.fill();

    // Clean border or active crimson underline
    ctx.strokeStyle = active
      ? "rgba(227, 38, 54, 0.85)"
      : hovered
        ? "rgba(176, 0, 32, 0.55)"
        : "rgba(37, 46, 64, 0.65)";
    ctx.lineWidth = active ? 3 : 2;
    ctx.stroke();

    ctx.fillStyle = active ? "#ffffff" : hovered ? "#f3f4f6" : "#cbd5e1";
    ctx.font = "800 42px 'JetBrains Mono', ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 128, 50);

    if (active) {
      ctx.fillStyle = "#E32636";
      ctx.beginPath();
      ctx.roundRect(84, 74, 88, 5, 2.5);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates a stepped dark-titanium circular telemetry plinth via LatheGeometry
 * with chamfered upper lip and recessed instrument collar.
 */
function createPedestalGeometry(outerRadius = 0.36) {
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(outerRadius, 0),
    new THREE.Vector2(outerRadius, 0.045),
    new THREE.Vector2(outerRadius * 0.92, 0.085),
    new THREE.Vector2(outerRadius * 0.78, 0.085),
    new THREE.Vector2(outerRadius * 0.74, 0.11),
    new THREE.Vector2(0, 0.11)
  ];
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a sculpted vertical liquid-core column (unit height = 1.0)
 * with chamfered base seating and subtly rounded meniscus top dome.
 */
function createFluidColumnGeometry(radius = 0.17) {
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius * 0.92, 0),
    new THREE.Vector2(radius, 0.03),
    new THREE.Vector2(radius, 0.94),
    new THREE.Vector2(radius * 0.88, 0.985),
    new THREE.Vector2(radius * 0.52, 0.998),
    new THREE.Vector2(0, 1.0)
  ];
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a deep crimson gradient material (#8B0000 -> #B00020 -> #E32636)
 * for the active medical fluid data columns.
 */
function createColumnLiquidMaterial(primaryHex = 0xb00020, baseHex = 0x8b0000, rimHex = 0xe32636) {
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xffffff),
    emissive: new THREE.Color(0x280005),
    emissiveIntensity: 0.28,
    roughness: 0.15,
    metalness: 0.04,
    clearcoat: 0.88,
    clearcoatRoughness: 0.09,
    ior: 1.4,
    specularIntensity: 0.85,
    specularColor: new THREE.Color(rimHex),
    envMapIntensity: 0.82
  });

  const cBase = new THREE.Color(baseHex);
  const cPrimary = new THREE.Color(primaryHex);
  const cTop = new THREE.Color(rimHex);

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uBase = { value: cBase };
    shader.uniforms.uMid = { value: cPrimary };
    shader.uniforms.uTop = { value: cTop };

    shader.vertexShader =
      "varying float vColH;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
        #include <begin_vertex>
        vColH = clamp(position.y, 0.0, 1.0);
        `
      );

    shader.fragmentShader =
      "uniform vec3 uBase;\nuniform vec3 uMid;\nuniform vec3 uTop;\nvarying float vColH;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
        #include <color_fragment>
        vec3 colGrad = mix(uBase, uMid, smoothstep(0.05, 0.65, vColH));
        colGrad = mix(colGrad, uTop, smoothstep(0.65, 1.0, vColH) * 0.68);
        diffuseColor.rgb *= colGrad;
        `
      );
  };

  return mat;
}

export function BloodStock3DVisualizer({
  items = [],
  primaryLabel = "Donors",
  secondaryLabel = null,
  selectedLabel = null,
  onSelectLabel = null,
  heightClass = "h-[240px]",
  fallback = null
}) {
  const containerRef = useRef(null);
  const mountRef = useRef(null);

  const itemsRef = useRef(items);
  const selectedRef = useRef(selectedLabel);
  const onSelectRef = useRef(onSelectLabel);

  const [hoveredLabel, setHoveredLabel] = useState(null);
  const [webglFailed, setWebglFailed] = useState(() => !getWebGLCapabilities().available);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    selectedRef.current = selectedLabel;
  }, [selectedLabel]);

  useEffect(() => {
    onSelectRef.current = onSelectLabel;
  }, [onSelectLabel]);

  const totalPrimary = useMemo(
    () => items.reduce((sum, it) => sum + (it.primaryVal || 0), 0),
    [items]
  );

  const activeItem = useMemo(() => {
    const key = hoveredLabel || selectedLabel;
    if (!key) return null;
    const found = items.find((it) => it.label === key);
    if (!found) return null;
    const pct = totalPrimary > 0 ? Math.round(((found.primaryVal || 0) / totalPrimary) * 100) : 0;
    return { ...found, pct };
  }, [items, hoveredLabel, selectedLabel, totalPrimary]);

  useEffect(() => {
    const caps = getWebGLCapabilities();
    if (!caps.available || !mountRef.current || !containerRef.current || items.length === 0) {
      if (!caps.available) setWebglFailed(true);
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
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = !caps.isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mountEl.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x06080c, 0.044);

    const count = items.length;
    const spacing = 1.18;
    const span = count * spacing;
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 45);
    const computeCameraDist = (w, h) => {
      const aspect = Math.max(0.8, w / Math.max(1, h));
      const baseDist = Math.max(7.6, span * 0.96);
      return aspect < 1.8 ? baseDist * (1.8 / aspect) * 0.72 : baseDist;
    };
    const baseCamZ = computeCameraDist(width, height);
    camera.position.set(0, 2.75, baseCamZ);

    const envTarget = createCrimsonStudioEnvironment(renderer, scene);

    // Balanced Medical Studio Lighting
    const hemi = new THREE.HemisphereLight(0x64748b, 0x160205, 0.65);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xf8fafc, 1.55);
    key.position.set(4.5, 7.5, 5.5);
    key.castShadow = !caps.isSoftwareGl;
    key.shadow.mapSize.set(512, 512);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 22;
    key.shadow.camera.left = -7.5;
    key.shadow.camera.right = 7.5;
    key.shadow.camera.top = 5.5;
    key.shadow.camera.bottom = -5.5;
    key.shadow.bias = -0.0005;
    scene.add(key);

    const crimsonRim = new THREE.PointLight(0xe32636, 4.4, 18, 2);
    crimsonRim.position.set(-4.5, 3.0, -3.5);
    scene.add(crimsonRim);

    const deepCrimsonBack = new THREE.PointLight(0x8b0000, 3.2, 16, 2);
    deepCrimsonBack.position.set(4.2, 2.2, -3.2);
    scene.add(deepCrimsonBack);

    if (secondaryLabel) {
      const emeraldAccent = new THREE.PointLight(0x10b981, 1.8, 14, 2);
      emeraldAccent.position.set(4.5, 2.2, 3.0);
      scene.add(emeraldAccent);
    }

    // Subtle dark shadow-catching studio floor (NO flat grid or boxy platform)
    const floorShadowMat = new THREE.ShadowMaterial({ opacity: 0.34 });
    const floorShadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), floorShadowMat);
    floorShadowMesh.rotation.x = -Math.PI / 2;
    floorShadowMesh.position.y = 0;
    floorShadowMesh.receiveShadow = true;
    scene.add(floorShadowMesh);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const hasSecondary = Boolean(secondaryLabel);
    const maxFluidHeight = 2.05;
    const housingHeight = 2.22;

    const pedestalGeo = createPedestalGeometry(hasSecondary ? 0.42 : 0.34);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x121722),
      roughness: 0.28,
      metalness: 0.84,
      envMapIntensity: 0.9
    });

    const colRadius = hasSecondary ? 0.135 : 0.175;
    const fluidGeo = createFluidColumnGeometry(colRadius);

    // Outer calibrated clinical containment sleeve
    const housingRadius = hasSecondary ? 0.34 : 0.255;
    const housingGeo = new THREE.CylinderGeometry(
      housingRadius,
      housingRadius,
      housingHeight,
      32,
      1,
      true
    );
    housingGeo.translate(0, housingHeight * 0.5, 0);
    const housingMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x94a3b8),
      roughness: 0.12,
      metalness: 0.08,
      transparent: true,
      opacity: 0.11,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    const tickRingGeo = new THREE.TorusGeometry(housingRadius * 1.01, 0.0065, 8, 36);
    const tickRingMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(0x334155),
      roughness: 0.35,
      metalness: 0.85,
      transparent: true,
      opacity: 0.55
    });

    const baseStatusRingGeo = new THREE.TorusGeometry(
      hasSecondary ? 0.37 : 0.295,
      0.014,
      10,
      36
    );
    const meniscusCapGeo = new THREE.TorusGeometry(colRadius * 0.96, 0.015, 10, 32);
    const hitCylinderGeo = new THREE.CylinderGeometry(
      housingRadius * 1.28,
      housingRadius * 1.28,
      housingHeight + 0.35,
      12
    );
    hitCylinderGeo.translate(0, (housingHeight + 0.35) * 0.5, 0);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    const contactTex = createContactShadowTexture();
    const contactGeo = new THREE.PlaneGeometry(1.15, 1.15);
    const contactMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      opacity: 0.62,
      depthWrite: false
    });

    const labelGeo = new THREE.PlaneGeometry(0.95, 0.415);

    const columns = [];
    const interactiveMeshes = [];

    items.forEach((item, idx) => {
      const x = (idx - (count - 1) / 2) * spacing;
      const colGroup = new THREE.Group();
      colGroup.position.set(x, 0, 0);
      stageGroup.add(colGroup);

      // Soft ambient contact shadow disc on the dark studio floor
      const contactDisc = new THREE.Mesh(contactGeo, contactMat);
      contactDisc.rotation.x = -Math.PI / 2;
      contactDisc.position.y = 0.004;
      colGroup.add(contactDisc);

      // Stepped dark anodized titanium circular plinth
      const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
      pedestal.castShadow = !caps.isSoftwareGl;
      pedestal.receiveShadow = true;
      colGroup.add(pedestal);

      // Crimson telemetry status ring inlaid around pedestal rim
      const statusRingMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x8b0000),
        emissive: new THREE.Color(0xb00020),
        emissiveIntensity: selectedRef.current === item.label ? 1.1 : 0.35,
        roughness: 0.22,
        metalness: 0.55
      });
      const statusRing = new THREE.Mesh(baseStatusRingGeo, statusRingMat);
      statusRing.rotation.x = Math.PI / 2;
      statusRing.position.y = 0.095;
      colGroup.add(statusRing);

      // Calibrated translucent outer containment sleeve + graduation collars
      const housing = new THREE.Mesh(housingGeo, housingMat);
      housing.position.y = 0.11;
      housing.renderOrder = 2;
      colGroup.add(housing);

      [0.33, 0.66, 1.0].forEach((ratio) => {
        const tick = new THREE.Mesh(tickRingGeo, tickRingMat);
        tick.rotation.x = Math.PI / 2;
        tick.position.y = 0.11 + housingHeight * ratio;
        colGroup.add(tick);
      });

      // Primary Sculpted Crimson Blood Column
      const primaryMat = createColumnLiquidMaterial(0xb00020, 0x8b0000, 0xe32636);
      const primaryMesh = new THREE.Mesh(fluidGeo, primaryMat);
      primaryMesh.position.set(hasSecondary ? -0.15 : 0, 0.11, 0);
      primaryMesh.scale.y = 0.22;
      primaryMesh.castShadow = !caps.isSoftwareGl;
      primaryMesh.receiveShadow = true;
      colGroup.add(primaryMesh);

      const capMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0xe32636),
        emissive: new THREE.Color(0xb00020),
        emissiveIntensity: 0.72,
        roughness: 0.18,
        metalness: 0.35
      });
      const capMesh = new THREE.Mesh(meniscusCapGeo, capMat);
      capMesh.rotation.x = Math.PI / 2;
      capMesh.position.set(primaryMesh.position.x, 0.33, 0);
      colGroup.add(capMesh);

      // Optional Secondary Safe Units Column (Analytics Portal Tab)
      let secondaryMesh = null;
      let secondaryCap = null;
      if (hasSecondary) {
        const secondaryMat = createColumnLiquidMaterial(0x10b981, 0x065f46, 0x34d399);
        secondaryMesh = new THREE.Mesh(fluidGeo, secondaryMat);
        secondaryMesh.position.set(0.15, 0.11, 0);
        secondaryMesh.scale.y = 0.22;
        secondaryMesh.castShadow = !caps.isSoftwareGl;
        colGroup.add(secondaryMesh);

        const sCapMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(0x34d399),
          emissive: new THREE.Color(0x059669),
          emissiveIntensity: 0.65,
          roughness: 0.2,
          metalness: 0.35
        });
        secondaryCap = new THREE.Mesh(meniscusCapGeo, sCapMat);
        secondaryCap.rotation.x = Math.PI / 2;
        secondaryCap.position.set(0.15, 0.33, 0);
        colGroup.add(secondaryCap);
      }

      // Crisp Typographic Blood Group Label positioned in front of pedestal
      const isInitiallyActive = selectedRef.current === item.label;
      const labelTex = makeLabelTexture(item.label, isInitiallyActive, false, maxAnisotropy);
      const labelMat = new THREE.MeshBasicMaterial({
        map: labelTex,
        transparent: true,
        depthWrite: false
      });
      const labelMesh = new THREE.Mesh(labelGeo, labelMat);
      labelMesh.rotation.x = -Math.PI / 3.2;
      labelMesh.position.set(0, 0.16, 0.74);
      labelMesh.userData.itemLabel = item.label;
      colGroup.add(labelMesh);
      interactiveMeshes.push(labelMesh);

      // Invisible generous raycast target for crisp single-column clicking
      const hitMesh = new THREE.Mesh(hitCylinderGeo, hitMat);
      hitMesh.position.y = 0.1;
      hitMesh.userData.itemLabel = item.label;
      colGroup.add(hitMesh);
      interactiveMeshes.push(hitMesh);

      columns.push({
        label: item.label,
        colGroup,
        primaryMesh,
        primaryMat,
        capMesh,
        capMat,
        statusRingMat,
        secondaryMesh,
        secondaryCap,
        labelMesh,
        labelMat,
        curPrimaryH: 0.22,
        curSecondaryH: 0.22,
        wasActive: isInitiallyActive,
        wasHovered: false
      });
    });

    if (!caps.isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    const pointerParallax = { tx: 0, ty: 0, cx: 0, cy: 0 };
    let localHoverLabel = null;
    let pointerDownPos = { x: 0, y: 0 };
    let isVisible = true;
    let frameId = 0;
    let lastRaycastAt = 0;
    const timerRef = { current: 0 };

    const pickLabel = (clientX, clientY) => {
      const rect = containerEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -(((clientY - rect.top) / rect.height) * 2 - 1);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      return hits.length > 0 ? hits[0].object.userData.itemLabel : null;
    };

    const onPointerMove = (e) => {
      if (e.pointerType === "touch") return;
      const rect = containerEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerParallax.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerParallax.ty = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      const now = performance.now();
      if (now - lastRaycastAt < 40) return;
      lastRaycastAt = now;

      const hit = pickLabel(e.clientX, e.clientY);
      if (hit !== localHoverLabel) {
        localHoverLabel = hit;
        setHoveredLabel(hit);
        containerEl.style.cursor = hit && onSelectRef.current ? "pointer" : "default";
      }
    };

    const onPointerLeave = () => {
      pointerParallax.tx = 0;
      pointerParallax.ty = 0;
      if (localHoverLabel !== null) {
        localHoverLabel = null;
        setHoveredLabel(null);
        containerEl.style.cursor = "default";
      }
    };

    const onPointerDown = (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 10) return;
      const hit = pickLabel(e.clientX, e.clientY);
      if (hit && onSelectRef.current) {
        onSelectRef.current(hit);
      }
    };

    containerEl.addEventListener("pointermove", onPointerMove, { passive: true });
    containerEl.addEventListener("pointerleave", onPointerLeave, { passive: true });
    containerEl.addEventListener("pointerdown", onPointerDown, { passive: true });
    containerEl.addEventListener("pointerup", onPointerUp, { passive: true });

    let currentBaseZ = baseCamZ;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, Math.floor(entry.contentRect.width));
        const h = Math.max(1, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        currentBaseZ = computeCameraDist(w, h);
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(containerEl);

    const clock = new THREE.Clock();

    const updateBars = (delta) => {
      const list = itemsRef.current;
      const maxVal = Math.max(
        1,
        ...list.map((it) => Math.max(it.primaryVal || 0, it.secondaryVal || 0))
      );

      for (let i = 0; i < columns.length; i++) {
        const col = columns[i];
        const data = list[i] || { primaryVal: 0, secondaryVal: 0 };
        const ratio = (data.primaryVal || 0) / maxVal;
        const targetPrimaryH = ratio > 0 ? 0.2 + ratio * (maxFluidHeight - 0.2) : 0.1;
        col.curPrimaryH = reduced
          ? targetPrimaryH
          : THREE.MathUtils.damp(col.curPrimaryH, targetPrimaryH, 6.5, delta);

        col.primaryMesh.scale.y = col.curPrimaryH;
        col.capMesh.position.y = 0.1 + col.curPrimaryH;

        if (col.secondaryMesh && col.secondaryCap) {
          const sRatio = (data.secondaryVal || 0) / maxVal;
          const targetSecondaryH = sRatio > 0 ? 0.2 + sRatio * (maxFluidHeight - 0.2) : 0.1;
          col.curSecondaryH = reduced
            ? targetSecondaryH
            : THREE.MathUtils.damp(col.curSecondaryH, targetSecondaryH, 6.5, delta);
          col.secondaryMesh.scale.y = col.curSecondaryH;
          col.secondaryCap.position.y = 0.1 + col.curSecondaryH;
        }

        const isSelected = col.label === selectedRef.current;
        const isHovered = col.label === localHoverLabel;
        const isHighlighted = isSelected || isHovered;

        // Subtle focus elevation on selected module without any jank
        const targetElevation = isSelected ? 0.065 : isHovered ? 0.03 : 0;
        col.colGroup.position.y = reduced
          ? targetElevation
          : THREE.MathUtils.damp(col.colGroup.position.y, targetElevation, 8, delta);

        const targetEmissive = isSelected ? 0.65 : isHovered ? 0.48 : 0.24;
        col.primaryMat.emissiveIntensity = reduced
          ? targetEmissive
          : THREE.MathUtils.damp(col.primaryMat.emissiveIntensity, targetEmissive, 8, delta);

        const targetRingGlow = isSelected ? 1.25 : isHovered ? 0.85 : 0.3;
        col.statusRingMat.emissiveIntensity = reduced
          ? targetRingGlow
          : THREE.MathUtils.damp(col.statusRingMat.emissiveIntensity, targetRingGlow, 8, delta);

        if (isSelected !== col.wasActive || isHovered !== col.wasHovered) {
          col.wasActive = isSelected;
          col.wasHovered = isHovered;
          const nextTex = makeLabelTexture(col.label, isSelected, isHovered, maxAnisotropy);
          col.labelMat.map?.dispose();
          col.labelMat.map = nextTex;
          col.labelMat.needsUpdate = true;
        }
      }
    };

    if (reduced) {
      updateBars(0.016);
      camera.lookAt(0, 0.92, 0);
      renderer.render(scene, camera);
    }

    const animate = () => {
      if (!isVisible || document.hidden || reduced) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      pointerParallax.cx = THREE.MathUtils.damp(pointerParallax.cx, pointerParallax.tx, 4.2, delta);
      pointerParallax.cy = THREE.MathUtils.damp(pointerParallax.cy, pointerParallax.ty, 4.2, delta);

      updateBars(delta);

      stageGroup.rotation.y =
        Math.sin(elapsed * 0.35) * 0.035 + pointerParallax.cx * 0.11;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointerParallax.cx * 0.45, 4.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 2.7 + pointerParallax.cy * 0.25, 4.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, currentBaseZ, 4.2, delta);
      camera.lookAt(0, 0.96, 0);

      renderer.render(scene, camera);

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
        const nextVisible = Boolean(entries[0]?.isIntersecting);
        if (nextVisible !== isVisible) {
          isVisible = nextVisible;
          if (isVisible) startLoop();
          else stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(containerEl);

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else if (isVisible) startLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    if (!reduced) {
      startLoop();
    }

    return () => {
      stopLoop();
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      containerEl.removeEventListener("pointermove", onPointerMove);
      containerEl.removeEventListener("pointerleave", onPointerLeave);
      containerEl.removeEventListener("pointerdown", onPointerDown);
      containerEl.removeEventListener("pointerup", onPointerUp);

      disposeObject3D(scene);
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, [items.length, secondaryLabel]);

  if (webglFailed) {
    return fallback;
  }

  return (
    <div
      ref={containerRef}
      className={`on-dark relative w-full ${heightClass} rounded-xl bg-gradient-to-b from-[#090c12] via-[#07090e] to-[#05070a] border border-[#1e2533] overflow-hidden select-none`}
    >
      <div ref={mountRef} className="w-full h-full" />

      {/* Crisp non-blurred medical HUD readout */}
      <div className="pointer-events-none absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-3 px-2.5 py-1 rounded-md bg-[#06080c]/92 border border-[#1e2533] text-[#d1d5db]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#B00020]" />
            {primaryLabel}
          </span>
          {secondaryLabel && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              {secondaryLabel}
            </span>
          )}
        </div>

        {activeItem && (
          <div className="px-2.5 py-1 rounded-md bg-[#06080c]/95 border border-[#B00020]/60 font-mono-tabular text-white font-bold">
            <span className="text-[#E32636] mr-1.5">{activeItem.label}</span>
            <span>
              {activeItem.primaryVal} {primaryLabel.toLowerCase()} ({activeItem.pct}%)
              {secondaryLabel ? ` · ${activeItem.secondaryVal} ${secondaryLabel.toLowerCase()}` : ""}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

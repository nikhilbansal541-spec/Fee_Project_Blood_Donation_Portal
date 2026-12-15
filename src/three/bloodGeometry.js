import * as THREE from "three";

export function createSoftGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, "rgba(255, 51, 79, 0.92)");
  grad.addColorStop(0.3, "rgba(230, 0, 38, 0.62)");
  grad.addColorStop(0.68, "rgba(168, 0, 29, 0.18)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createContactShadowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 120);
  grad.addColorStop(0, "rgba(0, 0, 0, 0.65)");
  grad.addColorStop(0.45, "rgba(120, 0, 20, 0.32)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates an accurate biconcave human Red Blood Cell (erythrocyte) geometry
 * using the Evans & Fung parametric profile revolved via LatheGeometry.
 */
export function createBiconcaveRBCGeometry(radialSegments = 28, profileSteps = 18) {
  const points = [];
  const radius = 1.0;
  const thicknessScale = 0.68;

  for (let i = 0; i <= profileSteps; i++) {
    const t = i / profileSteps;
    const r = t * radius;
    const r2 = r * r;
    const r4 = r2 * r2;
    const safeSqrt = Math.sqrt(Math.max(0, 1 - r2));
    const y = 0.5 * thicknessScale * safeSqrt * (0.207 + 2.003 * r2 - 1.123 * r4);
    points.push(new THREE.Vector2(r, y));
  }

  for (let i = profileSteps - 1; i >= 0; i--) {
    const t = i / profileSteps;
    const r = t * radius;
    const r2 = r * r;
    const r4 = r2 * r2;
    const safeSqrt = Math.sqrt(Math.max(0, 1 - r2));
    const y = -0.5 * thicknessScale * safeSqrt * (0.207 + 2.003 * r2 - 1.123 * r4);
    points.push(new THREE.Vector2(r, y));
  }

  const geometry = new THREE.LatheGeometry(points, radialSegments);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Builds an organic, naturally flowing blood-drop LatheGeometry:
 * full hemispherical/ellipsoidal rounded bottom bowl tapering smoothly
 * through a plump mid-belly into one graceful pointed tip at the top.
 */
export function createTeardropGeometry(radialSegments = 96, heightSteps = 72) {
  const profile = [];
  const widthScale = 0.68;

  for (let i = 0; i <= heightSteps; i++) {
    const t = i / heightSteps; // 0 = rounded bottom pole, 1 = top pointed tip
    const theta = (1 - t) * Math.PI; // PI at bottom pole -> 0 at top apex
    // True spherical bottom curvature (r ~ eps, y ~ eps^2 at theta=PI) + organic taper toward theta=0
    const r =
      i === 0 || i === heightSteps
        ? 0
        : Math.max(
            0.0005,
            widthScale * Math.sin(theta) * Math.pow(Math.max(0, Math.sin(theta * 0.5)), 0.85)
          );
    const upperLift = 0.5 * (1 + Math.cos(theta));
    const y = 0.72 * Math.cos(theta) + 0.14 * Math.pow(upperLift, 1.6) - 0.05;
    profile.push(new THREE.Vector2(r, y));
  }

  const geometry = new THREE.LatheGeometry(profile, radialSegments);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Creates a vibrant, glossy, bright blood-red PBR material:
 * Dominant Main: #E60026 | Highlight: #FF334F | Shadow: #A8001D.
 * Zero pink/pastel wash, zero dark maroon crush, zero jelly transparency.
 */
export function createBloodLiquidMaterial() {
  const liquidUniforms = {
    uTime: { value: 0 },
    uRippleAmp: { value: 0.001 },
    uShadowColor: { value: new THREE.Color(0xa8001d) },
    uMainColor: { value: new THREE.Color(0xe60026) },
    uHighlightColor: { value: new THREE.Color(0xff334f) }
  };

  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xffffff),
    emissive: new THREE.Color(0xa8001d),
    emissiveIntensity: 0.34,
    roughness: 0.11,
    metalness: 0.02,
    clearcoat: 0.94,
    clearcoatRoughness: 0.055,
    ior: 1.44,
    reflectivity: 0.85,
    specularIntensity: 0.95,
    specularColor: new THREE.Color(0xff334f),
    envMapIntensity: 1.08
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = liquidUniforms.uTime;
    shader.uniforms.uRippleAmp = liquidUniforms.uRippleAmp;
    shader.uniforms.uShadowColor = liquidUniforms.uShadowColor;
    shader.uniforms.uMainColor = liquidUniforms.uMainColor;
    shader.uniforms.uHighlightColor = liquidUniforms.uHighlightColor;

    shader.vertexShader =
      "uniform float uTime;\nuniform float uRippleAmp;\nvarying float vDropHeight;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
        #include <begin_vertex>
        vDropHeight = clamp((position.y + 0.77) / 1.58, 0.0, 1.0);
        float waveA = sin(position.y * 4.4 - uTime * 1.9 + position.x * 2.6);
        float waveB = cos(position.y * 5.8 + uTime * 1.5 - position.z * 2.4);
        float ripple = (waveA * 0.6 + waveB * 0.4) * uRippleAmp;
        float radialMask = smoothstep(0.08, 0.34, vDropHeight) * (1.0 - smoothstep(0.70, 0.96, vDropHeight));
        transformed += normalize(normal) * ripple * radialMask;
        `
      );

    shader.fragmentShader =
      "uniform vec3 uShadowColor;\nuniform vec3 uMainColor;\nuniform vec3 uHighlightColor;\nvarying float vDropHeight;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
        #include <color_fragment>
        // Dominant #E60026 across the body, rich #A8001D lower belly, #FF334F upper crown catch
        vec3 gradColor = mix(uShadowColor, uMainColor, smoothstep(0.04, 0.34, vDropHeight));
        gradColor = mix(gradColor, uHighlightColor, smoothstep(0.68, 0.97, vDropHeight) * 0.45);
        diffuseColor.rgb *= gradColor;
        `
      );
  };

  return { material, liquidUniforms };
}

/**
 * Assembles a refined, healthcare-grade 3D Hero Blood Drop assembly (THREE.Group):
 * 1. Vibrant bright-red PBR blood drop (#E60026 / #FF334F / #A8001D)
 * 2. Precision dark-titanium diagnostic caliper ring + vibrant red bezel
 * 3. Two slow-orbiting bright-crimson biconcave erythrocytes
 * 4. Soft grounded radial contact shadow disc
 */
export function createBloodDropGroup({ isSoftwareGl = false, isMobile = false } = {}) {
  const root = new THREE.Group();
  const segCount = isMobile || isSoftwareGl ? 52 : 96;
  const stepCount = isMobile || isSoftwareGl ? 48 : 72;

  // 1. Primary Organic 3D Blood Drop
  const dropGeo = createTeardropGeometry(segCount, stepCount);
  const { material: dropMaterial, liquidUniforms } = createBloodLiquidMaterial();

  const dropMesh = new THREE.Mesh(dropGeo, dropMaterial);
  dropMesh.castShadow = !isSoftwareGl;
  dropMesh.receiveShadow = true;
  root.add(dropMesh);

  // 2. Precision Dark-Titanium & Vibrant-Red Diagnostic Framing Ring
  const haloGroup = new THREE.Group();
  const outerRingGeo = new THREE.TorusGeometry(0.92, 0.011, 14, 84);
  const outerRingMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0x232b3b),
    emissive: new THREE.Color(0xa8001d),
    emissiveIntensity: 0.22,
    roughness: 0.24,
    metalness: 0.86
  });
  const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
  outerRing.rotation.set(Math.PI * 0.44, 0.14, 0);
  haloGroup.add(outerRing);

  const innerAccentGeo = new THREE.TorusGeometry(0.895, 0.0045, 10, 84);
  const innerAccentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0xe60026),
    emissive: new THREE.Color(0xa8001d),
    emissiveIntensity: 0.42,
    roughness: 0.22,
    metalness: 0.55
  });
  const innerAccentRing = new THREE.Mesh(innerAccentGeo, innerAccentMat);
  innerAccentRing.rotation.copy(outerRing.rotation);
  haloGroup.add(innerAccentRing);

  root.add(haloGroup);

  // 3. Two Restrained Bright-Red Biconcave Red Blood Cells in Wide Orbit
  const orbitCellsGroup = new THREE.Group();
  const rbcGeo = createBiconcaveRBCGeometry(22, 14);
  const rbcMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xe60026),
    emissive: new THREE.Color(0xa8001d),
    emissiveIntensity: 0.26,
    roughness: 0.18,
    metalness: 0.02,
    clearcoat: 0.82,
    clearcoatRoughness: 0.1,
    envMapIntensity: 0.9
  });

  const orbitConfigs = [
    { radius: 1.06, y: 0.16, speed: 0.32, phase: 0.4, scale: 0.082 },
    { radius: 1.14, y: -0.26, speed: -0.24, phase: 3.4, scale: 0.068 }
  ];

  const orbitCells = orbitConfigs.map((cfg) => {
    const cell = new THREE.Mesh(rbcGeo, rbcMat);
    cell.scale.setScalar(cfg.scale);
    cell.castShadow = false;
    orbitCellsGroup.add(cell);
    return { mesh: cell, ...cfg };
  });
  root.add(orbitCellsGroup);

  // 4. Grounded Soft Contact Shadow Disc
  const shadowTex = createContactShadowTexture();
  const shadowPlaneGeo = new THREE.PlaneGeometry(2.1, 2.1);
  const shadowPlaneMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.58,
    depthWrite: false
  });
  const shadowDisc = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = -1.16;
  root.add(shadowDisc);

  return {
    root,
    dropMesh,
    haloGroup,
    outerRing,
    innerAccentRing,
    orbitCells,
    shadowDisc,
    liquidUniforms
  };
}

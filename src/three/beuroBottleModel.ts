import * as THREE from 'three';

export interface BeuroBottleSpec {
  id: string;
  nameLines: [string, string];
  projectLine: string;
  lensLine: string;
  perfumerLine: string;
  coreColor: string;
  coreEmissive: string;
  baseTint: string;
  glowColor: string;
  inkAccent: string;
}

export interface BeuroBottleRig {
  root: THREE.Group;
  spinGroup: THREE.Group;
  capGroup: THREE.Group;
  shadowMesh: THREE.Mesh;
  dimmableMaterials: Array<{
    material: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial;
    baseColor: THREE.Color;
    baseEmissiveIntensity: number;
  }>;
  setBrightness: (factor: number) => void;
  setOpacity: (opacity: number) => void;
  dispose: () => void;
}

export const OFFICE_3D_SPECS: BeuroBottleSpec[] = [
  {
    id: 'citrus-on-fire',
    nameLines: ['CITRUS', 'ON FIRE'],
    projectLine: 'BEURO : OFFICE',
    lensLine: 'INTERPRETATION · EMOTION',
    perfumerLine: 'BY KEVIN MATHYS',
    // Pure jet-black obsidian glass matching the reference CITRUS ON FIRE flacon
    coreColor: '#050507',
    coreEmissive: '#0B0604',
    baseTint: '#111216',
    glowColor: 'rgba(20, 20, 21, 0.14)',
    inkAccent: '#141415',
  },
  {
    id: 'clean-shave',
    nameLines: ['CLEAN', 'SHAVE'],
    projectLine: 'BEURO : OFFICE',
    lensLine: 'INTERPRETATION · MEMORY',
    perfumerLine: 'BY CLARA MOREL',
    coreColor: '#0A1017',
    coreEmissive: '#060D14',
    baseTint: '#11161C',
    glowColor: 'rgba(95, 128, 152, 0.14)',
    inkAccent: '#141415',
  },
  {
    id: 'parallel-universe',
    nameLines: ['PARALLEL', 'UNIVERSE'],
    projectLine: 'BEURO : OFFICE',
    lensLine: 'INTERPRETATION · PERSPECTIVE',
    perfumerLine: 'BY KENJI SATO',
    coreColor: '#110C15',
    coreEmissive: '#0D0712',
    baseTint: '#17121B',
    glowColor: 'rgba(124, 96, 107, 0.16)',
    inkAccent: '#7C606B',
  },
];

/**
 * Detects CPU/software WebGL renderers (SwiftShader, llvmpipe, etc.) from GPU string only.
 */
export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Builds an authentic perfume-photography dark negative-fill studio cyclorama
 * with twin narrow pure-white vertical strip softboxes at ±55° plus a curved
 * overhead shoulder rim card and subtle crystal-base floor bounce.
 *
 * Unlike bright grey RoomEnvironment (which washes black glass into medium grey),
 * negative-fill black walls keep the front cylinder face rich jet-black obsidian
 * while grazing edges catch razor-sharp white vertical studio reflection ribbons
 * identical to luxury BEURO studio photography.
 */
export function createBeuroStudioEnvironment(
  renderer: THREE.WebGLRenderer,
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#020203');

  const disposables: Array<{ dispose: () => void }> = [];

  const addPanel = (
    w: number,
    h: number,
    color: THREE.Color,
    pos: [number, number, number],
    lookAtTarget: [number, number, number] = [0, 0, 0],
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAtTarget[0], lookAtTarget[1], lookAtTarget[2]);
    envScene.add(mesh);
    disposables.push(geo, mat);
  };

  // Primary left vertical strip softbox — creates signature razor-sharp left white glass ribbon
  addPanel(0.72, 10.5, new THREE.Color(7.0, 7.0, 7.2), [-4.6, 0.8, 3.6], [0, 0.2, 0]);
  // Secondary softer left-mid vertical reflection strip (gives subtle glass depth gradient like ref photo)
  addPanel(0.42, 8.2, new THREE.Color(2.2, 2.2, 2.3), [-2.5, 0.6, 5.4], [0, 0.2, 0]);

  // Primary right vertical strip softbox — crisp right glass edge rim highlight
  addPanel(0.58, 10.2, new THREE.Color(6.4, 6.4, 6.6), [4.7, 0.8, 3.2], [0, 0.2, 0]);

  // Overhead narrow shoulder diffuser — paints crisp horizontal silver-white glass shoulder arcs
  addPanel(4.8, 1.35, new THREE.Color(4.2, 4.2, 4.3), [0, 6.4, 2.6], [0, 0.3, 0]);

  // Subtle floor white bounce card — illuminates the chamfered crystal foot bevel like a studio tabletop
  addPanel(5.4, 1.4, new THREE.Color(3.4, 3.4, 3.5), [0, -4.2, 3.8], [0, -0.4, 0]);

  // Subtle rear edge rim strips for 360-degree carousel spins
  addPanel(0.55, 8.5, new THREE.Color(3.6, 3.6, 3.8), [-4.4, 0.6, -3.8], [0, 0, 0]);
  addPanel(0.55, 8.5, new THREE.Color(3.6, 3.6, 3.8), [4.4, 0.6, -3.8], [0, 0, 0]);

  const envTexture = pmrem.fromScene(envScene, 0.012).texture;
  pmrem.dispose();
  for (const d of disposables) {
    d.dispose();
  }

  return envTexture;
}

/**
 * Generates crisp silk-screened white BEURO bottle typography on a transparent
 * high-resolution CanvasTexture wrapped around the cylindrical flacon body.
 */
function createBeuroLabelTexture(
  spec: BeuroBottleSpec,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, width, height);

  // Front face center sits at u = 0.5 (x = 1024)
  const cx = width * 0.5;

  // Main fragrance title in crisp geometric wide display
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '500 72px "Michroma", "Space Grotesk", sans-serif';
  ctx.fillText(spec.nameLines[0], cx, height * 0.445);
  ctx.fillText(spec.nameLines[1], cx, height * 0.555);

  // Bottom-left BEURO signature (exact placement matching reference bottle)
  const leftX = cx - 278;
  ctx.textAlign = 'left';
  ctx.font = '600 36px "Michroma", sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.fillText('BEURO', leftX, height * 0.848);

  ctx.font = '400 18px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.fillText('THE BUREAU OF SCENT', leftX, height * 0.888);

  // Bottom-right volume imprint
  const rightX = cx + 278;
  ctx.textAlign = 'right';
  ctx.font = '400 20px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
  ctx.fillText('100ml e 3.4 FL.OZ', rightX, height * 0.888);

  const drawRearAt = (rx: number) => {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
    ctx.font = '500 20px "JetBrains Mono", monospace';
    ctx.fillText(spec.projectLine, rx, height * 0.38);
    ctx.fillText(spec.lensLine, rx, height * 0.435);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.font = '500 22px "JetBrains Mono", monospace';
    ctx.fillText(spec.perfumerLine, rx, height * 0.51);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(rx - 44, height * 0.56, 88, 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.font = '400 16px "JetBrains Mono", monospace';
    ctx.fillText('EXTRAIT DE PARFUM · PARIS / GRASSE', rx, height * 0.62);
    ctx.fillText('FRAGRANCE FOR EVERY ANGLE', rx, height * 0.665);
  };
  drawRearAt(0);
  drawRearAt(width);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(maxAnisotropy, 8);
  texture.wrapS = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Soft studio contact shadow texture beneath the crystal base.
 */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.06,
    size / 2,
    size / 2,
    size * 0.5,
  );
  grad.addColorStop(0, 'rgba(14, 14, 16, 0.48)');
  grad.addColorStop(0.5, 'rgba(14, 14, 16, 0.22)');
  grad.addColorStop(1, 'rgba(14, 14, 16, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Builds a composite procedural 3D BEURO cylindrical obsidian-glass perfume flacon
 * normalized to height = 1.0 (spanning y = -0.5 to +0.5), with an independently
 * animatable `capGroup` for the lid-drop sequence.
 */
export function createBeuroBottleRig(
  spec: BeuroBottleSpec,
  isSoftwareGl: boolean,
  maxAnisotropy: number,
): BeuroBottleRig {
  const disposables: Array<{ dispose: () => void }> = [];
  const dimmableMaterials: BeuroBottleRig['dimmableMaterials'] = [];

  const registerMat = <T extends THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial>(
    mat: T,
  ): T => {
    disposables.push(mat);
    dimmableMaterials.push({
      material: mat,
      baseColor: mat.color.clone(),
      baseEmissiveIntensity: mat.emissiveIntensity ?? 0,
    });
    return mat;
  };

  const root = new THREE.Group();
  const spinGroup = new THREE.Group();
  root.add(spinGroup);

  const radialSegments = isSoftwareGl ? 44 : 64;
  const R = 0.258;

  // 1. OUTER CRYSTAL GLASS VESSEL PROFILE (LatheGeometry with beveled shoulder & heavy optical foot)
  const glassProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.50),
    new THREE.Vector2(R * 0.90, -0.50),
    new THREE.Vector2(R * 0.975, -0.486),
    new THREE.Vector2(R, -0.456),
    new THREE.Vector2(R, 0.145),
    new THREE.Vector2(R * 0.985, 0.186),
    new THREE.Vector2(R * 0.92, 0.216),
    new THREE.Vector2(R * 0.78, 0.232),
    new THREE.Vector2(0.118, 0.240),
    new THREE.Vector2(0.118, 0.268),
    new THREE.Vector2(0.092, 0.268),
  ];
  const outerGlassGeo = new THREE.LatheGeometry(glassProfile, radialSegments);
  disposables.push(outerGlassGeo);

  // High-gloss optical outer crystal shell — reflects twin studio softboxes crisply over jet-black core
  const outerGlassMat = registerMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#090A0D'),
      roughness: 0.025,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.015,
      reflectivity: 1.0,
      ior: 1.56,
      envMapIntensity: 2.35,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    }),
  );
  const outerGlassMesh = new THREE.Mesh(outerGlassGeo, outerGlassMat);
  outerGlassMesh.renderOrder = 4;
  spinGroup.add(outerGlassMesh);

  // 2. HEAVY OPTICAL CRYSTAL BASE PUCK (rich dark-smoked glass foot with crisp refractive highlights)
  const basePuckProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.496),
    new THREE.Vector2(R * 0.89, -0.496),
    new THREE.Vector2(R * 0.965, -0.482),
    new THREE.Vector2(R * 0.975, -0.422),
    new THREE.Vector2(R * 0.86, -0.410),
    new THREE.Vector2(0.0, -0.410),
  ];
  const basePuckGeo = new THREE.LatheGeometry(basePuckProfile, radialSegments);
  disposables.push(basePuckGeo);

  const basePuckMat = registerMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(spec.baseTint),
      roughness: 0.04,
      metalness: 0.42,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 2.5,
      transparent: true,
      opacity: 0.90,
    }),
  );
  const basePuckMesh = new THREE.Mesh(basePuckGeo, basePuckMat);
  basePuckMesh.renderOrder = 2;
  spinGroup.add(basePuckMesh);

  // Twin crystal refraction rings at the heavy base (upper internal meniscus + bottom tabletop bevel)
  const footRimGeo = new THREE.TorusGeometry(R * 0.935, 0.0065, 12, radialSegments);
  footRimGeo.rotateX(Math.PI / 2);
  disposables.push(footRimGeo);
  const footRimMat = registerMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#D4D8E0'),
      roughness: 0.05,
      metalness: 0.65,
      clearcoat: 1.0,
      envMapIntensity: 2.4,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    }),
  );
  const footRim = new THREE.Mesh(footRimGeo, footRimMat);
  footRim.position.y = -0.484;
  footRim.renderOrder = 3;
  spinGroup.add(footRim);

  const baseSeamGeo = new THREE.TorusGeometry(R * 0.92, 0.0045, 10, radialSegments);
  baseSeamGeo.rotateX(Math.PI / 2);
  disposables.push(baseSeamGeo);
  const baseSeamMat = registerMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#9EA5B2'),
      roughness: 0.06,
      metalness: 0.55,
      clearcoat: 1.0,
      envMapIntensity: 2.0,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    }),
  );
  const baseSeam = new THREE.Mesh(baseSeamGeo, baseSeamMat);
  baseSeam.position.y = -0.415;
  baseSeam.renderOrder = 3;
  spinGroup.add(baseSeam);

  // 3. INNER JET-OBSIDIAN FRAGRANCE CORE (rich deep black body with crisp grazing speculars)
  const coreR = R * 0.92;
  const coreProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.412),
    new THREE.Vector2(coreR * 0.94, -0.412),
    new THREE.Vector2(coreR, -0.394),
    new THREE.Vector2(coreR, 0.148),
    new THREE.Vector2(coreR * 0.94, 0.188),
    new THREE.Vector2(coreR * 0.78, 0.206),
    new THREE.Vector2(0.0, 0.206),
  ];
  const coreGeo = new THREE.LatheGeometry(coreProfile, radialSegments);
  disposables.push(coreGeo);

  const coreMat = registerMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(spec.coreColor),
      emissive: new THREE.Color(spec.coreEmissive),
      emissiveIntensity: 0.18,
      roughness: 0.055,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.025,
      envMapIntensity: 1.45,
    }),
  );
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.renderOrder = 1;
  spinGroup.add(coreMesh);

  // 4. LUMINOUS GLASS SHOULDER BEVEL RING (captures bright horizontal silver highlight at shoulder)
  const shoulderRingGeo = new THREE.TorusGeometry(R * 0.92, 0.0075, 14, radialSegments);
  shoulderRingGeo.rotateX(Math.PI / 2);
  disposables.push(shoulderRingGeo);

  const shoulderRingMat = registerMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#E3E7EE'),
      roughness: 0.04,
      metalness: 0.62,
      clearcoat: 1.0,
      envMapIntensity: 2.5,
      transparent: true,
      opacity: 0.60,
      depthWrite: false,
    }),
  );
  const shoulderRing = new THREE.Mesh(shoulderRingGeo, shoulderRingMat);
  shoulderRing.position.y = 0.206;
  shoulderRing.renderOrder = 3;
  spinGroup.add(shoulderRing);

  // 5. CRISP SILKSCREENED WHITE TYPOGRAPHY WRAP (MeshBasicMaterial guarantees zero grey specular wash & stays 100% transparent outside lettering)
  const labelGeo = new THREE.CylinderGeometry(
    R * 1.004,
    R * 1.004,
    0.58,
    radialSegments,
    1,
    true,
    Math.PI,
    Math.PI * 2,
  );
  disposables.push(labelGeo);

  const labelTex = createBeuroLabelTexture(spec, maxAnisotropy);
  disposables.push(labelTex);

  const labelMat = new THREE.MeshBasicMaterial({
    map: labelTex,
    color: new THREE.Color('#FFFFFF'),
    transparent: true,
    opacity: 1.0,
    depthWrite: false,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  disposables.push(labelMat);
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = -0.145;
  labelMesh.renderOrder = 6;
  spinGroup.add(labelMesh);

  // 6. BRUSHED GUNMETAL ATOMIZER COLLAR + SPRAY NOZZLE (visible as cap drops from above)
  const collarGeo = new THREE.CylinderGeometry(0.114, 0.122, 0.056, radialSegments);
  disposables.push(collarGeo);
  const collarMat = registerMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1E1F24'),
      roughness: 0.18,
      metalness: 0.92,
      envMapIntensity: 1.8,
    }),
  );
  const collarMesh = new THREE.Mesh(collarGeo, collarMat);
  collarMesh.position.y = 0.268;
  spinGroup.add(collarMesh);

  const nozzleGeo = new THREE.CylinderGeometry(0.068, 0.072, 0.075, 32);
  disposables.push(nozzleGeo);
  const nozzleMat = registerMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#121316'),
      roughness: 0.26,
      metalness: 0.85,
      envMapIntensity: 1.5,
    }),
  );
  const nozzleMesh = new THREE.Mesh(nozzleGeo, nozzleMat);
  nozzleMesh.position.y = 0.332;
  spinGroup.add(nozzleMesh);

  const orificeGeo = new THREE.CircleGeometry(0.011, 16);
  disposables.push(orificeGeo);
  const orificeMat = registerMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E5E7EB'),
      roughness: 0.2,
      metalness: 0.9,
    }),
  );
  const orificeMesh = new THREE.Mesh(orificeGeo, orificeMat);
  orificeMesh.position.set(0, 0.34, 0.072);
  spinGroup.add(orificeMesh);

  // 7. SEPARATE MATTE-BLACK ARCHITECTURAL CYLINDRICAL CAP GROUP (independently drops from above)
  const capGroup = new THREE.Group();
  const capR = 0.168;
  const capProfile: THREE.Vector2[] = [
    new THREE.Vector2(capR * 0.92, 0.234),
    new THREE.Vector2(capR, 0.242),
    new THREE.Vector2(capR, 0.486),
    new THREE.Vector2(capR * 0.955, 0.498),
    new THREE.Vector2(capR * 0.88, 0.502),
    new THREE.Vector2(0.0, 0.502),
  ];
  const capGeo = new THREE.LatheGeometry(capProfile, radialSegments);
  disposables.push(capGeo);

  // Velvety matte jet-black cap contrasting sharply with glossy crystal shoulders
  const capMat = registerMat(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#09090B'),
      roughness: 0.46,
      metalness: 0.12,
      clearcoat: 0.06,
      clearcoatRoughness: 0.48,
      envMapIntensity: 0.95,
    }),
  );
  const capMesh = new THREE.Mesh(capGeo, capMat);
  capMesh.renderOrder = 5;
  capGroup.add(capMesh);

  const capRimGeo = new THREE.TorusGeometry(capR * 0.97, 0.004, 10, radialSegments);
  capRimGeo.rotateX(Math.PI / 2);
  disposables.push(capRimGeo);
  const capRimMat = registerMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#232428'),
      roughness: 0.30,
      metalness: 0.72,
    }),
  );
  const capRim = new THREE.Mesh(capRimGeo, capRimMat);
  capRim.position.y = 0.241;
  capGroup.add(capRim);

  spinGroup.add(capGroup);

  // 8. GROUNDED STUDIO CONTACT SHADOW DISC
  const shadowGeo = new THREE.PlaneGeometry(0.96, 0.36);
  disposables.push(shadowGeo);
  const shadowTex = createContactShadowTexture();
  disposables.push(shadowTex);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  disposables.push(shadowMat);
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = -0.508;
  shadowMesh.renderOrder = 0;
  root.add(shadowMesh);

  const tmpColor = new THREE.Color();
  const labelBaseColor = new THREE.Color('#FFFFFF');

  const setBrightness = (factor: number) => {
    const f = Math.max(0.45, Math.min(1.0, factor));
    for (const entry of dimmableMaterials) {
      tmpColor.copy(entry.baseColor).multiplyScalar(f);
      entry.material.color.copy(tmpColor);
      if (entry.baseEmissiveIntensity > 0) {
        entry.material.emissiveIntensity = entry.baseEmissiveIntensity * f;
      }
    }
    labelMat.color.copy(labelBaseColor).multiplyScalar(0.55 + 0.45 * f);
  };

  // Materials that MUST remain permanently alpha-blended (never flip transparent=false!)
  const alwaysTransparent = new Set<THREE.Material>([
    outerGlassMat,
    basePuckMat,
    footRimMat,
    baseSeamMat,
    shoulderRingMat,
    labelMat,
  ]);

  const baseOpacities = new Map<THREE.Material, number>([
    [outerGlassMat, 0.26],
    [basePuckMat, 0.90],
    [footRimMat, 0.62],
    [baseSeamMat, 0.48],
    [shoulderRingMat, 0.60],
    [labelMat, 1.0],
    [coreMat, 1.0],
    [capMat, 1.0],
    [collarMat, 1.0],
    [nozzleMat, 1.0],
    [orificeMat, 1.0],
    [capRimMat, 1.0],
  ]);

  const setOpacity = (opacity: number) => {
    const o = Math.max(0, Math.min(1, opacity));
    root.visible = o > 0.01;
    shadowMat.opacity = 0.76 * o;
    for (const [mat, baseOp] of baseOpacities.entries()) {
      const m = mat as THREE.MeshStandardMaterial | THREE.MeshBasicMaterial;
      m.opacity = baseOp * o;
      if (!alwaysTransparent.has(mat)) {
        const shouldBeTransparent = o < 0.99;
        if (m.transparent !== shouldBeTransparent) {
          m.transparent = shouldBeTransparent;
          m.needsUpdate = true;
        }
      }
    }
  };

  const dispose = () => {
    for (const d of disposables) {
      d.dispose();
    }
  };

  return {
    root,
    spinGroup,
    capGroup,
    shadowMesh,
    dimmableMaterials,
    setBrightness,
    setOpacity,
    dispose,
  };
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { BottleSize, Fragrance } from '../data/catalog';
import { getFragrancePrice } from '../utils/cart';
import {
  clamp,
  computeCapDropState,
  computeCarouselBottleTransform,
  computeCenterBottlePose,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  getActIndexFromT,
  lerp,
  seg,
} from '../utils/spotlightChoreography';
import {
  createBeuroBottleRig,
  createBeuroStudioEnvironment,
  detectSoftwareWebGL,
  OFFICE_3D_SPECS,
  type BeuroBottleRig,
} from '../three/beuroBottleModel';

interface Office3DShowcaseProps {
  fragrances: Fragrance[];
  requestedFragranceId: string;
  requestSignal: number;
  onSelectFragranceId: (id: string) => void;
  onAddToCart: (fragrance: Fragrance, size: BottleSize) => void;
  onInspectFragrance: (fragrance: Fragrance) => void;
}

const ORBIT_PROPS = [
  { id: 'match', rx: -0.64, ry: -0.58, baseRot: 14, label: 'Lit match flame' },
  { id: 'peel', rx: 0.62, ry: -0.60, baseRot: -18, label: 'Blood orange peel curl' },
  { id: 'pen', rx: 0.96, ry: 0.08, baseRot: 12, label: 'Architect fountain pen' },
  { id: 'pepper', rx: 0.66, ry: 0.64, baseRot: -10, label: 'Cracked black peppercorn' },
  { id: 'vetiver', rx: -0.68, ry: 0.58, baseRot: 16, label: 'Charred Haitian vetiver' },
] as const;

const ORBIT_CALLOUT_ANCHORS = [
  { rx: -1.14, ry: -0.46, align: 'right' as const },
  { rx: 1.06, ry: -0.70, align: 'left' as const },
  { rx: -1.10, ry: 0.48, align: 'right' as const },
  { rx: 1.10, ry: 0.38, align: 'left' as const },
  { rx: 0.44, ry: 0.98, align: 'left' as const },
] as const;

const MOBILE_CALLOUT_ANCHORS = [
  { rx: -0.44, ry: -1.26, align: 'center' as const },
  { rx: 0.46, ry: -1.12, align: 'center' as const },
  { rx: -0.46, ry: 1.18, align: 'center' as const },
  { rx: 0.46, ry: 1.32, align: 'center' as const },
  { rx: 0.0, ry: 1.48, align: 'center' as const },
] as const;

const ACT_TABS = [
  { act: 0, label: 'CAP DROP', targetProgress: 0.22 },
  { act: 1, label: 'ORBIT', targetProgress: 0.58 },
  { act: 2, label: '3D CAROUSEL', targetProgress: 0.96 },
] as const;

function OrbitPropSvg({ id }: { id: (typeof ORBIT_PROPS)[number]['id'] }) {
  switch (id) {
    case 'match':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path
            d="M32 6 C26 16 25 24 32 30 C39 24 38 16 32 6 Z"
            fill="#141415"
            opacity="0.92"
          />
          <path
            d="M32 13 C29 19 29 24 32 27 C35 24 35 19 32 13 Z"
            fill="#FFFFFF"
          />
          <ellipse cx="32" cy="31" rx="4.5" ry="5.5" fill="#141415" />
          <rect x="30" y="34" width="4" height="24" rx="1.2" fill="#2A2A2E" />
        </svg>
      );
    case 'peel':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path
            d="M14 48 C18 30 34 36 32 22 C30 12 44 10 50 20 C44 18 39 22 40 28 C42 40 24 38 22 52 Z"
            fill="#141415"
          />
          <path
            d="M18 46 C22 34 35 37 35 24"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.55"
          />
        </svg>
      );
    case 'pen':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <g transform="rotate(36 32 32)">
            <path d="M32 6 L40 26 L36 36 L28 36 L24 26 Z" fill="#141415" />
            <line x1="32" y1="6" x2="32" y2="23" stroke="#FFFFFF" strokeWidth="1.5" />
            <circle cx="32" cy="24" r="2.2" fill="#FFFFFF" />
            <rect x="27" y="37" width="10" height="4" fill="#7C606B" />
            <rect x="28" y="42" width="8" height="16" rx="1.5" fill="#141415" />
          </g>
        </svg>
      );
    case 'pepper':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <circle cx="24" cy="36" r="10" fill="#141415" />
          <circle cx="21" cy="33" r="2.2" fill="#FFFFFF" opacity="0.38" />
          <circle cx="40" cy="28" r="8.5" fill="#232326" />
          <circle cx="37.5" cy="25.5" r="2" fill="#FFFFFF" opacity="0.35" />
          <circle cx="37" cy="44" r="6.5" fill="#141415" />
          <path d="M18 22 L28 18 L24 26 Z" fill="#7C606B" opacity="0.85" />
        </svg>
      );
    case 'vetiver':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <path
            d="M32 8 L46 28 L38 54 L24 54 L18 28 Z"
            fill="#141415"
            opacity="0.92"
          />
          <path d="M32 8 L32 54" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.45" />
          <path d="M18 28 L46 28" stroke="#FFFFFF" strokeWidth="1.1" opacity="0.35" />
          <path d="M24 54 L32 28 L38 54" fill="none" stroke="#FFFFFF" strokeWidth="1" opacity="0.3" />
        </svg>
      );
  }
}

function mixHexColor(hexA: string, hexB: string, t: number): string {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(lerp(ar, br, t));
  const g = Math.round(lerp(ag, bg, t));
  const bl = Math.round(lerp(ab, bb, t));
  return `rgb(${r}, ${g}, ${bl})`;
}

export function Office3DShowcase({
  fragrances,
  requestedFragranceId,
  requestSignal,
  onSelectFragranceId,
  onAddToCart,
  onInspectFragrance,
}: Office3DShowcaseProps) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const orbitRingRef = useRef<SVGSVGElement>(null);
  const orbitLayerRef = useRef<HTMLDivElement>(null);
  const orbitTitleRef = useRef<HTMLDivElement>(null);
  const orbitSubRef = useRef<HTMLParagraphElement>(null);
  const propRefs = useRef<Array<HTMLDivElement | null>>([]);
  const calloutRefs = useRef<Array<HTMLDivElement | null>>([]);
  const act1LeftRef = useRef<HTMLDivElement>(null);
  const act1RightRef = useRef<HTMLDivElement>(null);
  const carouselHeaderRef = useRef<HTMLDivElement>(null);
  const carouselFooterRef = useRef<HTMLDivElement>(null);
  const stageBgRef = useRef<HTMLDivElement>(null);

  const [selectedSize, setSelectedSize] = useState<BottleSize>('100 ML');
  const [activeAct, setActiveAct] = useState<0 | 1 | 2>(0);
  const [activeCarouselIdx, setActiveCarouselIdx] = useState<number>(0);

  // Mutable animation state inside refs so React state never tears down WebGL
  const animStateRef = useRef({
    targetT: 0.14,
    currentT: 0.14,
    carouselTarget: 0,
    carouselPos: 0,
    glideStartPos: 0,
    glideElapsed: 1,
    glideDuration: 0.78,
    inView: true,
    viewportW: 1200,
    viewportH: 720,
    reducedMotion: false,
  });

  const activeFragrance = fragrances[activeCarouselIdx] ?? fragrances[0];
  const displayPrice = getFragrancePrice(activeFragrance, selectedSize);

  const orbitCallouts = useMemo(() => {
    const f = fragrances[0];
    return [
      f.notes.top[0],
      'EAU DE PARFUM · 100 ML',
      f.notes.heart[0],
      f.notes.base[0],
      `By ${f.perfumer}`,
    ];
  }, [fragrances]);

  const scrollToRunwayFraction = useCallback((fraction: number) => {
    const runway = runwayRef.current;
    if (!runway) return;
    const rect = runway.getBoundingClientRect();
    const runwayTop = rect.top + window.scrollY;
    const headerOffset = 64;
    const scrollable = Math.max(1, runway.offsetHeight - (window.innerHeight - headerOffset));
    const targetScrollY = runwayTop - headerOffset + scrollable * clamp(fraction, 0, 1);
    window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
  }, []);

  const stepCarousel = useCallback(
    (nextIdx: number) => {
      const clamped = ((nextIdx % fragrances.length) + fragrances.length) % fragrances.length;
      const st = animStateRef.current;
      if (clamped !== st.carouselTarget) {
        st.glideStartPos = st.carouselPos;
        // Shortest circular step around the 3-bottle ring
        let delta = clamped - st.carouselPos;
        while (delta > 1.5) delta -= fragrances.length;
        while (delta < -1.5) delta += fragrances.length;
        st.carouselTarget = st.carouselPos + delta;
        st.glideElapsed = 0;
      }
      setActiveCarouselIdx(clamped);
      onSelectFragranceId(fragrances[clamped].id);
    },
    [fragrances, onSelectFragranceId],
  );

  // Sync external pedestal click requests into the 3D carousel
  useEffect(() => {
    if (requestSignal === 0) return;
    const idx = fragrances.findIndex((f) => f.id === requestedFragranceId);
    if (idx >= 0) {
      stepCarousel(idx);
      scrollToRunwayFraction(0.96);
    }
  }, [requestSignal, requestedFragranceId, fragrances, stepCarousel, scrollToRunwayFraction]);

  // Mount Three.js scene ONCE and run calibrated software-WebGL-safe render loop
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    const stageEl = stageRef.current;
    if (!mountEl || !stageEl) return;

    const st = animStateRef.current;
    st.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = detectSoftwareWebGL();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.setClearColor(0x000000, 0);

    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Telephoto studio perspective matching BEURO luxury studio product photography
    const camera = new THREE.PerspectiveCamera(18, 16 / 9, 0.1, 100);
    camera.position.set(0, 0.05, 10);
    camera.lookAt(0, 0, 0);

    // Negative-fill dark studio environment with twin pure-white vertical softboxes
    const envTexture = createBeuroStudioEnvironment(renderer);
    scene.environment = envTexture;

    // Sculpted 3-point key/rim rig keeping black obsidian deep while catching crisp edge bevels
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
    keyLight.position.set(-4.2, 5.4, 5.2);
    scene.add(keyLight);

    const fillLight = new THREE.HemisphereLight(0xf6f7fa, 0x09090b, 0.18);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.25);
    rimLight.position.set(4.8, 3.0, -2.6);
    scene.add(rimLight);

    // Build all 3 Office 3D BEURO bottle rigs
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const bottleRigs: BeuroBottleRig[] = OFFICE_3D_SPECS.map((spec) => {
      const rig = createBeuroBottleRig(spec, isSoftwareGl, maxAniso);
      scene.add(rig.root);
      return rig;
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const updateSize = () => {
      const rect = stageEl.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width));
      const h = Math.max(460, Math.round(rect.height));
      st.viewportW = w;
      st.viewportH = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const computeScrollTargetT = () => {
      const runway = runwayRef.current;
      if (!runway) return;
      const rect = runway.getBoundingClientRect();
      const headerH = 64;
      const scrollable = Math.max(1, runway.offsetHeight - (window.innerHeight - headerH));
      const passed = headerH - rect.top;

      if (passed <= 0) {
        const approach = clamp(1 + passed / Math.max(260, window.innerHeight * 0.55), 0, 1);
        st.targetT = lerp(0.10, 0.24, approach);
      } else {
        const rawProgress = clamp(passed / scrollable, 0, 1);
        st.targetT = lerp(0.24, 3.0, rawProgress);
      }
    };

    updateSize();
    computeScrollTargetT();
    st.currentT = st.targetT;

    const resizeObserver = new ResizeObserver(() => {
      updateSize();
    });
    resizeObserver.observe(stageEl);

    const io = new IntersectionObserver(
      (entries) => {
        st.inView = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '200px 0px' },
    );
    if (runwayRef.current) io.observe(runwayRef.current);

    window.addEventListener('scroll', computeScrollTargetT, { passive: true });
    window.addEventListener('resize', computeScrollTargetT, { passive: true });

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let lastReportedAct: 0 | 1 | 2 = getActIndexFromT(st.currentT);

    // Software-WebGL fence-synced pacing per threejs skill
    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      // Exponentially damp T toward scroll target
      const dampRate = st.reducedMotion ? 22 : 9.5;
      st.currentT += (st.targetT - st.currentT) * (1 - Math.exp(-dampRate * dt));
      if (Math.abs(st.targetT - st.currentT) < 0.0004) {
        st.currentT = st.targetT;
      }

      // Advance carousel glide animation
      const dur = st.reducedMotion ? 0.22 : st.glideDuration;
      let glideFrac = 0;
      if (st.glideElapsed < dur) {
        st.glideElapsed = Math.min(dur, st.glideElapsed + dt);
        const f = clamp(st.glideElapsed / dur, 0, 1);
        st.carouselPos = lerp(st.glideStartPos, st.carouselTarget, easeInOutCubic(f));
        glideFrac = f;
      } else {
        // Keep carouselPos normalized cleanly in [0, 3) once settled
        const norm = ((st.carouselTarget % 3) + 3) % 3;
        st.carouselTarget = norm;
        st.carouselPos = norm;
        glideFrac = 0;
      }

      const T = st.currentT;
      const act = getActIndexFromT(T);
      if (act !== lastReportedAct) {
        lastReportedAct = act;
        setActiveAct(act);
      }

      const W = st.viewportW;
      const H = st.viewportH;
      const isMobile = W < 768;
      const u = Math.min(W / 1440, H / 900);

      // World-units-per-pixel at z = 0 for PerspectiveCamera(18, z=10)
      const frustumH = 2 * 10 * Math.tan(THREE.MathUtils.degToRad(9));
      const wpp = frustumH / H;

      // 1. Original BEURO light studio background: pure White (#FFFFFF) warming gently to Paper Ivory (#F3F4EF) in Orbit & Carousel
      if (stageBgRef.current) {
        const ivoryMix =
          easeOutCubic(seg(T, 0.92, 1.35)) * (1 - 0.35 * easeInOutCubic(seg(T, 2.15, 2.65)));
        stageBgRef.current.style.backgroundColor = mixHexColor('#FFFFFF', '#F3F4EF', ivoryMix);
      }

      // 2. Compute hero bottle pose & cap drop
      const capState = computeCapDropState(T);
      const centerPose = computeCenterBottlePose(T);
      const carouselEntry = seg(T, 2.12, 2.78);
      const baseBottlePx = isMobile
        ? Math.min(H * 0.44, W * 0.56)
        : Math.min(H * 0.54, 415);

      const bottleHeightPx = baseBottlePx * centerPose.scale;
      const centerScreenY = H * (0.48 - centerPose.yNorm);

      // Position & animate all 3 3D BEURO bottles
      const pos = st.carouselPos;
      for (let i = 0; i < bottleRigs.length; i++) {
        const rig = bottleRigs[i];

        if (T < 2.12) {
          // Cap Drop & Orbit: single hero bottle (Citrus on Fire) owns the stage
          if (i === 0) {
            rig.setOpacity(1);
            rig.setBrightness(1);
            const worldH = bottleHeightPx * wpp;
            rig.root.scale.setScalar(worldH);
            rig.root.position.set(0, (H * 0.5 - centerScreenY) * wpp, 0);
            rig.root.rotation.set(0, 0, THREE.MathUtils.degToRad(centerPose.tiltDeg));

            const idleYaw =
              T > 1.15 && !st.reducedMotion
                ? Math.sin(now * 0.0011) * 0.08 * seg(T, 1.15, 1.45)
                : 0;
            rig.spinGroup.rotation.set(0, centerPose.baseYawRad + idleYaw, 0);

            rig.capGroup.visible = capState.visible;
            rig.capGroup.position.y = capState.liftUnits;
            rig.shadowMesh.visible = true;
            const shadowScale = lerp(1.0, 0.72, seg(T, 0.95, 1.4));
            rig.shadowMesh.scale.set(shadowScale, shadowScale, 1);
          } else {
            rig.setOpacity(0);
          }
        } else {
          // 3D Carousel on the original light BEURO studio stage
          const c = computeCarouselBottleTransform(i, pos, carouselEntry, glideFrac, isMobile);
          rig.setOpacity(c.opacity);
          rig.setBrightness(c.brightness);

          const carBottlePx = baseBottlePx * 0.78 * c.scale;
          const worldH = carBottlePx * wpp;
          const screenX = W * 0.5 + c.xFraction * W;
          const carCenterY = H * (isMobile ? 0.43 : 0.44) + c.yDrop * H;

          let wrapDist = i - pos;
          while (wrapDist > 1.5) wrapDist -= 3;
          while (wrapDist < -1.5) wrapDist += 3;
          const absDist = Math.abs(wrapDist);

          const zDepth = -absDist * 0.85;

          rig.root.scale.setScalar(worldH);
          rig.root.position.set(
            (screenX - W * 0.5) * wpp,
            (H * 0.5 - carCenterY) * wpp,
            zDepth,
          );
          rig.root.rotation.set(0, 0, THREE.MathUtils.degToRad(c.tiltDeg));

          const idleCarouselYaw =
            absDist < 0.25 && glideFrac === 0 && !st.reducedMotion
              ? Math.sin(now * 0.0009) * 0.06
              : 0;
          rig.spinGroup.rotation.set(0, c.yawRad + idleCarouselYaw, 0);

          rig.capGroup.visible = true;
          rig.capGroup.position.y = 0;
          rig.shadowMesh.visible = absDist < 0.45;
          rig.shadowMesh.scale.set(0.95, 0.95, 1);
        }
      }

      // 3. Cap Drop Side Editorial Text (fades cleanly out as bottle tilts into Orbit)
      const act1Opacity = 1 - easeOutCubic(seg(T, 0.88, 1.15));
      if (act1LeftRef.current) {
        act1LeftRef.current.style.opacity = String(act1Opacity);
        act1LeftRef.current.style.transform = `translate3d(0, ${(1 - act1Opacity) * -14}px, 0)`;
        act1LeftRef.current.style.pointerEvents = act1Opacity > 0.35 ? 'auto' : 'none';
      }
      if (act1RightRef.current) {
        act1RightRef.current.style.opacity = String(act1Opacity);
        act1RightRef.current.style.transform = `translate3d(0, ${(1 - act1Opacity) * -14}px, 0)`;
        act1RightRef.current.style.pointerEvents = act1Opacity > 0.35 ? 'auto' : 'none';
      }

      // 4. Orbit Ring, 5 Floating Monochrome Props & 5 Callouts (clean fade out into Carousel)
      const orbitVisible = T > 0.96 && T < 2.26;
      const orbitExit = 1 - easeInOutCubic(seg(T, 1.94, 2.22));
      const ringRadius = bottleHeightPx * 0.62;

      if (orbitRingRef.current) {
        if (!orbitVisible) {
          orbitRingRef.current.style.opacity = '0';
          orbitRingRef.current.style.visibility = 'hidden';
        } else {
          const ringP = easeOutCubic(seg(T, 1.08, 1.42)) * orbitExit;
          const ringSize = Math.round(ringRadius * 2 + 8);
          orbitRingRef.current.style.visibility = 'visible';
          orbitRingRef.current.style.opacity = String(ringP);
          orbitRingRef.current.style.width = `${ringSize}px`;
          orbitRingRef.current.style.height = `${ringSize}px`;
          orbitRingRef.current.style.left = `${W * 0.5}px`;
          orbitRingRef.current.style.top = `${centerScreenY}px`;
          orbitRingRef.current.style.transform = `translate(-50%, -50%) scale(${lerp(0.86, 1, ringP)})`;
        }
      }

      if (orbitLayerRef.current) {
        orbitLayerRef.current.style.visibility = orbitVisible ? 'visible' : 'hidden';
        orbitLayerRef.current.style.opacity = orbitVisible ? String(orbitExit) : '0';
      }

      if (orbitVisible) {
        const timeSec = now * 0.001;
        const propSize = isMobile ? 46 : Math.max(54, Math.round(70 * Math.max(u, 0.72)));

        for (let i = 0; i < ORBIT_PROPS.length; i++) {
          const el = propRefs.current[i];
          if (!el) continue;
          const p = seg(T, 1.12 + 0.05 * i, 1.38 + 0.05 * i);
          const sc = lerp(0.55, 1, easeOutBack(p, 1.6));
          const op = easeOutCubic(p);
          const bobY = st.reducedMotion ? 0 : Math.sin(2.1 * timeSec + 1.7 * i) * 4.5;
          const bobRot =
            ORBIT_PROPS[i].baseRot +
            (st.reducedMotion ? 0 : Math.sin(1.6 * timeSec + i) * 4.0);
          const px = W * 0.5 + ORBIT_PROPS[i].rx * ringRadius;
          const py = centerScreenY + ORBIT_PROPS[i].ry * ringRadius;

          el.style.width = `${propSize}px`;
          el.style.height = `${propSize}px`;
          el.style.left = `${px}px`;
          el.style.top = `${py}px`;
          el.style.opacity = String(op);
          el.style.transform = `translate(-50%, -50%) translate3d(0, ${bobY.toFixed(1)}px, 0) scale(${sc.toFixed(3)}) rotate(${bobRot.toFixed(1)}deg)`;
        }

        const anchors = isMobile ? MOBILE_CALLOUT_ANCHORS : ORBIT_CALLOUT_ANCHORS;
        for (let i = 0; i < anchors.length; i++) {
          const el = calloutRefs.current[i];
          if (!el) continue;
          const p = seg(T, 1.2 + 0.09 * i, 1.48 + 0.09 * i);
          const e = easeOutCubic(p);
          const anchor = anchors[i];
          const cx = clamp(W * 0.5 + anchor.rx * ringRadius, 24, W - 24);
          const cy = clamp(centerScreenY + anchor.ry * ringRadius, 68, H - 108);
          const blurPx = (1 - e) * 6;
          const xAlign =
            anchor.align === 'right' ? '-100%' : anchor.align === 'center' ? '-50%' : '0%';

          el.style.left = `${cx}px`;
          el.style.top = `${cy}px`;
          el.style.opacity = String(e);
          el.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
          el.style.transform = `translate(${xAlign}, -50%) translate3d(0, ${((1 - e) * 10).toFixed(1)}px, 0)`;
        }

        if (orbitTitleRef.current) {
          const tp = easeOutCubic(seg(T, 1.05, 1.45));
          const blur = (1 - tp) * 8;
          orbitTitleRef.current.style.opacity = String(tp);
          orbitTitleRef.current.style.filter = blur > 0.15 ? `blur(${blur.toFixed(1)}px)` : 'none';
          orbitTitleRef.current.style.transform = `translate3d(0, ${((1 - tp) * 14).toFixed(1)}px, 0)`;
        }
        if (orbitSubRef.current) {
          const sp = easeOutCubic(seg(T, 1.14, 1.52));
          orbitSubRef.current.style.opacity = String(sp);
        }
      }

      // 5. 3D Carousel Studio Floor Shadow Pool & Controls (Original Light BEURO Theme)
      const carUiP = easeOutCubic(seg(T, 2.28, 2.74));
      if (glowRef.current) {
        if (carUiP <= 0.01) {
          glowRef.current.style.opacity = '0';
          glowRef.current.style.visibility = 'hidden';
        } else {
          const normIdx = ((Math.round(pos) % OFFICE_3D_SPECS.length) + OFFICE_3D_SPECS.length) % OFFICE_3D_SPECS.length;
          const poolColor = OFFICE_3D_SPECS[normIdx].glowColor;
          glowRef.current.style.visibility = 'visible';
          glowRef.current.style.opacity = String(carUiP);
          glowRef.current.style.background = `radial-gradient(closest-side, ${poolColor}, transparent)`;
        }
      }

      if (carouselHeaderRef.current) {
        carouselHeaderRef.current.style.opacity = String(carUiP);
        carouselHeaderRef.current.style.transform = `translate3d(0, ${((1 - carUiP) * 12).toFixed(1)}px, 0)`;
        carouselHeaderRef.current.style.visibility = carUiP > 0.01 ? 'visible' : 'hidden';
      }
      if (carouselFooterRef.current) {
        const dip = glideFrac > 0.001 && glideFrac < 0.999 ? 1 - Math.sin(Math.PI * glideFrac) * 0.55 : 1;
        carouselFooterRef.current.style.opacity = String(carUiP * dip);
        carouselFooterRef.current.style.transform = `translate3d(0, ${((1 - carUiP) * 14).toFixed(1)}px, 0)`;
        carouselFooterRef.current.style.pointerEvents = carUiP > 0.55 ? 'auto' : 'none';
        carouselFooterRef.current.style.visibility = carUiP > 0.01 ? 'visible' : 'hidden';
      }

      // Render Three.js frame when section is near/in viewport
      if (st.inView) {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      io.disconnect();
      window.removeEventListener('scroll', computeScrollTargetT);
      window.removeEventListener('resize', computeScrollTargetT);
      for (const rig of bottleRigs) {
        rig.dispose();
      }
      envTexture.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      id="project-office-spotlight"
      ref={runwayRef}
      data-testid="office-3d-runway"
      data-act={activeAct}
      data-active-fragrance={activeFragrance.id}
      className="relative h-[240vh] md:h-[290vh] scroll-mt-[64px]"
    >
      {/* Sticky full-height 3D editorial showcase stage in the original BEURO light theme */}
      <div
        ref={stageRef}
        className="sticky top-16 h-[calc(100dvh-4rem)] min-h-[540px] sm:min-h-[600px] max-h-[860px] w-full overflow-hidden select-none"
      >
        {/* Layer 1: Original BEURO Studio Light Stage (#FFFFFF <-> #F3F4EF Paper Ivory) */}
        <div
          ref={stageBgRef}
          aria-hidden="true"
          className="absolute inset-0 bg-[#FFFFFF] transition-none"
        />

        {/* Layer 2: Soft studio floor tonal wash beneath center carousel bottle */}
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[60%] -translate-x-1/2 -translate-y-1/2 w-[min(520px,80vw)] h-[110px] rounded-full blur-[34px] z-[5]"
          style={{ opacity: 0, visibility: 'hidden' }}
        />

        {/* Layer 3: Dotted architectural SVG orbit ring */}
        <svg
          ref={orbitRingRef}
          aria-hidden="true"
          className="pointer-events-none absolute z-[6]"
          style={{ opacity: 0, visibility: 'hidden' }}
        >
          <circle
            cx="50%"
            cy="50%"
            r="48.8%"
            fill="none"
            stroke="#141415"
            strokeOpacity="0.34"
            strokeWidth="1.35"
            strokeDasharray="1.4 7"
            strokeLinecap="round"
          />
        </svg>

        {/* Layer 4: Isolated Three.js WebGL Mount (never receives React children or backdrop-filter) */}
        <div
          ref={canvasMountRef}
          data-testid="office-3d-canvas"
          className="pointer-events-none absolute inset-0 z-[10]"
        />

        {/* Minimal Centered Stage Navigation Tabs */}
        <div className="absolute top-4 sm:top-5 inset-x-3 sm:inset-x-8 z-[24] flex items-center justify-center">
          <div
            role="tablist"
            aria-label="Office 3D animation stages"
            className="inline-flex items-center gap-4 sm:gap-9"
          >
            {ACT_TABS.map((tab) => {
              const selected = activeAct === tab.act;
              return (
                <button
                  key={tab.act}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => scrollToRunwayFraction(tab.targetProgress)}
                  className={`py-2 text-[10px] tracking-[0.16em] sm:tracking-[0.22em] uppercase transition-colors cursor-pointer whitespace-nowrap border-b ${
                    selected
                      ? 'border-[#141415] text-[#141415] font-medium'
                      : 'border-transparent text-[#8A817C] hover:text-[#141415]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Layer 5: Cap Drop Symmetrical Editorial Copy (matching Reference Image 1 around the 3D bottle) */}
        <div
          ref={act1LeftRef}
          className="hidden lg:block absolute left-10 xl:left-14 top-1/2 -translate-y-1/2 max-w-[230px] z-[15] space-y-4 will-change-transform"
        >
          <div className="space-y-1.5">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#141415]">
              OFFICE
            </p>
            <p className="text-[11px] font-light tracking-[0.16em] uppercase text-[#141415]/80">
              CITRUS ON FIRE
            </p>
            <p className="text-[11px] font-light tracking-[0.16em] uppercase text-[#141415]/80">
              BY KEVIN MATHYS
            </p>
          </div>
          <div aria-hidden="true" className="w-6 h-[1px] bg-[#141415]" />
          <p className="text-[11px] font-light leading-relaxed text-[#8A817C]">
            Scroll slowly to seat the matte cap, orbit the olfactory anatomy, and compare all three Office flacons.
          </p>
        </div>

        <div
          ref={act1RightRef}
          className="hidden lg:block absolute right-10 xl:right-14 top-1/2 -translate-y-1/2 max-w-[230px] z-[15] space-y-4 will-change-transform"
        >
          <p className="text-xs font-normal tracking-[0.16em] leading-relaxed uppercase text-[#141415]">
            SOME OCCASIONS
            <br />
            DEMAND A DIFFERENT
            <br />
            INTERPRETATION.
          </p>
          <div aria-hidden="true" className="w-6 h-[1px] bg-[#141415]" />
          <button
            type="button"
            onClick={() => scrollToRunwayFraction(0.58)}
            className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase text-[#141415] hover:text-[#7C606B] transition-colors cursor-pointer"
          >
            EXPLORE PROJECT <span aria-hidden="true">→</span>
          </button>
        </div>

        {/* Layer 6: Orbit — 5 Floating Bobbing Monochrome Props, Callouts & Title */}
        <div
          ref={orbitLayerRef}
          aria-hidden={activeAct !== 1}
          className="pointer-events-none absolute inset-0 z-[16]"
          style={{ visibility: 'hidden', opacity: 0 }}
        >
          {ORBIT_PROPS.map((prop, i) => (
            <div
              key={prop.id}
              ref={(el) => {
                propRefs.current[i] = el;
              }}
              className="absolute will-change-transform drop-shadow-[0_12px_18px_rgba(20,20,21,0.18)]"
              style={{ opacity: 0 }}
            >
              <OrbitPropSvg id={prop.id} />
            </div>
          ))}

          {orbitCallouts.map((text, i) => {
            const align = ORBIT_CALLOUT_ANCHORS[i].align;
            return (
              <div
                key={text}
                ref={(el) => {
                  calloutRefs.current[i] = el;
                }}
                className="absolute whitespace-nowrap flex items-center gap-2.5 text-[10px] sm:text-xs tracking-[0.14em] uppercase text-[#141415] will-change-transform"
                style={{ opacity: 0 }}
              >
                {align !== 'right' && (
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-[#141415] shrink-0"
                  />
                )}
                <span>{text}</span>
                {align === 'right' && (
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-[#141415] shrink-0"
                  />
                )}
              </div>
            );
          })}

          <div
            ref={orbitTitleRef}
            className="absolute inset-x-0 bottom-7 sm:bottom-9 text-center px-4 will-change-transform"
            style={{ opacity: 0 }}
          >
            <h3 className="font-display text-lg sm:text-2xl tracking-[0.2em] uppercase text-[#141415]">
              CITRUS ON FIRE
            </h3>
            <p
              ref={orbitSubRef}
              className="mt-1.5 text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#8A817C]"
              style={{ opacity: 0 }}
            >
              BRIGHT INTENTIONS · BOLDER MOVES
            </p>
          </div>
        </div>

        {/* Layer 7: 3D Carousel Header & Interactive Controls (Original Light BEURO Theme) */}
        <div
          ref={carouselHeaderRef}
          className="pointer-events-none absolute top-16 sm:top-[68px] inset-x-0 text-center px-4 z-[18] will-change-transform"
          style={{ opacity: 0, visibility: 'hidden' }}
        >
          <p className="font-display text-base sm:text-2xl tracking-[0.22em] uppercase text-[#141415]">
            OFFICE
          </p>
          <p className="mt-1 text-[10px] sm:text-[11px] tracking-[0.24em] uppercase text-[#8A817C]">
            THREE MINDS · SPIN TO COMPARE INTERPRETATIONS
          </p>
        </div>

        <div
          ref={carouselFooterRef}
          className="absolute bottom-5 sm:bottom-7 inset-x-4 sm:inset-x-8 z-[20] flex flex-col items-center text-center will-change-transform"
          style={{ opacity: 0, visibility: 'hidden', pointerEvents: 'none' }}
        >
          <p
            className="font-display text-lg sm:text-2xl tracking-[0.18em] uppercase transition-colors duration-300"
            style={{ color: OFFICE_3D_SPECS[activeCarouselIdx]?.inkAccent ?? '#141415' }}
          >
            {activeFragrance.name}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs font-light text-[#141415]/75 max-w-md line-clamp-2">
            {activeFragrance.tagline} — By {activeFragrance.perfumer}.
          </p>

          {/* Minimal Carousel Arrows + Size + Purchase Control Row */}
          <div className="mt-3.5 sm:mt-5 flex flex-wrap items-center justify-center gap-3 sm:gap-6">
            <button
              type="button"
              onClick={() => stepCarousel(activeCarouselIdx - 1)}
              aria-label="Previous Office fragrance interpretation"
              className="w-10 h-10 sm:w-9 sm:h-9 rounded-full border border-[#141415]/25 text-[#141415] hover:border-[#141415] hover:bg-[#141415] hover:text-[#FFFFFF] transition-colors flex items-center justify-center cursor-pointer"
            >
              <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" aria-hidden="true">
                <path
                  d="M10 3 5 8l5 5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div className="inline-flex items-center gap-3">
              {(['50 ML', '100 ML'] as BottleSize[]).map((sizeOpt) => {
                const active = selectedSize === sizeOpt;
                return (
                  <button
                    key={sizeOpt}
                    type="button"
                    onClick={() => setSelectedSize(sizeOpt)}
                    aria-pressed={active}
                    className={`py-2 text-[10px] tracking-[0.18em] uppercase transition-colors cursor-pointer border-b ${
                      active
                        ? 'border-[#141415] text-[#141415] font-medium'
                        : 'border-transparent text-[#8A817C] hover:text-[#141415]'
                    }`}
                  >
                    {sizeOpt}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onAddToCart(activeFragrance, selectedSize)}
              className="bg-[#141415] text-[#FFFFFF] px-4 sm:px-6 py-2.5 text-[10px] font-medium tracking-[0.18em] sm:tracking-[0.22em] uppercase hover:bg-[#7C606B] transition-colors cursor-pointer min-h-[40px] tabular-nums"
            >
              ADD TO CART — ${displayPrice}
            </button>

            <button
              type="button"
              onClick={() => onInspectFragrance(activeFragrance)}
              className="text-[10px] tracking-[0.2em] uppercase text-[#141415]/75 hover:text-[#7C606B] transition-colors cursor-pointer py-2"
            >
              DOSSIER →
            </button>

            <button
              type="button"
              onClick={() => stepCarousel(activeCarouselIdx + 1)}
              aria-label="Next Office fragrance interpretation"
              className="w-10 h-10 sm:w-9 sm:h-9 rounded-full border border-[#141415]/25 text-[#141415] hover:border-[#141415] hover:bg-[#141415] hover:text-[#FFFFFF] transition-colors flex items-center justify-center cursor-pointer"
            >
              <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" aria-hidden="true">
                <path
                  d="m6 3 5 5-5 5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { HERO_FRAMES, HERO_FRAME_COUNT } from '../data/heroFrames';
import { MOBILE_HERO_FRAMES, MOBILE_HERO_FRAME_COUNT } from '../data/mobileHeroFrames';
import {
  buildPortraitWarpStrips,
  buildPreloadOrder,
  computeCoverDrawRect,
  computeFrameSourceCrop,
  computeHeroScrollProgress,
  computeMobileChapterBlend,
  computePortraitWarpStrength,
  findNearestLoadedFrame,
  progressToFrameFloat,
  shouldUseMobileFrameSequence,
} from '../utils/heroSequence';

const PRELOAD_CONCURRENCY = 8;
const DESKTOP_SMOOTHING_FACTOR = 0.35;
const MOBILE_SMOOTHING_FACTOR = 0.28;
const DESKTOP_SNAP_EPSILON = 0.06;
const MOBILE_SNAP_EPSILON = 0.0008;
const PORTRAIT_WARP_STRIPS = 64;
const USE_MOBILE_FRAME_SEQUENCE = shouldUseMobileFrameSequence(MOBILE_HERO_FRAME_COUNT);

export function HeroSection() {
  const runwayRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const posterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const runwayEl = runwayRef.current;
    const stageEl = stageRef.current;
    const canvasEl = canvasRef.current;
    if (!runwayEl || !stageEl || !canvasEl) return;

    const ctx = canvasEl.getContext('2d', { alpha: false });
    if (!ctx) return;

    let cancelled = false;
    let rafId: number | null = null;

    // Desktop 130-frame 16:9 image cache
    const desktopImages: (HTMLImageElement | null)[] = new Array(HERO_FRAME_COUNT).fill(null);
    const desktopLoadedFlags = new Uint8Array(HERO_FRAME_COUNT);
    let desktopLoadedCount = 0;
    let desktopPreloadStarted = false;

    // Mobile 5-act 9:16 portrait image cache
    const mobileImages: (HTMLImageElement | null)[] = new Array(MOBILE_HERO_FRAME_COUNT).fill(null);
    const mobileLoadedFlags = new Uint8Array(MOBILE_HERO_FRAME_COUNT);
    let mobileLoadedCount = 0;
    let mobilePreloadStarted = false;

    let cssWidth = 0;
    let cssHeight = 0;
    let renderScale = 2;
    let isPortraitMode = false;
    let canvasSizeDirty = true;

    let targetProgress = 0;
    let currentProgress = 0;
    let targetDesktopFloat = 0;
    let currentDesktopFloat = 0;
    let lastDrawnDesktopIndex = -1;
    let lastDrawnMobileKey = '';
    let hasSyncedInitial = false;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = reducedMotionQuery.matches;

    const handleMotionPrefChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
    };
    reducedMotionQuery.addEventListener('change', handleMotionPrefChange);

    const scheduleTick = () => {
      if (!cancelled && rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const loadDesktopFrame = (index: number, highPriority = false): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled || desktopLoadedFlags[index] === 1) {
          resolve();
          return;
        }

        const img = new Image();
        img.decoding = highPriority ? 'sync' : 'async';
        if (highPriority) {
          img.fetchPriority = 'high';
        }

        const finalize = (ok: boolean) => {
          if (cancelled) {
            resolve();
            return;
          }
          if (ok && img.naturalWidth > 0) {
            desktopImages[index] = img;
            if (desktopLoadedFlags[index] === 0) {
              desktopLoadedFlags[index] = 1;
              desktopLoadedCount += 1;
              if (!isPortraitMode) {
                runwayEl.dataset.loadedCount = String(desktopLoadedCount);
              }
            }

            if (!isPortraitMode) {
              const desiredIndex = Math.round(currentDesktopFloat);
              if (
                lastDrawnDesktopIndex === -1 ||
                index === desiredIndex ||
                Math.abs(index - desiredIndex) < Math.abs(lastDrawnDesktopIndex - desiredIndex)
              ) {
                scheduleTick();
              }
            }
          }
          resolve();
        };

        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(
              () => finalize(true),
              () => finalize(true),
            );
          } else {
            finalize(true);
          }
        };
        img.onerror = () => finalize(false);
        img.src = HERO_FRAMES[index];
      });

    const loadMobileFrame = (index: number, highPriority = false): Promise<void> =>
      new Promise((resolve) => {
        if (cancelled || mobileLoadedFlags[index] === 1) {
          resolve();
          return;
        }

        const img = new Image();
        img.decoding = highPriority ? 'sync' : 'async';
        if (highPriority) {
          img.fetchPriority = 'high';
        }

        const finalize = (ok: boolean) => {
          if (cancelled) {
            resolve();
            return;
          }
          if (ok && img.naturalWidth > 0) {
            mobileImages[index] = img;
            if (mobileLoadedFlags[index] === 0) {
              mobileLoadedFlags[index] = 1;
              mobileLoadedCount += 1;
              if (isPortraitMode) {
                runwayEl.dataset.loadedCount = String(mobileLoadedCount);
              }
            }

            if (isPortraitMode) {
              canvasSizeDirty = true;
              scheduleTick();
            }
          }
          resolve();
        };

        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(
              () => finalize(true),
              () => finalize(true),
            );
          } else {
            finalize(true);
          }
        };
        img.onerror = () => finalize(false);
        img.src = MOBILE_HERO_FRAMES[index];
      });

    const ensureDesktopPreload = () => {
      if (desktopPreloadStarted) return;
      desktopPreloadStarted = true;

      void loadDesktopFrame(0, true);
      const queue = buildPreloadOrder(HERO_FRAME_COUNT).filter((idx) => idx !== 0);
      let queueCursor = 0;

      const runWorker = async () => {
        while (!cancelled && queueCursor < queue.length) {
          const nextIndex = queue[queueCursor];
          queueCursor += 1;
          await loadDesktopFrame(nextIndex, false);
        }
      };

      for (let w = 0; w < PRELOAD_CONCURRENCY; w++) {
        void runWorker();
      }
    };

    const ensureMobilePreload = () => {
      if (mobilePreloadStarted) return;
      mobilePreloadStarted = true;

      void loadMobileFrame(0, true);
      const queue = buildPreloadOrder(MOBILE_HERO_FRAME_COUNT).filter((idx) => idx !== 0);
      let queueCursor = 0;

      const runWorker = async () => {
        while (!cancelled && queueCursor < queue.length) {
          const nextIndex = queue[queueCursor];
          queueCursor += 1;
          await loadMobileFrame(nextIndex, false);
        }
      };

      const workers = Math.min(PRELOAD_CONCURRENCY, Math.max(1, queue.length));
      for (let w = 0; w < workers; w++) {
        void runWorker();
      }
    };

    const resizeCanvas = () => {
      const rect = stageEl.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.round(rect.width));
      const nextHeight = Math.max(1, Math.round(rect.height));
      const nextScale = Math.min(window.devicePixelRatio || 1, 2);
      const nextPortrait = nextHeight > nextWidth;

      if (
        nextWidth !== cssWidth ||
        nextHeight !== cssHeight ||
        Math.abs(nextScale - renderScale) > 0.01 ||
        nextPortrait !== isPortraitMode
      ) {
        cssWidth = nextWidth;
        cssHeight = nextHeight;
        renderScale = nextScale;
        isPortraitMode = nextPortrait;
        canvasEl.width = Math.round(cssWidth * renderScale);
        canvasEl.height = Math.round(cssHeight * renderScale);
        canvasSizeDirty = true;
        lastDrawnDesktopIndex = -1;
        lastDrawnMobileKey = '';

        if (isPortraitMode) {
          runwayEl.dataset.totalFrames = String(MOBILE_HERO_FRAME_COUNT);
          runwayEl.dataset.loadedCount = String(mobileLoadedCount);
          ensureMobilePreload();
        } else {
          runwayEl.dataset.totalFrames = String(HERO_FRAME_COUNT);
          runwayEl.dataset.loadedCount = String(desktopLoadedCount);
          ensureDesktopPreload();
        }
      }
    };

    const drawPortraitImage = (img: HTMLImageElement, alpha: number) => {
      if (alpha <= 0) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      const strength = computePortraitWarpStrength(
        img.naturalWidth,
        img.naturalHeight,
        cssWidth,
        cssHeight,
      );

      if (strength > 0.005) {
        // Tall phones (e.g. 9:19.5 / 9:20): exact 1:1 center proportions with zero horizontal
        // or vertical cropping across 100% of the mobile screen.
        const strips = buildPortraitWarpStrips(
          { sx: 0, sy: 0, sw: img.naturalWidth, sh: img.naturalHeight },
          cssWidth,
          cssHeight,
          PORTRAIT_WARP_STRIPS,
          strength,
        );
        for (let i = 0; i < strips.length; i++) {
          const s = strips[i];
          ctx.drawImage(img, s.sx, s.sy, s.sw, s.sh, s.dx, s.dy, s.dw, s.dh);
        }
      } else {
        // Wider portrait screens (e.g. 3:4 tablets): pure full-bleed cover across width & height
        const coverRect = computeCoverDrawRect(
          img.naturalWidth,
          img.naturalHeight,
          cssWidth,
          cssHeight,
        );
        ctx.drawImage(
          img,
          0,
          0,
          img.naturalWidth,
          img.naturalHeight,
          coverRect.dx,
          coverRect.dy,
          coverRect.dw,
          coverRect.dh,
        );
      }

      ctx.restore();
    };

    const drawDesktopFrame = (frameIndex: number) => {
      const img = desktopImages[frameIndex];
      if (!img || !img.complete || img.naturalWidth === 0) return false;

      ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      const crop = computeFrameSourceCrop(frameIndex, img.naturalWidth, img.naturalHeight);
      const coverRect = computeCoverDrawRect(crop.sw, crop.sh, cssWidth, cssHeight);

      ctx.drawImage(
        img,
        crop.sx,
        crop.sy,
        crop.sw,
        crop.sh,
        coverRect.dx,
        coverRect.dy,
        coverRect.dw,
        coverRect.dh,
      );

      lastDrawnDesktopIndex = frameIndex;
      canvasSizeDirty = false;
      runwayEl.dataset.frameIndex = String(frameIndex);
      runwayEl.dataset.layoutMode = 'landscape-cover';

      if (posterRef.current && !posterRef.current.classList.contains('opacity-0')) {
        posterRef.current.classList.add('opacity-0');
      }
      return true;
    };

    const drawMobileChapters = (progress: number) => {
      if (USE_MOBILE_FRAME_SEQUENCE) {
        const desiredIndex = Math.round(progressToFrameFloat(progress, MOBILE_HERO_FRAME_COUNT));
        const drawIndex = findNearestLoadedFrame(desiredIndex, mobileLoadedFlags);
        if (drawIndex === -1) return false;

        const drawKey = `seq:${drawIndex}`;
        if (!canvasSizeDirty && drawKey === lastDrawnMobileKey) {
          return true;
        }

        const img = mobileImages[drawIndex];
        if (!img || !img.complete || img.naturalWidth === 0) return false;

        ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        drawPortraitImage(img, 1);

        lastDrawnMobileKey = drawKey;
        canvasSizeDirty = false;
        runwayEl.dataset.frameIndex = String(drawIndex);
        runwayEl.dataset.layoutMode = 'portrait-mobile-sequence';

        if (posterRef.current && !posterRef.current.classList.contains('opacity-0')) {
          posterRef.current.classList.add('opacity-0');
        }
        return true;
      }

      const blend = computeMobileChapterBlend(progress, MOBILE_HERO_FRAME_COUNT);
      const baseIndex = findNearestLoadedFrame(blend.fromIndex, mobileLoadedFlags);
      if (baseIndex === -1) return false;

      const baseImg = mobileImages[baseIndex];
      if (!baseImg || !baseImg.complete || baseImg.naturalWidth === 0) return false;

      const nextLoaded =
        blend.toIndex !== blend.fromIndex &&
        blend.blendAlpha > 0.002 &&
        mobileLoadedFlags[blend.toIndex] === 1
          ? mobileImages[blend.toIndex]
          : null;

      const drawKey = `${baseIndex}:${nextLoaded ? blend.toIndex : -1}:${blend.blendAlpha.toFixed(3)}`;
      if (!canvasSizeDirty && drawKey === lastDrawnMobileKey) {
        return true;
      }

      ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      drawPortraitImage(baseImg, 1);
      if (nextLoaded && nextLoaded.complete && nextLoaded.naturalWidth > 0) {
        drawPortraitImage(nextLoaded, blend.blendAlpha);
      }

      lastDrawnMobileKey = drawKey;
      canvasSizeDirty = false;
      runwayEl.dataset.frameIndex = String(blend.activeIndex);
      runwayEl.dataset.layoutMode = 'portrait-mobile-sequence';

      if (posterRef.current && !posterRef.current.classList.contains('opacity-0')) {
        posterRef.current.classList.add('opacity-0');
      }
      return true;
    };

    const readScrollProgress = () => {
      const rect = runwayEl.getBoundingClientRect();
      const progress = computeHeroScrollProgress(
        rect.top,
        runwayEl.offsetHeight,
        window.innerHeight,
      );
      runwayEl.dataset.progress = progress.toFixed(4);
      return progress;
    };

    function tick() {
      rafId = null;
      if (cancelled) return;

      targetProgress = readScrollProgress();

      if (isPortraitMode) {
        if (!hasSyncedInitial || prefersReducedMotion) {
          currentProgress = targetProgress;
          hasSyncedInitial = true;
        } else {
          const diff = targetProgress - currentProgress;
          if (Math.abs(diff) < MOBILE_SNAP_EPSILON) {
            currentProgress = targetProgress;
          } else {
            currentProgress += diff * MOBILE_SMOOTHING_FACTOR;
          }
        }

        drawMobileChapters(currentProgress);

        if (Math.abs(targetProgress - currentProgress) >= MOBILE_SNAP_EPSILON) {
          rafId = window.requestAnimationFrame(tick);
        }
        return;
      }

      targetDesktopFloat = progressToFrameFloat(targetProgress, HERO_FRAME_COUNT);

      if (!hasSyncedInitial || prefersReducedMotion) {
        currentDesktopFloat = targetDesktopFloat;
        hasSyncedInitial = true;
      } else {
        const diff = targetDesktopFloat - currentDesktopFloat;
        if (Math.abs(diff) < DESKTOP_SNAP_EPSILON) {
          currentDesktopFloat = targetDesktopFloat;
        } else {
          currentDesktopFloat += diff * DESKTOP_SMOOTHING_FACTOR;
        }
      }

      const desiredIndex = Math.round(currentDesktopFloat);
      const drawIndex = findNearestLoadedFrame(desiredIndex, desktopLoadedFlags);

      if (drawIndex !== -1 && (drawIndex !== lastDrawnDesktopIndex || canvasSizeDirty)) {
        drawDesktopFrame(drawIndex);
      }

      if (Math.abs(targetDesktopFloat - currentDesktopFloat) >= DESKTOP_SNAP_EPSILON) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    resizeCanvas();
    scheduleTick();

    const onScroll = () => {
      scheduleTick();
    };

    const onResize = () => {
      resizeCanvas();
      scheduleTick();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      resizeCanvas();
      scheduleTick();
    });
    resizeObserver.observe(stageEl);

    return () => {
      cancelled = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      reducedMotionQuery.removeEventListener('change', handleMotionPrefChange);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <section
      id="top"
      ref={runwayRef}
      aria-label="BEURO — The Bureau of Scent cinematic scroll sequence"
      data-testid="hero-sequence"
      data-frame-index="0"
      data-total-frames={HERO_FRAME_COUNT}
      data-loaded-count="0"
      data-progress="0.0000"
      className="relative w-full h-[400vh] md:h-[500vh] bg-[#000000] touch-pan-y"
    >
      <div
        ref={stageRef}
        className="sticky top-0 min-h-[100svh] h-[100dvh] w-full bg-[#000000] overflow-hidden"
      >
        {/* Instant first-paint poster: 16:9 tower on desktop, native 9:16 portrait tower on mobile */}
        <div
          ref={posterRef}
          className="absolute inset-0 pointer-events-none select-none overflow-hidden"
        >
          <img
            src={HERO_FRAMES[0]}
            alt="BEURO — The Bureau of Scent"
            fetchPriority="high"
            decoding="sync"
            className="hidden md:block absolute inset-0 w-full h-full object-cover object-center scale-[1.06] contrast-[1.18] brightness-[1.05]"
          />
          <img
            src={MOBILE_HERO_FRAMES[0]}
            alt="BEURO — The Bureau of Scent"
            fetchPriority="high"
            decoding="sync"
            className="md:hidden absolute inset-0 w-full h-full object-cover object-center"
          />
        </div>

        <canvas
          ref={canvasRef}
          data-testid="hero-sequence-canvas"
          aria-hidden="true"
          className="block w-full h-full md:contrast-[1.18] md:brightness-[1.05]"
        />
      </div>
    </section>
  );
}

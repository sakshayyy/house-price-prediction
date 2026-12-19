import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ArrowDown } from 'lucide-react';
import { MagneticButton } from './MagneticButton';
import { MOBILE_FRAMES, SCROLL_CHAPTERS, TOTAL_FRAMES, getFramePath } from '../data/products';

const MAX_CONCURRENT_DESKTOP = 4;
const MAX_CONCURRENT_MOBILE = 2;
const MAX_CACHE_DESKTOP = 72;
const MAX_CACHE_MOBILE = 28;
const PREFETCH_RADIUS_DESKTOP = 14;
const PREFETCH_RADIUS_MOBILE = 4;

const AMBIENT_MOTES = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  left: `${(i * 21 + 8) % 92}%`,
  bottom: `${(i * 23 + 6) % 58}%`,
  size: (i % 2) + 2,
  dur: `${8 + (i % 5)}s`,
  delay: `${(i * 0.65) % 4.5}s`,
}));

function detectHeroMode(prefersReduced) {
  if (typeof window === 'undefined') return 'static';
  if (prefersReduced) return 'static';
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (conn?.saveData) return 'static';
  if (conn?.effectiveType && /slow-2g|2g/.test(conn.effectiveType)) return 'static';
  const isSmall = window.innerWidth < 768;
  if (isSmall) {
    const lowCpu = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;
    const lowMem = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2;
    if (lowCpu || lowMem) return 'static';
    return 'mobile';
  }
  return 'desktop';
}

function getNearestSequenceFrame(target, mode) {
  if (mode !== 'mobile') return Math.max(1, Math.min(TOTAL_FRAMES, Math.round(target)));
  let best = MOBILE_FRAMES[0];
  let bestDist = Infinity;
  for (let i = 0; i < MOBILE_FRAMES.length; i++) {
    const d = Math.abs(MOBILE_FRAMES[i] - target);
    if (d < bestDist) {
      bestDist = d;
      best = MOBILE_FRAMES[i];
    }
  }
  return best;
}

export const ScrollHero3D = ({ onExploreCollection, onDiscoverStory, onSelectCategory }) => {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const stageTransformRef = useRef(null);
  const railBarRef = useRef(null);
  const frameCounterRef = useRef(null);

  // Intelligent LRU frame cache (keeps decoded image memory bounded)
  const frameCacheRef = useRef(new Map());
  const inFlightRef = useRef(new Set());
  const failedRef = useRef(new Set());
  const activeWorkersRef = useRef(0);
  const isInViewportRef = useRef(true);
  const rafRef = useRef(null);
  const rafActiveRef = useRef(false);

  const targetFrameRef = useRef(1);
  const displayFrameRef = useRef(1);
  const lastDrawnFrameRef = useRef(-1);
  const activeChapterRef = useRef(0);
  const mouseTargetRef = useRef({ rx: 0, ry: 0 });
  const mouseCurrentRef = useRef({ rx: 0, ry: 0 });

  const [heroMode, setHeroMode] = useState(() => detectHeroMode(prefersReduced));
  const [canvasReady, setCanvasReady] = useState(false);
  const [streamPercent, setStreamPercent] = useState(0);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [chapterOpacities, setChapterOpacities] = useState([1, 0, 0, 0]);
  const [showScrollCue, setShowScrollCue] = useState(true);

  const isStatic = heroMode === 'static';
  const isMobile = heroMode === 'mobile';
  const maxCache = isMobile ? MAX_CACHE_MOBILE : MAX_CACHE_DESKTOP;
  const maxConcurrent = isMobile ? MAX_CONCURRENT_MOBILE : MAX_CONCURRENT_DESKTOP;
  const prefetchRadius = isMobile ? PREFETCH_RADIUS_MOBILE : PREFETCH_RADIUS_DESKTOP;

  // Update mode on resize or reduced-motion change
  useEffect(() => {
    const updateMode = () => setHeroMode(detectHeroMode(prefersReduced));
    updateMode();
    window.addEventListener('resize', updateMode);
    return () => window.removeEventListener('resize', updateMode);
  }, [prefersReduced]);

  // Draw nearest cached frame onto HTML5 canvas
  const drawFrame = useCallback(
    (requestedFrame) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const cache = frameCacheRef.current;
      let img = cache.get(requestedFrame);

      if (img) {
        // Touch LRU entry
        cache.delete(requestedFrame);
        cache.set(requestedFrame, img);
      } else {
        // Fallback to closest cached frame
        let bestDist = Infinity;
        for (const [fNum, candidate] of cache.entries()) {
          const d = Math.abs(fNum - requestedFrame);
          if (d < bestDist) {
            bestDist = d;
            img = candidate;
          }
        }
      }

      if (!img || !img.complete || img.naturalWidth === 0) return;

      const cw = canvas.width;
      const ch = canvas.height;
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const canvasRatio = cw / ch;

      let drawW = cw;
      let drawH = ch;
      let offsetX = 0;
      let offsetY = 0;

      if (canvasRatio > imgRatio) {
        drawW = cw;
        drawH = cw / imgRatio;
        offsetY = (ch - drawH) * 0.45;
      } else {
        drawH = ch;
        drawW = ch * imgRatio;
        offsetX = (cw - drawW) * (cw / ch < 1.1 ? 0.56 : 0.5);
      }

      ctx.fillStyle = '#06181A';
      ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
      if (!canvasReady) setCanvasReady(true);
    },
    [canvasReady]
  );

  // Evict farthest frames when cache exceeds cap
  const evictIfNeeded = useCallback(
    (focusFrame) => {
      const cache = frameCacheRef.current;
      while (cache.size > maxCache) {
        let evictKey = null;
        let maxDist = -1;
        for (const key of cache.keys()) {
          if (key === 1 || key === TOTAL_FRAMES) continue; // Keep bookends warm
          const dist = Math.abs(key - focusFrame);
          if (dist > maxDist) {
            maxDist = dist;
            evictKey = key;
          }
        }
        if (evictKey === null) break;
        cache.delete(evictKey);
      }
    },
    [maxCache]
  );

  // On-demand scroll-proximity frame loader (never loads all 240 blindly, stops offscreen)
  const scheduleFrameLoads = useCallback(
    (focusTarget) => {
      if (isStatic || !isInViewportRef.current) return;

      const candidates = [];
      const sequence = isMobile ? MOBILE_FRAMES : null;

      if (sequence) {
        const focusFrame = getNearestSequenceFrame(focusTarget, 'mobile');
        const idx = sequence.indexOf(focusFrame);
        candidates.push(focusFrame);
        for (let d = 1; d <= prefetchRadius; d++) {
          if (idx + d < sequence.length) candidates.push(sequence[idx + d]);
          if (idx - d >= 0) candidates.push(sequence[idx - d]);
        }
      } else {
        const focus = Math.max(1, Math.min(TOTAL_FRAMES, Math.round(focusTarget)));
        candidates.push(focus);
        // Load coarser stride ahead so fast scrolls always feel responsive
        for (let d = 1; d <= prefetchRadius; d++) {
          if (focus + d <= TOTAL_FRAMES) candidates.push(focus + d);
          if (focus - d >= 1) candidates.push(focus - d);
        }
        // Keep chapter anchors warm
        for (const ch of SCROLL_CHAPTERS) {
          candidates.push(ch.anchorFrame);
        }
      }

      const loadQueue = candidates.filter(
        (f) =>
          !frameCacheRef.current.has(f) &&
          !inFlightRef.current.has(f) &&
          !failedRef.current.has(f)
      );

      while (activeWorkersRef.current < maxConcurrent && loadQueue.length > 0) {
        const frameNum = loadQueue.shift();
        if (!frameNum || inFlightRef.current.has(frameNum)) continue;
        inFlightRef.current.add(frameNum);
        activeWorkersRef.current += 1;

        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          inFlightRef.current.delete(frameNum);
          activeWorkersRef.current -= 1;
          frameCacheRef.current.set(frameNum, img);
          evictIfNeeded(targetFrameRef.current);

          const totalTarget = isMobile ? MOBILE_FRAMES.length : MAX_CACHE_DESKTOP;
          const pct = Math.min(100, Math.round((frameCacheRef.current.size / totalTarget) * 100));
          setStreamPercent((prev) => (Math.abs(pct - prev) >= 10 || pct === 100 ? pct : prev));

          if (Math.abs(frameNum - targetFrameRef.current) <= 4 || lastDrawnFrameRef.current === -1) {
            drawFrame(getNearestSequenceFrame(displayFrameRef.current, heroMode));
            lastDrawnFrameRef.current = Math.round(displayFrameRef.current);
          }

          if (isInViewportRef.current) {
            scheduleFrameLoads(targetFrameRef.current);
          }
        };
        img.onerror = () => {
          inFlightRef.current.delete(frameNum);
          failedRef.current.add(frameNum);
          activeWorkersRef.current -= 1;
          if (isInViewportRef.current) {
            scheduleFrameLoads(targetFrameRef.current);
          }
        };
        img.src = getFramePath(frameNum, heroMode);
      }
    },
    [drawFrame, evictIfNeeded, heroMode, isMobile, isStatic, maxConcurrent, prefetchRadius]
  );

  // Canvas resize
  useEffect(() => {
    if (isStatic) return undefined;
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      drawFrame(getNearestSequenceFrame(displayFrameRef.current, heroMode));
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [drawFrame, heroMode, isMobile, isStatic]);

  // Stop background loading and rAF when hero leaves viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isInViewportRef.current = Boolean(entry?.isIntersecting);
        if (isInViewportRef.current && !isStatic) {
          scheduleFrameLoads(targetFrameRef.current);
        }
      },
      { threshold: 0, rootMargin: '120px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isStatic, scheduleFrameLoads]);

  // Initial warm-up after first paint (non-blocking!)
  useEffect(() => {
    if (isStatic) return undefined;
    const id = window.requestAnimationFrame(() => {
      scheduleFrameLoads(1);
    });
    return () => window.cancelAnimationFrame(id);
  }, [isStatic, scheduleFrameLoads]);

  // Demand-driven scroll + tilt loop (stops automatically when settled or offscreen)
  useEffect(() => {
    if (isStatic) return undefined;

    let lastCueVisible = true;
    let lastOpacities = [1, 0, 0, 0];

    const computeOpacities = (p) =>
      SCROLL_CHAPTERS.map((ch) => {
        const [start, end] = ch.range;
        if (p < start || p > end) return 0;
        const fadeIn = start === 0 ? 0.01 : 0.055;
        const fadeOut = end === 1 ? 0.01 : 0.055;
        if (p < start + fadeIn) return (p - start) / fadeIn;
        if (p > end - fadeOut) return (end - p) / fadeOut;
        return 1;
      });

    const stepLoop = () => {
      if (!isInViewportRef.current) {
        rafActiveRef.current = false;
        rafRef.current = null;
        return;
      }

      const damping = isMobile ? 0.2 : 0.14;
      const frameDiff = targetFrameRef.current - displayFrameRef.current;
      let needsMore = false;

      if (Math.abs(frameDiff) > 0.04) {
        displayFrameRef.current += frameDiff * damping;
        needsMore = true;
      } else {
        displayFrameRef.current = targetFrameRef.current;
      }

      const desiredFrame = getNearestSequenceFrame(displayFrameRef.current, heroMode);
      if (desiredFrame !== lastDrawnFrameRef.current) {
        drawFrame(desiredFrame);
        lastDrawnFrameRef.current = desiredFrame;
        if (frameCounterRef.current) {
          frameCounterRef.current.textContent = `${String(desiredFrame).padStart(3, '0')} / ${TOTAL_FRAMES}`;
        }
      }

      if (stageTransformRef.current && !isMobile) {
        const rxDiff = mouseTargetRef.current.rx - mouseCurrentRef.current.rx;
        const ryDiff = mouseTargetRef.current.ry - mouseCurrentRef.current.ry;
        if (Math.abs(rxDiff) > 0.01 || Math.abs(ryDiff) > 0.01) {
          mouseCurrentRef.current.rx += rxDiff * 0.1;
          mouseCurrentRef.current.ry += ryDiff * 0.1;
          needsMore = true;
        }
        const progressNorm = (displayFrameRef.current - 1) / (TOTAL_FRAMES - 1);
        const camScale = 1.02 + Math.sin(progressNorm * Math.PI) * 0.04;
        const camShiftY = (progressNorm - 0.5) * -1.2;
        stageTransformRef.current.style.transform = `perspective(1600px) rotateX(${mouseCurrentRef.current.rx.toFixed(
          2
        )}deg) rotateY(${mouseCurrentRef.current.ry.toFixed(2)}deg) translate3d(0, ${camShiftY.toFixed(
          2
        )}%, 0) scale(${camScale.toFixed(3)})`;
      }

      if (needsMore) {
        rafRef.current = requestAnimationFrame(stepLoop);
      } else {
        rafActiveRef.current = false;
        rafRef.current = null;
      }
    };

    const wakeLoop = () => {
      if (!rafActiveRef.current && isInViewportRef.current) {
        rafActiveRef.current = true;
        rafRef.current = requestAnimationFrame(stepLoop);
      }
    };

    const handleScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / totalScrollable));
      targetFrameRef.current = 1 + progress * (TOTAL_FRAMES - 1);

      if (railBarRef.current) {
        railBarRef.current.style.height = `${(progress * 100).toFixed(1)}%`;
      }

      const cueNow = progress < 0.04;
      if (cueNow !== lastCueVisible) {
        lastCueVisible = cueNow;
        setShowScrollCue(cueNow);
      }

      const nextOpacities = computeOpacities(progress);
      let maxDiff = 0;
      for (let i = 0; i < nextOpacities.length; i++) {
        maxDiff = Math.max(maxDiff, Math.abs(nextOpacities[i] - lastOpacities[i]));
      }
      if (maxDiff > 0.03) {
        lastOpacities = nextOpacities;
        setChapterOpacities(nextOpacities);
      }

      const idx = SCROLL_CHAPTERS.findIndex((c) => progress >= c.range[0] && progress <= c.range[1]);
      if (idx !== -1 && idx !== activeChapterRef.current) {
        activeChapterRef.current = idx;
        setActiveChapterIdx(idx);
      }

      scheduleFrameLoads(targetFrameRef.current);
      wakeLoop();
    };

    // Expose pointer wake trigger cleanly on container ref dataset hook
    const el = containerRef.current;
    if (el) el.__wakeHeroLoop = wakeLoop;

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (el) delete el.__wakeHeroLoop;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        rafActiveRef.current = false;
      }
    };
  }, [drawFrame, heroMode, isMobile, isStatic, scheduleFrameLoads]);

  const handleMouseMove = (e) => {
    if (isMobile || isStatic) return;
    const px = e.clientX / window.innerWidth;
    const py = e.clientY / window.innerHeight;
    mouseTargetRef.current.rx = (0.5 - py) * 2.0;
    mouseTargetRef.current.ry = (px - 0.5) * 2.5;
    containerRef.current?.__wakeHeroLoop?.();
  };

  const handleMouseLeave = () => {
    if (isMobile || isStatic) return;
    mouseTargetRef.current.rx = 0;
    mouseTargetRef.current.ry = 0;
    containerRef.current?.__wakeHeroLoop?.();
  };

  const jumpToFrame = (anchorFrame) => {
    const el = containerRef.current;
    if (!el) return;
    const totalScrollable = el.offsetHeight - window.innerHeight;
    const norm = (anchorFrame - 1) / (TOTAL_FRAMES - 1);
    window.scrollTo({ top: el.offsetTop + norm * totalScrollable, behavior: 'smooth' });
  };

  const openingWords = 'Designed for Those Who Care.'.split(' ');

  return (
    <section
      ref={containerRef}
      id="hero-3d"
      className={`relative bg-[#06181A] ${
        isStatic ? 'min-h-[92svh]' : isMobile ? 'h-[360vh]' : 'h-[480vh]'
      }`}
      aria-label="TANMEDS Cinematic Medical Apparel Showcase"
    >
      {/* Sticky Full-Viewport Stage */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={`${
          isStatic ? 'relative min-h-[92svh]' : 'sticky top-0 h-screen'
        } w-full overflow-hidden bg-[#06181A]`}
      >
        {/* Immediate LCP Hero Poster (non-blocking first paint) */}
        <div
          ref={stageTransformRef}
          className="absolute inset-[-2%] h-[104%] w-[104%] will-change-transform"
        >
          <img
            src="/frames-webp/poster-1280.webp"
            srcSet="/frames-webp/poster-640.webp 640w, /frames-webp/poster-960.webp 960w, /frames-webp/poster-1280.webp 1280w"
            sizes="100vw"
            width={1280}
            height={720}
            alt="TANMEDS navy medical scrub set presented under warm studio lighting"
            fetchPriority="high"
            decoding="sync"
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* Canvas overlays smoothly once frames decode */}
          {!isStatic && (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className={`absolute inset-0 block h-full w-full transition-opacity duration-300 ${
                canvasReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}
        </div>

        {/* Readability Scrims */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(4, 15, 17, 0.84) 0%, rgba(4, 15, 17, 0.5) 38%, rgba(4, 15, 17, 0.08) 66%, rgba(4, 15, 17, 0.28) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-[#040F11] via-[#040F11]/55 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#040F11]/75 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-0 h-[34%] w-[26%]"
          style={{
            background:
              'radial-gradient(circle at 62% 52%, #06181A 0%, rgba(6, 24, 26, 0.88) 28%, transparent 68%)',
          }}
        />

        {/* Restrained ambient motes (desktop motion mode only) */}
        {heroMode === 'desktop' && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {AMBIENT_MOTES.map((m) => (
              <span
                key={m.id}
                className="animate-mote absolute rounded-full bg-[#B2F0EB]"
                style={{
                  left: m.left,
                  bottom: m.bottom,
                  width: `${m.size}px`,
                  height: `${m.size}px`,
                  opacity: 0.28,
                  boxShadow: '0 0 8px rgba(123, 228, 220, 0.5)',
                  '--mote-dur': m.dur,
                  '--mote-delay': m.delay,
                }}
              />
            ))}
          </div>
        )}

        {/* Choreographed Editorial Chapters */}
        {(isStatic ? [SCROLL_CHAPTERS[0]] : SCROLL_CHAPTERS).map((chapter, idx) => {
          const opacity = isStatic ? 1 : (chapterOpacities[idx] ?? 0);
          const visible = opacity > 0.02;
          const yShift = isStatic ? 0 : (1 - opacity) * 18;

          let containerPos =
            'left-6 right-6 sm:right-auto sm:left-12 lg:left-20 bottom-20 md:bottom-auto md:top-1/2 md:-translate-y-1/2 max-w-xl text-left';
          if (chapter.align === 'bottom-left') {
            containerPos =
              'left-6 right-6 sm:right-auto sm:left-12 lg:left-20 bottom-16 md:bottom-20 max-w-lg text-left';
          } else if (chapter.align === 'bottom-center') {
            containerPos =
              'left-1/2 -translate-x-1/2 bottom-14 md:bottom-16 w-[90%] max-w-2xl text-center';
          }

          return (
            <div
              key={chapter.id}
              style={{
                opacity,
                transform:
                  chapter.align === 'bottom-center'
                    ? `translate(-50%, ${yShift}px)`
                    : chapter.align === 'left' && !isMobile && !isStatic
                    ? `translateY(calc(-50% + ${yShift}px))`
                    : isStatic
                    ? undefined
                    : `translateY(${yShift}px)`,
                pointerEvents: visible ? 'auto' : 'none',
              }}
              className={`absolute z-20 transition-opacity duration-150 ${containerPos}`}
            >
              <div
                className={`flex items-center gap-3 mb-4 ${
                  chapter.align === 'bottom-center' ? 'justify-center' : ''
                }`}
              >
                <span className="font-mono text-[10.5px] text-[#7BE4DC] tracking-[0.26em]">
                  {chapter.indexLabel}
                </span>
                <span className="h-[1px] w-8 bg-[#DFD0B8]/60" />
                <span className="font-mono text-[10.5px] tracking-[0.26em] text-[#DFD0B8] uppercase">
                  {chapter.eyebrow}
                </span>
              </div>

              {chapter.isHeroOpening ? (
                <h1 className="font-serif font-medium text-[#F1F5F6] text-[40px] sm:text-6xl lg:text-[72px] leading-[0.98] tracking-[-0.01em] mb-4 drop-shadow-[0_6px_28px_rgba(0,0,0,0.6)]">
                  {openingWords.map((word, wIdx) => (
                    <motion.span
                      key={`${word}-${wIdx}`}
                      initial={isStatic ? false : { opacity: 0.01, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.55,
                        delay: wIdx * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`inline-block mr-[0.24em] ${
                        word === 'Care.' ? 'italic text-[#DFD0B8]' : ''
                      }`}
                    >
                      {word}
                    </motion.span>
                  ))}
                </h1>
              ) : (
                <h2 className="font-serif font-medium text-[#F1F5F6] text-3xl sm:text-5xl lg:text-[56px] leading-[1.02] tracking-[-0.01em] mb-3 drop-shadow-[0_6px_26px_rgba(0,0,0,0.6)]">
                  {chapter.headline}
                </h2>
              )}

              <p className="text-[15px] sm:text-[17px] font-medium tracking-wide text-[#DFD0B8] mb-3">
                {chapter.supporting}
              </p>

              <p
                className={`text-[13.5px] sm:text-[14.5px] text-[#F1F5F6]/82 leading-relaxed mb-7 max-w-md ${
                  chapter.align === 'bottom-center' ? 'mx-auto' : ''
                }`}
              >
                {chapter.description}
              </p>

              {chapter.isHeroOpening ? (
                <div className="flex flex-wrap items-center gap-3.5">
                  <MagneticButton
                    onClick={onExploreCollection}
                    className="group inline-flex items-center gap-2.5 rounded-full bg-[#F1F5F6] px-6 py-3 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#040F11] hover:bg-[#DFD0B8] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7BE4DC]"
                  >
                    Explore Collection
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </MagneticButton>
                  <button
                    type="button"
                    onClick={onDiscoverStory}
                    className="nav-link-underline px-2 py-2.5 text-[11.5px] font-medium uppercase tracking-[0.16em] text-[#F1F5F6]/92 hover:text-[#DFD0B8] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7BE4DC]"
                  >
                    Discover Our Story
                  </button>
                </div>
              ) : (
                <div
                  className={`flex items-center ${
                    chapter.align === 'bottom-center' ? 'justify-center' : ''
                  }`}
                >
                  <MagneticButton
                    onClick={() => onSelectCategory(chapter.targetCategory)}
                    className="group inline-flex items-center gap-2.5 rounded-full border border-[#DFD0B8]/50 bg-[#040F11]/70 backdrop-blur-md px-6 py-3 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#F1F5F6] hover:bg-[#F1F5F6] hover:text-[#040F11] transition-colors"
                  >
                    {chapter.ctaLabel}
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </MagneticButton>
                </div>
              )}
            </div>
          );
        })}

        {/* Right-Side Editorial Chapter Rail (animated modes only) */}
        {!isStatic && (
          <aside
            aria-label="Hero Chapter Navigation"
            className="hidden md:flex absolute right-7 lg:right-10 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-4"
          >
            <div className="flex flex-col items-end gap-3.5">
              {SCROLL_CHAPTERS.map((ch, idx) => {
                const active = activeChapterIdx === idx;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => jumpToFrame(ch.anchorFrame)}
                    className="group flex items-center gap-3 focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7BE4DC]"
                  >
                    <span
                      className={`font-mono text-[10px] tracking-[0.22em] uppercase transition-all duration-300 ${
                        active
                          ? 'text-[#DFD0B8] opacity-100 translate-x-0'
                          : 'text-[#F1F5F6]/70 opacity-0 group-hover:opacity-100 translate-x-1 group-hover:translate-x-0'
                      }`}
                    >
                      {ch.eyebrow}
                    </span>
                    <span
                      className={`block rounded-full transition-all duration-300 ${
                        active
                          ? 'h-2.5 w-2.5 bg-[#7BE4DC] shadow-[0_0_14px_rgba(123,228,220,0.85)]'
                          : 'h-1.5 w-1.5 bg-[#F1F5F6]/40 group-hover:bg-[#DFD0B8]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="mt-2 h-20 w-[1px] bg-white/[0.16] relative overflow-hidden">
              <div
                ref={railBarRef}
                className="absolute inset-x-0 top-0 bg-gradient-to-b from-[#DFD0B8] to-[#7BE4DC]"
                style={{ height: '0%' }}
              />
            </div>

            <span
              ref={frameCounterRef}
              className="font-mono text-[10px] tracking-[0.18em] text-[#7BE4DC]/90 tabular-nums"
            >
              001 / {TOTAL_FRAMES}
            </span>
          </aside>
        )}

        {/* Non-blocking tiny stream status pill (disappears once ready) */}
        {!isStatic && streamPercent < 100 && streamPercent > 0 && (
          <div
            aria-hidden="true"
            className="hidden sm:flex absolute bottom-6 right-8 z-20 items-center gap-2 rounded-full border border-white/10 bg-[#040F11]/65 px-3 py-1 backdrop-blur-md"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#7BE4DC] animate-pulse" />
            <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#F1F5F6]/70 tabular-nums">
              3D {streamPercent}%
            </span>
          </div>
        )}

        {/* Scroll Cue */}
        {!isStatic && (
          <div
            className={`pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 transition-opacity duration-500 ${
              showScrollCue ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <span className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-[#DFD0B8]/90">
              Scroll
            </span>
            <div className="h-7 w-[1px] bg-white/15 overflow-hidden relative">
              <span className="animate-scroll-line block h-full w-full bg-gradient-to-b from-transparent via-[#7BE4DC] to-[#DFD0B8]" />
            </div>
            <ArrowDown className="h-3 w-3 text-[#7BE4DC]/80" />
          </div>
        )}
      </div>
    </section>
  );
};

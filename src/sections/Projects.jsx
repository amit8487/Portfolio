import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLenis } from 'lenis/react';
import ProjectCardCase from '@/components/ProjectCardCase';
import { useTheme } from '@/context/useTheme';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const FAN_LAYOUT = [
  { x: -46, y: -82, z: -6, rotZ: -7 },
  { x: 0, y: -94, z: -12, rotZ: 0 },
  { x: 46, y: -82, z: -18, rotZ: 7 },
];

// Deal farthest-right card first so cards glide cleanly without crossing paths
const DEAL_ORDER = [2, 1, 0];

// Underdamped harmonic oscillator & drag constants (zeta ~= 0.57)
const SPRING_K = 185;
const SPRING_C = 15.5;
const SPRING_M = 1.0;
const DRAG_R_MAX = 44;
const MAX_FRAME_DT = 0.032;
const MAX_SUBSTEP = 0.008;

const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function computeFlipDelta(sourceRect, targetRect) {
  if (
    !sourceRect ||
    !targetRect ||
    targetRect.width <= 0 ||
    targetRect.height <= 0
  ) {
    return { dx: 0, dy: 16, scaleX: 0.94, scaleY: 0.94 };
  }

  return {
    dx:
      sourceRect.left +
      sourceRect.width / 2 -
      (targetRect.left + targetRect.width / 2),
    dy:
      sourceRect.top +
      sourceRect.height / 2 -
      (targetRect.top + targetRect.height / 2),
    scaleX: sourceRect.width / targetRect.width,
    scaleY: sourceRect.height / targetRect.height,
  };
}

export default function Projects({ projects = [], githubUrl }) {
  const { isDark } = useTheme();
  const [selectedProject, setSelectedProject] = useState(null);
  const [dimmedProjectId, setDimmedProjectId] = useState(null);
  const [isModalScrollable, setIsModalScrollable] = useState(false);
  const [isCardsDealt, setIsCardsDealt] = useState(() =>
    prefersReducedMotion()
  );

  // Scene refs (accessed strictly inside effects / GSAP callbacks, never during render)
  const sectionRef = useRef(null);
  const showcaseRef = useRef(null);
  const walletHomeRef = useRef(null);
  const caseAnchorRef = useRef(null);
  const physicsLayerRef = useRef(null);
  const flipGroupRef = useRef(null);
  const frontPlateRef = useRef(null);
  const backPlateRef = useRef(null);
  const bandLeftRef = useRef(null);
  const bandRightRef = useRef(null);
  const shadowRef = useRef(null);
  const slotRefs = useRef([]);
  const cardMotionRefs = useRef([]);
  const hasPlayedRef = useRef(false);

  // 3D Card Case rAF Physics State (refs only for zero React 19 render reads)
  const physRef = useRef({
    x: 0,
    y: 0,
    z: 0,
    rx: 0,
    ry: 0,
    rz: 0,
    s: 1,
    vx: 0,
    vy: 0,
    vz: 0,
    vrx: 0,
    vry: 0,
    vrz: 0,
    vs: 0,
    mode: 'waiting', // 'waiting' | 'timeline' | 'parked' | 'reduced'
    floatWeight: 1,
    hovered: false,
    hoverU: 0,
    hoverV: 0,
    pressing: false,
    pressU: 0,
    pressV: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragDx: 0,
    dragDy: 0,
    lastClientX: 0,
    lastClientY: 0,
    lastMoveTs: 0,
    emaVx: 0,
    emaVy: 0,
  });

  // Modal GSAP FLIP refs
  const activeTileRef = useRef(null);
  const fallbackRectRef = useRef(null);
  const backdropRef = useRef(null);
  const modalCardRef = useRef(null);
  const contentRef = useRef(null);
  const timelineRef = useRef(null);
  const isClosingRef = useRef(false);

  const lenis = useLenis();

  const featuredProjects = projects.slice(0, 3);
  const repoHome = githubUrl || 'https://github.com/amit8487';
  const primaryModalBtnClass =
    'rounded-full border border-transparent bg-[#FF7425] px-6 py-2.5 text-xs font-semibold tracking-widest text-black uppercase transition-colors hover:bg-[var(--theme-ink)] hover:text-[var(--theme-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425]';

  const getSourceRect = useCallback(() => {
    const tileEl = activeTileRef.current;
    if (tileEl?.isConnected) {
      return tileEl.getBoundingClientRect();
    }
    return fallbackRectRef.current;
  }, []);

  const handleOpenProject = (project, event) => {
    if (!isCardsDealt || selectedProject || isClosingRef.current) return;
    const tileEl = event.currentTarget;
    activeTileRef.current = tileEl;
    fallbackRectRef.current = tileEl.getBoundingClientRect();
    isClosingRef.current = false;
    setIsModalScrollable(false);
    setDimmedProjectId(project.id);
    setSelectedProject(project);
  };

  const handleClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    setIsModalScrollable(false);
    setDimmedProjectId(null);

    timelineRef.current?.kill();
    timelineRef.current = null;

    const finishClose = () => {
      setSelectedProject(null);
      isClosingRef.current = false;
      lenis?.start();
    };

    const backdrop = backdropRef.current;
    const card = modalCardRef.current;
    const content = contentRef.current;

    if (!backdrop || !card) {
      finishClose();
      return;
    }

    if (prefersReducedMotion()) {
      const tl = gsap.timeline({ onComplete: finishClose });
      tl.to(card, { opacity: 0, duration: 0.15, ease: 'power1.in' }, 0);
      tl.to(backdrop, { opacity: 0, duration: 0.15, ease: 'power1.in' }, 0);
      timelineRef.current = tl;
      return;
    }

    const curX = Number(gsap.getProperty(card, 'x')) || 0;
    const curY = Number(gsap.getProperty(card, 'y')) || 0;
    const curScaleX = Number(gsap.getProperty(card, 'scaleX')) || 1;
    const curScaleY = Number(gsap.getProperty(card, 'scaleY')) || 1;

    gsap.set(card, { clearProps: 'transform' });
    const targetRect = card.getBoundingClientRect();
    const sourceRect = getSourceRect();
    const { dx, dy, scaleX, scaleY } = computeFlipDelta(
      sourceRect,
      targetRect
    );

    gsap.set(card, {
      x: curX,
      y: curY,
      scaleX: curScaleX,
      scaleY: curScaleY,
      transformOrigin: 'center center',
    });

    const tl = gsap.timeline({ onComplete: finishClose });

    if (content) {
      tl.to(content, { opacity: 0, duration: 0.12, ease: 'power1.in' }, 0);
    }

    tl.to(
      card,
      {
        x: dx,
        y: dy,
        scaleX,
        scaleY,
        opacity: 0,
        duration: 0.36,
        ease: 'power3.inOut',
        transformOrigin: 'center center',
      },
      0.04
    );

    tl.to(
      backdrop,
      {
        opacity: 0,
        duration: 0.32,
        ease: 'power2.inOut',
      },
      0
    );

    timelineRef.current = tl;
  }, [getSourceRect, lenis]);

  // Modal open FLIP animation
  useLayoutEffect(() => {
    if (!selectedProject) return undefined;
    const backdrop = backdropRef.current;
    const card = modalCardRef.current;
    const content = contentRef.current;
    if (!backdrop || !card) return undefined;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        const tl = gsap.timeline({
          onComplete: () => {
            setIsModalScrollable(true);
          },
        });
        tl.fromTo(
          backdrop,
          { opacity: 0 },
          { opacity: 1, duration: 0.15, ease: 'power1.out' },
          0
        );
        tl.fromTo(
          card,
          { opacity: 0 },
          { opacity: 1, duration: 0.15, ease: 'power1.out' },
          0
        );
        if (content) {
          gsap.set(content, { opacity: 1, y: 0 });
        }
        timelineRef.current = tl;
        return;
      }

      const targetRect = card.getBoundingClientRect();
      const sourceRect = getSourceRect();
      const { dx, dy, scaleX, scaleY } = computeFlipDelta(
        sourceRect,
        targetRect
      );

      const tl = gsap.timeline({
        onComplete: () => {
          setIsModalScrollable(true);
        },
      });

      tl.fromTo(
        backdrop,
        { opacity: 0 },
        { opacity: 1, duration: 0.32, ease: 'power2.out' },
        0
      );

      tl.fromTo(
        card,
        {
          x: dx,
          y: dy,
          scaleX,
          scaleY,
          opacity: 0.65,
          transformOrigin: 'center center',
        },
        {
          x: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
          duration: 0.45,
          ease: 'power3.out',
          transformOrigin: 'center center',
          clearProps: 'transform',
        },
        0
      );

      if (content) {
        tl.fromTo(
          content,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.28,
            ease: 'power2.out',
            clearProps: 'transform',
          },
          0.14
        );
      }

      timelineRef.current = tl;
    });

    return () => {
      timelineRef.current?.kill();
      timelineRef.current = null;
      ctx.revert();
    };
  }, [selectedProject, getSourceRect]);

  useEffect(() => {
    if (!selectedProject) return undefined;
    lenis?.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = e => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      lenis?.start();
    };
  }, [selectedProject, lenis, handleClose]);

  // 60fps Continuous Multi-Harmonic Float & Damped Spring Physics Engine
  useEffect(() => {
    if (!featuredProjects.length || prefersReducedMotion()) {
      physRef.current.mode = 'reduced';
      return undefined;
    }

    let rafId = 0;
    let lastNow = performance.now();
    const startOrigin = lastNow;

    const integrate = (state, field, velField, target, dt) => {
      const accel =
        (SPRING_K * (target - state[field]) - SPRING_C * state[velField]) /
        SPRING_M;
      state[velField] += accel * dt;
      state[field] += state[velField] * dt;
    };

    const tick = now => {
      const state = physRef.current;
      const frameDt = Math.min(
        MAX_FRAME_DT,
        Math.max(0.001, (now - lastNow) / 1000)
      );
      lastNow = now;
      const t = (now - startOrigin) / 1000;

      // Blend float amplitude cleanly: active while waiting & parked, zero during aerial flip
      const targetFloatW =
        state.mode === 'waiting' || state.mode === 'parked' ? 1 : 0;
      const floatSpeed = targetFloatW > state.floatWeight ? 3.0 : 5.4;
      state.floatWeight +=
        (targetFloatW - state.floatWeight) * Math.min(1, frameDt * floatSpeed);

      const isParked = state.mode === 'parked';

      // Drag rubber-band displacement & torque
      let tx = 0;
      let ty = 0;
      let tz = 0;
      let trx = 0;
      let tryDeg = 0;
      let trz = 0;
      let ts = 1;

      if (isParked) {
        if (state.dragging) {
          const xDrag = DRAG_R_MAX * Math.tanh(state.dragDx / DRAG_R_MAX);
          const yDrag = DRAG_R_MAX * Math.tanh(state.dragDy / DRAG_R_MAX);
          tx += xDrag;
          ty += yDrag;
          tryDeg += 0.42 * xDrag;
          trx += -0.36 * yDrag;
          trz += 0.14 * xDrag;
        } else if (state.hovered) {
          tryDeg += state.hoverU * 14;
          trx += -state.hoverV * 11;
          tx += state.hoverU * 6;
          ty += state.hoverV * 4;
        }

        if (state.pressing) {
          tz -= 18;
          ts = 0.965;
          if (!state.dragging) {
            tryDeg += state.pressU * 7.5;
            trx += -state.pressV * 6.5;
          }
        } else if (state.hovered && !state.dragging) {
          ts = 1.012;
        }
      }

      // Substepped 2nd-order damped harmonic oscillator
      let remaining = frameDt;
      while (remaining > 0) {
        const dt = Math.min(MAX_SUBSTEP, remaining);
        remaining -= dt;
        integrate(state, 'x', 'vx', tx, dt);
        integrate(state, 'y', 'vy', ty, dt);
        integrate(state, 'z', 'vz', tz, dt);
        integrate(state, 'rx', 'vrx', trx, dt);
        integrate(state, 'ry', 'vry', tryDeg, dt);
        integrate(state, 'rz', 'vrz', trz, dt);
        integrate(state, 's', 'vs', ts, dt);
      }

      // Multi-harmonic floating sinusoids
      const dragDamp = state.dragging ? 0.15 : 1;
      const w = state.floatWeight * dragDamp;
      const yFloat = 5.5 * Math.sin(1.35 * t) + 1.8 * Math.sin(2.7 * t + 0.9);
      const rxFloat = 2.0 * Math.sin(0.95 * t);
      const ryFloat = 2.8 * Math.cos(0.72 * t);

      const totalX = state.x;
      const totalY = state.y + w * yFloat;
      const totalZ = state.z;
      const totalRx = state.rx + w * rxFloat;
      const totalRy = state.ry + w * ryFloat;
      const totalRz = state.rz;
      const totalScale = state.s;

      const physicsEl = physicsLayerRef.current;
      if (physicsEl) {
        physicsEl.style.transform = `translate3d(${totalX.toFixed(2)}px, ${totalY.toFixed(
          2
        )}px, ${totalZ.toFixed(2)}px) rotateX(${totalRx.toFixed(
          3
        )}deg) rotateY(${totalRy.toFixed(3)}deg) rotateZ(${totalRz.toFixed(
          3
        )}deg) scale(${totalScale.toFixed(4)})`;

        const sheenX = clamp(42 + totalRy * 1.45, 8, 92);
        const sheenY = clamp(32 - totalRx * 1.45, 8, 92);
        physicsEl.style.setProperty('--sheen-x', `${sheenX.toFixed(1)}%`);
        physicsEl.style.setProperty('--sheen-y', `${sheenY.toFixed(1)}%`);
      }

      const shadowEl = shadowRef.current;
      if (shadowEl) {
        const liftHeight = -totalY + totalZ * 0.3;
        const shadowScaleX = clamp(1 + liftHeight * 0.0085, 0.78, 1.18);
        const shadowScaleY = clamp(1 + liftHeight * 0.005, 0.8, 1.12);
        const baseOp = state.mode === 'timeline' ? 0.56 : 0.74;
        const shadowOp = clamp(
          baseOp - liftHeight * 0.011 - totalZ * 0.006,
          0.3,
          0.95
        );
        shadowEl.style.transform = `translate3d(${(totalX * 0.68).toFixed(
          2
        )}px, ${(totalY * 0.16).toFixed(2)}px, 0) scale(${shadowScaleX.toFixed(
          3
        )}, ${shadowScaleY.toFixed(3)})`;
        shadowEl.style.opacity = shadowOp.toFixed(3);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [featuredProjects.length]);

  const getNormalizedPointer = useCallback(e => {
    const refEl = caseAnchorRef.current || physicsLayerRef.current;
    if (!refEl) return { u: 0, v: 0 };
    const r = refEl.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return { u: 0, v: 0 };
    return {
      u: clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1),
      v: clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1),
    };
  }, []);

  const handleCasePointerEnter = useCallback(
    e => {
      const state = physRef.current;
      if (state.mode !== 'parked') return;
      const { u, v } = getNormalizedPointer(e);
      state.hovered = true;
      state.hoverU = u;
      state.hoverV = v;
    },
    [getNormalizedPointer]
  );

  const handleCasePointerMove = useCallback(
    e => {
      const state = physRef.current;
      if (state.mode !== 'parked') return;
      const { u, v } = getNormalizedPointer(e);
      state.hovered = true;
      state.hoverU = u;
      state.hoverV = v;

      if (state.dragging) {
        const now = performance.now();
        const dt = Math.max(0.004, (now - state.lastMoveTs) / 1000);
        const instVx = (e.clientX - state.lastClientX) / dt;
        const instVy = (e.clientY - state.lastClientY) / dt;
        state.emaVx = state.emaVx * 0.55 + instVx * 0.45;
        state.emaVy = state.emaVy * 0.55 + instVy * 0.45;
        state.lastClientX = e.clientX;
        state.lastClientY = e.clientY;
        state.lastMoveTs = now;
        state.dragDx = e.clientX - state.dragStartX;
        state.dragDy = e.clientY - state.dragStartY;
      }
    },
    [getNormalizedPointer]
  );

  const handleCasePointerDown = useCallback(
    e => {
      const state = physRef.current;
      if (state.mode !== 'parked') return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;

      e.currentTarget.setPointerCapture?.(e.pointerId);
      const { u, v } = getNormalizedPointer(e);

      state.hovered = true;
      state.pressing = true;
      state.dragging = true;
      state.pressU = u;
      state.pressV = v;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      state.dragDx = 0;
      state.dragDy = 0;
      state.lastClientX = e.clientX;
      state.lastClientY = e.clientY;
      state.lastMoveTs = performance.now();
      state.emaVx = 0;
      state.emaVy = 0;

      // Lever-arm angular impulse & inward corner press punch
      state.vrx += -v * 115;
      state.vry += u * 135;
      state.vz -= 120;
    },
    [getNormalizedPointer]
  );

  const finishCaseDrag = useCallback((e, isCancel = false) => {
    const state = physRef.current;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (state.dragging) {
      const flickVx = clamp(state.emaVx * 0.28, -320, 320);
      const flickVy = clamp(state.emaVy * 0.28, -320, 320);
      state.vx += flickVx;
      state.vy += flickVy;
      state.vry += flickVx * 0.16;
      state.vrx -= flickVy * 0.14;
    }
    state.pressing = false;
    state.dragging = false;
    state.dragDx = 0;
    state.dragDy = 0;
    if (isCancel) state.hovered = false;
  }, []);

  const handleCasePointerUp = useCallback(
    e => finishCaseDrag(e, false),
    [finishCaseDrag]
  );

  const handleCasePointerCancel = useCallback(
    e => finishCaseDrag(e, true),
    [finishCaseDrag]
  );

  const handleCasePointerLeave = useCallback(() => {
    const state = physRef.current;
    if (!state.dragging) {
      state.hovered = false;
      state.pressing = false;
    }
  }, []);

  // 3D Card Case & Viewport-Visible Trigger Choreography
  useGSAP(
    () => {
      if (!featuredProjects.length) return undefined;

      const sectionEl = sectionRef.current;
      const showcaseEl = showcaseRef.current;
      const walletHomeEl = walletHomeRef.current;
      const caseAnchorEl = caseAnchorRef.current;
      const flipGroupEl = flipGroupRef.current;
      const frontPlateEl = frontPlateRef.current;
      const backPlateEl = backPlateRef.current;
      const bandLeftEl = bandLeftRef.current;
      const bandRightEl = bandRightRef.current;

      if (
        !sectionEl ||
        !showcaseEl ||
        !walletHomeEl ||
        !caseAnchorEl ||
        !flipGroupEl ||
        !frontPlateEl ||
        !backPlateEl
      ) {
        return undefined;
      }

      const cardsCount = featuredProjects.length;
      const cards = cardMotionRefs.current.slice(0, cardsCount).filter(Boolean);
      const slots = slotRefs.current.slice(0, cardsCount).filter(Boolean);

      if (cards.length !== cardsCount || slots.length !== cardsCount) {
        return undefined;
      }

      const getShowcaseCenter = () => {
        const r = showcaseEl.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      };

      const getRectCenter = el => {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      };

      const getWalletCenterDelta = () => {
        const sc = getShowcaseCenter();
        const wh = getRectCenter(walletHomeEl);
        return { x: sc.x - wh.x, y: sc.y - wh.y };
      };

      const getCardToCenterWalletDelta = index => {
        const sc = getShowcaseCenter();
        const slot = getRectCenter(slots[index]);
        return { x: sc.x - slot.x, y: sc.y - slot.y };
      };

      const getCardToHomeWalletDelta = index => {
        const wh = getRectCenter(walletHomeEl);
        const slot = getRectCenter(slots[index]);
        return { x: wh.x - slot.x, y: wh.y - slot.y };
      };

      let observer = null;
      let delayTimerId = 0;

      const clearTriggerWatchers = () => {
        if (observer) {
          observer.disconnect();
          observer = null;
        }
        if (delayTimerId) {
          window.clearTimeout(delayTimerId);
          delayTimerId = 0;
        }
      };

      const mm = gsap.matchMedia();

      const applySettledPose = (isMobile = false) => {
        setIsCardsDealt(true);
        physRef.current.mode = prefersReducedMotion() ? 'reduced' : 'parked';
        gsap.set(caseAnchorEl, {
          x: 0,
          y: 0,
          scale: isMobile ? 0.86 : 0.88,
          clearProps: 'willChange',
        });
        gsap.set(flipGroupEl, {
          rotationX: isMobile ? 2 : 4,
          rotationY: isMobile ? 0 : 22,
          rotationZ: 0,
          clearProps: 'willChange',
        });
        gsap.set(frontPlateEl, {
          rotationX: isMobile ? -24 : -22,
          z: 14,
          clearProps: 'willChange',
        });
        gsap.set(backPlateEl, {
          rotationX: 14,
          z: -10,
          clearProps: 'willChange',
        });
        if (bandLeftEl && bandRightEl) {
          gsap.set(bandLeftEl, {
            z: 80,
            y: 15,
            rotationY: 90,
            rotationZ: -6,
            scaleX: 8.3,
          });
          gsap.set(bandRightEl, {
            z: 80,
            y: 15,
            rotationY: -90,
            rotationZ: 6,
            scaleX: 8.3,
          });
        }
        gsap.set(cards, {
          opacity: 1,
          clearProps: 'transform,zIndex,willChange',
        });
      };

      const observeCaseArrival = (threshold, onReady) => {
        clearTriggerWatchers();
        if (typeof IntersectionObserver === 'undefined') {
          onReady();
          return;
        }
        observer = new IntersectionObserver(
          entries => {
            const hit = entries.some(
              entry =>
                entry.isIntersecting && entry.intersectionRatio >= threshold
            );
            if (!hit || hasPlayedRef.current) return;
            clearTriggerWatchers();
            delayTimerId = window.setTimeout(() => {
              delayTimerId = 0;
              if (hasPlayedRef.current) return;
              hasPlayedRef.current = true;
              onReady();
            }, 220);
          },
          { threshold: [threshold] }
        );
        observer.observe(walletHomeEl);
      };

      // REDUCED MOTION: Parked leather case immediately visible + interactive dealt cards
      mm.add('(prefers-reduced-motion: reduce)', () => {
        hasPlayedRef.current = true;
        physRef.current.mode = 'reduced';
        applySettledPose(false);
        return clearTriggerWatchers;
      });

      // DESKTOP (>= 1024px): Trigger ONLY once >= 80% of the floating card case is in viewport
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        if (hasPlayedRef.current) {
          applySettledPose(false);
          return clearTriggerWatchers;
        }

        setIsCardsDealt(false);
        physRef.current.mode = 'waiting';

        const animatedNodes = [
          caseAnchorEl,
          flipGroupEl,
          frontPlateEl,
          backPlateEl,
          ...cards,
        ];
        gsap.set(animatedNodes, { willChange: 'transform', force3D: true });

        gsap.set(caseAnchorEl, {
          x: getWalletCenterDelta().x,
          y: getWalletCenterDelta().y,
          scale: 1.06,
        });
        gsap.set(flipGroupEl, {
          rotationX: 172,
          rotationY: -10,
          rotationZ: 0,
        });
        gsap.set(frontPlateEl, { rotationX: 0, z: 14 });
        gsap.set(backPlateEl, { rotationX: 0, z: -10 });
        if (bandLeftEl && bandRightEl) {
          gsap.set(bandLeftEl, {
            z: 14,
            y: 0,
            rotationY: 90,
            rotationZ: 0,
            scaleX: 1.7,
          });
          gsap.set(bandRightEl, {
            z: 14,
            y: 0,
            rotationY: -90,
            rotationZ: 0,
            scaleX: 1.7,
          });
        }

        cards.forEach((cardEl, idx) => {
          const baseDelta = getCardToCenterWalletDelta(idx);
          gsap.set(cardEl, {
            x: baseDelta.x,
            y: baseDelta.y - 10,
            z: -16,
            scale: 0.4,
            rotationX: 4,
            rotationY: -10,
            rotationZ: 0,
            opacity: 0,
            zIndex: 10 + (cardsCount - idx) * 5,
            transformOrigin: 'center center',
          });
        });

        const tl = gsap.timeline({
          paused: true,
          defaults: { force3D: true },
          onComplete: () => {
            hasPlayedRef.current = true;
            physRef.current.mode = 'parked';
            setIsCardsDealt(true);
            gsap.set(animatedNodes, { willChange: 'auto' });
            gsap.set(cards, { clearProps: 'transform,zIndex,willChange' });
          },
        });

        // Beat 1 (0.00s -> 0.55s): Lift & smooth 180° flip
        tl.to(
          caseAnchorEl,
          {
            y: () => getWalletCenterDelta().y - 12,
            scale: 1.08,
            duration: 0.35,
            ease: 'power2.out',
          },
          0
        ).to(
          flipGroupEl,
          {
            rotationX: -4,
            rotationY: -22,
            rotationZ: 0,
            duration: 0.55,
            ease: 'power3.inOut',
          },
          0
        );

        // Beat 2 (0.42s -> 0.88s): Overlapping V-hinge open + elastic side strap stretch
        tl.to(
          frontPlateEl,
          { rotationX: -26, duration: 0.46, ease: 'power3.out' },
          0.42
        ).to(
          backPlateEl,
          { rotationX: 15, duration: 0.46, ease: 'power3.out' },
          0.42
        );
        if (bandLeftEl && bandRightEl) {
          tl.to(
            bandLeftEl,
            {
              z: 86,
              y: 16,
              rotationZ: -7,
              scaleX: 9.2,
              duration: 0.46,
              ease: 'power3.out',
            },
            0.42
          ).to(
            bandRightEl,
            {
              z: 86,
              y: 16,
              rotationZ: 7,
              scaleX: 9.2,
              duration: 0.46,
              ease: 'power3.out',
            },
            0.42
          );
        }

        // Beat 3 (0.68s -> 1.12s): Layered card fan-out inside the V-pocket
        cards.forEach((cardEl, idx) => {
          const fan = FAN_LAYOUT[idx] || FAN_LAYOUT[1];
          const fanAt = 0.68 + idx * 0.05;
          const centerDelta = getCardToCenterWalletDelta(idx);

          tl.to(
            cardEl,
            {
              opacity: 1,
              duration: 0.14,
              ease: 'power1.out',
            },
            fanAt
          ).to(
            cardEl,
            {
              x: centerDelta.x + fan.x,
              y: centerDelta.y + fan.y,
              z: fan.z,
              scale: 0.52,
              rotationZ: fan.rotZ,
              rotationY: -20,
              rotationX: 6,
              duration: 0.4,
              ease: 'back.out(1.25)',
            },
            fanAt
          );
        });

        // Beat 4 (1.05s -> 1.98s): Smooth case glide left + overlap-free 03 -> 02 -> 01 deal
        tl.to(
          caseAnchorEl,
          {
            x: 0,
            y: 0,
            scale: 0.88,
            duration: 0.72,
            ease: 'power3.inOut',
          },
          1.05
        )
          .to(
            flipGroupEl,
            {
              rotationX: 4,
              rotationY: 22,
              rotationZ: 0,
              duration: 0.72,
              ease: 'power3.inOut',
            },
            1.05
          )
          .to(
            frontPlateEl,
            { rotationX: -22, duration: 0.55, ease: 'power3.out' },
            1.15
          )
          .to(
            backPlateEl,
            { rotationX: 14, duration: 0.55, ease: 'power3.out' },
            1.15
          );

        if (bandLeftEl && bandRightEl) {
          tl.to(
            bandLeftEl,
            {
              z: 80,
              y: 15,
              rotationZ: -6,
              scaleX: 8.3,
              duration: 0.55,
              ease: 'power3.out',
            },
            1.15
          ).to(
            bandRightEl,
            {
              z: 80,
              y: 15,
              rotationZ: 6,
              scaleX: 8.3,
              duration: 0.55,
              ease: 'power3.out',
            },
            1.15
          );
        }

        DEAL_ORDER.forEach((cardIdx, orderIdx) => {
          const cardEl = cards[cardIdx];
          if (!cardEl) return;
          const dealAt = 1.18 + orderIdx * 0.09;
          const slotDelta = getCardToCenterWalletDelta(cardIdx);
          const arcLiftY = -62 - orderIdx * 8;

          tl.to(
            cardEl,
            {
              zIndex: 40 + orderIdx * 10,
              keyframes: [
                {
                  x: slotDelta.x * 0.45,
                  y: slotDelta.y * 0.45 + arcLiftY,
                  z: 95 + orderIdx * 24,
                  scale: 0.78,
                  rotationX: 0,
                  rotationY: -5,
                  rotationZ: (orderIdx - 1) * 1.5,
                  duration: 0.24,
                  ease: 'power2.out',
                },
                {
                  x: 0,
                  y: 0,
                  z: 0,
                  scale: 1,
                  rotationX: 0,
                  rotationY: 0,
                  rotationZ: 0,
                  duration: 0.48,
                  ease: 'power3.out',
                },
              ],
            },
            dealAt
          );
        });

        observeCaseArrival(0.8, () => {
          physRef.current.mode = 'timeline';
          tl.play(0);
        });

        return clearTriggerWatchers;
      });

      // MOBILE / TABLET (< 1024px): Trigger cleanly once >= 55% of card case is visible
      mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
        if (hasPlayedRef.current) {
          applySettledPose(true);
          return clearTriggerWatchers;
        }

        setIsCardsDealt(false);
        physRef.current.mode = 'waiting';

        const animatedNodes = [
          caseAnchorEl,
          flipGroupEl,
          frontPlateEl,
          backPlateEl,
          ...cards,
        ];
        gsap.set(animatedNodes, { willChange: 'transform', force3D: true });

        gsap.set(caseAnchorEl, { x: 0, y: 0, scale: 0.86 });
        gsap.set(flipGroupEl, {
          rotationX: 172,
          rotationY: -8,
          rotationZ: 0,
        });
        gsap.set(frontPlateEl, { rotationX: 0, z: 14 });
        gsap.set(backPlateEl, { rotationX: 0, z: -10 });
        if (bandLeftEl && bandRightEl) {
          gsap.set(bandLeftEl, { z: 14, rotationY: 90, scaleX: 1.7 });
          gsap.set(bandRightEl, { z: 14, rotationY: -90, scaleX: 1.7 });
        }

        cards.forEach((cardEl, idx) => {
          const homeDelta = getCardToHomeWalletDelta(idx);
          gsap.set(cardEl, {
            x: homeDelta.x,
            y: homeDelta.y - 18,
            z: 0,
            scale: 0.5,
            rotationZ: FAN_LAYOUT[idx]?.rotZ ?? 0,
            opacity: 0,
            zIndex: 40 - idx * 10,
          });
        });

        const mobileTl = gsap.timeline({
          paused: true,
          defaults: { force3D: true },
          onComplete: () => {
            hasPlayedRef.current = true;
            physRef.current.mode = 'parked';
            setIsCardsDealt(true);
            gsap.set(animatedNodes, { willChange: 'auto' });
            gsap.set(cards, { clearProps: 'transform,zIndex,willChange' });
          },
        });

        mobileTl
          .to(
            flipGroupEl,
            {
              rotationX: -4,
              rotationY: -14,
              duration: 0.52,
              ease: 'power3.inOut',
            },
            0
          )
          .to(
            frontPlateEl,
            { rotationX: -24, duration: 0.42, ease: 'power3.out' },
            0.38
          )
          .to(
            backPlateEl,
            { rotationX: 14, duration: 0.42, ease: 'power3.out' },
            0.38
          );

        if (bandLeftEl && bandRightEl) {
          mobileTl.to(
            [bandLeftEl, bandRightEl],
            {
              z: 78,
              y: 14,
              scaleX: 8.2,
              duration: 0.42,
              ease: 'power3.out',
            },
            0.38
          );
        }

        cards.forEach((cardEl, idx) => {
          const homeDelta = getCardToHomeWalletDelta(idx);
          mobileTl
            .to(
              cardEl,
              {
                opacity: 1,
                y: homeDelta.y - 52,
                scale: 0.62,
                duration: 0.3,
                ease: 'back.out(1.25)',
              },
              0.62 + idx * 0.05
            )
            .to(
              cardEl,
              {
                x: 0,
                y: 0,
                z: 0,
                scale: 1,
                rotationZ: 0,
                duration: 0.58,
                ease: 'power3.out',
              },
              0.96 + idx * 0.1
            );
        });

        mobileTl.to(
          flipGroupEl,
          { rotationX: 2, rotationY: 0, duration: 0.48, ease: 'power3.out' },
          0.92
        );

        observeCaseArrival(0.55, () => {
          physRef.current.mode = 'timeline';
          mobileTl.play(0);
        });

        return clearTriggerWatchers;
      });

      const handleFontsReady = () => {
        ScrollTrigger.refresh();
      };
      document.fonts?.ready?.then(handleFontsReady).catch(() => undefined);

      return () => {
        clearTriggerWatchers();
        mm.revert();
      };
    },
    { scope: sectionRef, dependencies: [featuredProjects.length] }
  );

  // Sync ScrollTrigger rects cleanly after deal state / resize
  useEffect(() => {
    if (!featuredProjects.length) return undefined;
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [featuredProjects.length]);

  if (!featuredProjects.length) return null;

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative z-10 overflow-x-clip border-y border-[var(--theme-border)] bg-[var(--theme-bg)]"
    >
      {/* Keep #work anchor compatible with Navbar */}
      <span
        id="work"
        className="pointer-events-none absolute top-0 left-0"
        aria-hidden="true"
      />

      <div className="mx-auto flex w-full max-w-[1520px] flex-col justify-center px-6 py-20 md:px-12 md:py-24 lg:min-h-[680px] xl:px-16">
        {/* Top Stage Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--theme-border)] pb-4">
          <h2 className="font-display text-3xl leading-[1.02] font-extrabold tracking-tight text-[var(--theme-ink)] uppercase sm:text-4xl md:text-[2.75rem]">
            FEATURED{' '}
            <span className="text-outline-orange">PROJECTS</span>
          </h2>

          <a
            href={repoHome}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="hover"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--theme-border-cta)] px-5 py-2 font-mono text-[11px] font-semibold tracking-widest text-[var(--theme-ink)] uppercase transition-all hover:border-[#FF7425] hover:bg-[#FF7425] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF7425]"
          >
            <span>VIEW ALL WORK</span>
            <span aria-hidden="true">&#8599;</span>
          </a>
        </div>

        {/* Shared 3D Stage Holding Card Case (Left Dispenser) + Dealt Cards (Right Showcase) */}
        <div
          ref={showcaseRef}
          className="relative mt-8 flex flex-1 flex-col items-center justify-center gap-8 [perspective:1400px] [transform-style:preserve-3d] lg:mt-10 lg:flex-row lg:gap-10 xl:gap-14"
        >
          {/* Left Dispenser Column */}
          <div
            ref={walletHomeRef}
            className="relative flex w-full shrink-0 flex-col items-center justify-center [transform-style:preserve-3d] lg:w-[250px] xl:w-[275px]"
          >
            <ProjectCardCase
              isDark={isDark}
              projectCount={featuredProjects.length}
              isInteractive={isCardsDealt}
              caseRefs={{
                anchorRef: caseAnchorRef,
                physicsLayerRef,
                flipGroupRef,
                frontPlateRef,
                backPlateRef,
                bandLeftRef,
                bandRightRef,
                shadowRef,
              }}
              pointerHandlers={{
                onPointerEnter: handleCasePointerEnter,
                onPointerMove: handleCasePointerMove,
                onPointerDown: handleCasePointerDown,
                onPointerUp: handleCasePointerUp,
                onPointerCancel: handleCasePointerCancel,
                onPointerLeave: handleCasePointerLeave,
              }}
            />
          </div>

          {/* Right Showcase Cards Grid */}
          <div className="grid w-full min-w-0 flex-1 grid-cols-1 gap-4 [transform-style:preserve-3d] lg:grid-cols-3 xl:gap-6">
            {featuredProjects.map((project, index) => {
              const isDimmed = dimmedProjectId === project.id;

              return (
                <div
                  key={project.id}
                  ref={el => {
                    slotRefs.current[index] = el;
                  }}
                  className="mx-auto w-full max-w-[440px] [transform-style:preserve-3d] lg:max-w-none"
                >
                  <div
                    ref={el => {
                      cardMotionRefs.current[index] = el;
                    }}
                    className={`w-full [transform-style:preserve-3d] ${isCardsDealt ? 'pointer-events-auto' : 'pointer-events-none'
                      }`}
                  >
                    <button
                      type="button"
                      data-project-card={project.id}
                      data-snow-surface={isCardsDealt ? '' : undefined}
                      data-snow-radius="0"
                      data-snow-max-height="8"
                      onClick={e => handleOpenProject(project, e)}
                      data-cursor="hover"
                      aria-label={`Inspect ${project.title}`}
                      className={`group relative flex min-h-[340px] w-full cursor-pointer flex-col justify-between overflow-hidden border border-[var(--theme-border)] bg-[var(--theme-surface)] p-5 text-left transition-all duration-300 hover:border-[#FF7425]/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FF7425] lg:aspect-[4/5] lg:min-h-[375px] xl:min-h-[415px] xl:p-6 ${isCardsDealt ? 'hover:-translate-y-1.5' : ''
                        } ${isDimmed ? 'opacity-25' : 'opacity-100'}`}
                    >
                      {/* Full-Card Background Layer (Image or Hover Ambient Glow) */}
                      {project.imageUrl ? (
                        <>
                          <img
                            src={project.imageUrl}
                            alt={project.title}
                            className="absolute inset-0 h-full w-full object-cover grayscale transition-all duration-500 group-hover:scale-105 group-hover:grayscale-0"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/55"
                          />
                        </>
                      ) : (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 overflow-hidden bg-[var(--theme-surface)]"
                        >
                          <div
                            className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                            style={{
                              background:
                                'radial-gradient(circle at 50% 34%, rgba(255, 116, 37, 0.16) 0%, rgba(255, 116, 37, 0.04) 45%, transparent 72%)',
                            }}
                          />
                        </div>
                      )}

                      {/* Top Row: Index & Category */}
                      <div className="relative z-10 flex w-full shrink-0 items-center justify-between gap-2">
                        <span className="font-mono text-xs text-[var(--theme-muted)]">
                          {project.index}
                        </span>
                        <span className="border border-[var(--theme-border-strong)] bg-[var(--theme-tag-bg)] px-2.5 py-1 font-mono text-[10px] tracking-widest text-[var(--theme-ink)] uppercase">
                          {project.category ?? 'SYSTEMS'}
                        </span>
                      </div>

                      {/* Middle Visual Stage: Flex spacer prevents logo overlap with bottom panel */}
                      <div className="relative z-10 my-2 flex min-h-[104px] flex-1 items-center justify-center lg:min-h-[120px]">
                        {!project.imageUrl && (
                          <span
                            aria-hidden="true"
                            className="font-display pointer-events-none absolute inset-0 flex items-center justify-center text-[6.75rem] leading-none font-extrabold tracking-tighter text-[var(--theme-watermark)] transition-colors duration-500 select-none group-hover:text-[var(--theme-watermark-hover)] xl:text-[8.25rem]"
                          >
                            {project.index}
                          </span>
                        )}
                        {project.logoUrl && (
                          <img
                            src={project.logoUrl}
                            alt={`${project.title} icon`}
                            className={`relative z-10 h-16 w-16 object-contain transition-all duration-300 ease-out select-none group-hover:-translate-y-1 group-hover:scale-110 group-hover:drop-shadow-[0_0_24px_rgba(255,116,37,0.35)] sm:h-20 sm:w-20 xl:h-24 xl:w-24 ${isDark && project.id === 'heritagesetu'
                              ? 'brightness-125 drop-shadow-[0_0_12px_rgba(252,245,227,0.16)]'
                              : ''
                              }`}
                          />
                        )}
                      </div>

                      {/* Bottom Info Panel (Container-query title prevents HeritageSetu clip) */}
                      <div className="relative z-10 w-full shrink-0 border border-[var(--theme-border)] bg-[var(--theme-panel-bg)] p-4 backdrop-blur-sm transition-all duration-300 [container-type:inline-size] group-hover:border-[#FF7425]/60 xl:p-5">
                        <h3 className="font-display text-[clamp(0.8rem,6.7cqw,1.1rem)] leading-tight font-extrabold tracking-tight text-[var(--theme-ink)] uppercase">
                          {project.title}
                        </h3>

                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--theme-muted)]">
                          {project.summary ?? project.problemSolved}
                        </p>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {(project.stack ?? []).slice(0, 3).map(tech => (
                            <span
                              key={tech}
                              className="border border-[var(--theme-border)] bg-[var(--theme-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--theme-ink-soft)]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="mt-3.5 font-mono text-[11px] font-semibold tracking-widest text-[var(--theme-accent-label)] uppercase">
                          INSPECT &#8599;
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Project Detail Modal (Tweaks #39 & #41 preserved identically) */}
      {selectedProject &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="brick4-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div
              ref={backdropRef}
              aria-hidden="true"
              onClick={handleClose}
              className="absolute inset-0 bg-[var(--theme-modal-backdrop)] backdrop-blur-sm"
            />

            <div
              ref={modalCardRef}
              data-lenis-prevent
              onClick={e => e.stopPropagation()}
              className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden border border-[var(--theme-border-strong)] bg-[var(--theme-surface)] will-change-transform"
            >
              <div
                ref={contentRef}
                className="flex max-h-[calc(90vh-2px)] min-h-0 flex-col"
              >
                {/* Non-scrolling Top Bar: Category + Pinned Close Button */}
                <div className="flex shrink-0 items-center justify-between gap-4 bg-[var(--theme-surface)] px-5 pt-3.5 pb-2 sm:px-7 sm:pt-4">
                  <div className="inline-flex min-w-0 items-center gap-2 font-mono text-xs tracking-widest text-[var(--theme-accent-label)] uppercase">
                    <span className="shrink-0">{selectedProject.index}</span>
                    <span className="shrink-0">//</span>
                    <span className="truncate">
                      {selectedProject.category ?? 'SYSTEMS'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleClose}
                    data-cursor="hover"
                    aria-label="Close project modal"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--theme-border-pill)] text-[var(--theme-ink)] transition-colors hover:border-[#FF7425] hover:text-[#FF7425] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425]"
                  >
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path d="M4 4L12 12M12 4L4 12" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>

                {/* Scrollable Body Container */}
                <div
                  data-lenis-prevent
                  className={`min-h-0 flex-1 overflow-x-hidden px-5 pb-4 sm:px-7 sm:pb-5 ${isModalScrollable ? 'overflow-y-auto' : 'overflow-y-hidden'
                    }`}
                >
                  <div className="flex items-center gap-3 border-b border-[var(--theme-border)] pb-3">
                    {selectedProject.logoUrl && (
                      <img
                        src={selectedProject.logoUrl}
                        alt=""
                        aria-hidden="true"
                        className={`h-8 w-8 shrink-0 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-badge)] object-contain p-1 ${isDark && selectedProject.id === 'heritagesetu'
                          ? 'brightness-125'
                          : ''
                          }`}
                      />
                    )}
                    <h3
                      id="brick4-modal-title"
                      className="font-display min-w-0 flex-1 text-[clamp(1.05rem,4.4vw,2.1rem)] leading-[1.08] font-extrabold tracking-tight break-words text-[var(--theme-ink)] uppercase"
                    >
                      {selectedProject.title}
                    </h3>
                  </div>

                  <div className="mt-3.5 space-y-3 sm:mt-4 sm:space-y-3.5">
                    <div>
                      <h4 className="font-mono text-xs tracking-widest text-[var(--theme-muted)] uppercase">
                        Problem Solved
                      </h4>
                      <p className="mt-1 text-sm leading-normal text-[var(--theme-ink-90)]">
                        {selectedProject.problemSolved}
                      </p>
                    </div>

                    <div>
                      <h4 className="font-mono text-xs tracking-widest text-[var(--theme-muted)] uppercase">
                        Architecture &amp; Highlights
                      </h4>
                      {selectedProject.architecture && (
                        <p className="mt-1 text-sm leading-normal text-[var(--theme-muted)]">
                          {selectedProject.architecture}
                        </p>
                      )}
                      <ul className="mt-1.5 space-y-1.5">
                        {(selectedProject.highlights ?? [])
                          .slice(0, 3)
                          .map(bullet => (
                            <li
                              key={bullet}
                              className="flex items-start gap-2.5 text-sm leading-normal text-[var(--theme-ink-soft)]"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF7425]"
                              />
                              <span>{bullet}</span>
                            </li>
                          ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-mono text-xs tracking-widest text-[var(--theme-muted)] uppercase">
                        Tech Stack
                      </h4>
                      <div className="mt-1.5 flex flex-wrap gap-1.5 sm:gap-2">
                        {(selectedProject.stack ?? []).map(tech => (
                          <span
                            key={tech}
                            className="border border-[var(--theme-border-strong)] bg-[var(--theme-bg)] px-2.5 py-0.5 font-mono text-xs text-[var(--theme-ink)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--theme-border)] pt-3.5 sm:mt-5 sm:pt-4">
                    <div className="flex flex-wrap items-center gap-3">
                      {selectedProject.liveUrl ? (
                        <>
                          <a
                            href={selectedProject.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-cursor="hover"
                            className={primaryModalBtnClass}
                          >
                            Live Site &#8599;
                          </a>
                          {selectedProject.githubUrl && (
                            <a
                              href={selectedProject.githubUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-cursor="hover"
                              className={`rounded-full border px-6 py-2.5 text-xs font-semibold tracking-widest uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7425] ${isDark
                                ? 'border-white/20 text-[#F5F5F5] hover:border-[#FF7425] hover:text-[#FF7425]'
                                : 'border-black/20 text-[#111111] hover:border-[#FF7425] hover:text-[#D95B14]'
                                }`}
                            >
                              GitHub Repo &#8599;
                            </a>
                          )}
                        </>
                      ) : (
                        selectedProject.githubUrl && (
                          <a
                            href={selectedProject.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-cursor="hover"
                            className={primaryModalBtnClass}
                          >
                            GitHub Repo &#8599;
                          </a>
                        )
                      )}
                    </div>

                    <span className="font-mono text-[11px] text-[var(--theme-muted)]">
                      ESC TO CLOSE
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { useTheme } from '@/context/useTheme';

const TRUNK_OFFSET_X = 14;
const ROW_PADDING_RIGHT = 18;
const PARABOLA_FLOOR_OFFSET = 4;

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function parseTransitionMs(el) {
  if (!el) return 0;
  const raw = getComputedStyle(el).transitionDuration || '0s';
  const parts = raw.split(',').map(s => {
    const token = s.trim();
    if (token.endsWith('ms')) return parseFloat(token) || 0;
    if (token.endsWith('s')) return (parseFloat(token) || 0) * 1000;
    return 0;
  });
  return Math.max(0, ...parts);
}

function addParabolicArc(tl, target, getStart, getEnd, options = {}) {
  const {
    duration = 0.34,
    peakOffset = 28,
    ease = 'power1.inOut',
    spinDeg = 0,
    trackEnd = false,
    onStartPose,
  } = options;

  let startPos = null;
  let endPos = null;
  const proxy = { t: 0 };

  tl.add(() => {
    startPos = typeof getStart === 'function' ? getStart() : getStart;
    endPos = typeof getEnd === 'function' ? getEnd() : getEnd;
    onStartPose?.(startPos, endPos);
  });

  tl.to(proxy, {
    t: 1,
    duration,
    ease,
    onUpdate: () => {
      if (!startPos) return;
      if (trackEnd && typeof getEnd === 'function') {
        const nextEnd = getEnd();
        if (nextEnd) endPos = nextEnd;
      }
      if (!endPos) return;
      const p = proxy.t;
      const minY = Math.min(startPos.y, endPos.y);
      const x = startPos.x + (endPos.x - startPos.x) * p;
      const baseY = startPos.y + (endPos.y - startPos.y) * p;
      const apexDelta = peakOffset + Math.max(0, baseY - minY) * 0.25;
      const y = baseY - 4 * apexDelta * p * (1 - p);

      gsap.set(target, {
        x,
        y,
        rotation: spinDeg ? spinDeg * p : undefined,
      });
    },
  });
}

function resolveLogicalAnchorSpot(spots, state) {
  if (!spots) return null;
  if (state.anchorType === 'nav-header') {
    return spots.headers[0] ?? spots.navHead;
  }
  if (state.anchorType === 'connect-header') {
    return spots.headers[1] ?? spots.headers[0] ?? spots.navHead;
  }
  return (
    spots.items[state.currentKey] ??
    spots.items[state.activeNavKey] ??
    spots.navHead
  );
}

const NavParkourRunner = forwardRef(function NavParkourRunner(
  {
    navBtnRef,
    navHeaderRef,
    connectHeaderRef,
    panelRef,
    contentEl,
    initialActive = 'home',
    menuSession,
    isNavExpanded = true,
    isConnectExpanded = true,
    skipEntryJump = false,
    onEntryStart,
  },
  ref
) {
  const { theme, isDark } = useTheme();
  const [isEntering, setIsEntering] = useState(
    () => !skipEntryJump && !prefersReducedMotion()
  );

  const runnerRootRef = useRef(null);
  const bodyWrapRef = useRef(null);
  const charGroupRef = useRef(null);
  const headRef = useRef(null);
  const scarfRef = useRef(null);
  const torsoRef = useRef(null);
  const leftUpperArmRef = useRef(null);
  const leftForearmRef = useRef(null);
  const rightUpperArmRef = useRef(null);
  const rightForearmRef = useRef(null);
  const leftThighRef = useRef(null);
  const leftShinRef = useRef(null);
  const rightThighRef = useRef(null);
  const rightShinRef = useRef(null);

  const gsapCtxRef = useRef(null);
  const mainTlRef = useRef(null);
  const idleTlRef = useRef(null);
  const gateTlRef = useRef(null);
  const groupWaitCleanupRef = useRef(null);
  const pendingJumpRef = useRef(null);

  const animStateRef = useRef({
    isEntering: !skipEntryJump && !prefersReducedMotion(),
    anchorType: isNavExpanded ? 'branch' : 'nav-header',
    currentKey: initialActive || 'home',
    activeNavKey: initialActive || 'home',
    pos: { x: 0, y: 0 },
    busy: !skipEntryJump && !prefersReducedMotion(),
    pendingThemeLook: false,
    ready: skipEntryJump || prefersReducedMotion(),
    handoffStage2: false,
  });

  const prevThemeRef = useRef(theme);
  const prevNavExpandedRef = useRef(isNavExpanded);
  const prevConnectExpandedRef = useRef(isConnectExpanded);
  const isNavExpandedRef = useRef(isNavExpanded);
  const entryActiveRef = useRef(initialActive || 'home');
  const skipEntryRef = useRef(skipEntryJump);

  const setPose = useCallback((pose = 'idle', dur = 0.14) => {
    const t = charGroupRef.current;
    const head = headRef.current;
    const scarf = scarfRef.current;
    const torso = torsoRef.current;
    const lua = leftUpperArmRef.current;
    const lfa = leftForearmRef.current;
    const rua = rightUpperArmRef.current;
    const rfa = rightForearmRef.current;
    const lt = leftThighRef.current;
    const ls = leftShinRef.current;
    const rt = rightThighRef.current;
    const rs = rightShinRef.current;
    if (!t || !head || !torso) return;

    const ease = 'power2.out';

    if (pose === 'idle') {
      gsap.to(t, { scaleX: 1, scaleY: 1, rotation: 0, y: 0, duration: dur, ease, svgOrigin: '20 39' });
      gsap.to(head, { rotation: 0, x: 0, y: 0, duration: dur, ease, svgOrigin: '20 14' });
      gsap.to(scarf, { rotation: 0, duration: dur, ease, svgOrigin: '16 8' });
      gsap.to(torso, { rotation: 2, duration: dur, ease, svgOrigin: '20 24' });
      gsap.to(lua, { rotation: 14, duration: dur, ease, svgOrigin: '19 15.5' });
      gsap.to(lfa, { rotation: -20, duration: dur, ease, svgOrigin: '19 20' });
      gsap.to(rua, { rotation: -12, duration: dur, ease, svgOrigin: '21 15.5' });
      gsap.to(rfa, { rotation: -24, duration: dur, ease, svgOrigin: '21 20' });
      gsap.to(lt, { rotation: 8, duration: dur, ease, svgOrigin: '19 24.5' });
      gsap.to(ls, { rotation: -6, duration: dur, ease, svgOrigin: '19 32' });
      gsap.to(rt, { rotation: -8, duration: dur, ease, svgOrigin: '21 24.5' });
      gsap.to(rs, { rotation: 10, duration: dur, ease, svgOrigin: '21 32' });
      return;
    }

    if (pose === 'crouch') {
      gsap.to(t, { scaleX: 1.12, scaleY: 0.84, y: 2, rotation: 0, duration: dur, ease, svgOrigin: '20 39' });
      gsap.to(head, { rotation: 8, x: 1, y: 1, duration: dur, ease, svgOrigin: '20 14' });
      gsap.to(scarf, { rotation: 18, duration: dur, ease, svgOrigin: '16 8' });
      gsap.to(torso, { rotation: 18, duration: dur, ease, svgOrigin: '20 24' });
      gsap.to(lua, { rotation: 46, duration: dur, ease, svgOrigin: '19 15.5' });
      gsap.to(lfa, { rotation: -40, duration: dur, ease, svgOrigin: '19 20' });
      gsap.to(rua, { rotation: 34, duration: dur, ease, svgOrigin: '21 15.5' });
      gsap.to(rfa, { rotation: -52, duration: dur, ease, svgOrigin: '21 20' });
      gsap.to(lt, { rotation: -38, duration: dur, ease, svgOrigin: '19 24.5' });
      gsap.to(ls, { rotation: 62, duration: dur, ease, svgOrigin: '19 32' });
      gsap.to(rt, { rotation: -24, duration: dur, ease, svgOrigin: '21 24.5' });
      gsap.to(rs, { rotation: 50, duration: dur, ease, svgOrigin: '21 32' });
      return;
    }

    if (pose === 'air') {
      gsap.to(t, { scaleX: 0.96, scaleY: 1.04, y: 0, duration: dur, ease, svgOrigin: '20 39' });
      gsap.to(head, { rotation: 10, x: 0.5, y: 0, duration: dur, ease, svgOrigin: '20 14' });
      gsap.to(scarf, { rotation: 26, duration: dur, ease, svgOrigin: '16 8' });
      gsap.to(torso, { rotation: 20, duration: dur, ease, svgOrigin: '20 24' });
      gsap.to(lua, { rotation: 62, duration: dur, ease, svgOrigin: '19 15.5' });
      gsap.to(lfa, { rotation: -32, duration: dur, ease, svgOrigin: '19 20' });
      gsap.to(rua, { rotation: -68, duration: dur, ease, svgOrigin: '21 15.5' });
      gsap.to(rfa, { rotation: -45, duration: dur, ease, svgOrigin: '21 20' });
      gsap.to(lt, { rotation: -52, duration: dur, ease, svgOrigin: '19 24.5' });
      gsap.to(ls, { rotation: 84, duration: dur, ease, svgOrigin: '19 32' });
      gsap.to(rt, { rotation: 22, duration: dur, ease, svgOrigin: '21 24.5' });
      gsap.to(rs, { rotation: 54, duration: dur, ease, svgOrigin: '21 32' });
      return;
    }

    if (pose === 'slide') {
      gsap.to(t, { scaleX: 1, scaleY: 1, y: 0, duration: dur, ease, svgOrigin: '20 39' });
      gsap.to(head, { rotation: -6, x: 0, y: 0, duration: dur, ease, svgOrigin: '20 14' });
      gsap.to(scarf, { rotation: -24, duration: dur, ease, svgOrigin: '16 8' });
      gsap.to(torso, { rotation: -12, duration: dur, ease, svgOrigin: '20 24' });
      gsap.to(rua, { rotation: -135, duration: dur, ease, svgOrigin: '21 15.5' });
      gsap.to(rfa, { rotation: -22, duration: dur, ease, svgOrigin: '21 20' });
      gsap.to(lua, { rotation: 38, duration: dur, ease, svgOrigin: '19 15.5' });
      gsap.to(lfa, { rotation: -24, duration: dur, ease, svgOrigin: '19 20' });
      gsap.to(lt, { rotation: -28, duration: dur, ease, svgOrigin: '19 24.5' });
      gsap.to(ls, { rotation: 48, duration: dur, ease, svgOrigin: '19 32' });
      gsap.to(rt, { rotation: 16, duration: dur, ease, svgOrigin: '21 24.5' });
      gsap.to(rs, { rotation: 28, duration: dur, ease, svgOrigin: '21 32' });
      return;
    }

    if (pose === 'climbA' || pose === 'climbB') {
      const alt = pose === 'climbA';
      gsap.to(t, { scaleX: 1, scaleY: 1, y: 0, duration: dur, ease, svgOrigin: '20 39' });
      gsap.to(head, { rotation: -14, x: 0, y: 0, duration: dur, ease, svgOrigin: '20 14' });
      gsap.to(scarf, { rotation: 14, duration: dur, ease, svgOrigin: '16 8' });
      gsap.to(torso, { rotation: 10, duration: dur, ease, svgOrigin: '20 24' });
      gsap.to(rua, { rotation: alt ? -136 : -54, duration: dur, ease, svgOrigin: '21 15.5' });
      gsap.to(rfa, { rotation: alt ? -28 : -78, duration: dur, ease, svgOrigin: '21 20' });
      gsap.to(lua, { rotation: alt ? -48 : -132, duration: dur, ease, svgOrigin: '19 15.5' });
      gsap.to(lfa, { rotation: alt ? -74 : -28, duration: dur, ease, svgOrigin: '19 20' });
      gsap.to(rt, { rotation: alt ? -14 : -58, duration: dur, ease, svgOrigin: '21 24.5' });
      gsap.to(rs, { rotation: alt ? 26 : 86, duration: dur, ease, svgOrigin: '21 32' });
      gsap.to(lt, { rotation: alt ? -56 : -12, duration: dur, ease, svgOrigin: '19 24.5' });
      gsap.to(ls, { rotation: alt ? 84 : 28, duration: dur, ease, svgOrigin: '19 32' });
      return;
    }

    if (pose === 'land') {
      gsap.to(t, { scaleX: 1.16, scaleY: 0.8, y: 3, rotation: 0, duration: dur, ease, svgOrigin: '20 39' });
      gsap.to(head, { rotation: 12, x: 1, y: 1, duration: dur, ease, svgOrigin: '20 14' });
      gsap.to(scarf, { rotation: -12, duration: dur, ease, svgOrigin: '16 8' });
      gsap.to(torso, { rotation: 16, duration: dur, ease, svgOrigin: '20 24' });
      gsap.to(lua, { rotation: 36, duration: dur, ease, svgOrigin: '19 15.5' });
      gsap.to(rua, { rotation: -38, duration: dur, ease, svgOrigin: '21 15.5' });
      gsap.to(lt, { rotation: -42, duration: dur, ease, svgOrigin: '19 24.5' });
      gsap.to(ls, { rotation: 72, duration: dur, ease, svgOrigin: '19 32' });
      gsap.to(rt, { rotation: -26, duration: dur, ease, svgOrigin: '21 24.5' });
      gsap.to(rs, { rotation: 58, duration: dur, ease, svgOrigin: '21 32' });
    }
  }, []);

  const stopIdleLoop = useCallback(() => {
    idleTlRef.current?.kill();
    idleTlRef.current = null;
  }, []);

  const startIdleLoop = useCallback(() => {
    stopIdleLoop();
    if (prefersReducedMotion()) return;
    const t = charGroupRef.current;
    const lua = leftUpperArmRef.current;
    const rua = rightUpperArmRef.current;
    const scarf = scarfRef.current;
    if (!t || !lua || !rua || !scarf) return;

    setPose('idle', 0.16);
    const tl = gsap.timeline({ repeat: -1, yoyo: true });
    tl.to(t, { y: -1.4, scaleY: 1.02, duration: 1.05, ease: 'sine.inOut' }, 0)
      .to(lua, { rotation: 20, duration: 1.05, ease: 'sine.inOut', svgOrigin: '19 15.5' }, 0)
      .to(rua, { rotation: -18, duration: 1.05, ease: 'sine.inOut', svgOrigin: '21 15.5' }, 0)
      .to(scarf, { rotation: 9, duration: 1.05, ease: 'sine.inOut', svgOrigin: '16 8' }, 0);
    idleTlRef.current = tl;
  }, [setPose, stopIdleLoop]);

  // Fixed-viewport coords used ONLY during Stage 1 one-time gate leap onto "Navigation"
  const measureFixedEntry = useCallback(() => {
    const scope = contentEl ?? panelRef?.current;
    if (!scope) return null;

    const headEl = scope.querySelector('[data-section-head="0"]');
    const headRect = headEl?.getBoundingClientRect();
    const scopeRect = scope.getBoundingClientRect();

    const navHead = headRect
      ? {
          x: clamp(headRect.right + 18, scopeRect.left + 22, window.innerWidth - 16),
          y: headRect.bottom - 5,
        }
      : {
          x: clamp(scopeRect.left + 120, 16, window.innerWidth - 16),
          y: scopeRect.top + 48,
        };

    let gatePos = null;
    const navBtn = navBtnRef?.current;
    if (navBtn) {
      const gr = navBtn.getBoundingClientRect();
      gatePos = {
        x: clamp(gr.left + gr.width / 2, 16, window.innerWidth - 16),
        y: clamp(gr.top + gr.height / 2 + 8, 16, window.innerHeight - 16),
      };
    }

    return { navHead, gatePos };
  }, [contentEl, navBtnRef, panelRef]);

  // Card-local coords inside contentEl for all Stage 2 / reopened / collapse / expand states
  const measureCardSpots = useCallback(() => {
    const container = contentEl;
    if (!container) return null;

    const cRect = container.getBoundingClientRect();
    const maxW = container.offsetWidth || cRect.width || 320;
    const maxH = container.offsetHeight || cRect.height || 360;
    const scaleX = cRect.width > 0 ? maxW / cRect.width : 1;
    const scaleY = cRect.height > 0 ? maxH / cRect.height : 1;

    const toLocalX = clientX =>
      (clientX - cRect.left) * scaleX + container.scrollLeft;
    const toLocalY = clientY =>
      (clientY - cRect.top) * scaleY + container.scrollTop;

    const minX = clamp(16, 14, maxW - 14);
    const maxX = clamp(maxW - ROW_PADDING_RIGHT, minX, maxW - 14);
    const minY = 32;
    const maxY = Math.max(minY, maxH - 6);

    const buildHeaderPerch = (sectionIndex, customRef) => {
      const headBtn = container.querySelector(
        `[data-section-head="${sectionIndex}"]`
      );
      const labelEl =
        customRef?.current ??
        container.querySelector(`[data-section-head-label="${sectionIndex}"]`) ??
        headBtn;
      const headRect = headBtn?.getBoundingClientRect();
      const labelRect = labelEl?.getBoundingClientRect() ?? headRect;
      if (!labelRect) {
        return {
          x: clamp(84, minX, maxX),
          y: clamp(sectionIndex === 0 ? 49 : 110, minY, maxY),
          trunkX: clamp(44, minX, maxX),
          sectionIndex,
          rowIndex: -1,
        };
      }
      return {
        x: clamp(
          toLocalX(labelRect.left + labelRect.width / 2),
          minX,
          maxX
        ),
        y: clamp(toLocalY(labelRect.top) + 1, minY, maxY),
        trunkX: clamp(
          toLocalX(headRect?.left ?? labelRect.left) + TRUNK_OFFSET_X,
          minX,
          maxX
        ),
        sectionIndex,
        rowIndex: -1,
      };
    };

    const headers = {
      0: buildHeaderPerch(0, navHeaderRef),
      1: buildHeaderPerch(1, connectHeaderRef),
    };

    const headBtn0 = container.querySelector('[data-section-head="0"]');
    const navHeadRect = headBtn0?.getBoundingClientRect();
    const navHead = navHeadRect
      ? {
          x: clamp(toLocalX(navHeadRect.right) + 18, minX, maxX),
          y: clamp(toLocalY(navHeadRect.bottom) - 5, minY, maxY),
          trunkX: clamp(toLocalX(navHeadRect.left) + TRUNK_OFFSET_X, minX, maxX),
          sectionIndex: 0,
          rowIndex: -1,
        }
      : {
          x: clamp(120, minX, maxX),
          y: clamp(48, minY, maxY),
          trunkX: clamp(44, minX, maxX),
          sectionIndex: 0,
          rowIndex: -1,
        };

    const items = {};
    const branchEls = container.querySelectorAll('[data-branch-value]');
    branchEls.forEach(el => {
      const value = el.getAttribute('data-branch-value');
      if (!value) return;
      const rowRect = el.getBoundingClientRect();
      const labelEl = el.querySelector('.branched-menu__label');
      const labelRect = labelEl?.getBoundingClientRect() ?? rowRect;
      const treeEl = el.closest('[data-branch-tree]');
      const treeRect = treeEl?.getBoundingClientRect() ?? rowRect;

      items[value] = {
        x: clamp(toLocalX(labelRect.right) + 22, minX, maxX),
        y: clamp(
          toLocalY(rowRect.bottom) - PARABOLA_FLOOR_OFFSET,
          minY,
          maxY
        ),
        trunkX: clamp(toLocalX(treeRect.left) + TRUNK_OFFSET_X, minX, maxX),
        sectionIndex: Number(el.getAttribute('data-section-index') ?? 0),
        rowIndex: Number(el.getAttribute('data-branch-index') ?? 0),
      };
    });

    return { headers, navHead, items, minX, maxX, minY, maxY };
  }, [connectHeaderRef, contentEl, navHeaderRef]);

  const playThemeLookReaction = useCallback(() => {
    if (prefersReducedMotion()) return;
    const runner = runnerRootRef.current;
    const wrap = bodyWrapRef.current;
    const head = headRef.current;
    const torso = torsoRef.current;
    const scarf = scarfRef.current;
    const lua = leftUpperArmRef.current;
    const rua = rightUpperArmRef.current;
    if (!runner || !wrap || !head || !torso || !scarf || !lua || !rua) return;

    stopIdleLoop();
    mainTlRef.current?.kill();
    animStateRef.current.busy = true;
    animStateRef.current.pendingThemeLook = false;

    const tl = gsap.timeline({
      onComplete: () => {
        animStateRef.current.busy = false;
        gsap.set(wrap, { scaleX: 1, x: 0 });
        startIdleLoop();
      },
    });

    tl.to(
      head,
      { rotation: -30, y: -1, x: 0, duration: 0.28, ease: 'power2.out', svgOrigin: '20 14' },
      0
    )
      .to(torso, { rotation: -10, duration: 0.28, ease: 'power2.out', svgOrigin: '20 24' }, 0)
      .to(lua, { rotation: 34, duration: 0.28, ease: 'power2.out', svgOrigin: '19 15.5' }, 0)
      .to(rua, { rotation: -36, duration: 0.28, ease: 'power2.out', svgOrigin: '21 15.5' }, 0)
      .to(scarf, { rotation: -12, duration: 0.28, ease: 'power2.out', svgOrigin: '16 8' }, 0)
      .to(
        wrap,
        { scaleX: -1, x: -2.5, duration: 0.16, ease: 'power2.inOut', transformOrigin: '50% 100%' },
        0.34
      )
      .to(head, { rotation: -15, x: 1.5, duration: 0.22, ease: 'power2.out', svgOrigin: '20 14' }, 0.36)
      .to(torso, { rotation: 6, duration: 0.22, ease: 'power2.out', svgOrigin: '20 24' }, 0.36)
      .to(
        wrap,
        { scaleX: 1, x: 2.5, duration: 0.18, ease: 'power2.inOut', transformOrigin: '50% 100%' },
        0.72
      )
      .to(head, { rotation: -18, x: 1.5, duration: 0.22, ease: 'power2.out', svgOrigin: '20 14' }, 0.74)
      .to(torso, { rotation: 8, duration: 0.22, ease: 'power2.out', svgOrigin: '20 24' }, 0.74)
      .to(
        wrap,
        { scaleX: -1, x: -1.5, duration: 0.15, ease: 'power2.inOut', transformOrigin: '50% 100%' },
        1.08
      )
      .to(head, { rotation: -10, duration: 0.16, ease: 'power2.out', svgOrigin: '20 14' }, 1.1)
      .to(
        wrap,
        { scaleX: 1, x: 0, duration: 0.16, ease: 'power2.out', transformOrigin: '50% 100%' },
        1.32
      )
      .to(head, { rotation: 0, x: 0, y: 0, duration: 0.18, ease: 'power2.out', svgOrigin: '20 14' }, 1.32)
      .to(torso, { rotation: 2, duration: 0.18, ease: 'power2.out', svgOrigin: '20 24' }, 1.32)
      .to(scarf, { rotation: 0, duration: 0.18, ease: 'power2.out', svgOrigin: '16 8' }, 1.32);

    mainTlRef.current = tl;
  }, [startIdleLoop, stopIdleLoop]);

  const appendBranchParkour = useCallback(
    (tl, fromSpot, toSpot, isExternal) => {
      const runner = runnerRootRef.current;
      const wrap = bodyWrapRef.current;
      if (!runner || !wrap || !fromSpot || !toSpot) return;

      const dy = toSpot.y - fromSpot.y;
      const rowDiff = Math.abs(toSpot.rowIndex - fromSpot.rowIndex);
      const sameSection = toSpot.sectionIndex === fromSpot.sectionIndex;

      if (Math.abs(dy) < 4 && Math.abs(toSpot.x - fromSpot.x) < 6) {
        tl.add(() => setPose('crouch', 0.08));
        tl.to({}, { duration: 0.08 });
        addParabolicArc(tl, runner, fromSpot, toSpot, {
          duration: isExternal ? 0.2 : 0.28,
          peakOffset: 22,
          onStartPose: () => setPose('air', 0.1),
        });
        tl.add(() => setPose('land', 0.08));
        tl.to({}, { duration: 0.1 });
        return;
      }

      if ((dy > 0 && sameSection && rowDiff <= 2) || isExternal) {
        tl.add(() => setPose('crouch', 0.07));
        tl.to({}, { duration: 0.07 });
        tl.to(
          wrap,
          { scaleX: toSpot.x < fromSpot.x ? -1 : 1, duration: 0.06, transformOrigin: '50% 100%' },
          '<'
        );
        addParabolicArc(tl, runner, fromSpot, toSpot, {
          duration: isExternal ? 0.22 : 0.29,
          peakOffset: Math.min(36, 16 + Math.abs(dy) * 0.25),
          spinDeg: rowDiff === 2 ? 12 : 0,
          onStartPose: () => setPose('air', 0.12),
        });
        tl.add(() => {
          gsap.set(runner, { rotation: 0 });
          gsap.set(wrap, { scaleX: 1 });
          setPose('land', 0.08);
        });
        tl.to({}, { duration: 0.1 });
        return;
      }

      const trunkEntry = { x: fromSpot.trunkX, y: fromSpot.y };
      const trunkExit = { x: toSpot.trunkX, y: toSpot.y };

      if (dy > 0) {
        tl.add(() => setPose('crouch', 0.07));
        tl.to({}, { duration: 0.06 });
        tl.to(wrap, { scaleX: -1, duration: 0.05, transformOrigin: '50% 100%' }, '<');
        addParabolicArc(tl, runner, fromSpot, trunkEntry, {
          duration: 0.14,
          peakOffset: 16,
          onStartPose: () => setPose('air', 0.09),
        });
        tl.add(() => {
          gsap.set(wrap, { scaleX: 1 });
          setPose('slide', 0.08);
        });
        tl.to(runner, {
          x: trunkExit.x,
          y: trunkExit.y,
          duration: clamp(Math.abs(dy) / 720, 0.18, 0.26),
          ease: 'power2.inOut',
        });
        addParabolicArc(tl, runner, trunkExit, toSpot, {
          duration: 0.16,
          peakOffset: 18,
          onStartPose: () => setPose('air', 0.08),
        });
        tl.add(() => setPose('land', 0.08));
        tl.to({}, { duration: 0.09 });
        return;
      }

      tl.add(() => setPose('crouch', 0.07));
      tl.to({}, { duration: 0.06 });
      tl.to(wrap, { scaleX: -1, duration: 0.05, transformOrigin: '50% 100%' }, '<');
      addParabolicArc(tl, runner, fromSpot, trunkEntry, {
        duration: 0.14,
        peakOffset: 14,
        onStartPose: () => setPose('air', 0.09),
      });

      const climbDur = clamp(Math.abs(dy) / 560, 0.22, 0.3);
      tl.add(() => {
        gsap.set(wrap, { scaleX: 1 });
        setPose('climbA', 0.08);
      });
      tl.to(runner, {
        x: trunkExit.x,
        y: trunkExit.y,
        duration: climbDur,
        ease: 'power1.inOut',
        onStart: () => setPose('climbB', climbDur * 0.45),
      });
      tl.add(() => setPose('climbA', 0.06), `-=${climbDur * 0.4}`);

      addParabolicArc(tl, runner, trunkExit, toSpot, {
        duration: 0.16,
        peakOffset: 20,
        onStartPose: () => setPose('air', 0.09),
      });
      tl.add(() => setPose('land', 0.08));
      tl.to({}, { duration: 0.09 });
    },
    [setPose]
  );

  const executeCardJump = useCallback(
    (targetKey, isExternal, onLandComplete) => {
      const spots = measureCardSpots();
      const targetSpot = spots?.items[targetKey];
      const runner = runnerRootRef.current;
      if (!spots || !targetSpot || !runner) {
        onLandComplete?.();
        return;
      }

      const state = animStateRef.current;
      const livePos = {
        x: Number(gsap.getProperty(runner, 'x')) || state.pos.x || spots.navHead.x,
        y: Number(gsap.getProperty(runner, 'y')) || state.pos.y || spots.navHead.y,
        trunkX: spots.navHead.trunkX,
        sectionIndex:
          state.anchorType === 'connect-header'
            ? 1
            : state.anchorType === 'nav-header'
              ? 0
              : spots.items[state.currentKey]?.sectionIndex ?? 0,
        rowIndex:
          state.anchorType === 'branch'
            ? spots.items[state.currentKey]?.rowIndex ?? 0
            : -1,
      };
      const fromSpot = !state.busy
        ? resolveLogicalAnchorSpot(spots, state) ?? livePos
        : livePos;

      groupWaitCleanupRef.current?.();
      groupWaitCleanupRef.current = null;
      stopIdleLoop();
      mainTlRef.current?.kill();
      mainTlRef.current = null;
      gsap.killTweensOf(runner);
      if (bodyWrapRef.current) {
        gsap.killTweensOf(bodyWrapRef.current);
      }

      state.anchorType = 'branch';
      state.currentKey = targetKey;
      if (targetSpot.sectionIndex === 0) {
        state.activeNavKey = targetKey;
      }
      state.busy = true;

      const runJump = () => {
        if (bodyWrapRef.current) {
          gsap.set(bodyWrapRef.current, { x: 0, scaleX: 1 });
        }
        const tl = gsap.timeline({
          onComplete: () => {
            state.pos = { x: targetSpot.x, y: targetSpot.y };
            state.busy = false;
            onLandComplete?.();
          },
        });

        appendBranchParkour(tl, fromSpot, targetSpot, isExternal);
        mainTlRef.current = tl;
      };

      if (gsapCtxRef.current) {
        gsapCtxRef.current.add(runJump);
      } else {
        runJump();
      }
    },
    [appendBranchParkour, measureCardSpots, stopIdleLoop]
  );

  useImperativeHandle(
    ref,
    () => ({
      jumpToBranch(targetKey, options = {}, onLandComplete = null) {
        const { isExternal = false } = options;

        if (prefersReducedMotion()) {
          const spots = measureCardSpots();
          const spot = spots?.items[targetKey] ?? spots?.navHead;
          if (spot && runnerRootRef.current) {
            gsap.set(runnerRootRef.current, { x: spot.x, y: spot.y, opacity: 1 });
            animStateRef.current.pos = { x: spot.x, y: spot.y };
            animStateRef.current.anchorType = 'branch';
            animStateRef.current.currentKey = targetKey;
            if (spot.sectionIndex === 0) {
              animStateRef.current.activeNavKey = targetKey;
            }
          }
          onLandComplete?.();
          return;
        }

        // If user clicks a branch before the initial gate flight finishes, hand off immediately to Stage 2 card-local space
        if (animStateRef.current.isEntering) {
          mainTlRef.current?.kill();
          mainTlRef.current = null;
          animStateRef.current.isEntering = false;
          animStateRef.current.ready = true;
          animStateRef.current.handoffStage2 = false;
          pendingJumpRef.current = { targetKey, isExternal, onLandComplete };
          setIsEntering(false);
          return;
        }

        executeCardJump(targetKey, isExternal, onLandComplete);
      },
    }),
    [executeCardJump, measureCardSpots]
  );

  // Stage 1 (isEntering=true): Fixed viewport gate-push + leap onto "Navigation", then hand off to Stage 2 inside card
  useLayoutEffect(() => {
    if (!isEntering) return undefined;
    const runner = runnerRootRef.current;
    const wrap = bodyWrapRef.current;
    const navBtn = navBtnRef?.current;
    if (!runner || !wrap) return undefined;

    const ctx = gsap.context(() => {
      const initialFixed = measureFixedEntry();
      if (!initialFixed) {
        animStateRef.current.isEntering = false;
        animStateRef.current.ready = true;
        animStateRef.current.busy = false;
        animStateRef.current.handoffStage2 = true;
        setIsEntering(false);
        return;
      }

      const startPos = initialFixed.gatePos ?? {
        x: initialFixed.navHead.x + 80,
        y: Math.max(40, initialFixed.navHead.y - 90),
      };

      gsap.set(runner, { x: startPos.x, y: startPos.y, opacity: 0, scale: 0.45 });
      gsap.set(wrap, { scaleX: -1 });
      animStateRef.current.isEntering = true;
      animStateRef.current.busy = true;
      animStateRef.current.ready = false;

      const tl = gsap.timeline({
        delay: 0.25,
        onComplete: () => {
          animStateRef.current.isEntering = false;
          animStateRef.current.ready = true;
          animStateRef.current.handoffStage2 = true;
          setIsEntering(false);
        },
      });

      tl.add(() => {
        onEntryStart?.();
        if (!navBtn) return;
        gateTlRef.current?.kill();
        const gtl = gsap.timeline();
        gtl.to(navBtn, {
          transformPerspective: 500,
          rotateY: -46,
          rotateX: 14,
          rotation: -22,
          scale: 1.08,
          x: -3,
          y: 2,
          duration: 0.14,
          ease: 'power3.out',
        });
        gtl.to(navBtn, {
          rotateY: 0,
          rotateX: 0,
          rotation: 0,
          scale: 1,
          x: 0,
          y: 0,
          duration: 0.75,
          ease: 'elastic.out(1.1, 0.35)',
          clearProps: 'transform,transformPerspective',
        });
        gateTlRef.current = gtl;
      });

      tl.to(
        runner,
        {
          opacity: 1,
          scale: 1,
          duration: 0.12,
          ease: 'power2.out',
        },
        '+=0.03'
      );
      addParabolicArc(
        tl,
        runner,
        startPos,
        () => (measureFixedEntry() ?? initialFixed).navHead,
        {
          duration: 0.36,
          peakOffset: 28,
          spinDeg: -360,
          onStartPose: () => setPose('air', 0.1),
        }
      );
      tl.add(() => {
        gsap.set(runner, { rotation: 0 });
        gsap.set(wrap, { scaleX: 1 });
        setPose('land', 0.08);
      });
      tl.to({}, { duration: 0.06 });

      mainTlRef.current = tl;
    }, runnerRootRef);

    gsapCtxRef.current = ctx;

    return () => {
      mainTlRef.current?.kill();
      mainTlRef.current = null;
      idleTlRef.current?.kill();
      idleTlRef.current = null;
      ctx.revert();
      gsapCtxRef.current = null;
    };
  }, [isEntering, menuSession, navBtnRef, onEntryStart, measureFixedEntry, setPose]);

  // Clear gate recoil timeline on final unmount if closed mid-flight
  useEffect(() => {
    const navBtn = navBtnRef?.current;
    return () => {
      groupWaitCleanupRef.current?.();
      groupWaitCleanupRef.current = null;
      gateTlRef.current?.kill();
      gateTlRef.current = null;
      if (navBtn) {
        gsap.set(navBtn, { clearProps: 'transform,transformPerspective' });
      }
    };
  }, [navBtnRef]);

  // Stage 2 (isEntering=false, contentEl ready): Mount card-local and finish handoff or spawn immediately
  useLayoutEffect(() => {
    if (isEntering || !contentEl) return undefined;
    const runner = runnerRootRef.current;
    const wrap = bodyWrapRef.current;
    if (!runner || !wrap) return undefined;

    const ctx = gsap.context(() => {
      const targetKey = entryActiveRef.current || 'home';
      const state = animStateRef.current;
      state.isEntering = false;
      state.activeNavKey = targetKey;
      state.currentKey = targetKey;

      const spots = measureCardSpots();
      if (!spots) return;

      if (prefersReducedMotion()) {
        if (!skipEntryRef.current) {
          onEntryStart?.();
        }
        state.anchorType = isNavExpandedRef.current ? 'branch' : 'nav-header';
        const spot = resolveLogicalAnchorSpot(spots, state);
        if (spot) {
          gsap.set(runner, { x: spot.x, y: spot.y, opacity: 1, scale: 1, rotation: 0 });
          state.pos = { x: spot.x, y: spot.y };
        }
        gsap.set(wrap, { scaleX: 1, x: 0 });
        setPose('idle', 0);
        state.ready = true;
        state.busy = false;
        return;
      }

      if (pendingJumpRef.current) {
        const queued = pendingJumpRef.current;
        pendingJumpRef.current = null;
        gsap.set(runner, {
          x: spots.navHead.x,
          y: spots.navHead.y,
          opacity: 1,
          scale: 1,
          rotation: 0,
        });
        gsap.set(wrap, { scaleX: 1, x: 0 });
        setPose('land', 0);
        state.anchorType = 'nav-header';
        state.pos = { x: spots.navHead.x, y: spots.navHead.y };
        state.ready = true;
        state.busy = false;
        gsapCtxRef.current = ctx;
        executeCardJump(queued.targetKey, queued.isExternal, queued.onLandComplete);
        return;
      }

      if (state.handoffStage2) {
        state.handoffStage2 = false;
        const fromSpot = spots.navHead;
        const toSpot = isNavExpandedRef.current
          ? spots.items[targetKey] ?? spots.headers[0]
          : spots.headers[0];
        const nextAnchorType = isNavExpandedRef.current && spots.items[targetKey] ? 'branch' : 'nav-header';

        gsap.set(runner, {
          x: fromSpot.x,
          y: fromSpot.y,
          opacity: 1,
          scale: 1,
          rotation: 0,
        });
        gsap.set(wrap, { scaleX: 1, x: 0 });
        setPose('land', 0);
        state.ready = true;
        state.busy = true;
        state.anchorType = nextAnchorType;

        const finishHandoff = () => {
          const settled = measureCardSpots();
          const finalSpot = resolveLogicalAnchorSpot(settled, state) ?? toSpot;
          if (finalSpot) {
            gsap.set(runner, { x: finalSpot.x, y: finalSpot.y, rotation: 0 });
            state.pos = { x: finalSpot.x, y: finalSpot.y };
          }
          gsap.set(wrap, { scaleX: 1, x: 0 });
          state.busy = false;
          if (state.pendingThemeLook) {
            playThemeLookReaction();
          } else {
            startIdleLoop();
          }
        };

        if (!toSpot || toSpot === fromSpot) {
          finishHandoff();
          return;
        }

        const tl = gsap.timeline({ onComplete: finishHandoff });
        appendBranchParkour(tl, fromSpot, toSpot, false);
        mainTlRef.current = tl;
        return;
      }

      // Subsequent opens (skipEntryJump=true): immediately place in card-local coords before paint
      state.anchorType = isNavExpandedRef.current ? 'branch' : 'nav-header';
      const restSpot = resolveLogicalAnchorSpot(spots, state);
      if (restSpot) {
        gsap.set(runner, {
          x: restSpot.x,
          y: restSpot.y,
          opacity: 1,
          scale: 1,
          rotation: 0,
        });
        state.pos = { x: restSpot.x, y: restSpot.y };
      }
      gsap.set(wrap, { scaleX: 1, x: 0 });
      setPose('idle', 0);
      state.ready = true;
      state.busy = false;
      startIdleLoop();
    }, runnerRootRef);

    gsapCtxRef.current = ctx;

    return () => {
      mainTlRef.current?.kill();
      mainTlRef.current = null;
      idleTlRef.current?.kill();
      idleTlRef.current = null;
      groupWaitCleanupRef.current?.();
      groupWaitCleanupRef.current = null;
      ctx.revert();
      gsapCtxRef.current = null;
    };
  }, [
    isEntering,
    contentEl,
    menuSession,
    onEntryStart,
    measureCardSpots,
    appendBranchParkour,
    executeCardJump,
    playThemeLookReaction,
    setPose,
    startIdleLoop,
  ]);

  // Keep runner locked to its card-local anchor when the menu content resizes or viewport changes
  useEffect(() => {
    if (isEntering || !contentEl) return undefined;

    const syncCardAnchor = () => {
      const state = animStateRef.current;
      if (state.isEntering || state.busy || !runnerRootRef.current) return;
      const spots = measureCardSpots();
      const spot = resolveLogicalAnchorSpot(spots, state);
      if (!spot) return;
      gsap.set(runnerRootRef.current, { x: spot.x, y: spot.y });
      state.pos = { x: spot.x, y: spot.y };
    };

    const ro = new ResizeObserver(syncCardAnchor);
    ro.observe(contentEl);
    window.addEventListener('resize', syncCardAnchor, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncCardAnchor);
    };
  }, [isEntering, contentEl, measureCardSpots]);

  // Shared group collapse/expand choreographer (section 0: Navigation, section 1: Connect)
  const syncGroupToggle = useCallback(
    (sectionIndex, nowExpanded) => {
      const runner = runnerRootRef.current;
      const wrap = bodyWrapRef.current;
      const state = animStateRef.current;

      // If still in Stage 1 fixed flight and Navigation collapses early, switch to card stage perched
      if (state.isEntering || isEntering || !contentEl) {
        if (sectionIndex === 0) {
          state.anchorType = nowExpanded ? 'branch' : 'nav-header';
        }
        return;
      }

      if (!runner || !wrap) return;
      const spots = measureCardSpots();
      if (!spots) return;

      const headerAnchorType = sectionIndex === 0 ? 'nav-header' : 'connect-header';
      const targetPerch = spots.headers[sectionIndex] ?? spots.navHead;
      const activeSectionOfRunner =
        state.anchorType === 'nav-header'
          ? 0
          : state.anchorType === 'connect-header'
            ? 1
            : spots.items[state.currentKey]?.sectionIndex ?? 0;

      // Only act if the runner is anchored to the toggled section!
      if (activeSectionOfRunner !== sectionIndex) {
        // e.g. Connect collapses while runner sits on Navigation / Home -> stays glued via card-local coords
        return;
      }

      groupWaitCleanupRef.current?.();
      groupWaitCleanupRef.current = null;

      stopIdleLoop();
      mainTlRef.current?.kill();
      mainTlRef.current = null;
      gsap.killTweensOf(runner);
      gsap.killTweensOf(wrap);

      const liveX = Number(gsap.getProperty(runner, 'x')) || state.pos.x || targetPerch.x;
      const liveY = Number(gsap.getProperty(runner, 'y')) || state.pos.y || targetPerch.y;
      gsap.set(runner, { opacity: 1, scale: 1, rotation: 0 });

      if (!nowExpanded) {
        state.anchorType = headerAnchorType;

        if (prefersReducedMotion()) {
          gsap.set(runner, { x: targetPerch.x, y: targetPerch.y, opacity: 1, scale: 1, rotation: 0 });
          gsap.set(wrap, { scaleX: 1, x: 0 });
          setPose('idle', 0);
          state.pos = { x: targetPerch.x, y: targetPerch.y };
          state.busy = false;
          state.ready = true;
          return;
        }

        state.busy = true;
        const connectPerchNow = spots.headers[1] ?? targetPerch;
        // Guard against starting below Connect (over footer) if collapse shrinks early
        const guardedY =
          sectionIndex === 0
            ? clamp(liveY, spots.minY, Math.max(spots.minY, connectPerchNow.y))
            : clamp(liveY, spots.minY, spots.maxY);
        const fromSpot = { x: liveX, y: guardedY };
        gsap.set(runner, { x: fromSpot.x, y: fromSpot.y });

        const dyToTarget = targetPerch.y - fromSpot.y;
        const distToNav = Math.abs(dyToTarget);
        const distToConnect = Math.abs(fromSpot.y - connectPerchNow.y);
        const useSteppingStone =
          sectionIndex === 0 && distToNav >= 24 && distToConnect < distToNav;

        const bodyEl = contentEl.querySelector(`[data-branch-body="${sectionIndex}"]`);
        const collapseSettleSec = clamp(parseTransitionMs(bodyEl) / 1000 + 0.06, 0.16, 0.36);

        runner.dataset.parkourRoute = useSteppingStone ? 'stepping-stone' : 'direct';
        runner.dataset.parkourPhase = useSteppingStone ? 'hop-to-connect' : 'direct-leap';

        const runCollapseParkour = () => {
          const tl = gsap.timeline({
            onComplete: () => {
              const settledPerch =
                measureCardSpots()?.headers[sectionIndex] ?? targetPerch;
              gsap.set(runner, { x: settledPerch.x, y: settledPerch.y, rotation: 0 });
              gsap.set(wrap, { scaleX: 1, x: 0 });
              runner.dataset.parkourPhase = 'idle';
              state.pos = { x: settledPerch.x, y: settledPerch.y };
              state.busy = false;
              state.ready = true;
              if (state.pendingThemeLook) {
                playThemeLookReaction();
              } else {
                startIdleLoop();
              }
            },
          });

          const dist = Math.hypot(targetPerch.x - fromSpot.x, dyToTarget);
          if (dist < 24) {
            runner.dataset.parkourRoute = 'settle';
            runner.dataset.parkourPhase = 'settle';
            gsap.set(wrap, { scaleX: 1, x: 0 });
            tl.add(() => setPose('land', 0.06));
            const proxy = { t: 0 };
            tl.to(proxy, {
              t: 1,
              duration: collapseSettleSec,
              ease: 'power1.out',
              onUpdate: () => {
                const p = measureCardSpots()?.headers[sectionIndex] ?? targetPerch;
                gsap.set(runner, {
                  x: fromSpot.x + (p.x - fromSpot.x) * proxy.t,
                  y: fromSpot.y + (p.y - fromSpot.y) * proxy.t,
                });
              },
            });
          } else if (useSteppingStone) {
            // Case B (Projects / Capabilities / Contact): Hop 1 to "Connect" -> ~105ms rebound -> Hop 2 to "Navigation"
            tl.add(() => setPose('crouch', 0.025));
            tl.to(
              wrap,
              {
                scaleX: connectPerchNow.x < fromSpot.x ? -1 : 1,
                duration: 0.02,
                transformOrigin: '50% 100%',
              },
              0
            );
            addParabolicArc(
              tl,
              runner,
              fromSpot,
              () => measureCardSpots()?.headers[1] ?? connectPerchNow,
              {
                duration: 0.22,
                peakOffset: 18,
                ease: 'power2.out',
                trackEnd: true,
                onStartPose: () => {
                  runner.dataset.parkourPhase = 'hop-to-connect';
                  setPose('air', 0.07);
                },
              }
            );

            // Brief touch-and-go spring crouch directly on top of "Connect" heading
            const reboundProxy = { t: 0 };
            let switchedCrouch = false;
            tl.add(() => {
              runner.dataset.parkourPhase = 'connect-rebound';
              gsap.set(runner, { rotation: 0 });
              gsap.set(wrap, { scaleX: 1, x: 0 });
              setPose('land', 0.05);
            });
            tl.to(reboundProxy, {
              t: 1,
              duration: 0.105,
              ease: 'none',
              onUpdate: () => {
                const c = measureCardSpots()?.headers[1] ?? connectPerchNow;
                gsap.set(runner, { x: c.x, y: c.y });
                if (!switchedCrouch && reboundProxy.t >= 0.48) {
                  switchedCrouch = true;
                  setPose('crouch', 0.05);
                }
              },
            });

            // Hop 2: push off "Connect" heading and vault straight onto "Navigation" heading
            tl.add(() => {
              const latestSpots = measureCardSpots();
              const cNow = latestSpots?.headers[1] ?? connectPerchNow;
              const nNow = latestSpots?.headers[0] ?? targetPerch;
              gsap.set(wrap, {
                scaleX: nNow.x < cNow.x ? -1 : 1,
                transformOrigin: '50% 100%',
              });
            });
            addParabolicArc(
              tl,
              runner,
              () => measureCardSpots()?.headers[1] ?? connectPerchNow,
              () => measureCardSpots()?.headers[0] ?? targetPerch,
              {
                duration: 0.24,
                peakOffset: 12,
                trackEnd: true,
                onStartPose: () => {
                  runner.dataset.parkourPhase = 'hop-to-nav';
                  setPose('air', 0.08);
                },
              }
            );
            tl.add(() => {
              gsap.set(runner, { rotation: 0 });
              gsap.set(wrap, { scaleX: 1, x: 0 });
              setPose('land', 0.07);
            });
            tl.to({}, { duration: 0.08 });
          } else {
            // Case A (Home / About Me, or Connect collapse): immediate direct leap straight onto target heading
            tl.add(() => setPose('crouch', 0.03));
            tl.to(
              wrap,
              {
                scaleX: targetPerch.x < fromSpot.x ? -1 : 1,
                duration: 0.025,
                transformOrigin: '50% 100%',
              },
              0
            );
            addParabolicArc(
              tl,
              runner,
              fromSpot,
              () => measureCardSpots()?.headers[sectionIndex] ?? targetPerch,
              {
                duration: 0.3,
                peakOffset: 14,
                trackEnd: true,
                onStartPose: () => {
                  runner.dataset.parkourPhase = 'direct-leap';
                  setPose('air', 0.08);
                },
              }
            );
            tl.add(() => {
              gsap.set(runner, { rotation: 0 });
              gsap.set(wrap, { scaleX: 1, x: 0 });
              setPose('land', 0.07);
            });
            tl.to({}, { duration: 0.08 });
          }

          mainTlRef.current = tl;
        };

        if (gsapCtxRef.current) {
          gsapCtxRef.current.add(runCollapseParkour);
        } else {
          runCollapseParkour();
        }
        return;
      }

      // Expanding sectionIndex: crouch on group header until expanded layout settles + 2 rAFs, then jump down
      state.anchorType = 'branch';
      state.busy = true;

      const returnKey =
        sectionIndex === 0 ? state.activeNavKey : state.currentKey;
      state.currentKey = returnKey;

      let cancelled = false;
      let rafFollowId = 0;
      let rafPost1 = 0;
      let rafPost2 = 0;
      let settleTimer = 0;
      let settledHandled = false;

      const bodyEl = contentEl.querySelector(`[data-branch-body="${sectionIndex}"]`);
      const expandDurMs = prefersReducedMotion() ? 0 : parseTransitionMs(bodyEl);

      if (expandDurMs > 0) {
        gsap.set(wrap, { scaleX: 1, x: 0 });
        setPose('crouch', 0.14);

        const followHeader = () => {
          if (cancelled) return;
          const p = measureCardSpots()?.headers[sectionIndex];
          if (p) {
            const curX = Number(gsap.getProperty(runner, 'x')) || p.x;
            const curY = Number(gsap.getProperty(runner, 'y')) || p.y;
            const dx = p.x - curX;
            const dy = p.y - curY;
            if (Math.hypot(dx, dy) <= 4) {
              gsap.set(runner, { x: p.x, y: p.y });
            } else {
              gsap.set(runner, { x: curX + dx * 0.34, y: curY + dy * 0.34 });
            }
          }
          rafFollowId = requestAnimationFrame(followHeader);
        };
        rafFollowId = requestAnimationFrame(followHeader);
      }

      const launchDescent = () => {
        if (cancelled) return;
        cancelAnimationFrame(rafFollowId);
        groupWaitCleanupRef.current = null;

        const settledSpots = measureCardSpots();
        const targetSpot =
          settledSpots?.items[returnKey] ??
          settledSpots?.items[state.activeNavKey] ??
          settledSpots?.navHead;
        if (!settledSpots || !targetSpot) {
          state.busy = false;
          state.ready = true;
          return;
        }

        if (prefersReducedMotion()) {
          gsap.set(runner, {
            x: targetSpot.x,
            y: targetSpot.y,
            opacity: 1,
            scale: 1,
            rotation: 0,
          });
          gsap.set(wrap, { scaleX: 1, x: 0 });
          setPose('idle', 0);
          state.pos = { x: targetSpot.x, y: targetSpot.y };
          state.busy = false;
          state.ready = true;
          return;
        }

        const headerSpot = settledSpots.headers[sectionIndex] ?? targetPerch;
        const startSpot = {
          x: Number(gsap.getProperty(runner, 'x')) || headerSpot.x,
          y: Number(gsap.getProperty(runner, 'y')) || headerSpot.y,
          trunkX: headerSpot.trunkX,
          sectionIndex,
          rowIndex: -1,
        };

        const runExpandParkour = () => {
          gsap.set(wrap, { scaleX: 1, x: 0 });
          const tl = gsap.timeline({
            onComplete: () => {
              state.pos = { x: targetSpot.x, y: targetSpot.y };
              state.busy = false;
              state.ready = true;
              if (state.pendingThemeLook) {
                playThemeLookReaction();
              } else {
                startIdleLoop();
              }
            },
          });

          appendBranchParkour(tl, startSpot, targetSpot, false);
          mainTlRef.current = tl;
        };

        if (gsapCtxRef.current) {
          gsapCtxRef.current.add(runExpandParkour);
        } else {
          runExpandParkour();
        }
      };

      const scheduleTwoFrames = () => {
        if (cancelled || settledHandled) return;
        settledHandled = true;
        clearTimeout(settleTimer);
        bodyEl?.removeEventListener('transitionend', onTransitionEnd);
        rafPost1 = requestAnimationFrame(() => {
          if (cancelled) return;
          rafPost2 = requestAnimationFrame(launchDescent);
        });
      };

      const onTransitionEnd = e => {
        if (e.target === bodyEl && e.propertyName === 'grid-template-rows') {
          scheduleTwoFrames();
        }
      };

      groupWaitCleanupRef.current = () => {
        cancelled = true;
        cancelAnimationFrame(rafFollowId);
        cancelAnimationFrame(rafPost1);
        cancelAnimationFrame(rafPost2);
        clearTimeout(settleTimer);
        bodyEl?.removeEventListener('transitionend', onTransitionEnd);
      };

      if (expandDurMs <= 0) {
        scheduleTwoFrames();
      } else {
        bodyEl?.addEventListener('transitionend', onTransitionEnd);
        settleTimer = window.setTimeout(scheduleTwoFrames, expandDurMs + 40);
      }
    },
    [
      appendBranchParkour,
      contentEl,
      isEntering,
      measureCardSpots,
      playThemeLookReaction,
      setPose,
      startIdleLoop,
      stopIdleLoop,
    ]
  );

  // Sync Navigation collapse/expand
  useEffect(() => {
    isNavExpandedRef.current = isNavExpanded;
    if (prevNavExpandedRef.current === isNavExpanded) return;
    prevNavExpandedRef.current = isNavExpanded;
    syncGroupToggle(0, isNavExpanded);
  }, [isNavExpanded, syncGroupToggle]);

  // Sync Connect collapse/expand (does nothing unless anchored to Connect)
  useEffect(() => {
    if (prevConnectExpandedRef.current === isConnectExpanded) return;
    prevConnectExpandedRef.current = isConnectExpanded;
    syncGroupToggle(1, isConnectExpanded);
  }, [isConnectExpanded, syncGroupToggle]);

  // Trigger theme look-up + here-and-there scan when user toggles Lamp while menu is open
  useEffect(() => {
    if (prevThemeRef.current === theme) return;
    prevThemeRef.current = theme;

    if (prefersReducedMotion()) return;
    if (
      animStateRef.current.isEntering ||
      animStateRef.current.busy ||
      !animStateRef.current.ready
    ) {
      animStateRef.current.pendingThemeLook = true;
      return;
    }
    if (gsapCtxRef.current) {
      gsapCtxRef.current.add(() => playThemeLookReaction());
    } else {
      playThemeLookReaction();
    }
  }, [theme, playThemeLookReaction]);

  const bodyStroke = isDark ? '#F5F5F5' : '#111111';
  const bodyFill = isDark ? '#F5F5F5' : '#111111';
  const accentColor = '#FF7425';
  const eyeColor = isDark ? '#111111' : '#FCF5E3';

  const runnerNode = (
    <div
      ref={runnerRootRef}
      data-parkour-runner
      data-coord-space={isEntering ? 'fixed' : 'card'}
      aria-hidden="true"
      className={
        isEntering
          ? 'pointer-events-none fixed top-0 left-0 z-[75] will-change-transform'
          : 'pointer-events-none absolute top-0 left-0 z-30 will-change-transform'
      }
      style={{
        width: '28px',
        height: '31px',
        marginLeft: '-14px',
        marginTop: '-31px',
        opacity: isEntering ? 0 : 1,
      }}
    >
      <div ref={bodyWrapRef} className="h-full w-full">
        <svg
          viewBox="0 0 40 42"
          fill="none"
          className="h-full w-full overflow-visible"
        >
          <g ref={charGroupRef}>
            {/* Left / Back Leg */}
            <g ref={leftThighRef}>
              <line
                x1="19"
                y1="24.5"
                x2="19"
                y2="32"
                stroke={bodyStroke}
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <g ref={leftShinRef}>
                <line
                  x1="19"
                  y1="32"
                  x2="19"
                  y2="39.2"
                  stroke={bodyStroke}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M17.8 39.2h4.2"
                  stroke={accentColor}
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
              </g>
            </g>

            {/* Left / Back Arm */}
            <g ref={leftUpperArmRef}>
              <line
                x1="19"
                y1="15.5"
                x2="19"
                y2="20"
                stroke={bodyStroke}
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <g ref={leftForearmRef}>
                <line
                  x1="19"
                  y1="20"
                  x2="19"
                  y2="24.5"
                  stroke={bodyStroke}
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            </g>

            {/* Torso + Core Accent */}
            <g ref={torsoRef}>
              <line
                x1="20"
                y1="14.5"
                x2="20"
                y2="24.5"
                stroke={bodyStroke}
                strokeWidth="4.4"
                strokeLinecap="round"
              />
              <circle cx="20" cy="18.2" r="1.1" fill={accentColor} />
            </g>

            {/* Head + Signature Orange Headband & Scarf */}
            <g ref={headRef}>
              <g ref={scarfRef}>
                <path
                  d="M16.2 8.2 C12.5 7.4, 9.6 9.4, 7.6 8.3"
                  stroke={accentColor}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </g>
              <circle cx="20" cy="9.4" r="4.1" fill={bodyFill} />
              <rect
                x="15.8"
                y="6.8"
                width="8.4"
                height="1.7"
                rx="0.85"
                fill={accentColor}
              />
              <circle cx="22.1" cy="9.6" r="0.85" fill={eyeColor} />
            </g>

            {/* Right / Front Leg */}
            <g ref={rightThighRef}>
              <line
                x1="21"
                y1="24.5"
                x2="21"
                y2="32"
                stroke={bodyStroke}
                strokeWidth="2.9"
                strokeLinecap="round"
              />
              <g ref={rightShinRef}>
                <line
                  x1="21"
                  y1="32"
                  x2="21"
                  y2="39.2"
                  stroke={bodyStroke}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M19.8 39.2h4.6"
                  stroke={accentColor}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </g>
            </g>

            {/* Right / Front Arm */}
            <g ref={rightUpperArmRef}>
              <line
                x1="21"
                y1="15.5"
                x2="21"
                y2="20"
                stroke={bodyStroke}
                strokeWidth="2.3"
                strokeLinecap="round"
              />
              <g ref={rightForearmRef}>
                <line
                  x1="21"
                  y1="20"
                  x2="21"
                  y2="24.5"
                  stroke={bodyStroke}
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
              </g>
            </g>
          </g>
        </svg>
      </div>
    </div>
  );

  if (isEntering) {
    return runnerNode;
  }

  if (!contentEl) {
    return null;
  }

  return createPortal(runnerNode, contentEl);
});

export default NavParkourRunner;

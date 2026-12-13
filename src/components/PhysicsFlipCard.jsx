import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const SPRING_STIFFNESS = 190;
const SPRING_DAMPING = 18;
const SPRING_MASS = 1.05;
const MAX_SUBSTEP_SEC = 0.008;
const MAX_FRAME_DT_SEC = 0.032;
const PRESS_TILT_DEG = 4.5;
const BASE_IMPULSE_DEG_S = 260;
const LEVER_IMPULSE_DEG_S = 380;
const CORNER_WOBBLE_DEG_S = 145;

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function normalizeRestAngle(deg, isOddSide) {
  const mod = ((deg % 360) + 360) % 360;
  if (!isOddSide) {
    return mod > 180 ? 360 : 0;
  }
  return 180;
}

export default function PhysicsFlipCard({
  isFlipped,
  onFlipChange,
  frontAriaLabel,
  backAriaLabel,
  onKeyDown,
  dataAttributes,
  front,
  back,
}) {
  const [backAxis, setBackAxis] = useState('y');
  const [isAnimating, setIsAnimating] = useState(false);

  const stageRef = useRef(null);
  const bodyRef = useRef(null);

  const physRef = useRef({
    rotX: 0,
    rotY: 0,
    velX: 0,
    velY: 0,
    targetX: 0,
    targetY: 0,
    activeAxis: 'y',
    inFlip: false,
    isFlipped: false,
    pressing: false,
    pressX: 0,
    pressY: 0,
    rafId: 0,
    lastTime: 0,
    running: false,
  });

  const applyTransform = useCallback(() => {
    const body = bodyRef.current;
    if (!body) return;

    const p = physRef.current;
    const totalRotX = p.rotX;
    const totalRotY = p.rotY;
    const activeRot = p.activeAxis === 'x' ? totalRotX : totalRotY;
    const swing = Math.abs(Math.sin((activeRot * Math.PI) / 180));
    const speedNorm = Math.min(1, Math.hypot(p.velX, p.velY) / 900);
    const liftZ = swing * 28 + speedNorm * 4;
    const scale = p.pressing && !p.running ? 0.985 : 1 + swing * 0.02;

    body.style.transform = `translate3d(0, 0, ${liftZ.toFixed(2)}px) rotateX(${totalRotX.toFixed(3)}deg) rotateY(${totalRotY.toFixed(3)}deg) scale(${scale.toFixed(4)})`;
  }, []);

  const stopLoop = useCallback(() => {
    const p = physRef.current;
    if (p.rafId) {
      cancelAnimationFrame(p.rafId);
      p.rafId = 0;
    }
    p.running = false;
  }, []);

  const ensureLoop = useCallback(() => {
    const p = physRef.current;
    if (p.rafId || prefersReducedMotion()) return;

    p.running = true;
    p.lastTime = performance.now();
    setIsAnimating(true);

    const step = now => {
      const state = physRef.current;
      const frameDt = Math.min(
        MAX_FRAME_DT_SEC,
        Math.max(0.001, (now - state.lastTime) / 1000)
      );
      state.lastTime = now;

      const goalX = state.pressing ? state.targetX + state.pressX : state.targetX;
      const goalY = state.pressing ? state.targetY + state.pressY : state.targetY;

      let remaining = frameDt;
      while (remaining > 0) {
        const dt = Math.min(MAX_SUBSTEP_SEC, remaining);
        remaining -= dt;

        const forceX =
          -SPRING_STIFFNESS * (state.rotX - goalX) -
          SPRING_DAMPING * state.velX;
        const forceY =
          -SPRING_STIFFNESS * (state.rotY - goalY) -
          SPRING_DAMPING * state.velY;

        state.velX += (forceX / SPRING_MASS) * dt;
        state.velY += (forceY / SPRING_MASS) * dt;

        state.rotX += state.velX * dt;
        state.rotY += state.velY * dt;
      }

      applyTransform();

      const settled =
        !state.pressing &&
        Math.abs(state.rotX - state.targetX) < 0.08 &&
        Math.abs(state.rotY - state.targetY) < 0.08 &&
        Math.abs(state.velX) < 0.5 &&
        Math.abs(state.velY) < 0.5;

      if (settled) {
        if (!state.isFlipped) {
          state.rotX = 0;
          state.rotY = 0;
          state.targetX = 0;
          state.targetY = 0;
        } else {
          state.rotX = state.targetX;
          state.rotY = state.targetY;
          if (state.activeAxis === 'y') {
            state.rotX = 0;
            state.targetX = 0;
            state.rotY = normalizeRestAngle(state.rotY, true);
            state.targetY = state.rotY;
          } else {
            state.rotY = 0;
            state.targetY = 0;
            state.rotX = normalizeRestAngle(state.rotX, true);
            state.targetX = state.rotX;
          }
        }
        state.velX = 0;
        state.velY = 0;
        state.inFlip = false;
        state.rafId = 0;
        state.running = false;
        applyTransform();
        setIsAnimating(false);
        return;
      }

      state.rafId = requestAnimationFrame(step);
    };

    p.rafId = requestAnimationFrame(step);
  }, [applyTransform]);

  useEffect(() => {
    const body = bodyRef.current;
    const p = physRef.current;

    if (prefersReducedMotion()) {
      stopLoop();
      p.isFlipped = isFlipped;
      p.pressing = false;
      p.velX = 0;
      p.velY = 0;
      p.rotX = 0;
      p.targetX = 0;
      p.rotY = 0;
      p.targetY = 0;
      if (body) body.style.transform = '';
      return;
    }

    p.isFlipped = isFlipped;
    applyTransform();
  }, [isFlipped, applyTransform, stopLoop]);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return undefined;

    const handleChange = () => {
      if (mq.matches) {
        stopLoop();
        const p = physRef.current;
        p.pressing = false;
        p.pressX = 0;
        p.pressY = 0;
        p.velX = 0;
        p.velY = 0;
        setIsAnimating(false);
        if (bodyRef.current) bodyRef.current.style.transform = '';
      }
    };

    mq.addEventListener('change', handleChange);
    return () => {
      mq.removeEventListener('change', handleChange);
    };
  }, [stopLoop]);

  useEffect(() => {
    return () => {
      stopLoop();
    };
  }, [stopLoop]);

  const computeTapOffsets = useCallback((clientX, clientY, hint = null) => {
    if (hint === 'right') return { nx: 0.78, ny: 0 };
    if (hint === 'left') return { nx: -0.78, ny: 0 };
    if (hint === 'top') return { nx: 0, ny: -0.78 };
    if (hint === 'bottom') return { nx: 0, ny: 0.78 };

    const rect = stageRef.current?.getBoundingClientRect();
    if (
      !rect ||
      rect.width <= 0 ||
      rect.height <= 0 ||
      (clientX === 0 && clientY === 0)
    ) {
      return { nx: 0.75, ny: 0 };
    }

    const nx = Math.max(
      -1,
      Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1)
    );
    const ny = Math.max(
      -1,
      Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1)
    );
    return { nx, ny };
  }, []);

  const triggerFlip = useCallback(
    (nextState, eventOrHint = null) => {
      const p = physRef.current;
      const targetFlipped =
        typeof nextState === 'boolean' ? nextState : !p.isFlipped;

      p.pressing = false;
      p.pressX = 0;
      p.pressY = 0;

      if (prefersReducedMotion()) {
        p.inFlip = false;
        p.isFlipped = targetFlipped;
        onFlipChange(targetFlipped);
        return;
      }

      let clientX = 0;
      let clientY = 0;
      let hint = null;

      if (typeof eventOrHint === 'string') {
        hint = eventOrHint;
      } else if (eventOrHint && typeof eventOrHint === 'object') {
        if (eventOrHint.detail === 0) {
          hint = 'right';
        } else {
          clientX = eventOrHint.clientX ?? 0;
          clientY = eventOrHint.clientY ?? 0;
        }
      }

      const { nx, ny } = computeTapOffsets(clientX, clientY, hint);
      const absX = Math.abs(nx);
      const absY = Math.abs(ny);
      const preferredAxis = absX >= absY ? 'y' : 'x';

      // Only treat as mid-flight if an actual 180deg flip is >6deg from target.
      // Pointer-down press-in tilt (pressing = true) never sets inFlip.
      const midFlight =
        p.inFlip &&
        p.running &&
        (Math.abs(p.targetX - p.rotX) > 6 ||
          Math.abs(p.targetY - p.rotY) > 6);

      // Keep active flip axis if interrupted mid-air so flips stay continuous
      const flipAxis = midFlight ? p.activeAxis : preferredAxis;

      // Cross-axis flip from resting Back Face: synchronously swap resting 180deg pose
      // to match the new axis before firing the return impulse so text stays upright.
      if (!midFlight && p.isFlipped && flipAxis !== p.activeAxis) {
        if (flipAxis === 'x') {
          p.rotY = 0;
          p.targetY = 0;
          p.velY = 0;
          p.rotX = 180;
          p.targetX = 180;
        } else {
          p.rotX = 0;
          p.targetX = 0;
          p.velX = 0;
          p.rotY = 180;
          p.targetY = 180;
        }
        p.activeAxis = flipAxis;
        flushSync(() => {
          setBackAxis(flipAxis);
        });
        applyTransform();
      } else if (!midFlight && flipAxis !== p.activeAxis) {
        if (flipAxis === 'x') {
          p.targetY = 0;
          p.velY = 0;
        } else {
          p.targetX = 0;
          p.velX = 0;
        }
        p.activeAxis = flipAxis;
        flushSync(() => {
          setBackAxis(flipAxis);
        });
      }

      if (flipAxis === 'y') {
        const dir = nx < 0 ? -1 : 1;
        const lever = Math.max(0.4, absX);
        p.targetX = 0;
        p.targetY += dir * 180;
        p.velY += dir * (BASE_IMPULSE_DEG_S + lever * LEVER_IMPULSE_DEG_S);
        p.velX += -ny * CORNER_WOBBLE_DEG_S;
      } else {
        const dir = ny < 0 ? 1 : -1;
        const lever = Math.max(0.4, absY);
        const cosX = Math.cos((p.rotX * Math.PI) / 180) >= 0 ? 1 : -1;
        p.targetY = 0;
        p.targetX += dir * 180;
        p.velX += dir * (BASE_IMPULSE_DEG_S + lever * LEVER_IMPULSE_DEG_S);
        p.velY += nx * cosX * CORNER_WOBBLE_DEG_S;
      }

      p.inFlip = true;
      p.isFlipped = targetFlipped;
      onFlipChange(targetFlipped);
      ensureLoop();
    },
    [applyTransform, computeTapOffsets, ensureLoop, onFlipChange]
  );

  const handlePointerDown = useCallback(
    e => {
      if (prefersReducedMotion()) return;
      if (e.button && e.button !== 0) return;
      if (e.target instanceof Element && e.target.closest('a, button')) return;

      const p = physRef.current;
      if (p.inFlip) return;

      const { nx, ny } = computeTapOffsets(e.clientX, e.clientY);
      const cosX = Math.cos((p.rotX * Math.PI) / 180) >= 0 ? 1 : -1;
      p.pressing = true;
      p.pressX = -ny * PRESS_TILT_DEG;
      p.pressY = nx * cosX * PRESS_TILT_DEG;
      ensureLoop();
    },
    [computeTapOffsets, ensureLoop]
  );

  const releasePress = useCallback(() => {
    const p = physRef.current;
    if (!p.pressing) return;
    p.pressing = false;
    p.pressX = 0;
    p.pressY = 0;
    ensureLoop();
  }, [ensureLoop]);

  const handleStageClick = useCallback(
    e => {
      if (!(e.target instanceof Element)) return;
      if (e.target.closest('[data-flip-back]')) {
        triggerFlip(false, 'right');
        return;
      }
      if (e.target.closest('a, button')) return;
      triggerFlip(!physRef.current.isFlipped, e);
    },
    [triggerFlip]
  );

  const handleFaceKeyDown = useCallback(
    (e, currentTarget) => {
      if (e.target !== e.currentTarget) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerFlip(currentTarget, 'right');
        return;
      }
      if (e.key === 'Escape' && isFlipped) {
        e.preventDefault();
        triggerFlip(false, 'right');
        return;
      }
      onKeyDown?.(e);
    },
    [isFlipped, onKeyDown, triggerFlip]
  );

  const backRestTransform =
    backAxis === 'x' ? '[transform:rotateX(180deg)]' : '[transform:rotateY(180deg)]';

  return (
    <div
      ref={stageRef}
      {...dataAttributes}
      data-flipped={isFlipped ? 'true' : 'false'}
      data-flip-axis={backAxis}
      onPointerDown={handlePointerDown}
      onPointerUp={releasePress}
      onPointerLeave={releasePress}
      onPointerCancel={releasePress}
      onClick={handleStageClick}
      className={`relative h-full overflow-visible select-none perspective-[1200px] transition-transform duration-300 ease-out motion-safe:hover:-translate-y-1.5 motion-reduce:transition-none ${
        isAnimating ? 'z-20' : 'z-0'
      }`}
    >
      <div
        ref={bodyRef}
        className="relative h-full w-full overflow-visible [transform-style:preserve-3d] will-change-transform motion-reduce:[transform:none]"
      >
        {/* Front Face */}
        <div
          aria-hidden={isFlipped}
          onKeyDown={e => handleFaceKeyDown(e, true)}
          role="button"
          tabIndex={isFlipped ? -1 : 0}
          aria-pressed={isFlipped}
          aria-label={frontAriaLabel}
          data-cursor="hover"
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          className={`h-full cursor-pointer overflow-visible rounded-[16px] [transform:rotateY(0deg)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FF7425] motion-reduce:[transform:none] ${
            isFlipped
              ? 'pointer-events-none motion-reduce:hidden'
              : 'pointer-events-auto'
          }`}
        >
          {front}
        </div>

        {/* Back Face */}
        <div
          aria-hidden={!isFlipped}
          onKeyDown={e => handleFaceKeyDown(e, false)}
          role="button"
          tabIndex={isFlipped ? 0 : -1}
          aria-label={backAriaLabel}
          data-cursor="hover"
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          className={`absolute inset-0 h-full cursor-pointer overflow-visible rounded-[16px] ${backRestTransform} focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FF7425] motion-reduce:[transform:none] ${
            isFlipped
              ? 'pointer-events-auto'
              : 'pointer-events-none motion-reduce:hidden'
          }`}
        >
          {back}
        </div>
      </div>
    </div>
  );
}

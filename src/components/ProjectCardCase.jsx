import { useId } from 'react';

function PebbledLeatherPanel({
  filterId,
  isDark,
  insetShadow,
  leatherGradient,
  stitchColor,
  className = '',
  children,
}) {
  return (
    <div
      className={`overflow-hidden ${className}`}
      style={{
        background: leatherGradient,
        boxShadow: insetShadow,
      }}
    >
      {/* Procedural full-grain pebbled leather surface via SVG fractalNoise */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{
          opacity: isDark ? 0.34 : 0.42,
          mixBlendMode: 'soft-light',
        }}
      >
        <defs>
          <filter id={filterId} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.82"
              numOctaves="4"
              seed="11"
              result="pebbleNoise"
            />
            <feDiffuseLighting
              in="pebbleNoise"
              lightingColor="#ffffff"
              surfaceScale="1.45"
              diffuseConstant="1.05"
            >
              <feDistantLight azimuth="45" elevation="56" />
            </feDiffuseLighting>
          </filter>
        </defs>
        <rect width="100%" height="100%" filter={`url(#${filterId})`} />
      </svg>

      {/* Subtle micro-pore dot sheen depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.08) 0.75px, transparent 0.75px), radial-gradient(rgba(0,0,0,0.45) 0.75px, transparent 0.75px)',
          backgroundSize: '5px 5px',
          backgroundPosition: '0 0, 2.5px 2.5px',
        }}
      />

      {/* Live tilt-driven dynamic specular leather sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at var(--sheen-x, 38%) var(--sheen-y, 30%), rgba(255, 248, 232, ${
            isDark ? '0.13' : '0.16'
          }) 0%, rgba(255, 248, 232, 0.03) 40%, transparent 72%)`,
        }}
      />

      {/* Debossed perimeter saddle-stitch detail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[6px] rounded-[11px] border border-dashed"
        style={{
          borderColor: stitchColor,
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)',
        }}
      />

      {children}
    </div>
  );
}

export default function ProjectCardCase({
  isDark,
  projectCount = 3,
  isInteractive = false,
  caseRefs,
  pointerHandlers,
}) {
  const uid = useId().replace(/:/g, '');
  const backInnerGrainId = `leather-inner-${uid}`;
  const backOuterGrainId = `leather-back-${uid}`;
  const frontOuterGrainId = `leather-front-${uid}`;

  const {
    anchorRef,
    physicsLayerRef,
    flipGroupRef,
    frontPlateRef,
    backPlateRef,
    bandLeftRef,
    bandRightRef,
    shadowRef,
  } = caseRefs;

  const formattedCount = String(projectCount).padStart(2, '0');

  const palette = isDark
    ? {
        shellGradient:
          'linear-gradient(155deg, #2A2A2E 0%, #232327 52%, #1D1D20 100%)',
        shellEdge: '#141417',
        shellBorder: 'rgba(255, 255, 255, 0.14)',
        innerLining: '#131316',
        leatherGradient:
          'linear-gradient(160deg, #1A1A1E 0%, #151518 55%, #0F0F11 100%)',
        leatherInset:
          'inset 0 2px 7px rgba(0, 0, 0, 0.78), inset 0 -1px 0 rgba(255, 255, 255, 0.06)',
        stitchColor: 'rgba(255, 255, 255, 0.13)',
        strapBase: '#37373D',
        strapSheen:
          'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, transparent 45%, rgba(0,0,0,0.28) 100%)',
        strapBorder: 'rgba(255, 255, 255, 0.12)',
        countBg: '#121215',
        countText: '#F5F5F5',
        countBorder: 'rgba(255, 255, 255, 0.22)',
        spineBg: '#18181C',
        peekCardBg: '#2C2C32',
        peekAccent: '#FF7425',
        shadowBg: 'rgba(0, 0, 0, 0.58)',
        shadowGlowBg: 'rgba(255, 116, 37, 0.12)',
      }
    : {
        shellGradient:
          'linear-gradient(155deg, #E8DFCE 0%, #DFD4BF 52%, #D5C9B4 100%)',
        shellEdge: '#C2B59C',
        shellBorder: '#FAF4E6',
        innerLining: '#3A342F',
        leatherGradient:
          'linear-gradient(160deg, #282420 0%, #221E1B 55%, #1B1816 100%)',
        leatherInset:
          'inset 0 2px 7px rgba(0, 0, 0, 0.65), inset 0 -1px 0 rgba(255, 255, 255, 0.08)',
        stitchColor: 'rgba(252, 245, 227, 0.16)',
        strapBase: '#2F2B27',
        strapSheen:
          'linear-gradient(180deg, rgba(255,255,255,0.14) 0%, transparent 45%, rgba(0,0,0,0.3) 100%)',
        strapBorder: 'rgba(255, 255, 255, 0.14)',
        countBg: '#FCF5E3',
        countText: '#111111',
        countBorder: 'rgba(17, 17, 17, 0.2)',
        spineBg: '#CEC2AB',
        peekCardBg: '#F4EAD2',
        peekAccent: '#FF7425',
        shadowBg: 'rgba(17, 17, 17, 0.24)',
        shadowGlowBg: 'rgba(17, 17, 17, 0.12)',
      };

  return (
    <div
      ref={anchorRef}
      aria-hidden={!isInteractive}
      className="relative flex h-[228px] w-[268px] shrink-0 items-center justify-center select-none [transform-style:preserve-3d] sm:h-[234px] sm:w-[278px]"
    >
      {/* Dynamic floor shadow driven cleanly alongside float & drag physics */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-7 left-1/2 h-9 w-[214px] -translate-x-1/2 rounded-full blur-xl"
        style={{
          background: `radial-gradient(closest-side, ${palette.shadowBg}, ${palette.shadowGlowBg}, transparent)`,
        }}
      />

      {/* Dedicated Inner Physics Layer (separates float/hover/press/drag from GSAP anchor & flip) */}
      <div
        ref={physicsLayerRef}
        data-card-case-physics=""
        data-cursor={isInteractive ? 'hover' : undefined}
        {...(isInteractive ? pointerHandlers : {})}
        className={`relative h-[216px] w-[264px] [transform-style:preserve-3d] sm:h-[222px] sm:w-[274px] ${
          isInteractive
            ? 'pointer-events-auto cursor-grab touch-none select-none active:cursor-grabbing'
            : 'pointer-events-none'
        }`}
      >
        {/* Full 3D Case Assembly (GSAP 180-deg tumble target) */}
        <div
          ref={flipGroupRef}
          className="relative h-full w-full [transform-style:preserve-3d]"
        >
          {/* Bottom Anodized Hinge Spine */}
          <div
            className="pointer-events-none absolute right-5 bottom-0 left-5 h-3 origin-bottom rounded-full"
            style={{
              backgroundColor: palette.spineBg,
              transform: 'rotateX(90deg) translateZ(0px)',
              boxShadow: `0 0 0 1px ${palette.shellBorder}`,
            }}
          />

          {/* Dynamic Side Elastic Retention Wings spanning open V sides */}
          <div
            ref={bandLeftRef}
            className="case-elastic-weave pointer-events-none absolute top-[20px] left-[2px] h-[24px] rounded-[2px]"
            style={{
              width: '14px',
              transformOrigin: 'left center',
              backgroundColor: palette.strapBase,
              borderTop: `1px solid ${palette.strapBorder}`,
              borderBottom: `1px solid ${palette.strapBorder}`,
              transform: 'translateZ(7px) rotateY(90deg)',
            }}
          />
          <div
            ref={bandRightRef}
            className="case-elastic-weave pointer-events-none absolute top-[20px] right-[2px] h-[24px] rounded-[2px]"
            style={{
              width: '14px',
              transformOrigin: 'right center',
              backgroundColor: palette.strapBase,
              borderTop: `1px solid ${palette.strapBorder}`,
              borderBottom: `1px solid ${palette.strapBorder}`,
              transform: 'translateZ(7px) rotateY(-90deg)',
            }}
          />

          {/* ================= BACK SHELL PLATE (hinges at bottom) ================= */}
          <div
            ref={backPlateRef}
            className="absolute inset-0 origin-bottom [transform-style:preserve-3d]"
            style={{ transform: 'translateZ(-10px)' }}
          >
            {/* Inner Lining (faces viewer inside V-pocket when opened) */}
            <div
              className="case-brushed-metal absolute inset-0 rounded-[24px] [backface-visibility:hidden]"
              style={{
                background: palette.shellGradient,
                border: `1px solid ${palette.shellBorder}`,
                transform: 'translateZ(2px)',
              }}
            >
              <PebbledLeatherPanel
                filterId={backInnerGrainId}
                isDark={isDark}
                leatherGradient={palette.leatherGradient}
                insetShadow={palette.leatherInset}
                stitchColor={palette.stitchColor}
                className="absolute inset-2.5 rounded-[16px]"
              />
            </div>

            {/* Rear Machined Edge Depth Layer */}
            <div
              className="absolute inset-0 rounded-[24px]"
              style={{
                backgroundColor: palette.shellEdge,
                transform: 'translateZ(-2px)',
              }}
            />

            {/* Outer Back Face (upright when whole case is flipped 180° at arrival) */}
            <div
              className="case-brushed-metal absolute inset-0 rounded-[24px] [backface-visibility:hidden]"
              style={{
                background: palette.shellGradient,
                border: `1px solid ${palette.shellBorder}`,
                boxShadow:
                  '0 22px 45px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.22)',
                transform: 'rotateX(180deg) translateZ(4px)',
              }}
            >
              {/* Subtle card stack tab peeking beneath closed lower strap */}
              <div
                className="absolute right-8 bottom-[24px] left-8 h-5 rounded-b-lg"
                style={{
                  backgroundColor: palette.peekCardBg,
                  border: `1px solid ${palette.shellBorder}`,
                }}
              >
                <span
                  className="absolute top-1.5 right-3 h-1.5 w-6 rounded-full opacity-85"
                  style={{ backgroundColor: palette.peekAccent }}
                />
              </div>

              {/* Recessed Full-Grain Pebbled Leather Back Panel */}
              <PebbledLeatherPanel
                filterId={backOuterGrainId}
                isDark={isDark}
                leatherGradient={palette.leatherGradient}
                insetShadow={palette.leatherInset}
                stitchColor={palette.stitchColor}
                className="absolute inset-x-3 top-2.5 bottom-[54px] rounded-[16px]"
              />

              {/* Soft contact shadow cast onto frame under elastic band */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-2 bottom-[17px] left-2 h-2 rounded-full blur-[3px]"
                style={{ backgroundColor: 'rgba(0,0,0,0.38)' }}
              />

              {/* Woven Lower Elastic Retention Strap */}
              <div
                className="case-elastic-weave absolute -inset-x-[2px] bottom-[22px] h-[24px] overflow-hidden rounded-[4px]"
                style={{
                  backgroundColor: palette.strapBase,
                  borderTop: `1px solid ${palette.strapBorder}`,
                  borderBottom: `1px solid rgba(0,0,0,0.45)`,
                  boxShadow:
                    '0 4px 10px rgba(0,0,0,0.34), inset 0 1px 0 rgba(255,255,255,0.12)',
                }}
              >
                <div
                  className="h-full w-full"
                  style={{ background: palette.strapSheen }}
                />
              </div>
            </div>
          </div>

          {/* ================= FRONT SHELL PLATE (hinges forward at bottom) ================= */}
          <div
            ref={frontPlateRef}
            className="absolute inset-0 origin-bottom [transform-style:preserve-3d]"
            style={{ transform: 'translateZ(14px)' }}
          >
            {/* Inner Suede Lining (backs front plate inside the V) */}
            <div
              className="absolute inset-0 rounded-[24px] [backface-visibility:hidden]"
              style={{
                backgroundColor: palette.innerLining,
                border: `1px solid ${palette.shellBorder}`,
                transform: 'rotateY(180deg) translateZ(3px)',
              }}
            />

            {/* Front Machined Edge Depth Layer */}
            <div
              className="absolute inset-0 rounded-[24px]"
              style={{
                backgroundColor: palette.shellEdge,
                transform: 'translateZ(-2px)',
              }}
            />

            {/* Outer Front Face (visible after 180° flip & during open/parked state) */}
            <div
              className="case-brushed-metal absolute inset-0 rounded-[24px] [backface-visibility:hidden]"
              style={{
                background: palette.shellGradient,
                border: `1px solid ${palette.shellBorder}`,
                boxShadow:
                  '0 22px 45px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.22)',
                transform: 'translateZ(3px)',
              }}
            >
              {/* Contact shadow cast onto leather beneath upper elastic strap */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[39px] right-2 left-2 z-10 h-2.5 rounded-full blur-[3px]"
                style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
              />

              {/* Upper Woven Elastic Strap across top quarter */}
              <div
                className="case-elastic-weave absolute -inset-x-[2px] top-[20px] z-20 h-[24px] overflow-hidden rounded-[4px]"
                style={{
                  backgroundColor: palette.strapBase,
                  borderTop: `1px solid ${palette.strapBorder}`,
                  borderBottom: `1px solid rgba(0,0,0,0.48)`,
                  boxShadow:
                    '0 4px 10px rgba(0,0,0,0.34), inset 0 1px 0 rgba(255,255,255,0.12)',
                }}
              >
                <div
                  className="h-full w-full"
                  style={{ background: palette.strapSheen }}
                />
              </div>

              {/* Recessed Full-Grain Pebbled Leather Front Panel */}
              <PebbledLeatherPanel
                filterId={frontOuterGrainId}
                isDark={isDark}
                leatherGradient={palette.leatherGradient}
                insetShadow={palette.leatherInset}
                stitchColor={palette.stitchColor}
                className="absolute inset-x-3 top-[50px] bottom-2.5 rounded-[16px]"
              >
                {/* Bottom-Left Embossed AK Medallion & Project Count Pill */}
                <div className="relative z-10 flex h-full items-end p-3">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="font-display flex h-7 w-7 items-center justify-center rounded-full bg-[#FF7425] text-[10px] font-extrabold tracking-tight text-black"
                      style={{
                        boxShadow:
                          '0 2px 5px rgba(0,0,0,0.58), inset 0 1px 1px rgba(255,255,255,0.48)',
                      }}
                    >
                      AK
                    </span>
                    <span
                      className="flex h-7 items-center justify-center rounded-full px-2.5 font-mono text-[10px] font-bold tracking-wider"
                      style={{
                        backgroundColor: palette.countBg,
                        color: palette.countText,
                        border: `1px solid ${palette.countBorder}`,
                        boxShadow:
                          '0 2px 5px rgba(0,0,0,0.46), inset 0 1px 0 rgba(255,255,255,0.2)',
                      }}
                    >
                      {formattedCount}
                    </span>
                  </div>
                </div>
              </PebbledLeatherPanel>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

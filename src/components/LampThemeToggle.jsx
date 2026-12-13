import { useId } from 'react';

export default function LampThemeToggle({ isDark }) {
  const coneGradientId = useId();
  const silhouette = isDark ? '#EDEDED' : '#111111';
  const shadeFill = isDark ? '#F2F2F2' : '#111111';
  const innerShadeOff = isDark ? '#2A2A2A' : '#E8DFC8';

  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="pointer-events-none h-7 w-7 overflow-visible transition-[filter] duration-300 sm:h-[30px] sm:w-[30px]"
      style={{
        filter: isDark
          ? 'drop-shadow(0 2px 6px rgba(255, 116, 37, 0.35))'
          : 'none',
      }}
    >
      <defs>
        <linearGradient id={coneGradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF7425" stopOpacity="0.38" />
          <stop offset="48%" stopColor="#FF7425" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#FF7425" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Static articulated body: tiered base, lower double-rod arm, elbow, upper arm */}
      <g className="lamp-body" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Tiered base */}
        <rect
          x="7"
          y="39"
          width="16"
          height="3.2"
          rx="1.6"
          fill={silhouette}
        />
        <path d="M9.5 39a5.5 5.5 0 0 1 11 0Z" fill={silhouette} />

        {/* Short vertical stem + lower hinge */}
        <line
          x1="15"
          y1="34"
          x2="15"
          y2="30"
          stroke={silhouette}
          strokeWidth="1.9"
        />
        <circle cx="15" cy="29.4" r="2.1" fill={silhouette} />

        {/* Slim double-rod lower arm */}
        <line
          x1="14.1"
          y1="28.9"
          x2="8.2"
          y2="17.3"
          stroke={silhouette}
          strokeWidth="1.35"
        />
        <line
          x1="16"
          y1="28.1"
          x2="10.1"
          y2="16.5"
          stroke={silhouette}
          strokeWidth="1.35"
        />

        {/* Elbow joint */}
        <circle cx="9.1" cy="16.8" r="2.2" fill={silhouette} />

        {/* Upper arm leading to neck pivot */}
        <line
          x1="11"
          y1="16.1"
          x2="25.5"
          y2="11.2"
          stroke={silhouette}
          strokeWidth="1.85"
        />
        <circle cx="25.5" cy="11.2" r="2" fill={silhouette} />
      </g>

      {/* Pivoting head group anchored at exact neck hinge (25.5, 11.2) */}
      <g className="lamp-head motion-reduce:animate-none">
        <g transform="translate(29.8 17.8) rotate(-32)">
          {/* Downward orange light cone (ON in Dark Mode only) */}
          <polygon
            points="-7.2,0.4 7.2,0.4 13.8,21 -13.8,21"
            fill={`url(#${coneGradientId})`}
            className={`pointer-events-none transition-opacity duration-300 ${
              isDark ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Neck cap */}
          <rect
            x="-2.2"
            y="-9.2"
            width="4.4"
            height="2.5"
            rx="1"
            fill={shadeFill}
          />

          {/* Dome lampshade */}
          <path
            d="M-7.6 0 C-7.2 -5.9 -3.6 -7.4 0 -7.4 C3.6 -7.4 7.2 -5.9 7.6 0 Z"
            fill={shadeFill}
          />

          {/* Shade opening ellipse (OFF silhouette vs ON warm orange glow) */}
          <ellipse
            cx="0"
            cy="0.1"
            rx="7.3"
            ry="2.1"
            fill={innerShadeOff}
            stroke={silhouette}
            strokeWidth="0.9"
          />
          <ellipse
            cx="0"
            cy="0.1"
            rx="6.6"
            ry="1.7"
            fill="#FF7425"
            className={`pointer-events-none transition-opacity duration-300 ${
              isDark ? 'opacity-95' : 'opacity-0'
            }`}
          />
        </g>
      </g>
    </svg>
  );
}

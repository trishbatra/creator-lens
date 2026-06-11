'use client';

/* Hand-drawn SVG accents. Sizing comes from className (height/width
   utilities), color defaults to brand tokens but is overridable. */

export const Starburst = ({ className = '', style = {}, color = 'var(--accent-2)' }) => (
  <svg viewBox="0 0 48 48" className={className} style={style} fill="none" aria-hidden="true">
    <path
      d="M24 1 L27.6 18.2 L45 24 L27.6 29.8 L24 47 L20.4 29.8 L3 24 L20.4 18.2 Z"
      fill={color}
    />
    <circle cx="40" cy="9" r="2.4" fill={color} opacity="0.7" />
    <circle cx="7" cy="40" r="1.8" fill={color} opacity="0.5" />
  </svg>
);

export const Squiggle = ({ className = '', style = {}, color = 'var(--accent)' }) => (
  <svg viewBox="0 0 120 20" className={className} style={style} fill="none" aria-hidden="true">
    <path
      d="M3 12 Q13 3 23 12 T43 12 T63 12 T83 12 T103 12 T118 10"
      stroke={color}
      strokeWidth="3"
      strokeLinecap="round"
      className="draw-loop"
      style={{ '--dash': 170 }}
    />
  </svg>
);

export const ScribbleUnderline = ({ className = '', style = {}, color = 'var(--accent)' }) => (
  <svg
    viewBox="0 0 220 14"
    preserveAspectRatio="none"
    className={className}
    style={style}
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M3 9 C40 4 80 4 118 7 C150 9 185 9 217 5 M8 12 C60 8 130 8 200 10"
      stroke={color}
      strokeWidth="3"
      strokeLinecap="round"
      className="draw-once"
      style={{ '--dash': 480 }}
    />
  </svg>
);

export const ArrowDoodle = ({ className = '', style = {}, color = 'var(--accent-2)' }) => (
  <svg viewBox="0 0 80 60" className={className} style={style} fill="none" aria-hidden="true">
    <path
      d="M6 52 C18 48 44 42 58 22 C62 16 65 12 68 7"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      className="draw-once"
      style={{ '--dash': 120 }}
    />
    <path
      d="M58 6 L69 6 L66 17"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="draw-once"
      style={{ '--dash': 40 }}
    />
  </svg>
);

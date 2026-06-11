'use client';

/* Bouncing audio bars — colored via currentColor, sized via style.height. */
const Equalizer = ({ bars = 5, className = '', style = {} }) => (
  <span className={`eq-bars ${className}`} style={style} aria-hidden="true">
    {Array.from({ length: bars }).map((_, i) => (
      <i
        key={i}
        style={{
          animationDelay: `${(i * 0.13).toFixed(2)}s`,
          animationDuration: `${(0.85 + (i % 3) * 0.2).toFixed(2)}s`,
        }}
      />
    ))}
  </span>
);

export default Equalizer;

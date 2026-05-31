'use client';

import React from 'react';

const cn = (...classes) => classes.filter(Boolean).join(' ');

const ToggleGroup = ({ label, icon: IconComponent, options, value, onChange }) => (
  <div>
    {label && (
      <p
        className="mb-3 flex items-center gap-2 font-mono uppercase tracking-[0.18em]"
        style={{ fontSize: '10px', color: 'var(--text-3)' }}
      >
        {IconComponent &&
          React.createElement(IconComponent, {
            style: { width: '12px', height: '12px', color: 'var(--text-3)' },
          })}
        {label}
      </p>
    )}
    <div className="flex flex-wrap gap-2">
      {options.map(option => (
        <button
          key={option}
          onClick={() => onChange(option)}
          className="relative px-4 py-2 text-sm font-mono font-semibold transition-all duration-200"
          style={{
            color: value === option ? 'var(--text-1)' : 'var(--text-3)',
            borderBottom: value === option
              ? '2px solid var(--accent)'
              : '2px solid transparent',
            background: 'transparent',
            letterSpacing: '0.02em',
          }}
          onMouseEnter={e => {
            if (value !== option) {
              e.currentTarget.style.color = 'var(--text-2)';
            }
          }}
          onMouseLeave={e => {
            if (value !== option) {
              e.currentTarget.style.color = 'var(--text-3)';
            }
          }}
        >
          {option}
        </button>
      ))}
    </div>
  </div>
);

export default ToggleGroup;

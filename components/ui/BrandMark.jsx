'use client';

const cn = (...classes) => classes.filter(Boolean).join(' ');

const BrandMark = ({ compact = false, inverse = false }) => (
  <div className={cn('flex items-center select-none', compact ? 'gap-2' : 'gap-2.5')}>
    {/* Monogram square */}
    <div
      className={cn(
        'flex items-center justify-center rounded-lg flex-shrink-0',
        'bg-[var(--accent)] shadow-[0_0_16px_rgba(255,51,51,0.45)]',
        compact ? 'h-8 w-8' : 'h-9 w-9',
      )}
    >
      <span
        className="font-display text-white leading-none tracking-wide"
        style={{ fontSize: compact ? '13px' : '15px' }}
      >
        CL
      </span>
    </div>

    {/* Wordmark */}
    <div className="flex flex-col leading-none">
      <span
        className={cn(
          'font-mono font-bold tracking-tight text-[var(--text-1)] leading-none',
          compact ? 'text-[14px]' : 'text-[15px]',
        )}
      >
        Creator<span style={{ color: 'var(--accent)' }}>Lens</span>
      </span>
      {!compact && (
        <span
          className="mt-1 font-mono uppercase tracking-[0.2em]"
          style={{ fontSize: '9px', color: 'var(--text-3)' }}
        >
          Creator OS
        </span>
      )}
    </div>
  </div>
);

export default BrandMark;

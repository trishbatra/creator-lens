'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

const cn = (...classes) => classes.filter(Boolean).join(' ');

const ChecklistItem = ({ text }) => {
  const [done, setDone] = useState(false);
  return (
    <motion.button
      layout
      onClick={() => setDone(d => !d)}
      className={cn(
        'flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition',
        done
          ? 'border-yellow-500/20 bg-yellow-500/5'
          : 'border-[var(--border)] bg-[var(--fill-1)] hover:bg-[var(--fill-2)]',
      )}
    >
      <div
        className={cn(
          'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition',
          done ? 'border-yellow-400 bg-yellow-400' : 'border-[var(--text-4)]',
        )}
      >
        {done && <Check className="h-3 w-3 text-white" />}
      </div>
      <p
        className={cn(
          'text-sm font-bold leading-6 transition',
          done ? 'text-[var(--text-3)] line-through' : 'text-[var(--text-2)]',
        )}
      >
        {text}
      </p>
    </motion.button>
  );
};

export default ChecklistItem;

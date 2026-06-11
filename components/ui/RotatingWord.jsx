'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/* Kinetic word flip. All words are stacked invisibly in the same grid
   cell so the container always reserves the widest word's width —
   no layout shift, no scroll jumping (transform-only animation). */
const RotatingWord = ({ words, interval = 2400, className = '', style = {} }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex(i => (i + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [words.length, interval]);

  return (
    <span
      className={`relative inline-grid overflow-hidden align-bottom ${className}`}
      style={style}
    >
      {words.map(word => (
        <span key={word} className="invisible col-start-1 row-start-1 whitespace-nowrap" aria-hidden="true">
          {word}
        </span>
      ))}
      <AnimatePresence initial={false}>
        <motion.span
          key={words[index]}
          initial={{ y: '105%', rotate: 5, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: '-105%', rotate: -5, opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="col-start-1 row-start-1 whitespace-nowrap"
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

export default RotatingWord;

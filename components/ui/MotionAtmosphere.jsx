'use client';

import { motion, useScroll, useTransform } from 'framer-motion';

const MotionAtmosphere = ({ intensity = 'default' }) => {
  const { scrollYProgress } = useScroll();
  const ySlow = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const yFast = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 18]);
  const dense = intensity === 'dense';

  return (
    <div className="motion-atmosphere" aria-hidden="true">
      <motion.div
        className="motion-mesh motion-mesh-red"
        style={{ y: ySlow, rotate }}
        animate={{ scale: [1, 1.08, 1], opacity: dense ? [0.36, 0.54, 0.36] : [0.26, 0.42, 0.26] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="motion-mesh motion-mesh-lime"
        style={{ y: yFast }}
        animate={{ x: [0, 28, 0], opacity: [0.12, 0.24, 0.12] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="motion-mesh motion-mesh-violet"
        style={{ y: ySlow }}
        animate={{ x: [0, -24, 0], scale: [1, 0.94, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="motion-grid" />
      <div className="motion-scanline" />
    </div>
  );
};

export default MotionAtmosphere;

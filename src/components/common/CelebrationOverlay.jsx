import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const PARTICLES = [
  { x: -110, y: -70, color: '#3b82f6', size: 8, delay: 0 },
  { x: -75, y: -115, color: '#10b981', size: 10, delay: 0.03 },
  { x: -20, y: -130, color: '#f59e0b', size: 7, delay: 0.05 },
  { x: 35, y: -125, color: '#ec4899', size: 9, delay: 0.02 },
  { x: 90, y: -95, color: '#8b5cf6', size: 8, delay: 0.06 },
  { x: 120, y: -45, color: '#14b8a6', size: 7, delay: 0.04 },
  { x: -95, y: 20, color: '#ec4899', size: 6, delay: 0.05 },
  { x: 98, y: 25, color: '#3b82f6', size: 7, delay: 0.03 },
];

export function CelebrationOverlay({ trigger }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!trigger) return;
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 1150);
    return () => clearTimeout(timer);
  }, [trigger]);

  return (
    <AnimatePresence>
      {visible && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 120,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <motion.div
            initial={{ scale: 0.6, opacity: 0.7 }}
            animate={{ scale: 1.5, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            style={{
              width: 110,
              height: 110,
              borderRadius: '50%',
              border: '2px solid rgba(16, 185, 129, 0.45)',
              boxShadow: '0 0 36px rgba(16, 185, 129, 0.28)',
              position: 'absolute',
            }}
          />
          {PARTICLES.map((p, idx) => (
            <motion.span
              key={idx}
              initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
              animate={{ x: p.x, y: p.y, scale: 1.1, opacity: 0 }}
              transition={{ duration: 0.9, delay: p.delay, ease: [0.22, 1, 0.36, 1] }}
              style={{
                position: 'absolute',
                width: p.size,
                height: p.size,
                borderRadius: '50%',
                background: p.color,
                boxShadow: `0 0 10px ${p.color}`,
              }}
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}


import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

const SCRIBBLE_PATHS = {
  marker: [
    'M 2 15.5 C 48 11.2, 112 18.4, 168 13.8 C 216 10.1, 258 16.5, 298 12.6',
  ],
  pen: [
    'M 1 16.2 Q 72 13.5, 145 14.8 T 297 11.5',
  ],
  double: [
    'M 2 14.8 C 65 11.5, 145 17.2, 225 13.4 C 258 11.8, 282 14.2, 298 12.8',
    'M 294 17.5 C 232 14.8, 152 19.6, 84 16.2 C 42 14.4, 18 17.8, 4 16.5',
  ],
  brush: [
    'M 2 17.5 C 52 9.5, 134 20.5, 206 12.5 C 248 8.5, 278 15.2, 298 10.8',
  ],
};

export function ScribbleTitle({
  title,
  completed,
  className = '',
  style = {},
  as: Tag = 'span',
  seed = 0,
}) {
  const { themeConfig } = useTheme();
  const comp = themeConfig.completion || {};
  const scribbleEnabled = comp.scribbleEnabled !== false;
  const scribbleStyle = comp.scribbleStyle || 'marker';
  const scribbleColor = comp.scribbleColor || '#ef4444';
  const scribbleThickness = Number(comp.scribbleThickness) || 2.8;
  const noMotion = themeConfig.effects?.motionIntensity === 'none';

  const paths = useMemo(() => {
    return SCRIBBLE_PATHS[scribbleStyle] || SCRIBBLE_PATHS.marker;
  }, [scribbleStyle]);

  // Slight deterministic tilt variation per item for organic handwritten look
  const tiltDeg = useMemo(() => {
    const offsets = [-0.6, 0.35, -0.25, 0.55, -0.4];
    return offsets[Math.abs(seed) % offsets.length];
  }, [seed]);

  return (
    <Tag
      className={className}
      style={{
        position: 'relative',
        display: 'inline-block',
        maxWidth: '100%',
        color: completed ? 'var(--text-muted)' : 'var(--text-primary)',
        opacity: completed ? 0.82 : 1,
        transition: 'color 0.28s ease, opacity 0.28s ease',
        ...style,
      }}
    >
      <span style={{ position: 'relative', zIndex: 1 }}>{title}</span>

      {scribbleEnabled && (
        <svg
          viewBox="0 0 300 28"
          preserveAspectRatio="none"
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: '-2px',
            right: '-2px',
            top: '50%',
            width: 'calc(100% + 4px)',
            height: '24px',
            transform: `translateY(-50%) rotate(${tiltDeg}deg)`,
            pointerEvents: 'none',
            zIndex: 2,
            overflow: 'visible',
          }}
        >
          {paths.map((d, idx) => (
            <motion.path
              key={`${scribbleStyle}-${idx}`}
              d={d}
              fill="none"
              stroke={scribbleColor}
              strokeWidth={idx === 1 ? Math.max(1.5, scribbleThickness * 0.72) : scribbleThickness}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              opacity={scribbleStyle === 'brush' ? 0.85 : 0.92}
              initial={false}
              animate={{
                pathLength: completed ? 1 : 0,
                opacity: completed ? (scribbleStyle === 'brush' ? 0.85 : 0.92) : 0,
              }}
              transition={
                noMotion
                  ? { duration: 0.01 }
                  : {
                      pathLength: {
                        duration: idx === 1 ? 0.34 : 0.44,
                        delay: completed ? idx * 0.16 : 0,
                        ease: [0.22, 1, 0.36, 1],
                      },
                      opacity: { duration: 0.18, delay: completed ? idx * 0.14 : 0 },
                    }
              }
            />
          ))}
        </svg>
      )}
    </Tag>
  );
}


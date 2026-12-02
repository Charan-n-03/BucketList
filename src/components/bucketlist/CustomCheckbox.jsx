import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export function CustomCheckbox({ checked, onChange, label = 'Toggle completion' }) {
  const { themeConfig } = useTheme();
  const comp = themeConfig.completion || {};
  const styleType = comp.checkboxStyle || 'circular';
  const color = comp.checkboxColor || '#10b981';

  const isCircle = styleType === 'circular' || styleType === 'animated';
  const isMinimal = styleType === 'minimal';

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onChange?.();
      }}
      style={{
        width: 24,
        height: 24,
        minWidth: 24,
        borderRadius: isCircle ? '50%' : isMinimal ? '7px' : '6px',
        border: isMinimal
          ? checked
            ? `1.5px solid ${color}`
            : '1.5px solid transparent'
          : `2px solid ${checked ? color : 'rgba(var(--border-subtle-rgb), 0.28)'}`,
        background: checked
          ? isMinimal
            ? 'transparent'
            : color
          : isMinimal
          ? 'rgba(var(--border-subtle-rgb), 0.06)'
          : 'rgba(var(--surface-rgb), 0.5)',
        display: 'grid',
        placeItems: 'center',
        cursor: 'pointer',
        padding: 0,
        transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
        boxShadow: checked && !isMinimal ? `0 4px 12px -2px ${color}66` : 'none',
      }}
    >
      {styleType === 'animated' ? (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <motion.path
            d="M3.2 8.4 L6.5 11.6 L12.8 4.6"
            stroke="#ffffff"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
            transition={{ duration: 0.24, ease: 'easeOut' }}
          />
        </svg>
      ) : (
        <motion.span
          initial={false}
          animate={{ scale: checked ? 1 : 0.4, opacity: checked ? 1 : 0 }}
          transition={{ duration: 0.16 }}
          style={{ display: 'grid', placeItems: 'center' }}
        >
          <Check size={14} strokeWidth={2.6} color={isMinimal ? color : '#ffffff'} />
        </motion.span>
      )}
    </button>
  );
}


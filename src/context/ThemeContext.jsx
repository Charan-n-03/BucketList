import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_THEME_CONFIG } from '../utils/constants';
import { hexToRgba } from '../utils/helpers';

const ThemeContext = createContext(null);

function hexToRgbTuple(hex) {
  if (!hex || typeof hex !== 'string') return '255, 255, 255';
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((c) => c + c)
      .join('');
  }
  if (clean.length !== 6) return '255, 255, 255';
  const num = parseInt(clean, 16);
  return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
}

export function ThemeProvider({ themeConfig, onUpdateTheme, children }) {
  const [systemDark, setSystemDark] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return true;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedTheme = useMemo(() => {
    if (themeConfig.mode === 'system') return systemDark ? 'dark' : 'light';
    return themeConfig.mode;
  }, [themeConfig.mode, systemDark]);

  useEffect(() => {
    const root = document.documentElement;
    const isDark = resolvedTheme === 'dark';
    const accent = themeConfig.customColors?.accentColor || (isDark ? '#868686' : '#3b82f6');

    if (themeConfig.mode === 'custom') {
      root.setAttribute('data-theme', 'custom');
      const c = themeConfig.customColors;
      root.style.setProperty('--bg-primary', c.bgPrimary);
      root.style.setProperty('--bg-secondary', c.bgSecondary);
      root.style.setProperty('--theme-global-accentA', c.accentColor);
      root.style.setProperty('--accent-color', c.accentColor);
      root.style.setProperty('--accent-soft', hexToRgba(c.accentColor, 0.18));
      root.style.setProperty('--text-primary', c.textPrimary);
      root.style.setProperty('--text-secondary', c.textSecondary);
      root.style.setProperty('--text-muted', hexToRgba(c.textSecondary, 0.78));
      root.style.setProperty('--border-rgb', hexToRgbTuple(c.borderColor));
      root.style.setProperty('--surface-rgb', hexToRgbTuple(c.bgSecondary));
      root.style.setProperty('--border-subtle-rgb', hexToRgbTuple(c.textPrimary));
    } else {
      root.setAttribute('data-theme', isDark ? 'dark' : 'light');
      ['--bg-primary', '--bg-secondary', '--text-primary', '--text-secondary', '--text-muted', '--border-rgb', '--surface-rgb', '--border-subtle-rgb'].forEach(
        (prop) => root.style.removeProperty(prop)
      );
      if (isDark && themeConfig.customColors?.bgPrimary === '#000000') {
        root.style.setProperty('--bg-primary', '#000000');
        root.style.setProperty('--surface-rgb', '10, 10, 10');
      }
      root.style.setProperty('--theme-global-accentA', accent);
      root.style.setProperty('--accent-color', accent);
      root.style.setProperty('--accent-soft', hexToRgba(accent, 0.18));
    }

    const g = themeConfig.glass;
    root.style.setProperty('--glass-bg-opacity', String(g.bgOpacity));
    root.style.setProperty('--glass-surface-opacity', String(g.surfaceTransparency));
    root.style.setProperty('--glass-blur', `${g.blurIntensity}px`);
    root.style.setProperty('--glass-brightness', String(g.glassBrightness));
    root.style.setProperty('--glass-border-opacity', String(g.borderOpacity));
    root.style.setProperty('--shadow-intensity', String(g.shadowIntensity));

    const l = themeConfig.layout;
    root.style.setProperty('--radius-base', `${l.borderRadius}px`);
    root.style.setProperty('--spacing-base', `${l.spacing}px`);

    const t = themeConfig.typography;
    root.style.setProperty('--font-family', t.fontFamily);
    root.style.setProperty('--font-size-base', `${t.fontSize}px`);
    root.style.setProperty('--font-weight-base', String(t.fontWeight));
    root.style.setProperty('--line-height-base', String(t.lineHeight));
    root.style.setProperty('--letter-spacing-base', `${t.letterSpacing}em`);

    const b = themeConfig.buttons;
    const btnRadius = b.shape === 'pill' ? '9999px' : b.shape === 'square' ? '8px' : '14px';
    root.style.setProperty('--btn-radius', btnRadius);
    root.style.setProperty('--btn-color', b.customColor || accent);
    root.setAttribute('data-btn-hover', b.hoverEffect || 'lift');

    const comp = themeConfig.completion;
    root.style.setProperty('--checkbox-color', comp.checkboxColor || '#3f8a1d');
    root.style.setProperty('--scribble-color', comp.scribbleColor || '#f87171');
    root.style.setProperty('--scribble-thickness', `${comp.scribbleThickness || 2.6}px`);

    root.setAttribute('data-motion', themeConfig.effects?.motionIntensity || 'full');
    root.setAttribute('data-hover-glow', String(themeConfig.effects?.hoverGlow ?? true));
  }, [themeConfig, resolvedTheme]);

  const resetTheme = () => {
    onUpdateTheme(JSON.parse(JSON.stringify(DEFAULT_THEME_CONFIG)));
  };

  const value = useMemo(
    () => ({
      themeConfig,
      resolvedTheme,
      updateTheme: onUpdateTheme,
      resetTheme,
    }),
    [themeConfig, resolvedTheme, onUpdateTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}

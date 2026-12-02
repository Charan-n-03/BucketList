import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';

/**
 * Full-viewport subtle animated liquid silk/wave canvas inspired by smoked obsidian glass UIs.
 * Respects motionIntensity ('none' | 'reduced' | 'full') and light/dark theme modes.
 */
export function LiquidBackground() {
  const canvasRef = useRef(null);
  const { themeConfig, resolvedTheme } = useTheme();
  const motionMode = themeConfig.effects?.motionIntensity || 'full';
  const enabled = themeConfig.effects?.ambientMesh !== false;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !enabled) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const isLight = resolvedTheme === 'light';
    const accent = themeConfig.customColors?.accentColor || '#868686';

    let t = 0;
    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Base deep obsidian or soft light fill
      ctx.fillStyle = isLight ? '#eef2f9' : '#030303';
      ctx.fillRect(0, 0, width, height);

      // Subtle layered liquid folds
      const waves = [
        { amp: 58, freq: 0.0022, speed: 0.006, yBase: height * 0.28, alpha: isLight ? 0.09 : 0.055 },
        { amp: 74, freq: 0.0017, speed: -0.0045, yBase: height * 0.56, alpha: isLight ? 0.07 : 0.045 },
        { amp: 46, freq: 0.0028, speed: 0.0052, yBase: height * 0.8, alpha: isLight ? 0.06 : 0.04 },
      ];

      waves.forEach((w, idx) => {
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 24) {
          const y =
            w.yBase +
            Math.sin(x * w.freq + t * w.speed * 100 + idx * 1.4) * w.amp +
            Math.cos(x * w.freq * 0.55 - t * w.speed * 70) * (w.amp * 0.45);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, w.yBase - w.amp, 0, height);
        if (idx === 1) {
          grad.addColorStop(0, accent);
          ctx.globalAlpha = w.alpha * 1.1;
        } else {
          grad.addColorStop(0, isLight ? '#94a3b8' : '#ffffff');
          ctx.globalAlpha = w.alpha;
        }
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fill();
      });

      ctx.globalAlpha = 1;

      if (motionMode !== 'none') {
        t += motionMode === 'reduced' ? 0.004 : 0.012;
        animId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [enabled, motionMode, resolvedTheme, themeConfig.customColors?.accentColor]);

  return (
    <div className="liquid-bg" aria-hidden="true">
      {enabled && <canvas ref={canvasRef} className="liquid-canvas" />}
    </div>
  );
}


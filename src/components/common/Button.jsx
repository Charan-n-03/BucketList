import React from 'react';
import { useTheme } from '../../context/ThemeContext';

export function Button({
  children,
  variant,
  size,
  className = '',
  type = 'button',
  danger = false,
  onClick,
  disabled = false,
  title,
  ariaLabel,
  style,
}) {
  const { themeConfig } = useTheme();
  const resolvedVariant = danger ? 'danger' : variant || themeConfig.buttons?.variant || 'glass';
  const resolvedSize = size || themeConfig.buttons?.size || 'md';

  const classes = [
    'bl-btn',
    `bl-btn-${resolvedVariant}`,
    `bl-btn-${resolvedSize}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel || title}
      style={style}
    >
      {children}
    </button>
  );
}


import React from 'react';

export function ToggleSwitch({ checked, onChange, label, id }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={Boolean(checked)}
      aria-label={label}
      onClick={() => onChange?.(!checked)}
      className={`cj-toggle ${checked ? 'is-on' : ''}`}
    >
      <span className="cj-toggle-dot" />
    </button>
  );
}


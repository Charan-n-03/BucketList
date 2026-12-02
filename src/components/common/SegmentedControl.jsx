import React from 'react';

export function SegmentedControl({ options, value, onChange, ariaLabel }) {
  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const count = options.length || 1;

  return (
    <div className="cj-segment" role="radiogroup" aria-label={ariaLabel}>
      <div
        className="cj-segment-slider"
        style={{
          width: `calc((100% - 8px) / ${count})`,
          transform: `translateX(${activeIndex * 100}%)`,
        }}
      />
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange?.(opt.value)}
            className={`cj-segment-btn ${isActive ? 'is-active' : ''}`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}


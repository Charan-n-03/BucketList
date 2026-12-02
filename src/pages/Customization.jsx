import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  LayoutGrid,
  Palette,
  PenTool,
  RotateCcw,
  Sliders,
  Sparkles,
  Type,
  Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext';
import { useApp } from '../context/AppContext';
import {
  DEFAULT_DASHBOARD_WIDGETS,
  DEFAULT_THEME_CONFIG,
  FONT_OPTIONS,
  THEME_PRESETS,
} from '../utils/constants';
import { exportThemeJSON } from '../services/exportService';
import { Button } from '../components/common/Button';
import { ToggleSwitch } from '../components/common/ToggleSwitch';
import { SegmentedControl } from '../components/common/SegmentedControl';
import { CustomCheckbox } from '../components/bucketlist/CustomCheckbox';
import { ScribbleTitle } from '../components/bucketlist/ScribbleTitle';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

const STUDIO_TABS = [
  { id: 'sec-glass', label: 'Theme & Glass', icon: Palette },
  { id: 'sec-buttons', label: 'Buttons & Scribble', icon: PenTool },
  { id: 'sec-layout', label: 'Layout & Type', icon: Type },
  { id: 'sec-widgets', label: 'Widgets & Motion', icon: LayoutGrid },
];

const SCRIBBLE_DOTS = ['#f87171', '#ffffff', '#3f8a1d', '#38bdf8', '#f59e0b', '#ec4899'];

function RangeRow({ title, desc, value, min, max, step, unit = '', onChange }) {
  return (
    <div className="cj-setting-row">
      <div className="cj-setting-meta">
        <span className="cj-setting-title">{title}</span>
        {desc && <span className="cj-setting-desc">{desc}</span>}
      </div>
      <div className="cj-setting-control">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="cj-range"
        />
        <span className="cj-range-val">
          {value}
          {unit}
        </span>
      </div>
    </div>
  );
}

export default function Customization() {
  const { themeConfig, updateTheme, resetTheme } = useTheme();
  const { dashboardWidgets, updateDashboardWidgets } = useApp();

  const [activeTab, setActiveTab] = useState('sec-glass');
  const [sandboxChecked, setSandboxChecked] = useState(true);
  const [confirmResetAll, setConfirmResetAll] = useState(false);
  const importInputRef = useRef(null);

  const patchSection = (section, patch) => {
    updateTheme((prev) => ({
      ...prev,
      [section]: { ...prev[section], ...patch },
    }));
  };

  const resetSection = (section) => {
    updateTheme((prev) => ({
      ...prev,
      [section]: JSON.parse(JSON.stringify(DEFAULT_THEME_CONFIG[section])),
    }));
    toast.success(`Reset ${section} to default`);
  };

  const jumpTo = (id) => {
    setActiveTab(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const moveWidget = (idx, dir) => {
    const sorted = [...dashboardWidgets].sort((a, b) => a.order - b.order);
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    const [moved] = sorted.splice(idx, 1);
    sorted.splice(target, 0, moved);
    updateDashboardWidgets(sorted.map((w, i) => ({ ...w, order: i })));
  };

  const toggleWidget = (id) => {
    updateDashboardWidgets(
      dashboardWidgets.map((w) => (w.id === id ? { ...w, visible: !w.visible } : w))
    );
  };

  const handleImportTheme = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        const importedTheme = parsed.themeConfig || parsed;
        if (!importedTheme || !importedTheme.glass || !importedTheme.layout) {
          toast.error('Invalid theme JSON file.');
          return;
        }
        updateTheme((prev) => ({ ...prev, ...importedTheme }));
        toast.success('Theme imported and applied!');
      } catch {
        toast.error('Could not parse theme JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const sortedWidgets = [...dashboardWidgets].sort((a, b) => a.order - b.order);

  return (
    <div className="cj-column">
      {/* Title Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Sliders size={27} />
          <h1 className="page-title">Customization Studio</h1>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant="glass" size="sm" onClick={() => exportThemeJSON(themeConfig)}>
            <Download size={14} /> Export
          </Button>
          <Button variant="glass" size="sm" onClick={() => importInputRef.current?.click()}>
            <Upload size={14} /> Import
          </Button>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportTheme}
            style={{ display: 'none' }}
          />
          <Button danger size="sm" onClick={() => setConfirmResetAll(true)}>
            <RotateCcw size={14} /> Reset All
          </Button>
        </div>
      </div>

      {/* Sticky Jump-Nav Capsule */}
      <nav className="cj-settings-nav" aria-label="Customization sections">
        {STUDIO_TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => jumpTo(id)}
            className={`cj-settings-tab ${activeTab === id ? 'is-active' : ''}`}
          >
            <Icon size={15} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* SECTION 1: THEME & LIQUID GLASS */}
      <section id="sec-glass" className="glass-card" style={{ padding: 24, marginBottom: 24, scrollMarginTop: 140 }}>
        <div className="cj-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 className="cj-section-title">Theme & Liquid Glass</h2>
            <p className="cj-section-subtitle">Choose a split-circle palette or customize glass physics in real time.</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => resetSection('glass')}>
            Reset Glass
          </Button>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Color Mode</span>
            <span className="cj-setting-desc">Switch between Smoked Dark, Light Frost, System, or Custom.</span>
          </div>
          <div className="cj-setting-control">
            <SegmentedControl
              ariaLabel="Theme mode"
              value={themeConfig.mode}
              onChange={(val) => updateTheme((p) => ({ ...p, mode: val }))}
              options={[
                { value: 'dark', label: 'Dark' },
                { value: 'light', label: 'Light' },
                { value: 'system', label: 'System' },
                { value: 'custom', label: 'Custom' },
              ]}
            />
          </div>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Palette Presets</span>
            <span className="cj-setting-desc">Split-circle theme accents tinting nav pills and highlights.</span>
          </div>
          <div className="cj-setting-control" style={{ flexWrap: 'wrap', maxWidth: 280 }}>
            {THEME_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                title={p.label}
                aria-label={`Apply ${p.label} theme`}
                onClick={() =>
                  updateTheme((prev) => ({
                    ...prev,
                    mode: p.mode,
                    preset: p.id,
                    customColors: {
                      ...prev.customColors,
                      accentColor: p.accent,
                      bgPrimary: p.bg,
                      bgSecondary: p.surface,
                    },
                  }))
                }
                style={{
                  padding: 2,
                  borderRadius: '50%',
                  background: 'transparent',
                  border:
                    themeConfig.preset === p.id
                      ? '2px solid #ffffff'
                      : '2px solid transparent',
                  cursor: 'pointer',
                }}
              >
                <span className="cj-swatch" style={{ width: 22, height: 22 }}>
                  <span style={{ background: p.left }} />
                  <span style={{ background: p.right }} />
                </span>
              </button>
            ))}
          </div>
        </div>

        {themeConfig.mode === 'custom' && (
          <div className="cj-setting-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <span className="cj-setting-title" style={{ marginBottom: 10 }}>Custom Color Tokens</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
              {[
                { key: 'accentColor', label: 'Accent' },
                { key: 'bgPrimary', label: 'Background' },
                { key: 'bgSecondary', label: 'Card Surface' },
                { key: 'textPrimary', label: 'Primary Text' },
                { key: 'textSecondary', label: 'Muted Text' },
                { key: 'borderColor', label: 'Border Highlight' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="glass-surface"
                  style={{ padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}
                >
                  <span>{item.label}</span>
                  <input
                    type="color"
                    value={themeConfig.customColors?.[item.key] || '#868686'}
                    onChange={(e) => patchSection('customColors', { [item.key]: e.target.value })}
                    style={{ width: 28, height: 22, border: 'none', background: 'transparent', cursor: 'pointer' }}
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        <RangeRow
          title="Background Opacity"
          desc="Translucency of glass cards over the liquid canvas."
          value={themeConfig.glass.bgOpacity}
          min={0.15}
          max={0.95}
          step={0.02}
          onChange={(v) => patchSection('glass', { bgOpacity: v })}
        />
        <RangeRow
          title="Blur Intensity"
          desc="Backdrop blur strength for frosted glass surfaces."
          value={themeConfig.glass.blurIntensity}
          min={0}
          max={48}
          step={1}
          unit="px"
          onChange={(v) => patchSection('glass', { blurIntensity: v })}
        />
        <RangeRow
          title="Glass Brightness"
          value={themeConfig.glass.glassBrightness}
          min={0.8}
          max={1.3}
          step={0.02}
          onChange={(v) => patchSection('glass', { glassBrightness: v })}
        />
        <RangeRow
          title="Border Opacity"
          value={themeConfig.glass.borderOpacity}
          min={0.04}
          max={0.6}
          step={0.02}
          onChange={(v) => patchSection('glass', { borderOpacity: v })}
        />
        <RangeRow
          title="Shadow Intensity"
          value={themeConfig.glass.shadowIntensity}
          min={0}
          max={0.6}
          step={0.02}
          onChange={(v) => patchSection('glass', { shadowIntensity: v })}
        />
      </section>

      {/* SECTION 2: BUTTONS & COMPLETION SCRIBBLE */}
      <section id="sec-buttons" className="glass-card" style={{ padding: 24, marginBottom: 24, scrollMarginTop: 140 }}>
        <div className="cj-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 className="cj-section-title">Buttons & Scribble Completion</h2>
            <p className="cj-section-subtitle">Customize button geometry and the signature handwritten strike-through.</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => resetSection('completion')}>
            Reset Scribble
          </Button>
        </div>

        {/* Live Scribble Sandbox */}
        <div
          className="glass-surface"
          onClick={() => setSandboxChecked((s) => !s)}
          style={{ padding: 16, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}
        >
          <CustomCheckbox checked={sandboxChecked} onChange={() => setSandboxChecked((s) => !s)} />
          <ScribbleTitle
            title="Watch Northern Lights from a glass igloo"
            completed={sandboxChecked}
            style={{ fontWeight: 600, fontSize: '1.02rem' }}
          />
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Button Shape</span>
            <span className="cj-setting-desc">Applies across all action buttons.</span>
          </div>
          <div className="cj-setting-control">
            <SegmentedControl
              ariaLabel="Button shape"
              value={themeConfig.buttons.shape}
              onChange={(v) => patchSection('buttons', { shape: v })}
              options={[
                { value: 'pill', label: 'Pill' },
                { value: 'rounded', label: 'Rounded' },
                { value: 'square', label: 'Square' },
              ]}
            />
          </div>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Button Variant & Hover</span>
          </div>
          <div className="cj-setting-control">
            <select
              className="glass-input glass-select"
              value={themeConfig.buttons.variant}
              onChange={(e) => patchSection('buttons', { variant: e.target.value })}
              style={{ width: 120 }}
            >
              <option value="glass">Glass</option>
              <option value="solid">Solid</option>
              <option value="outlined">Outlined</option>
              <option value="ghost">Ghost</option>
            </select>
            <select
              className="glass-input glass-select"
              value={themeConfig.buttons.hoverEffect}
              onChange={(e) => patchSection('buttons', { hoverEffect: e.target.value })}
              style={{ width: 120 }}
            >
              <option value="lift">Lift</option>
              <option value="glow">Glow</option>
              <option value="scale">Scale</option>
              <option value="none">None</option>
            </select>
          </div>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Checkbox & Scribble Style</span>
            <span className="cj-setting-desc">Pick tick geometry and pen stroke pattern.</span>
          </div>
          <div className="cj-setting-control">
            <select
              className="glass-input glass-select"
              value={themeConfig.completion.checkboxStyle}
              onChange={(e) => patchSection('completion', { checkboxStyle: e.target.value })}
              style={{ width: 140 }}
            >
              <option value="circular">Circular Tick</option>
              <option value="traditional">Square</option>
              <option value="animated">Animated SVG</option>
              <option value="minimal">Minimal</option>
            </select>
            <select
              className="glass-input glass-select"
              value={themeConfig.completion.scribbleStyle}
              onChange={(e) => patchSection('completion', { scribbleStyle: e.target.value })}
              style={{ width: 140 }}
            >
              <option value="marker">Felt Marker</option>
              <option value="pen">Ballpoint Pen</option>
              <option value="double">Double Cross</option>
              <option value="brush">Brush Sweep</option>
            </select>
          </div>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Scribble Ink Color</span>
            <span className="cj-setting-desc">Select a preset swatch or pick a custom color.</span>
          </div>
          <div className="cj-setting-control">
            {SCRIBBLE_DOTS.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => patchSection('completion', { scribbleColor: hex })}
                className={`cj-color-dot ${themeConfig.completion.scribbleColor === hex ? 'is-active' : ''}`}
                style={{ background: hex }}
                aria-label={`Scribble color ${hex}`}
              />
            ))}
            <input
              type="color"
              value={themeConfig.completion.scribbleColor}
              onChange={(e) => patchSection('completion', { scribbleColor: e.target.value })}
              style={{ width: 28, height: 24, border: 'none', background: 'transparent', cursor: 'pointer' }}
            />
          </div>
        </div>

        <RangeRow
          title="Scribble Thickness"
          value={themeConfig.completion.scribbleThickness}
          min={1.4}
          max={6}
          step={0.2}
          unit="px"
          onChange={(v) => patchSection('completion', { scribbleThickness: v })}
        />

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Scribble Strike-Through Animation</span>
          </div>
          <div className="cj-setting-control">
            <ToggleSwitch
              checked={themeConfig.completion.scribbleEnabled}
              onChange={(v) => patchSection('completion', { scribbleEnabled: v })}
              label="Enable scribble animation"
            />
          </div>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Celebration Burst & Sound</span>
          </div>
          <div className="cj-setting-control">
            <ToggleSwitch
              checked={themeConfig.completion.celebrationEnabled}
              onChange={(v) => patchSection('completion', { celebrationEnabled: v })}
              label="Completion celebration"
            />
            <ToggleSwitch
              checked={themeConfig.completion.soundEnabled}
              onChange={(v) => patchSection('completion', { soundEnabled: v })}
              label="Completion sound"
            />
          </div>
        </div>
      </section>

      {/* SECTION 3: LAYOUT & TYPOGRAPHY */}
      <section id="sec-layout" className="glass-card" style={{ padding: 24, marginBottom: 24, scrollMarginTop: 140 }}>
        <div className="cj-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 className="cj-section-title">Layout & Typography</h2>
            <p className="cj-section-subtitle">Control navigation placement, card geometry, and font scaling.</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => resetSection('layout')}>
            Reset Layout
          </Button>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Navigation Style</span>
            <span className="cj-setting-desc">Keep navigation in the floating top pill or dock on left/right.</span>
          </div>
          <div className="cj-setting-control">
            <SegmentedControl
              ariaLabel="Navigation position"
              value={themeConfig.layout.sidebarPosition}
              onChange={(v) => patchSection('layout', { sidebarPosition: v })}
              options={[
                { value: 'top', label: 'Top Pill' },
                { value: 'left', label: 'Left' },
                { value: 'right', label: 'Right' },
              ]}
            />
          </div>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Default Item View</span>
          </div>
          <div className="cj-setting-control">
            <SegmentedControl
              ariaLabel="Default list layout"
              value={themeConfig.layout.mode}
              onChange={(v) => patchSection('layout', { mode: v })}
              options={[
                { value: 'grid', label: 'Grid' },
                { value: 'list', label: 'List' },
                { value: 'compact', label: 'Compact' },
              ]}
            />
          </div>
        </div>

        <RangeRow
          title="Card Corner Radius"
          value={themeConfig.layout.borderRadius}
          min={6}
          max={32}
          step={1}
          unit="px"
          onChange={(v) => patchSection('layout', { borderRadius: v })}
        />
        <RangeRow
          title="Spacing Density"
          value={themeConfig.layout.spacing}
          min={12}
          max={32}
          step={1}
          unit="px"
          onChange={(v) => patchSection('layout', { spacing: v })}
        />

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Font Family</span>
          </div>
          <div className="cj-setting-control" style={{ minWidth: 210 }}>
            <select
              className="glass-input glass-select"
              value={themeConfig.typography.fontFamily}
              onChange={(e) => patchSection('typography', { fontFamily: e.target.value })}
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.label} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <RangeRow
          title="Base Font Size"
          value={themeConfig.typography.fontSize}
          min={12}
          max={19}
          step={1}
          unit="px"
          onChange={(v) => patchSection('typography', { fontSize: v })}
        />
        <RangeRow
          title="Line Height"
          value={themeConfig.typography.lineHeight}
          min={1.25}
          max={1.9}
          step={0.05}
          onChange={(v) => patchSection('typography', { lineHeight: v })}
        />
      </section>

      {/* SECTION 4: DASHBOARD WIDGETS & MOTION */}
      <section id="sec-widgets" className="glass-card" style={{ padding: 24, marginBottom: 24, scrollMarginTop: 140 }}>
        <div className="cj-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2 className="cj-section-title">Dashboard Widgets & Motion</h2>
            <p className="cj-section-subtitle">Reorder or hide dashboard sections and tune motion intensity.</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => updateDashboardWidgets([...DEFAULT_DASHBOARD_WIDGETS])}
          >
            Reset Order
          </Button>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Motion Intensity</span>
          </div>
          <div className="cj-setting-control">
            <SegmentedControl
              ariaLabel="Motion intensity"
              value={themeConfig.effects.motionIntensity}
              onChange={(v) => patchSection('effects', { motionIntensity: v })}
              options={[
                { value: 'full', label: 'Full' },
                { value: 'reduced', label: 'Reduced' },
                { value: 'none', label: 'None' },
              ]}
            />
          </div>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Hover Elevation Glow</span>
          </div>
          <div className="cj-setting-control">
            <ToggleSwitch
              checked={themeConfig.effects.hoverGlow}
              onChange={(v) => patchSection('effects', { hoverGlow: v })}
              label="Hover elevation glow"
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
          {sortedWidgets.map((w, idx) => (
            <div
              key={w.id}
              className="glass-surface"
              style={{
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ fontWeight: 500, fontSize: '0.9rem', opacity: w.visible ? 1 : 0.45 }}>{w.title}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <button
                  type="button"
                  className="bl-btn bl-btn-ghost bl-btn-sm"
                  style={{ padding: 5 }}
                  onClick={() => moveWidget(idx, -1)}
                  disabled={idx === 0}
                  aria-label={`Move ${w.title} up`}
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  type="button"
                  className="bl-btn bl-btn-ghost bl-btn-sm"
                  style={{ padding: 5 }}
                  onClick={() => moveWidget(idx, 1)}
                  disabled={idx === sortedWidgets.length - 1}
                  aria-label={`Move ${w.title} down`}
                >
                  <ArrowDown size={14} />
                </button>
                <button
                  type="button"
                  className="bl-btn bl-btn-ghost bl-btn-sm"
                  style={{ padding: 5 }}
                  onClick={() => toggleWidget(w.id)}
                  aria-label={w.visible ? `Hide ${w.title}` : `Show ${w.title}`}
                >
                  {w.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ConfirmDialog
        open={confirmResetAll}
        title="Reset All Customizations"
        message="Restore theme, Liquid Glass physics, buttons, typography, scribble settings, and dashboard widgets back to defaults?"
        confirmText="Reset All"
        onConfirm={() => {
          setConfirmResetAll(false);
          resetTheme();
          updateDashboardWidgets([...DEFAULT_DASHBOARD_WIDGETS]);
          toast.success('All customizations reset to default');
        }}
        onCancel={() => setConfirmResetAll(false)}
      />
    </div>
  );
}

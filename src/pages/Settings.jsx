import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  Database,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Palette,
  RotateCcw,
  Settings as SettingsIcon,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { DEFAULT_AI_CONFIG, OPENROUTER_MODELS, THEME_PRESETS } from '../utils/constants';
import { validateBackupPayload } from '../utils/validators';
import { exportFullBackupJSON, exportItemsCSV } from '../services/exportService';
import { estimateStorageUsageKB } from '../services/storageService';
import { callOpenRouter } from '../services/openRouterService';
import { Button } from '../components/common/Button';
import { ToggleSwitch } from '../components/common/ToggleSwitch';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

const SECTIONS = [
  { id: 'sec-profile', label: 'Profile', icon: User },
  { id: 'sec-appearance', label: 'Appearance', icon: Palette },
  { id: 'sec-ai', label: 'AI Engine', icon: KeyRound },
  { id: 'sec-data', label: 'Data & Backup', icon: Database },
];

export default function Settings() {
  const {
    state,
    items,
    categories,
    appConfig,
    updateAppConfig,
    aiConfig,
    updateAIConfig,
    importFullState,
    resetToDemoData,
    wipeAllData,
  } = useApp();
  const { themeConfig, updateTheme } = useTheme();

  const [activeTab, setActiveTab] = useState('sec-profile');
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [testingAI, setTestingAI] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmResetSample, setConfirmResetSample] = useState(false);
  const fileInputRef = useRef(null);

  const storageKB = estimateStorageUsageKB();
  const currentPreset = THEME_PRESETS.find((p) => p.id === themeConfig.preset) || THEME_PRESETS[0];

  const jumpTo = (id) => {
    setActiveTab(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const applyPreset = (preset) => {
    updateTheme((prev) => ({
      ...prev,
      mode: preset.mode,
      preset: preset.id,
      customColors: {
        ...prev.customColors,
        accentColor: preset.accent,
        bgPrimary: preset.bg,
        bgSecondary: preset.surface,
      },
    }));
    setThemeMenuOpen(false);
    toast.success(`Theme switched to ${preset.label}`);
  };

  const handleTestConnection = async () => {
    setTestingAI(true);
    try {
      const res = await callOpenRouter({
        aiConfig,
        maxTokensOverride: 30,
        messages: [{ role: 'user', content: 'Reply with: Connected to BucketList AI.' }],
      });
      toast.success(`Connection verified (${res.model})`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setTestingAI(false);
    }
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        const check = validateBackupPayload(parsed);
        if (!check.valid) {
          toast.error(check.error);
          return;
        }
        importFullState(parsed);
      } catch {
        toast.error('Backup file is not valid JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="cj-column">
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <SettingsIcon size={28} />
        <h1 className="page-title">Settings</h1>
      </div>

      {/* Sticky Section Jump-Nav Capsule */}
      <nav className="cj-settings-nav" aria-label="Settings sections">
        {SECTIONS.map(({ id, label, icon: Icon }) => (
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

      {/* SECTION 1: PROFILE & PREFERENCES */}
      <section id="sec-profile" className="glass-card" style={{ padding: 24, marginBottom: 24, scrollMarginTop: 140 }}>
        <div className="cj-section-header">
          <h2 className="cj-section-title">Personal Identity</h2>
          <p className="cj-section-subtitle">Configure your display identity and local application behavior.</p>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Application Title</span>
            <span className="cj-setting-desc">Displayed in the top floating header bar.</span>
          </div>
          <div className="cj-setting-control" style={{ minWidth: 210 }}>
            <input
              type="text"
              className="cj-token-input"
              value={appConfig.appName}
              onChange={(e) => updateAppConfig({ appName: e.target.value })}
            />
          </div>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Your Name</span>
            <span className="cj-setting-desc">Used for your personalized daily greeting.</span>
          </div>
          <div className="cj-setting-control" style={{ minWidth: 210 }}>
            <input
              type="text"
              className="cj-token-input"
              value={appConfig.userName}
              onChange={(e) => updateAppConfig({ userName: e.target.value })}
            />
          </div>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Show Header Greeting</span>
            <span className="cj-setting-desc">Display the current date and greeting beneath the app logo.</span>
          </div>
          <div className="cj-setting-control">
            <ToggleSwitch
              checked={appConfig.showGreeting !== false}
              onChange={(val) => updateAppConfig({ showGreeting: val })}
              label="Show header greeting"
            />
          </div>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">In-App Reminders</span>
            <span className="cj-setting-desc">Show toast & bell alerts for due target reminders while open.</span>
          </div>
          <div className="cj-setting-control">
            <ToggleSwitch
              checked={appConfig.remindersEnabled}
              onChange={(val) => updateAppConfig({ remindersEnabled: val })}
              label="In-app reminders"
            />
          </div>
        </div>
      </section>

      {/* SECTION 2: APPEARANCE QUICK PRESETS */}
      <section id="sec-appearance" className="glass-card" style={{ padding: 24, marginBottom: 24, scrollMarginTop: 140 }}>
        <div className="cj-section-header">
          <h2 className="cj-section-title">Appearance</h2>
          <p className="cj-section-subtitle">Pick a liquid-glass palette or fine-tune every surface in Studio.</p>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Theme</span>
            <span className="cj-setting-desc">Pick a color palette for the interface and glass highlights.</span>
          </div>
          <div className="cj-setting-control" style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setThemeMenuOpen((o) => !o)}
              className="bl-btn bl-btn-glass"
              style={{ minWidth: 164, height: 38, padding: '6px 14px', justifyContent: 'space-between' }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#ffffff', opacity: 0.8 }} />
                <span className="cj-swatch">
                  <span style={{ background: currentPreset.left }} />
                  <span style={{ background: currentPreset.right }} />
                </span>
                <span>{currentPreset.label}</span>
              </span>
              <ChevronDown size={14} />
            </button>

            {themeMenuOpen && (
              <div
                className="cj-menu-panel"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 'calc(100% + 10px)',
                  width: 240,
                  padding: 8,
                  zIndex: 60,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                {THEME_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 12px',
                      borderRadius: 12,
                      border: 'none',
                      background:
                        themeConfig.preset === preset.id
                          ? 'rgba(var(--border-subtle-rgb), 0.14)'
                          : 'transparent',
                      color: 'var(--text-primary)',
                      fontSize: '0.86rem',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span className="cj-swatch" style={{ width: 22, height: 22 }}>
                      <span style={{ background: preset.left }} />
                      <span style={{ background: preset.right }} />
                    </span>
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Animated Liquid Background</span>
            <span className="cj-setting-desc">Render the subtle flowing dark liquid canvas behind cards.</span>
          </div>
          <div className="cj-setting-control">
            <ToggleSwitch
              checked={themeConfig.effects?.ambientMesh !== false}
              onChange={(val) =>
                updateTheme((p) => ({ ...p, effects: { ...p.effects, ambientMesh: val } }))
              }
              label="Animated liquid background"
            />
          </div>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Reduce Motion</span>
            <span className="cj-setting-desc">Minimize animations and transitions across the interface.</span>
          </div>
          <div className="cj-setting-control">
            <ToggleSwitch
              checked={themeConfig.effects?.motionIntensity !== 'full'}
              onChange={(val) =>
                updateTheme((p) => ({
                  ...p,
                  effects: { ...p.effects, motionIntensity: val ? 'reduced' : 'full' },
                }))
              }
              label="Reduce motion"
            />
          </div>
        </div>
      </section>

      {/* SECTION 3: OPENROUTER AI CONFIGURATION */}
      <section id="sec-ai" className="glass-card" style={{ padding: 24, marginBottom: 24, scrollMarginTop: 140 }}>
        <div className="cj-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div>
            <h2 className="cj-section-title">OpenRouter AI Integration</h2>
            <p className="cj-section-subtitle">
              Your API key is stored only in LocalStorage and used solely for requests you trigger.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => updateAIConfig({ ...DEFAULT_AI_CONFIG, apiKey: aiConfig.apiKey })}
          >
            Reset
          </Button>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">OpenRouter API Key</span>
            <span className="cj-setting-desc">Never hardcoded; stays local to your browser.</span>
          </div>
          <div className="cj-setting-control" style={{ minWidth: 250 }}>
            <input
              type={showKey ? 'text' : 'password'}
              className="cj-token-input"
              value={aiConfig.apiKey}
              onChange={(e) => updateAIConfig({ apiKey: e.target.value })}
              placeholder="sk-or-v1-..."
              autoComplete="off"
            />
            <Button
              variant="glass"
              size="sm"
              onClick={() => setShowKey((s) => !s)}
              ariaLabel={showKey ? 'Hide API key' : 'Show API key'}
            >
              {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
            </Button>
          </div>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Model</span>
            <span className="cj-setting-desc">Choose a preset or enter any OpenRouter model slug.</span>
          </div>
          <div className="cj-setting-control" style={{ flexDirection: 'column', alignItems: 'flex-end', minWidth: 250 }}>
            <select
              className="glass-input glass-select"
              value={OPENROUTER_MODELS.some((m) => m.id === aiConfig.model) ? aiConfig.model : 'custom'}
              onChange={(e) => {
                if (e.target.value !== 'custom') updateAIConfig({ model: e.target.value });
              }}
            >
              {OPENROUTER_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
              <option value="custom">Custom Model ID</option>
            </select>
            <input
              type="text"
              className="cj-token-input"
              value={aiConfig.model}
              onChange={(e) => updateAIConfig({ model: e.target.value })}
              placeholder="provider/model-name"
            />
          </div>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">API Endpoint</span>
            <span className="cj-setting-desc">Default OpenRouter chat completions URL.</span>
          </div>
          <div className="cj-setting-control" style={{ minWidth: 250 }}>
            <input
              type="url"
              className="cj-token-input"
              value={aiConfig.endpoint}
              onChange={(e) => updateAIConfig({ endpoint: e.target.value })}
            />
          </div>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Temperature & Max Tokens</span>
            <span className="cj-setting-desc">Balance creativity and response length.</span>
          </div>
          <div className="cj-setting-control">
            <input
              type="range"
              min={0}
              max={1.2}
              step={0.1}
              value={aiConfig.temperature}
              onChange={(e) => updateAIConfig({ temperature: Number(e.target.value) })}
              className="cj-range"
            />
            <span className="cj-range-val">{aiConfig.temperature}</span>
            <input
              type="number"
              min={200}
              max={8000}
              step={100}
              className="cj-token-input"
              value={aiConfig.maxTokens}
              onChange={(e) => updateAIConfig({ maxTokens: Number(e.target.value) })}
              style={{ width: 92 }}
            />
          </div>
        </div>

        <div className="cj-setting-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span className="cj-setting-title">Custom System Prompt</span>
            <Button variant="solid" size="sm" onClick={handleTestConnection} disabled={testingAI}>
              <Sparkles size={14} />
              {testingAI ? 'Testing...' : 'Test Connection'}
            </Button>
          </div>
          <textarea
            rows={3}
            className="cj-token-input"
            value={aiConfig.systemPrompt}
            onChange={(e) => updateAIConfig({ systemPrompt: e.target.value })}
          />
        </div>
      </section>

      {/* SECTION 4: DATA & PORTABILITY */}
      <section id="sec-data" className="glass-card" style={{ padding: 24, marginBottom: 24, scrollMarginTop: 140 }}>
        <div className="cj-section-header">
          <h2 className="cj-section-title">Local Storage & Portability</h2>
          <p className="cj-section-subtitle">
            {items.length} items • {categories.length} categories • {storageKB} KB stored locally in browser
          </p>
        </div>

        <div
          className="glass-surface"
          style={{
            padding: 12,
            marginBottom: 14,
            display: 'flex',
            gap: 10,
            alignItems: 'flex-start',
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
          }}
        >
          <ShieldAlert size={17} color="var(--warning)" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            LocalStorage is browser-specific and clearing site data erases your list. Export JSON backups regularly to keep your bucket list safe or move between browsers.
          </div>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Export Backup</span>
            <span className="cj-setting-desc">Download full JSON backup or spreadsheet-ready CSV.</span>
          </div>
          <div className="cj-setting-control">
            <Button variant="glass" size="sm" onClick={() => exportFullBackupJSON(state, false)}>
              <Download size={14} /> JSON
            </Button>
            <Button variant="glass" size="sm" onClick={() => exportItemsCSV(items, categories)}>
              <Download size={14} /> CSV
            </Button>
          </div>
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title">Restore & Reset</span>
            <span className="cj-setting-desc">Import a JSON backup or reset default categories and layout.</span>
          </div>
          <div className="cj-setting-control">
            <Button variant="glass" size="sm" onClick={() => fileInputRef.current?.click()}>
              <Upload size={14} /> Import JSON
            </Button>
            <Button variant="glass" size="sm" onClick={() => setConfirmResetSample(true)}>
              <RotateCcw size={14} /> Defaults
            </Button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportBackup}
            style={{ display: 'none' }}
          />
        </div>

        <div className="cj-setting-row">
          <div className="cj-setting-meta">
            <span className="cj-setting-title" style={{ color: 'var(--danger)' }}>
              Danger Zone
            </span>
            <span className="cj-setting-desc">Permanently wipe all items, history, and saved filters.</span>
          </div>
          <div className="cj-setting-control">
            <Button danger size="sm" onClick={() => setConfirmClear(true)}>
              <Trash2 size={14} /> Clear All Data
            </Button>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={confirmResetSample}
        title="Reset Default Configuration"
        message="This will restore the default categories, theme, and dashboard layout while keeping your bucket list items and OpenRouter API key. Continue?"
        confirmText="Restore Defaults"
        danger={false}
        onConfirm={() => {
          setConfirmResetSample(false);
          resetToDemoData();
        }}
        onCancel={() => setConfirmResetSample(false)}
      />

      <ConfirmDialog
        open={confirmClear}
        title="Clear All Application Data"
        message="This will permanently erase all bucket list items, completion history, and saved filters from LocalStorage."
        confirmText="Erase Everything"
        onConfirm={() => {
          setConfirmClear(false);
          wipeAllData();
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}

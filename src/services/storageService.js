import {
  DEFAULT_AI_CONFIG,
  DEFAULT_APP_CONFIG,
  DEFAULT_CATEGORIES,
  DEFAULT_DASHBOARD_WIDGETS,
  DEFAULT_THEME_CONFIG,
  INITIAL_SAMPLE_ITEMS,
  STORAGE_KEYS,
  STORAGE_VERSION,
} from '../utils/constants.js';

function deepMerge(target, source) {
  if (!source || typeof source !== 'object') return target;
  const output = { ...target };
  Object.keys(source).forEach((key) => {
    if (
      source[key] &&
      typeof source[key] === 'object' &&
      !Array.isArray(source[key]) &&
      target[key] &&
      typeof target[key] === 'object' &&
      !Array.isArray(target[key])
    ) {
      output[key] = deepMerge(target[key], source[key]);
    } else if (source[key] !== undefined) {
      output[key] = source[key];
    }
  });
  return output;
}

export function createDefaultState() {
  return {
    version: STORAGE_VERSION,
    appConfig: { ...DEFAULT_APP_CONFIG },
    items: [...INITIAL_SAMPLE_ITEMS],
    categories: [...DEFAULT_CATEGORIES],
    themeConfig: JSON.parse(JSON.stringify(DEFAULT_THEME_CONFIG)),
    aiConfig: { ...DEFAULT_AI_CONFIG },
    dashboardWidgets: [...DEFAULT_DASHBOARD_WIDGETS],
    savedFilters: [],
    completionHistory: [],
    lastUpdated: new Date().toISOString(),
  };
}

export function migrateState(raw) {
  const defaults = createDefaultState();
  if (!raw || typeof raw !== 'object') return defaults;

  // Upgrade v1 theme defaults cleanly to v2 Cinejoy Smoked Obsidian aesthetic while keeping all user data
  const shouldUpgradeTheme = !raw.version || raw.version < 2;

  return {
    version: STORAGE_VERSION,
    appConfig: deepMerge(defaults.appConfig, raw.appConfig),
    items: Array.isArray(raw.items) ? raw.items : defaults.items,
    categories: Array.isArray(raw.categories) && raw.categories.length > 0 ? raw.categories : defaults.categories,
    themeConfig: shouldUpgradeTheme ? defaults.themeConfig : deepMerge(defaults.themeConfig, raw.themeConfig),
    aiConfig: deepMerge(defaults.aiConfig, raw.aiConfig),
    dashboardWidgets:
      Array.isArray(raw.dashboardWidgets) && raw.dashboardWidgets.length > 0
        ? raw.dashboardWidgets
        : defaults.dashboardWidgets,
    savedFilters: Array.isArray(raw.savedFilters) ? raw.savedFilters : [],
    completionHistory: Array.isArray(raw.completionHistory) ? raw.completionHistory : [],
    lastUpdated: raw.lastUpdated || new Date().toISOString(),
  };
}

export function loadAppState() {
  try {
    const serialized = window.localStorage.getItem(STORAGE_KEYS.ROOT);
    if (!serialized) {
      const initial = createDefaultState();
      saveAppState(initial);
      return initial;
    }
    const parsed = JSON.parse(serialized);
    return migrateState(parsed);
  } catch (err) {
    console.error('Failed to load BucketList AI state from LocalStorage:', err);
    return createDefaultState();
  }
}

export function saveAppState(state) {
  try {
    const payload = {
      ...state,
      version: STORAGE_VERSION,
      lastUpdated: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEYS.ROOT, JSON.stringify(payload));
    return { ok: true, error: null };
  } catch (err) {
    console.error('Failed to save BucketList AI state:', err);
    return { ok: false, error: err?.message || 'LocalStorage quota exceeded or unavailable.' };
  }
}

export function clearAllAppData() {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.ROOT);
    const fresh = {
      ...createDefaultState(),
      items: [],
      savedFilters: [],
      completionHistory: [],
    };
    saveAppState(fresh);
    return fresh;
  } catch (err) {
    console.error('Failed to clear LocalStorage:', err);
    return createDefaultState();
  }
}

export function estimateStorageUsageKB() {
  try {
    const serialized = window.localStorage.getItem(STORAGE_KEYS.ROOT) || '';
    const bytes = new Blob([serialized]).size;
    return (bytes / 1024).toFixed(2);
  } catch {
    return '0.00';
  }
}

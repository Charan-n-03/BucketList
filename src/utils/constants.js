export const STORAGE_VERSION = 2;

export const STORAGE_KEYS = {
  ROOT: 'bucketlist_ai_data_v1',
};

export const DEFAULT_APP_CONFIG = {
  appName: 'BucketList AI',
  userName: 'Explorer',
  soundEnabled: true,
  remindersEnabled: true,
  showGreeting: true,
};

export const CATEGORY_ICON_OPTIONS = [
  'Film',
  'Tv',
  'GraduationCap',
  'MapPin',
  'Compass',
  'Target',
  'Sparkles',
  'BookOpen',
  'Cpu',
  'Palette',
  'Music',
  'Camera',
  'Plane',
  'Heart',
  'Award',
  'Flame',
  'Globe',
  'Mountain',
  'Coffee',
  'Code',
  'Rocket',
  'Star',
  'Sun',
  'Anchor',
];

export const DEFAULT_CATEGORIES = [
  {
    id: 'cat-movies',
    name: 'Movies',
    icon: 'Film',
    color: '#6366f1',
    order: 0,
    priority: 3,
    parentId: null,
    displayPreference: 'grid',
    description: 'Cinema masterpieces and must-watch films',
  },
  {
    id: 'cat-tv',
    name: 'TV Series',
    icon: 'Tv',
    color: '#8b5cf6',
    order: 1,
    priority: 2,
    parentId: null,
    displayPreference: 'grid',
    description: 'Acclaimed shows and limited series',
  },
  {
    id: 'cat-skills',
    name: 'Learning Skills',
    icon: 'GraduationCap',
    color: '#0ea5e9',
    order: 2,
    priority: 5,
    parentId: null,
    displayPreference: 'list',
    description: 'Capabilities, crafts, and knowledge to master',
  },
  {
    id: 'cat-places',
    name: 'Places to Visit',
    icon: 'MapPin',
    color: '#10b981',
    order: 3,
    priority: 4,
    parentId: null,
    displayPreference: 'card',
    description: 'Destinations, landmarks, and natural wonders',
  },
  {
    id: 'cat-todo',
    name: 'Things I Want to Do',
    icon: 'Compass',
    color: '#f59e0b',
    order: 4,
    priority: 4,
    parentId: null,
    displayPreference: 'list',
    description: 'Adventures and everyday curiosities',
  },
  {
    id: 'cat-goals',
    name: 'Personal Goals',
    icon: 'Target',
    color: '#ef4444',
    order: 5,
    priority: 5,
    parentId: null,
    displayPreference: 'list',
    description: 'Milestones in health, career, and life',
  },
  {
    id: 'cat-experiences',
    name: 'Experiences',
    icon: 'Sparkles',
    color: '#ec4899',
    order: 6,
    priority: 4,
    parentId: null,
    displayPreference: 'card',
    description: 'Memorable moments and once-in-a-lifetime events',
  },
  {
    id: 'cat-books',
    name: 'Books',
    icon: 'BookOpen',
    color: '#14b8a6',
    order: 7,
    priority: 3,
    parentId: null,
    displayPreference: 'list',
    description: 'Essential reading across fiction and non-fiction',
  },
  {
    id: 'cat-tech',
    name: 'Technology',
    icon: 'Cpu',
    color: '#3b82f6',
    order: 8,
    priority: 3,
    parentId: null,
    displayPreference: 'grid',
    description: 'Gadgets, projects, and experiments to build',
  },
  {
    id: 'cat-hobbies',
    name: 'Hobbies',
    icon: 'Palette',
    color: '#f97316',
    order: 9,
    priority: 2,
    parentId: null,
    displayPreference: 'grid',
    description: 'Creative pursuits and relaxing pastimes',
  },
];

export const THEME_PRESETS = [
  { id: 'noir', label: 'Dark (Noir)', mode: 'dark', left: '#868686', right: '#141414', accent: '#868686', bg: '#030303', surface: '#141414' },
  { id: 'default', label: 'Default', mode: 'dark', left: '#95ff50', right: '#3f8a1d', accent: '#3f8a1d', bg: '#030303', surface: '#141414' },
  { id: 'aero', label: 'Aero', mode: 'dark', left: '#2f95d0', right: '#8cc63f', accent: '#2f95d0', bg: '#030303', surface: '#141414' },
  { id: 'blue', label: 'Blue', mode: 'dark', left: '#5d65ae', right: '#756790', accent: '#5d65ae', bg: '#030303', surface: '#141414' },
  { id: 'teal', label: 'Teal', mode: 'dark', left: '#5dae8b', right: '#677c90', accent: '#5dae8b', bg: '#030303', surface: '#141414' },
  { id: 'forest', label: 'Forest', mode: 'dark', left: '#4f7d4f', right: '#406d40', accent: '#4f7d4f', bg: '#030303', surface: '#141414' },
  { id: 'mocha', label: 'Mocha', mode: 'dark', left: '#987a4e', right: '#907d67', accent: '#987a4e', bg: '#030303', surface: '#141414' },
  { id: 'red', label: 'Red', mode: 'dark', left: '#ae5d65', right: '#9c605c', accent: '#ae5d65', bg: '#030303', surface: '#141414' },
  { id: 'pink', label: 'Pink', mode: 'dark', left: '#ae5d9c', right: '#906788', accent: '#ae5d9c', bg: '#030303', surface: '#141414' },
  { id: 'amoled', label: 'AMOLED', mode: 'dark', left: '#000000', right: '#141414', accent: '#ffffff', bg: '#000000', surface: '#0a0a0a' },
  { id: 'light', label: 'Light Frost', mode: 'light', left: '#ffffff', right: '#3b82f6', accent: '#3b82f6', bg: '#eef2f9', surface: '#ffffff' },
];

export const DEFAULT_THEME_CONFIG = {
  mode: 'dark', // 'light' | 'dark' | 'system' | 'custom'
  preset: 'noir',
  customColors: {
    bgPrimary: '#030303',
    bgSecondary: '#141414',
    accentColor: '#868686',
    textPrimary: '#ffffff',
    textSecondary: '#a3a3a3',
    borderColor: '#ffffff',
  },
  glass: {
    bgOpacity: 0.6,
    blurIntensity: 20,
    glassBrightness: 1.0,
    borderOpacity: 0.08,
    shadowIntensity: 0.35,
    surfaceTransparency: 0.45,
  },
  buttons: {
    shape: 'pill', // 'rounded' | 'pill' | 'square'
    variant: 'glass', // 'glass' | 'solid' | 'outlined' | 'ghost'
    size: 'md', // 'sm' | 'md' | 'lg'
    customColor: '#ffffff',
    hoverEffect: 'lift', // 'lift' | 'glow' | 'scale' | 'none'
  },
  completion: {
    checkboxStyle: 'circular', // 'traditional' | 'circular' | 'animated' | 'minimal'
    checkboxColor: '#3f8a1d',
    scribbleEnabled: true,
    scribbleStyle: 'marker', // 'marker' | 'pen' | 'double' | 'brush'
    scribbleColor: '#f87171',
    scribbleThickness: 2.6,
    celebrationEnabled: true,
    soundEnabled: true,
  },
  layout: {
    mode: 'grid', // 'grid' | 'list' | 'compact' | 'comfortable' | 'card'
    cardSize: 'md', // 'sm' | 'md' | 'lg'
    spacing: 24,
    borderRadius: 20,
    sidebarPosition: 'top', // 'top' | 'left' | 'right'
    navStyle: 'floating', // 'floating' | 'dock' | 'minimal'
  },
  typography: {
    fontFamily: "'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif",
    fontSize: 15,
    fontWeight: 400,
    lineHeight: 1.5,
    letterSpacing: 0,
  },
  effects: {
    motionIntensity: 'full', // 'full' | 'reduced' | 'none'
    ambientMesh: true,
    hoverGlow: true,
  },
};

export const FONT_OPTIONS = [
  { label: 'Inter (Default)', value: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" },
  { label: 'Plus Jakarta Sans', value: "'Plus Jakarta Sans', sans-serif" },
  { label: 'DM Sans', value: "'DM Sans', sans-serif" },
  { label: 'Space Grotesk', value: "'Space Grotesk', sans-serif" },
  { label: 'JetBrains Mono', value: "'JetBrains Mono', monospace" },
  { label: 'System UI', value: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" },
];

export const DEFAULT_DASHBOARD_WIDGETS = [
  { id: 'overview', title: 'Overview Metrics', visible: true, order: 0 },
  { id: 'quickAdd', title: 'Quick Capture', visible: true, order: 1 },
  { id: 'progress', title: 'Progress & Monthly Activity', visible: true, order: 2 },
  { id: 'preview', title: 'Curated Bucket List Preview', visible: true, order: 3 },
  { id: 'inspiration', title: 'Random Picker & Inspiration', visible: true, order: 4 },
  { id: 'timeline', title: 'Recent Achievements', visible: true, order: 5 },
];

export const DEFAULT_AI_CONFIG = {
  apiKey: '',
  model: 'openai/gpt-4o-mini',
  endpoint: 'https://openrouter.ai/api/v1/chat/completions',
  temperature: 0.5,
  maxTokens: 1600,
  systemPrompt:
    'You are BucketList AI, a thoughtful, structured personal life planner. Help users prioritize, break down, and discover meaningful life experiences while respecting their personal importance ratings, target dates, difficulty, and locked priorities.',
};

export const OPENROUTER_MODELS = [
  { id: 'openai/gpt-4o-mini', label: 'GPT-4o Mini (Fast & Balanced)' },
  { id: 'openai/gpt-4o', label: 'GPT-4o (High Reasoning)' },
  { id: 'anthropic/claude-3.5-sonnet', label: 'Claude 3.5 Sonnet' },
  { id: 'google/gemini-2.0-flash-001', label: 'Gemini 2.0 Flash' },
  { id: 'meta-llama/llama-3.3-70b-instruct', label: 'Llama 3.3 70B Instruct' },
  { id: 'deepseek/deepseek-chat', label: 'DeepSeek V3 Chat' },
];

export const DIFFICULTY_LEVELS = ['Easy', 'Moderate', 'Challenging', 'Epic'];

export const ITEM_STATUSES = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  SOMEDAY: 'someday',
  ARCHIVED: 'archived',
};

export const INITIAL_SAMPLE_ITEMS = [];


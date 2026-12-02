function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportFullBackupJSON(state, includeSensitiveApiKey = false) {
  const safeState = {
    ...state,
    aiConfig: {
      ...state.aiConfig,
      apiKey: includeSensitiveApiKey ? state.aiConfig?.apiKey || '' : '',
    },
    exportedAt: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(safeState, null, 2)], { type: 'application/json' });
  const dateTag = new Date().toISOString().slice(0, 10);
  triggerDownload(blob, `bucketlist-ai-backup-${dateTag}.json`);
}

export function exportThemeJSON(themeConfig) {
  const payload = {
    type: 'bucketlist-ai-theme',
    exportedAt: new Date().toISOString(),
    themeConfig,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  triggerDownload(blob, `bucketlist-ai-theme-${new Date().toISOString().slice(0, 10)}.json`);
}

function csvEscape(val) {
  const str = String(val ?? '');
  if (str.includes('"') || str.includes(',') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportItemsCSV(items, categories) {
  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const headers = [
    'ID',
    'Title',
    'Description',
    'Category',
    'Status',
    'Priority',
    'Personal Rating',
    'Difficulty',
    'Estimated Duration',
    'Target Date',
    'Created At',
    'Completed At',
    'Tags',
    'Location',
    'Notes',
  ];

  const rows = items.map((item) => [
    item.id,
    item.title,
    item.description,
    catMap.get(item.categoryId) || 'Uncategorized',
    item.status,
    item.priority,
    item.personalRating,
    item.difficulty,
    item.estimatedDuration,
    item.targetDate,
    item.createdAt,
    item.completedAt || '',
    Array.isArray(item.tags) ? item.tags.join('; ') : '',
    item.location || '',
    item.notes || '',
  ]);

  const csvContent = [headers, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `bucketlist-items-${new Date().toISOString().slice(0, 10)}.csv`);
}


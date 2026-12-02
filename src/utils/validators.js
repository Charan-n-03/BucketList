export function isValidUrl(value) {
  if (!value || typeof value !== 'string') return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateItemInput(data) {
  const errors = {};
  if (!data.title || !data.title.trim()) {
    errors.title = 'Title is required.';
  } else if (data.title.trim().length > 180) {
    errors.title = 'Title must be 180 characters or fewer.';
  }

  if (!data.categoryId) {
    errors.categoryId = 'Please choose a category.';
  }

  if (data.imageUrl && !isValidUrl(data.imageUrl)) {
    errors.imageUrl = 'Image URL must start with http:// or https://.';
  }

  if (Array.isArray(data.links)) {
    const invalidLink = data.links.find((l) => l && !isValidUrl(l));
    if (invalidLink) {
      errors.links = `Invalid URL: ${invalidLink}`;
    }
  }

  const rating = Number(data.personalRating);
  if (Number.isNaN(rating) || rating < 1 || rating > 5) {
    errors.personalRating = 'Importance rating must be between 1 and 5.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateCategoryInput(data, existingCategories = [], editingId = null) {
  const errors = {};
  const name = (data.name || '').trim();
  if (!name) {
    errors.name = 'Category name is required.';
  } else if (name.length > 48) {
    errors.name = 'Category name must be 48 characters or fewer.';
  } else {
    const duplicate = existingCategories.find(
      (c) => c.id !== editingId && c.name.toLowerCase() === name.toLowerCase()
    );
    if (duplicate) {
      errors.name = 'A category with this name already exists.';
    }
  }
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateBackupPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    return { valid: false, error: 'Backup file is not a valid JSON object.' };
  }
  if (!Array.isArray(payload.items)) {
    return { valid: false, error: 'Backup is missing the bucket list items array.' };
  }
  if (!Array.isArray(payload.categories)) {
    return { valid: false, error: 'Backup is missing the categories array.' };
  }
  return { valid: true, error: null };
}


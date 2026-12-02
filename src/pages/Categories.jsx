import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  FolderPlus,
  Layers,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORY_ICON_OPTIONS } from '../utils/constants';
import { hexToRgba } from '../utils/helpers';
import { validateCategoryInput } from '../utils/validators';
import { IconRenderer } from '../components/common/IconRenderer';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { BucketItemCard } from '../components/bucketlist/BucketItemCard';

const COLOR_PRESETS = [
  '#6366f1',
  '#8b5cf6',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#ec4899',
  '#14b8a6',
  '#3b82f6',
  '#f97316',
];

export default function Categories() {
  const {
    categories,
    items,
    addCategory,
    updateCategory,
    deleteCategory,
    reorderCategories,
    prioritizeBucketList,
    aiBusy,
  } = useApp();

  const [selectedCatId, setSelectedCatId] = useState(categories[0]?.id || null);
  const [editingCatId, setEditingCatId] = useState(null);
  const [catToDelete, setCatToDelete] = useState(null);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    name: '',
    icon: 'Star',
    color: '#3b82f6',
    priority: 3,
    parentId: '',
    displayPreference: 'grid',
    description: '',
  });

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [categories]
  );

  const selectedCat = sortedCategories.find((c) => c.id === selectedCatId) || sortedCategories[0];

  const categoryItems = useMemo(() => {
    if (!selectedCat) return [];
    const childIds = sortedCategories.filter((c) => c.parentId === selectedCat.id).map((c) => c.id);
    const ids = new Set([selectedCat.id, ...childIds]);
    return items
      .filter((i) => ids.has(i.categoryId) && i.status !== 'archived')
      .sort((a, b) => (a.priority || 99) - (b.priority || 99));
  }, [items, selectedCat, sortedCategories]);

  const startEdit = (cat) => {
    setEditingCatId(cat.id);
    setForm({
      name: cat.name,
      icon: cat.icon || 'Star',
      color: cat.color || '#3b82f6',
      priority: cat.priority || 3,
      parentId: cat.parentId || '',
      displayPreference: cat.displayPreference || 'grid',
      description: cat.description || '',
    });
    setErrors({});
  };

  const resetForm = () => {
    setEditingCatId(null);
    setForm({
      name: '',
      icon: 'Star',
      color: '#3b82f6',
      priority: 3,
      parentId: '',
      displayPreference: 'grid',
      description: '',
    });
    setErrors({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateCategoryInput(form, categories, editingCatId);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const payload = {
      ...form,
      name: form.name.trim(),
      parentId: form.parentId || null,
      priority: Number(form.priority),
    };

    if (editingCatId) {
      updateCategory(editingCatId, payload);
      resetForm();
    } else {
      addCategory(payload);
      resetForm();
    }
  };

  const moveCategory = (index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= sortedCategories.length) return;
    const ids = sortedCategories.map((c) => c.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(targetIdx, 0, moved);
    reorderCategories(ids);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-base)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Categories & Subcategories</h1>
          <p className="muted-text" style={{ margin: '3px 0 0' }}>
            Create, nest, reorder, color-code, and prioritize your bucket list categories.
          </p>
        </div>

        {selectedCat && (
          <Button
            variant="solid"
            onClick={() => prioritizeBucketList(selectedCat.id)}
            disabled={aiBusy}
          >
            <Sparkles size={15} />
            {aiBusy ? 'Prioritizing...' : `AI Prioritize "${selectedCat.name}"`}
          </Button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 'var(--spacing-base)', alignItems: 'start' }}>
        {/* Left: Category List + Reordering */}
        <div className="glass-panel" style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Layers size={17} /> All Categories ({sortedCategories.length})
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {sortedCategories.map((cat, idx) => {
              const count = items.filter((i) => i.categoryId === cat.id && i.status !== 'archived').length;
              const isSelected = selectedCat?.id === cat.id;
              const parent = cat.parentId ? sortedCategories.find((p) => p.id === cat.parentId) : null;
              return (
                <div
                  key={cat.id}
                  onClick={() => setSelectedCatId(cat.id)}
                  className="glass-surface"
                  style={{
                    padding: '10px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    cursor: 'pointer',
                    marginLeft: parent ? 18 : 0,
                    borderColor: isSelected ? cat.color : undefined,
                    background: isSelected ? hexToRgba(cat.color, 0.14) : undefined,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        background: hexToRgba(cat.color, 0.18),
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <IconRenderer name={cat.icon} size={17} color={cat.color} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{cat.name}</div>
                      <div className="muted-text" style={{ fontSize: '0.75rem' }}>
                        {count} items • P{cat.priority || 3} • {cat.displayPreference || 'grid'}
                        {parent ? ` • in ${parent.name}` : ''}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 2 }} onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="bl-btn bl-btn-ghost bl-btn-sm"
                      style={{ padding: 4 }}
                      onClick={() => moveCategory(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Move category up"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="bl-btn bl-btn-ghost bl-btn-sm"
                      style={{ padding: 4 }}
                      onClick={() => moveCategory(idx, 1)}
                      disabled={idx === sortedCategories.length - 1}
                      aria-label="Move category down"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="bl-btn bl-btn-ghost bl-btn-sm"
                      style={{ padding: 4 }}
                      onClick={() => startEdit(cat)}
                      aria-label={`Edit ${cat.name}`}
                    >
                      <Edit3 size={13} />
                    </button>
                    {sortedCategories.length > 1 && (
                      <button
                        type="button"
                        className="bl-btn bl-btn-ghost bl-btn-sm"
                        style={{ padding: 4, color: 'var(--danger)' }}
                        onClick={() => setCatToDelete(cat)}
                        aria-label={`Delete ${cat.name}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Category Editor Form */}
        <form
          onSubmit={handleSubmit}
          className="glass-panel"
          style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 13 }}
        >
          <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FolderPlus size={18} color="var(--accent-color)" />
            {editingCatId ? 'Edit Category' : 'Create Custom Category'}
          </h3>

          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
              Category Name *
            </label>
            <input
              type="text"
              className="glass-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Festivals & Concerts"
            />
            {errors.name && <span style={{ color: 'var(--danger)', fontSize: '0.78rem' }}>{errors.name}</span>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
                Parent Category (Nesting)
              </label>
              <select
                className="glass-input glass-select"
                value={form.parentId}
                onChange={(e) => setForm({ ...form, parentId: e.target.value })}
              >
                <option value="">None (Top-level)</option>
                {sortedCategories
                  .filter((c) => c.id !== editingCatId)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
                Category Priority (1–5)
              </label>
              <select
                className="glass-input glass-select"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })}
              >
                <option value={5}>5 — Essential</option>
                <option value={4}>4 — High</option>
                <option value={3}>3 — Normal</option>
                <option value={2}>2 — Low</option>
                <option value={1}>1 — Casual</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
              Display Preference
            </label>
            <select
              className="glass-input glass-select"
              value={form.displayPreference}
              onChange={(e) => setForm({ ...form, displayPreference: e.target.value })}
            >
              <option value="grid">Grid</option>
              <option value="list">List</option>
              <option value="card">Card</option>
              <option value="compact">Compact</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>
              Category Color
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {COLOR_PRESETS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setForm({ ...form, color: c })}
                  aria-label={`Select color ${c}`}
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    background: c,
                    border: form.color === c ? '3px solid var(--text-primary)' : '2px solid transparent',
                    cursor: 'pointer',
                  }}
                />
              ))}
              <input
                type="color"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                aria-label="Custom category color"
                style={{ width: 34, height: 28, border: 'none', background: 'transparent', cursor: 'pointer' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 6 }}>
              Icon
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(36px, 1fr))', gap: 6 }}>
              {CATEGORY_ICON_OPTIONS.map((iconName) => (
                <button
                  key={iconName}
                  type="button"
                  onClick={() => setForm({ ...form, icon: iconName })}
                  title={iconName}
                  style={{
                    height: 36,
                    borderRadius: 10,
                    display: 'grid',
                    placeItems: 'center',
                    cursor: 'pointer',
                    border:
                      form.icon === iconName
                        ? `2px solid ${form.color}`
                        : '1px solid rgba(var(--border-subtle-rgb), 0.12)',
                    background:
                      form.icon === iconName ? hexToRgba(form.color, 0.16) : 'transparent',
                  }}
                >
                  <IconRenderer name={iconName} size={17} color={form.icon === iconName ? form.color : 'var(--text-secondary)'} />
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
            {editingCatId && (
              <Button variant="ghost" onClick={resetForm}>
                Cancel Edit
              </Button>
            )}
            <Button type="submit" variant="solid">
              {editingCatId ? 'Update Category' : 'Create Category'}
            </Button>
          </div>
        </form>
      </div>

      {/* Items inside selected category */}
      {selectedCat && (
        <section className="glass-panel" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <IconRenderer name={selectedCat.icon} size={20} color={selectedCat.color} />
              <h3 className="section-title">{selectedCat.name} Items ({categoryItems.length})</h3>
            </div>
            <span className="badge-chip">View: {selectedCat.displayPreference || 'grid'}</span>
          </div>

          {categoryItems.length === 0 ? (
            <p className="muted-text" style={{ margin: 0 }}>
              No items in {selectedCat.name} yet.
            </p>
          ) : (
            <div className={selectedCat.displayPreference === 'list' ? 'list-stack' : 'grid-auto-cards'}>
              {categoryItems.map((item) => (
                <BucketItemCard key={item.id} item={item} layoutOverride={selectedCat.displayPreference} />
              ))}
            </div>
          )}
        </section>
      )}

      <ConfirmDialog
        open={Boolean(catToDelete)}
        title="Delete Category"
        message={`Delete "${catToDelete?.name}"? Any items in this category will safely move to another category.`}
        confirmText="Delete Category"
        onConfirm={() => {
          const targetId = catToDelete.id;
          setCatToDelete(null);
          deleteCategory(targetId);
          if (selectedCatId === targetId) setSelectedCatId(null);
        }}
        onCancel={() => setCatToDelete(null)}
      />
    </div>
  );
}


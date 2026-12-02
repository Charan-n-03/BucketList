import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DIFFICULTY_LEVELS } from '../../utils/constants';
import { generateId } from '../../utils/helpers';
import { validateItemInput } from '../../utils/validators';
import { Button } from '../common/Button';

const EMPTY_FORM = {
  title: '',
  description: '',
  categoryId: 'cat-todo',
  priority: 2,
  personalRating: 4,
  difficulty: 'Moderate',
  estimatedDuration: '',
  status: 'pending',
  targetDate: '',
  tagsText: '',
  location: '',
  linksText: '',
  imageUrl: '',
  notes: '',
  reminderAt: '',
  priorityLocked: false,
  subtasks: [],
};

export function ItemFormModal() {
  const { isAddModalOpen, editingItem, closeItemModal, categories, addItem, updateItem } = useApp();
  const [form, setForm] = useState(EMPTY_FORM);
  const [newSubtask, setNewSubtask] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isAddModalOpen) return;
    if (editingItem) {
      setForm({
        title: editingItem.title || '',
        description: editingItem.description || '',
        categoryId: editingItem.categoryId || categories[0]?.id || 'cat-todo',
        priority: editingItem.priority || 2,
        personalRating: editingItem.personalRating || 4,
        difficulty: editingItem.difficulty || 'Moderate',
        estimatedDuration: editingItem.estimatedDuration || '',
        status: editingItem.status || 'pending',
        targetDate: editingItem.targetDate || '',
        tagsText: Array.isArray(editingItem.tags) ? editingItem.tags.join(', ') : '',
        location: editingItem.location || '',
        linksText: Array.isArray(editingItem.links) ? editingItem.links.join(', ') : '',
        imageUrl: editingItem.imageUrl || '',
        notes: editingItem.notes || '',
        reminderAt: editingItem.reminderAt || '',
        priorityLocked: Boolean(editingItem.priorityLocked),
        subtasks: Array.isArray(editingItem.subtasks) ? editingItem.subtasks : [],
      });
    } else {
      setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id || 'cat-todo' });
    }
    setErrors({});
    setNewSubtask('');
  }, [isAddModalOpen, editingItem, categories]);

  useEffect(() => {
    if (!isAddModalOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeItemModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isAddModalOpen, closeItemModal]);

  const handleAddSubtask = () => {
    if (!newSubtask.trim()) return;
    setForm((prev) => ({
      ...prev,
      subtasks: [...prev.subtasks, { id: generateId('st'), title: newSubtask.trim(), completed: false }],
    }));
    setNewSubtask('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const tags = form.tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const links = form.linksText
      .split(',')
      .map((l) => l.trim())
      .filter(Boolean);

    const payload = {
      ...form,
      tags,
      links,
      priority: Number(form.priority),
      personalRating: Number(form.personalRating),
    };

    const validation = validateItemInput(payload);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    if (editingItem) {
      updateItem(editingItem.id, {
        ...payload,
        completedAt:
          payload.status === 'completed'
            ? editingItem.completedAt || new Date().toISOString()
            : null,
      });
    } else {
      addItem(payload);
    }
    closeItemModal();
  };

  return (
    <AnimatePresence>
      {isAddModalOpen && (
        <motion.div
          className="glass-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeItemModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="item-modal-title"
        >
          <motion.div
            className="glass-panel"
            style={{
              width: '100%',
              maxWidth: 680,
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: 24,
            }}
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <h2 id="item-modal-title" style={{ margin: 0, fontSize: '1.25rem' }}>
                {editingItem ? 'Edit Bucket List Item' : 'New Bucket List Dream'}
              </h2>
              <button
                type="button"
                onClick={closeItemModal}
                aria-label="Close modal"
                className="bl-btn bl-btn-ghost bl-btn-sm"
                style={{ padding: 6 }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
                  Title *
                </label>
                <input
                  type="text"
                  className="glass-input"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., Hike the Inca Trail to Machu Picchu"
                  autoFocus
                />
                {errors.title && <span style={{ color: 'var(--danger)', fontSize: '0.78rem' }}>{errors.title}</span>}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
                  Description
                </label>
                <textarea
                  rows={2}
                  className="glass-input"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Why does this matter to you?"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
                    Category
                  </label>
                  <select
                    className="glass-input glass-select"
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
                    Status
                  </label>
                  <select
                    className="glass-input glass-select"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option value="pending">Pending</option>
                    <option value="someday">Someday / Wishlist</option>
                    <option value="completed">Completed</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
                    Priority (1 = Highest)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    className="glass-input"
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
                    Personal Importance (1–5)
                  </label>
                  <select
                    className="glass-input glass-select"
                    value={form.personalRating}
                    onChange={(e) => setForm({ ...form, personalRating: Number(e.target.value) })}
                  >
                    <option value={5}>5 — Life-defining</option>
                    <option value={4}>4 — High Importance</option>
                    <option value={3}>3 — Meaningful</option>
                    <option value={2}>2 — Nice to have</option>
                    <option value={1}>1 — Casual</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
                    Difficulty
                  </label>
                  <select
                    className="glass-input glass-select"
                    value={form.difficulty}
                    onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                  >
                    {DIFFICULTY_LEVELS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
                    Estimated Duration
                  </label>
                  <input
                    type="text"
                    className="glass-input"
                    value={form.estimatedDuration}
                    onChange={(e) => setForm({ ...form, estimatedDuration: e.target.value })}
                    placeholder="e.g., 2 hours, 5 days"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
                    Target Date
                  </label>
                  <input
                    type="date"
                    className="glass-input"
                    value={form.targetDate}
                    onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
                    Local Reminder (while app is open)
                  </label>
                  <input
                    type="datetime-local"
                    className="glass-input"
                    value={form.reminderAt}
                    onChange={(e) => setForm({ ...form, reminderAt: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
                    Location
                  </label>
                  <input
                    type="text"
                    className="glass-input"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="City, venue, or country"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    className="glass-input"
                    value={form.tagsText}
                    onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                    placeholder="travel, summer, solo"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
                    Image URL
                  </label>
                  <input
                    type="url"
                    className="glass-input"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="https://..."
                  />
                  {errors.imageUrl && (
                    <span style={{ color: 'var(--danger)', fontSize: '0.78rem' }}>{errors.imageUrl}</span>
                  )}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
                  Reference Links (comma separated URLs)
                </label>
                <input
                  type="text"
                  className="glass-input"
                  value={form.linksText}
                  onChange={(e) => setForm({ ...form, linksText: e.target.value })}
                  placeholder="https://example.com/guide"
                />
                {errors.links && <span style={{ color: 'var(--danger)', fontSize: '0.78rem' }}>{errors.links}</span>}
              </div>

              {/* Goal Breakdown Subtasks */}
              <div className="glass-surface" style={{ padding: 12 }}>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 8 }}>
                  Goal Breakdown (Subtasks)
                </label>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  <input
                    type="text"
                    className="glass-input"
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSubtask();
                      }
                    }}
                    placeholder="Add a smaller milestone..."
                  />
                  <Button variant="glass" onClick={handleAddSubtask}>
                    <Plus size={15} /> Add Step
                  </Button>
                </div>
                {form.subtasks.map((st) => (
                  <div
                    key={st.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '4px 6px',
                      fontSize: '0.86rem',
                    }}
                  >
                    <span>• {st.title}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          subtasks: prev.subtasks.filter((s) => s.id !== st.id),
                        }))
                      }
                      style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: 5 }}>
                  Personal Notes
                </label>
                <textarea
                  rows={2}
                  className="glass-input"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Reflections, ideas, packing notes..."
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.88rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.priorityLocked}
                  onChange={(e) => setForm({ ...form, priorityLocked: e.target.checked })}
                  style={{ accentColor: 'var(--accent-color)' }}
                />
                Lock priority (prevent AI from changing this item’s rank)
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <Button variant="ghost" onClick={closeItemModal}>
                  Cancel
                </Button>
                <Button type="submit" variant="solid">
                  {editingItem ? 'Save Changes' : 'Add to Bucket List'}
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}


import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Clock, MapPin, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDate } from '../../utils/helpers';
import { CustomCheckbox } from '../bucketlist/CustomCheckbox';
import { ScribbleTitle } from '../bucketlist/ScribbleTitle';
import { Button } from '../common/Button';

export function FocusModeModal() {
  const { focusItem, setFocusItem, items, categories, toggleCompleteItem, toggleSubtask } = useApp();
  const liveItem = focusItem ? items.find((i) => i.id === focusItem.id) || focusItem : null;
  const category = liveItem ? categories.find((c) => c.id === liveItem.categoryId) : null;

  useEffect(() => {
    if (!liveItem) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setFocusItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [liveItem, setFocusItem]);

  return (
    <AnimatePresence>
      {liveItem && (
        <motion.div
          className="glass-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setFocusItem(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Focus Mode"
        >
          <motion.div
            className="glass-panel"
            style={{ width: '100%', maxWidth: 580, padding: 30 }}
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <span className="badge-chip" style={{ color: category?.color || 'var(--accent-color)' }}>
                Focus Mode • {category?.name || 'Goal'}
              </span>
              <button
                type="button"
                onClick={() => setFocusItem(null)}
                className="bl-btn bl-btn-ghost bl-btn-sm"
                aria-label="Exit Focus Mode"
                style={{ padding: 6 }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 16 }}>
              <div style={{ paddingTop: 4 }}>
                <CustomCheckbox
                  checked={liveItem.status === 'completed'}
                  onChange={() => toggleCompleteItem(liveItem.id)}
                />
              </div>
              <ScribbleTitle
                title={liveItem.title}
                completed={liveItem.status === 'completed'}
                as="h2"
                style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}
              />
            </div>

            {liveItem.description && (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.98rem', marginBottom: 18 }}>
                {liveItem.description}
              </p>
            )}

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 18 }}>
              {liveItem.estimatedDuration && (
                <span className="badge-chip">
                  <Clock size={13} /> {liveItem.estimatedDuration}
                </span>
              )}
              {liveItem.targetDate && (
                <span className="badge-chip">
                  <Calendar size={13} /> Target: {formatDate(liveItem.targetDate)}
                </span>
              )}
              {liveItem.location && (
                <span className="badge-chip">
                  <MapPin size={13} /> {liveItem.location}
                </span>
              )}
            </div>

            {liveItem.subtasks?.length > 0 && (
              <div className="glass-surface" style={{ padding: 14, marginBottom: 18 }}>
                <div style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: 8 }}>Action Steps</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {liveItem.subtasks.map((st) => (
                    <label key={st.id} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={st.completed}
                        onChange={() => toggleSubtask(liveItem.id, st.id)}
                        style={{ accentColor: 'var(--checkbox-color)' }}
                      />
                      <span style={{ textDecoration: st.completed ? 'line-through' : 'none' }}>{st.title}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {liveItem.notes && (
              <div className="glass-surface" style={{ padding: 14, marginBottom: 18 }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 4 }}>Notes</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{liveItem.notes}</div>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <Button variant="glass" onClick={() => setFocusItem(null)}>
                Close Focus
              </Button>
              <Button variant="solid" onClick={() => toggleCompleteItem(liveItem.id)}>
                {liveItem.status === 'completed' ? 'Undo Completion' : 'Complete Dream'}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}


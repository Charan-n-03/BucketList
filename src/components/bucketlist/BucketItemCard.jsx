import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Archive,
  Calendar,
  Check,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  Lock,
  MapPin,
  Maximize2,
  Sparkles,
  Star,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { formatDate, formatRelativeDays, hexToRgba } from '../../utils/helpers';
import { CustomCheckbox } from './CustomCheckbox';
import { ScribbleTitle } from './ScribbleTitle';
import { IconRenderer } from '../common/IconRenderer';
import { ConfirmDialog } from '../common/ConfirmDialog';

export function BucketItemCard({ item, layoutOverride }) {
  const {
    categories,
    toggleCompleteItem,
    toggleArchiveItem,
    togglePriorityLock,
    toggleSubtask,
    duplicateItem,
    deleteItem,
    openEditItemModal,
    setFocusItem,
    acceptAIRecommendation,
    rejectAIRecommendation,
  } = useApp();
  const { themeConfig } = useTheme();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const layout = layoutOverride || themeConfig.layout?.mode || 'grid';
  const isCompact = layout === 'compact';
  const isCompleted = item.status === 'completed';
  const isArchived = item.status === 'archived';
  const isSomeday = item.status === 'someday';

  const category = categories.find((c) => c.id === item.categoryId);
  const catColor = category?.color || '#3b82f6';
  const relDate = formatRelativeDays(item.targetDate);
  const isOverdue = relDate && relDate.includes('overdue') && !isCompleted;

  const subtasks = item.subtasks || [];
  const completedSubtasks = subtasks.filter((s) => s.completed).length;

  const seed = item.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  return (
    <>
      <motion.article
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.2 }}
        className={`glass-panel glass-card-interactive`}
        style={{
          padding: isCompact ? '10px 14px' : layout === 'comfortable' ? '22px' : '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: isCompact ? 6 : 11,
          opacity: isArchived ? 0.66 : 1,
          borderLeft: `3px solid ${isCompleted ? 'var(--success)' : catColor}`,
        }}
      >
        {/* Optional Image Banner */}
        {!isCompact && item.imageUrl && (
          <div
            style={{
              height: 140,
              borderRadius: 'calc(var(--radius-base) * 0.58)',
              overflow: 'hidden',
              marginBottom: 2,
              background: 'rgba(var(--border-subtle-rgb), 0.05)',
            }}
          >
            <img
              src={item.imageUrl}
              alt={item.title}
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        )}

        {/* Top Row: Checkbox + Title + Quick Badges */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ paddingTop: 2 }}>
            <CustomCheckbox
              checked={isCompleted}
              onChange={() => toggleCompleteItem(item.id)}
              label={`Mark "${item.title}" as ${isCompleted ? 'pending' : 'completed'}`}
            />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <ScribbleTitle
                title={item.title}
                completed={isCompleted}
                seed={seed}
                style={{
                  fontWeight: 600,
                  fontSize: isCompact ? '0.94rem' : '1.03rem',
                  lineHeight: 1.35,
                }}
              />
              {isSomeday && (
                <span className="badge-chip" style={{ background: 'rgba(139, 92, 246, 0.14)', color: '#8b5cf6' }}>
                  Someday
                </span>
              )}
              {isArchived && <span className="badge-chip">Archived</span>}
            </div>

            {!isCompact && item.description && (
              <p
                style={{
                  margin: '5px 0 0',
                  fontSize: '0.86rem',
                  color: 'var(--text-secondary)',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {item.description}
              </p>
            )}
          </div>

          {/* Priority Pill + Lock */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
            <span
              className="badge-chip"
              title="Priority rank in category"
              style={{
                background: hexToRgba(catColor, 0.14),
                color: catColor,
                fontWeight: 600,
              }}
            >
              P{item.priority || 3}
            </span>
            <button
              type="button"
              onClick={() => togglePriorityLock(item.id)}
              title={item.priorityLocked ? 'Priority locked (AI will not change)' : 'Lock priority'}
              aria-label="Toggle priority lock"
              className="bl-btn bl-btn-ghost bl-btn-sm"
              style={{ padding: 5, color: item.priorityLocked ? 'var(--warning)' : 'var(--text-muted)' }}
            >
              {item.priorityLocked ? <Lock size={14} /> : <Unlock size={14} />}
            </button>
          </div>
        </div>

        {/* Metadata chips */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
          {category && (
            <span
              className="badge-chip"
              style={{
                background: hexToRgba(catColor, 0.12),
                color: catColor,
              }}
            >
              <IconRenderer name={category.icon} size={12} color={catColor} />
              {category.name}
            </span>
          )}

          {!isCompact && item.difficulty && (
            <span className="badge-chip">{item.difficulty}</span>
          )}

          {!isCompact && item.estimatedDuration && (
            <span className="badge-chip">
              <Clock size={12} />
              {item.estimatedDuration}
            </span>
          )}

          {item.targetDate && (
            <span
              className="badge-chip"
              style={{
                color: isOverdue ? 'var(--danger)' : 'var(--text-secondary)',
                background: isOverdue ? 'rgba(239, 68, 68, 0.12)' : undefined,
              }}
            >
              <Calendar size={12} />
              {relDate || formatDate(item.targetDate)}
            </span>
          )}

          {!isCompact && item.location && (
            <span className="badge-chip">
              <MapPin size={12} />
              {item.location}
            </span>
          )}

          {/* Personal Rating Stars */}
          <span
            className="badge-chip"
            title={`Personal importance: ${item.personalRating}/5`}
            style={{ gap: 2 }}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                size={11}
                fill={n <= (item.personalRating || 0) ? '#f59e0b' : 'none'}
                color={n <= (item.personalRating || 0) ? '#f59e0b' : 'var(--text-muted)'}
              />
            ))}
          </span>
        </div>

        {/* Tags & Links */}
        {!isCompact && ((item.tags && item.tags.length > 0) || (item.links && item.links.length > 0)) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            {(item.tags || []).slice(0, 5).map((tag) => (
              <span
                key={tag}
                style={{
                  fontSize: '0.73rem',
                  padding: '2px 8px',
                  borderRadius: 9999,
                  border: '1px solid rgba(var(--border-subtle-rgb), 0.12)',
                  color: 'var(--text-muted)',
                }}
              >
                #{tag}
              </span>
            ))}
            {(item.links || []).map((link, idx) => (
              <a
                key={idx}
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="badge-chip"
                style={{ textDecoration: 'none', color: 'var(--accent-color)' }}
              >
                <ExternalLink size={11} />
                Ref {idx + 1}
              </a>
            ))}
          </div>
        )}

        {/* Subtasks Goal Breakdown */}
        {!isCompact && subtasks.length > 0 && (
          <div className="glass-surface" style={{ padding: '9px 12px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.77rem',
                color: 'var(--text-secondary)',
                marginBottom: 6,
              }}
            >
              <span>Steps ({completedSubtasks}/{subtasks.length})</span>
              <span>{Math.round((completedSubtasks / subtasks.length) * 100)}%</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {subtasks.map((st) => (
                <label
                  key={st.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                    color: st.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={st.completed}
                    onChange={() => toggleSubtask(item.id, st.id)}
                    style={{ accentColor: 'var(--checkbox-color)' }}
                  />
                  <span style={{ textDecoration: st.completed ? 'line-through' : 'none' }}>{st.title}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* AI Recommendation Banner */}
        {!isCompact &&
          item.aiRecommendation &&
          item.aiRecommendation.status !== 'rejected' &&
          !isCompleted && (
            <div
              className="glass-surface"
              style={{
                padding: '10px 12px',
                borderColor: 'color-mix(in srgb, var(--theme-global-accentA) 38%, rgba(255,255,255,0.12))',
                background: 'color-mix(in srgb, var(--theme-global-accentA) 10%, rgba(255,255,255,0.03))',
                display: 'flex',
                flexDirection: 'column',
                gap: 5,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                  }}
                >
                  <Sparkles size={13} />
                  AI Suggested Rank #{item.aiRecommendation.rank}
                  {item.aiRecommendation.isNeglected && (
                    <span
                      style={{
                        background: 'rgba(245, 158, 11, 0.2)',
                        color: '#d97706',
                        padding: '1px 6px',
                        borderRadius: 9999,
                        fontSize: '0.7rem',
                      }}
                    >
                      Neglected
                    </span>
                  )}
                </span>

                {item.aiRecommendation.status === 'pending' && !item.priorityLocked && (
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      type="button"
                      onClick={() => acceptAIRecommendation(item.id)}
                      className="bl-btn bl-btn-solid bl-btn-sm"
                      style={{ padding: '3px 9px', fontSize: '0.74rem' }}
                    >
                      <Check size={12} /> Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => rejectAIRecommendation(item.id)}
                      className="bl-btn bl-btn-ghost bl-btn-sm"
                      style={{ padding: '3px 7px', fontSize: '0.74rem' }}
                      aria-label="Reject AI recommendation"
                    >
                      <X size={12} />
                    </button>
                  </div>
                )}
              </div>
              <div style={{ fontSize: '0.79rem', color: 'var(--text-secondary)' }}>
                {item.aiRecommendation.reasoning}
              </div>
              {item.aiRecommendation.nextAction && (
                <div style={{ fontSize: '0.77rem', color: 'var(--text-primary)' }}>
                  <strong>Next:</strong> {item.aiRecommendation.nextAction}
                </div>
              )}
            </div>
          )}

        {/* Footer Actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: isCompact ? 2 : 6,
            borderTop: isCompact ? 'none' : '1px solid rgba(var(--border-subtle-rgb), 0.08)',
          }}
        >
          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            {isCompleted && item.completedAt
              ? `Completed ${formatDate(item.completedAt)}`
              : `Added ${formatDate(item.createdAt)}`}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <button
              type="button"
              onClick={() => setFocusItem(item)}
              className="bl-btn bl-btn-ghost bl-btn-sm"
              title="Focus Mode"
              aria-label="Open in Focus Mode"
              style={{ padding: 6 }}
            >
              <Maximize2 size={14} />
            </button>
            <button
              type="button"
              onClick={() => openEditItemModal(item)}
              className="bl-btn bl-btn-ghost bl-btn-sm"
              title="Edit item"
              aria-label="Edit item"
              style={{ padding: 6 }}
            >
              <Edit3 size={14} />
            </button>
            <button
              type="button"
              onClick={() => duplicateItem(item)}
              className="bl-btn bl-btn-ghost bl-btn-sm"
              title="Duplicate item"
              aria-label="Duplicate item"
              style={{ padding: 6 }}
            >
              <Copy size={14} />
            </button>
            <button
              type="button"
              onClick={() => toggleArchiveItem(item.id)}
              className="bl-btn bl-btn-ghost bl-btn-sm"
              title={isArchived ? 'Unarchive item' : 'Archive item'}
              aria-label={isArchived ? 'Unarchive item' : 'Archive item'}
              style={{ padding: 6 }}
            >
              <Archive size={14} />
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="bl-btn bl-btn-ghost bl-btn-sm"
              title="Delete item"
              aria-label="Delete item"
              style={{ padding: 6, color: 'var(--danger)' }}
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </motion.article>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Bucket List Item"
        message={`Are you sure you want to delete "${item.title}"? This action cannot be undone.`}
        confirmText="Delete"
        onConfirm={() => {
          setConfirmDelete(false);
          deleteItem(item.id);
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}


import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';

export function DashboardCharts() {
  const { items, categories } = useApp();

  const stats = useMemo(() => {
    const activeTotal = items.filter((i) => i.status !== 'archived').length;
    const completed = items.filter((i) => i.status === 'completed').length;
    const pct = activeTotal > 0 ? Math.round((completed / activeTotal) * 100) : 0;

    // Category-wise breakdown
    const catProgress = categories
      .map((cat) => {
        const catItems = items.filter((i) => i.categoryId === cat.id && i.status !== 'archived');
        const catCompleted = catItems.filter((i) => i.status === 'completed').length;
        return {
          ...cat,
          total: catItems.length,
          completed: catCompleted,
          pct: catItems.length > 0 ? Math.round((catCompleted / catItems.length) * 100) : 0,
        };
      })
      .filter((c) => c.total > 0)
      .slice(0, 6);

    // Monthly activity over the last 6 months from real items
    const months = [];
    const now = new Date();
    for (let offset = 5; offset >= 0; offset--) {
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString(undefined, { month: 'short' });
      const addedCount = items.filter((i) => i.createdAt?.startsWith(key)).length;
      const completedCount = items.filter(
        (i) => i.status === 'completed' && i.completedAt?.startsWith(key)
      ).length;
      months.push({ key, label, addedCount, completedCount });
    }
    const maxMonthly = Math.max(1, ...months.map((m) => Math.max(m.addedCount, m.completedCount)));

    return { activeTotal, completed, pct, catProgress, months, maxMonthly };
  }, [items, categories]);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (stats.pct / 100) * circumference;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 'var(--spacing-base)' }}>
      {/* Overall Ring + Monthly Activity */}
      <div className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <h3 className="section-title">Overall Progress & Monthly Activity</h3>

        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', width: 112, height: 112, flexShrink: 0 }}>
            <svg width="112" height="112" viewBox="0 0 112 112" style={{ transform: 'rotate(-90deg)' }}>
              <circle
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke="rgba(var(--border-subtle-rgb), 0.1)"
                strokeWidth="10"
              />
              <circle
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke="var(--accent-color)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 0.6s ease' }}
              />
            </svg>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span style={{ fontSize: '1.3rem', fontWeight: 700 }}>{stats.pct}%</span>
              <span className="muted-text" style={{ fontSize: '0.72rem' }}>
                {stats.completed}/{stats.activeTotal}
              </span>
            </div>
          </div>

          <div style={{ flex: 1, minWidth: 160 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: 8 }}>
              <span>6-Month Activity</span>
              <span>Added vs Done</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 84 }}>
              {stats.months.map((m) => (
                <div
                  key={m.key}
                  style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}
                  title={`${m.label}: ${m.addedCount} added, ${m.completedCount} completed`}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 62 }}>
                    <div
                      style={{
                        width: 7,
                        height: `${Math.max(4, (m.addedCount / stats.maxMonthly) * 58)}px`,
                        borderRadius: 4,
                        background: 'rgba(var(--border-subtle-rgb), 0.22)',
                      }}
                    />
                    <div
                      style={{
                        width: 7,
                        height: `${Math.max(4, (m.completedCount / stats.maxMonthly) * 58)}px`,
                        borderRadius: 4,
                        background: 'var(--success)',
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{m.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Category-wise Progress */}
      <div className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h3 className="section-title">Category-Wise Progress</h3>
        {stats.catProgress.length === 0 ? (
          <p className="muted-text">Add items to categories to see live category progress.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {stats.catProgress.map((cat) => (
              <div key={cat.id} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem' }}>
                  <span style={{ fontWeight: 500 }}>{cat.name}</span>
                  <span className="muted-text" style={{ fontSize: '0.78rem' }}>
                    {cat.completed}/{cat.total} ({cat.pct}%)
                  </span>
                </div>
                <div
                  style={{
                    height: 7,
                    borderRadius: 9999,
                    background: 'rgba(var(--border-subtle-rgb), 0.08)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${cat.pct}%`,
                      height: '100%',
                      borderRadius: 9999,
                      background: cat.color,
                      transition: 'width 0.45s ease',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


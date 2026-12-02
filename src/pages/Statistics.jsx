import React, { useMemo } from 'react';
import { Award, Calendar, CheckCircle2, Flame, Layers, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateStreaks, formatDate } from '../utils/helpers';
import { IconRenderer } from '../components/common/IconRenderer';

export default function Statistics() {
  const { items, categories } = useApp();

  const stats = useMemo(() => {
    const active = items.filter((i) => i.status !== 'archived');
    const completedItems = active.filter((i) => i.status === 'completed');
    const total = active.length;
    const completedCount = completedItems.length;
    const overallPct = total > 0 ? Math.round((completedCount / total) * 100) : 0;

    const { currentStreak, longestStreak } = calculateStreaks(items);

    // Average time to completion (in days)
    const durations = completedItems
      .filter((i) => i.createdAt && i.completedAt)
      .map((i) => Math.max(0, (new Date(i.completedAt) - new Date(i.createdAt)) / 86400000));
    const avgDays =
      durations.length > 0
        ? (durations.reduce((a, b) => a + b, 0) / durations.length).toFixed(1)
        : '—';

    // Category breakdown
    const catBreakdown = categories.map((cat) => {
      const catAll = active.filter((i) => i.categoryId === cat.id);
      const catDone = catAll.filter((i) => i.status === 'completed');
      return {
        ...cat,
        total: catAll.length,
        completed: catDone.length,
        pct: catAll.length > 0 ? Math.round((catDone.length / catAll.length) * 100) : 0,
      };
    });

    const mostActiveCat = [...catBreakdown].sort(
      (a, b) => b.completed - a.completed || b.total - a.total
    )[0];

    // Weekly activity (last 7 days)
    const weekly = [];
    const now = new Date();
    for (let offset = 6; offset >= 0; offset--) {
      const d = new Date(now);
      d.setDate(now.getDate() - offset);
      const dayKey = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString(undefined, { weekday: 'short' });
      const count = completedItems.filter((i) => i.completedAt?.slice(0, 10) === dayKey).length;
      weekly.push({ dayKey, label, count });
    }
    const maxWeekly = Math.max(1, ...weekly.map((w) => w.count));

    // Monthly completion history (last 6 months)
    const monthly = [];
    for (let offset = 5; offset >= 0; offset--) {
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString(undefined, { month: 'short', year: '2-digit' });
      const count = completedItems.filter((i) => i.completedAt?.startsWith(key)).length;
      monthly.push({ key, label, count });
    }
    const maxMonthly = Math.max(1, ...monthly.map((m) => m.count));

    // Chronological achievement timeline
    const timeline = [...completedItems].sort(
      (a, b) => new Date(b.completedAt || 0) - new Date(a.completedAt || 0)
    );

    return {
      total,
      completedCount,
      overallPct,
      currentStreak,
      longestStreak,
      avgDays,
      catBreakdown,
      mostActiveCat,
      weekly,
      maxWeekly,
      monthly,
      maxMonthly,
      timeline,
    };
  }, [items, categories]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-base)' }}>
      <div>
        <h1 className="page-title">Personal Statistics & Achievement Timeline</h1>
        <p className="muted-text" style={{ margin: '3px 0 0' }}>
          Real-time metrics computed directly from your saved bucket list items and completion history.
        </p>
      </div>

      {/* Top KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: 'var(--spacing-base)' }}>
        {[
          { label: 'Total Achievements', value: stats.completedCount, icon: Award, color: '#10b981' },
          { label: 'Overall Completion', value: `${stats.overallPct}%`, icon: TrendingUp, color: '#3b82f6' },
          {
            label: 'Most Active Category',
            value: stats.mostActiveCat?.total > 0 ? stats.mostActiveCat.name : '—',
            icon: Layers,
            color: '#8b5cf6',
          },
          { label: 'Avg Days to Complete', value: stats.avgDays === '—' ? '—' : `${stats.avgDays}d`, icon: Calendar, color: '#0ea5e9' },
          { label: 'Current Streak', value: `${stats.currentStreak}d`, icon: Flame, color: '#f59e0b' },
          { label: 'Longest Streak', value: `${stats.longestStreak}d`, icon: CheckCircle2, color: '#ec4899' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="glass-panel" style={{ padding: 18, display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: `${card.color}20`,
                  color: card.color,
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={20} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '1.2rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {card.value}
                </div>
                <div className="muted-text" style={{ fontSize: '0.78rem' }}>{card.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Weekly + Monthly Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--spacing-base)' }}>
        <div className="glass-panel" style={{ padding: 20 }}>
          <h3 className="section-title" style={{ marginBottom: 16 }}>Weekly Completion Activity (Last 7 Days)</h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 130 }}>
            {stats.weekly.map((w) => (
              <div key={w.dayKey} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{w.count}</span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: 32,
                    height: `${Math.max(6, (w.count / stats.maxWeekly) * 86)}px`,
                    borderRadius: 8,
                    background: w.count > 0 ? 'var(--accent-color)' : 'rgba(var(--border-subtle-rgb), 0.12)',
                    transition: 'height 0.4s ease',
                  }}
                />
                <span className="muted-text" style={{ fontSize: '0.74rem' }}>{w.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel" style={{ padding: 20 }}>
          <h3 className="section-title" style={{ marginBottom: 16 }}>Monthly Completion History</h3>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12, height: 130 }}>
            {stats.monthly.map((m) => (
              <div key={m.key} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{m.count}</span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: 34,
                    height: `${Math.max(6, (m.count / stats.maxMonthly) * 86)}px`,
                    borderRadius: 8,
                    background: m.count > 0 ? 'var(--success)' : 'rgba(var(--border-subtle-rgb), 0.12)',
                    transition: 'height 0.4s ease',
                  }}
                />
                <span className="muted-text" style={{ fontSize: '0.74rem' }}>{m.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="glass-panel" style={{ padding: 20 }}>
        <h3 className="section-title" style={{ marginBottom: 14 }}>Category-Wise Completion</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
          {stats.catBreakdown.map((cat) => (
            <div key={cat.id} className="glass-surface" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                  <IconRenderer name={cat.icon} size={16} color={cat.color} />
                  {cat.name}
                </span>
                <span className="badge-chip">{cat.pct}%</span>
              </div>
              <div style={{ height: 7, borderRadius: 9999, background: 'rgba(var(--border-subtle-rgb), 0.08)', overflow: 'hidden' }}>
                <div style={{ width: `${cat.pct}%`, height: '100%', background: cat.color, borderRadius: 9999 }} />
              </div>
              <div className="muted-text" style={{ fontSize: '0.78rem' }}>
                {cat.completed} completed of {cat.total} items
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chronological Achievement Timeline */}
      <div className="glass-panel" style={{ padding: 20 }}>
        <h3 className="section-title" style={{ marginBottom: 14 }}>Achievement Timeline</h3>
        {stats.timeline.length === 0 ? (
          <p className="muted-text" style={{ margin: 0 }}>
            Complete bucket list dreams to record them in your chronological timeline.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {stats.timeline.map((item) => {
              const cat = categories.find((c) => c.id === item.categoryId);
              return (
                <div
                  key={item.id}
                  className="glass-surface"
                  style={{
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    borderLeft: `3px solid ${cat?.color || 'var(--success)'}`,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.title}</div>
                    <div className="muted-text" style={{ fontSize: '0.8rem' }}>
                      {cat?.name || 'General'} {item.location ? `• ${item.location}` : ''}
                    </div>
                  </div>
                  <span className="badge-chip" style={{ color: 'var(--success)' }}>
                    {formatDate(item.completedAt)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}


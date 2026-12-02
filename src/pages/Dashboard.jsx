import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Layers,
  ListTodo,
  Sliders,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatDate } from '../utils/helpers';
import { BucketItemCard } from '../components/bucketlist/BucketItemCard';
import { QuickAddBar } from '../components/bucketlist/QuickAddBar';
import { DashboardCharts } from '../components/dashboard/DashboardCharts';
import { InspirationPicker } from '../components/dashboard/InspirationPicker';
import { Button } from '../components/common/Button';

export default function Dashboard() {
  const {
    items,
    dashboardWidgets,
    prioritizeBucketList,
    aiBusy,
  } = useApp();
  const [previewTab, setPreviewTab] = useState('priority'); // 'priority' | 'recent' | 'upcoming' | 'completed'

  const metrics = useMemo(() => {
    const nonArchived = items.filter((i) => i.status !== 'archived');
    const total = nonArchived.length;
    const completed = nonArchived.filter((i) => i.status === 'completed').length;
    const pending = nonArchived.filter((i) => i.status === 'pending' || i.status === 'someday').length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    const aiPrioritized = nonArchived.filter((i) => Boolean(i.aiRecommendation)).length;
    const weekAgo = Date.now() - 7 * 86400000;
    const recentlyAdded = nonArchived.filter((i) => new Date(i.createdAt).getTime() >= weekAgo).length;
    return { total, completed, pending, pct, aiPrioritized, recentlyAdded };
  }, [items]);

  const previewItems = useMemo(() => {
    const active = items.filter((i) => i.status !== 'archived');
    if (previewTab === 'priority') {
      return active
        .filter((i) => i.status !== 'completed')
        .sort((a, b) => (a.priority || 99) - (b.priority || 99) || b.personalRating - a.personalRating)
        .slice(0, 4);
    }
    if (previewTab === 'recent') {
      return [...active].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4);
    }
    if (previewTab === 'upcoming') {
      return active
        .filter((i) => i.status !== 'completed' && i.targetDate)
        .sort((a, b) => new Date(a.targetDate) - new Date(b.targetDate))
        .slice(0, 4);
    }
    return active
      .filter((i) => i.status === 'completed')
      .sort((a, b) => new Date(b.completedAt || 0) - new Date(a.completedAt || 0))
      .slice(0, 4);
  }, [items, previewTab]);

  const recentAchievements = useMemo(
    () =>
      items
        .filter((i) => i.status === 'completed')
        .sort((a, b) => new Date(b.completedAt || 0) - new Date(a.completedAt || 0))
        .slice(0, 5),
    [items]
  );

  const orderedWidgets = useMemo(
    () => [...dashboardWidgets].filter((w) => w.visible).sort((a, b) => a.order - b.order),
    [dashboardWidgets]
  );

  const renderWidget = (widget) => {
    switch (widget.id) {
      case 'overview':
        return (
          <section key="overview" aria-label="Overview metrics">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: 'var(--spacing-base)' }}>
              {[
                { label: 'Total Items', value: metrics.total, icon: Layers, color: '#3b82f6' },
                { label: 'Completed', value: metrics.completed, icon: CheckCircle2, color: '#10b981' },
                { label: 'Pending', value: metrics.pending, icon: ListTodo, color: '#f59e0b' },
                { label: 'Completion', value: `${metrics.pct}%`, icon: TrendingUp, color: '#8b5cf6' },
                { label: 'AI Prioritized', value: metrics.aiPrioritized, icon: Sparkles, color: '#ec4899' },
                { label: 'Added (7d)', value: metrics.recentlyAdded, icon: Clock, color: '#0ea5e9' },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="glass-panel glass-card-interactive"
                    style={{ padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14 }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        background: `${stat.color}20`,
                        color: stat.color,
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={20} />
                    </div>
                    <div>
                      <div style={{ fontSize: '1.35rem', fontWeight: 700, lineHeight: 1.15 }}>{stat.value}</div>
                      <div className="muted-text" style={{ fontSize: '0.78rem' }}>{stat.label}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );

      case 'quickAdd':
        return (
          <section key="quickAdd" aria-label="Quick add bucket list item">
            <QuickAddBar />
          </section>
        );

      case 'progress':
        return (
          <section key="progress" aria-label="Progress visualizations">
            <DashboardCharts />
          </section>
        );

      case 'preview':
        return (
          <section key="preview" className="glass-panel" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {[
                  { id: 'priority', label: 'High Priority' },
                  { id: 'recent', label: 'Recently Added' },
                  { id: 'upcoming', label: 'Upcoming Goals' },
                  { id: 'completed', label: 'Recently Completed' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPreviewTab(tab.id)}
                    className={`bl-btn bl-btn-sm ${previewTab === tab.id ? 'bl-btn-solid' : 'bl-btn-ghost'}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <Link to="/bucket-list" className="bl-btn bl-btn-glass bl-btn-sm" style={{ textDecoration: 'none' }}>
                View All <ArrowRight size={14} />
              </Link>
            </div>

            {previewItems.length === 0 ? (
              <p className="muted-text" style={{ margin: '12px 0' }}>
                No items match this view yet. Try adding one above!
              </p>
            ) : (
              <div className="grid-auto-cards">
                {previewItems.map((item) => (
                  <BucketItemCard key={item.id} item={item} layoutOverride="grid" />
                ))}
              </div>
            )}
          </section>
        );

      case 'inspiration':
        return (
          <section key="inspiration" aria-label="Random picker and AI inspiration">
            <InspirationPicker />
          </section>
        );

      case 'timeline':
        return (
          <section key="timeline" className="glass-panel" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Award size={18} color="var(--success)" />
                Recently Completed Achievements
              </h3>
              <Link to="/statistics" className="muted-text" style={{ textDecoration: 'none', fontSize: '0.84rem' }}>
                Full timeline →
              </Link>
            </div>
            {recentAchievements.length === 0 ? (
              <p className="muted-text" style={{ margin: 0 }}>Complete your first item to start your achievement timeline!</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {recentAchievements.map((item) => (
                  <div
                    key={item.id}
                    className="glass-surface"
                    style={{
                      padding: '10px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <span style={{ fontWeight: 500 }}>{item.title}</span>
                    <span className="badge-chip" style={{ color: 'var(--success)' }}>
                      {formatDate(item.completedAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-base)' }}>
      {/* Dashboard Top Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Your Life Dashboard</h1>
          <p className="muted-text" style={{ margin: '3px 0 0' }}>
            Capture what matters, prioritize intelligently, and celebrate every milestone.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button variant="glass" onClick={() => prioritizeBucketList(null)} disabled={aiBusy}>
            <Sparkles size={15} color="var(--accent-color)" />
            {aiBusy ? 'Prioritizing...' : 'AI Prioritize All'}
          </Button>
          <Link to="/customization" className="bl-btn bl-btn-ghost bl-btn-md" style={{ textDecoration: 'none' }}>
            <Sliders size={15} />
            Customize Widgets
          </Link>
        </div>
      </div>

      {orderedWidgets.map(renderWidget)}
    </div>
  );
}


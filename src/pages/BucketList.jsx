import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCheck,
  Filter,
  LayoutGrid,
  List,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { BucketItemCard } from '../components/bucketlist/BucketItemCard';
import { QuickAddBar } from '../components/bucketlist/QuickAddBar';
import { Button } from '../components/common/Button';

export default function BucketList() {
  const {
    items,
    categories,
    globalSearch,
    setGlobalSearch,
    savedFilters,
    saveCustomFilter,
    deleteSavedFilter,
    prioritizeBucketList,
    acceptAllAIRecommendations,
    aiBusy,
    openNewItemModal,
  } = useApp();
  const { themeConfig, updateTheme } = useTheme();

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('active'); // 'all' | 'active' | 'pending' | 'completed' | 'someday' | 'archived'
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('all');
  const [sortBy, setSortBy] = useState('ai_priority');
  const [filterName, setFilterName] = useState('');

  const allTags = useMemo(() => {
    const set = new Set();
    items.forEach((i) => (i.tags || []).forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [items]);

  const catMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const filteredItems = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();

    return items
      .filter((item) => {
        if (statusFilter === 'active' && (item.status === 'archived' || item.status === 'someday')) return false;
        if (
          statusFilter !== 'all' &&
          statusFilter !== 'active' &&
          item.status !== statusFilter
        ) {
          return false;
        }
        if (categoryFilter !== 'all' && item.categoryId !== categoryFilter) return false;
        if (priorityFilter !== 'all' && String(item.priority) !== priorityFilter) return false;
        if (tagFilter !== 'all' && !(item.tags || []).includes(tagFilter)) return false;

        if (q) {
          const catName = catMap.get(item.categoryId)?.name?.toLowerCase() || '';
          const haystack = [
            item.title,
            item.description,
            item.notes,
            item.location,
            catName,
            ...(item.tags || []),
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'ai_priority':
            return (
              (a.aiRecommendation?.rank ?? a.priority ?? 99) -
              (b.aiRecommendation?.rank ?? b.priority ?? 99)
            );
          case 'importance':
            return (b.personalRating || 0) - (a.personalRating || 0);
          case 'newest':
            return new Date(b.createdAt) - new Date(a.createdAt);
          case 'oldest':
            return new Date(a.createdAt) - new Date(b.createdAt);
          case 'alpha':
            return a.title.localeCompare(b.title);
          case 'targetDate':
            if (!a.targetDate && !b.targetDate) return 0;
            if (!a.targetDate) return 1;
            if (!b.targetDate) return -1;
            return new Date(a.targetDate) - new Date(b.targetDate);
          case 'status':
            return a.status.localeCompare(b.status);
          default:
            return 0;
        }
      });
  }, [items, globalSearch, statusFilter, categoryFilter, priorityFilter, tagFilter, sortBy, catMap]);

  const pendingAICount = items.filter((i) => i.aiRecommendation?.status === 'pending').length;

  const layoutMode = themeConfig.layout?.mode || 'grid';
  const cardSize = themeConfig.layout?.cardSize || 'md';
  const containerClass =
    layoutMode === 'list' || layoutMode === 'comfortable'
      ? 'list-stack'
      : layoutMode === 'compact'
      ? 'compact-stack'
      : `grid-auto-cards size-${cardSize}`;

  const handleSaveFilter = () => {
    const name = filterName.trim() || `View ${savedFilters.length + 1}`;
    saveCustomFilter({
      name,
      categoryFilter,
      statusFilter,
      priorityFilter,
      tagFilter,
      sortBy,
    });
    setFilterName('');
  };

  const applySavedFilter = (f) => {
    setCategoryFilter(f.categoryFilter || 'all');
    setStatusFilter(f.statusFilter || 'active');
    setPriorityFilter(f.priorityFilter || 'all');
    setTagFilter(f.tagFilter || 'all');
    setSortBy(f.sortBy || 'ai_priority');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-base)' }}>
      {/* Page Title & AI Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">Bucket List</h1>
          <p className="muted-text" style={{ margin: '3px 0 0' }}>
            {filteredItems.length} item{filteredItems.length === 1 ? '' : 's'} shown • Toggle checkboxes for animated completion
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button
            variant="glass"
            onClick={() => prioritizeBucketList(categoryFilter === 'all' ? null : categoryFilter)}
            disabled={aiBusy}
          >
            <Sparkles size={15} color="var(--accent-color)" />
            {aiBusy
              ? 'Prioritizing...'
              : categoryFilter === 'all'
              ? 'AI Prioritize All'
              : 'AI Prioritize Category'}
          </Button>
          {pendingAICount > 0 && (
            <Button variant="solid" onClick={acceptAllAIRecommendations}>
              <CheckCheck size={15} />
              Accept AI ({pendingAICount})
            </Button>
          )}
          <Button variant="solid" onClick={openNewItemModal}>
            <Plus size={15} /> Add Item
          </Button>
        </div>
      </div>

      <QuickAddBar defaultCategoryId={categoryFilter !== 'all' ? categoryFilter : undefined} />

      {/* Filter & Sort Studio Bar */}
      <div className="glass-panel" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.86rem' }}>
            <Filter size={15} /> Filters
          </span>

          <select
            className="glass-input glass-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            style={{ width: 'auto', minWidth: 145 }}
          >
            <option value="active">Active (Pending + Done)</option>
            <option value="pending">Pending Only</option>
            <option value="completed">Completed Only</option>
            <option value="someday">Someday / Wishlist</option>
            <option value="archived">Archived</option>
            <option value="all">All Statuses</option>
          </select>

          <select
            className="glass-input glass-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            style={{ width: 'auto', minWidth: 165 }}
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            className="glass-input glass-select"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by priority"
            style={{ width: 'auto', minWidth: 130 }}
          >
            <option value="all">Any Priority</option>
            {[1, 2, 3, 4, 5].map((p) => (
              <option key={p} value={String(p)}>
                Priority {p}
              </option>
            ))}
          </select>

          <select
            className="glass-input glass-select"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            aria-label="Filter by tag"
            style={{ width: 'auto', minWidth: 135 }}
          >
            <option value="all">All Tags</option>
            {allTags.map((t) => (
              <option key={t} value={t}>
                #{t}
              </option>
            ))}
          </select>

          <select
            className="glass-input glass-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort items"
            style={{ width: 'auto', minWidth: 165 }}
          >
            <option value="ai_priority">Sort: AI / Priority</option>
            <option value="importance">Sort: Highest Importance</option>
            <option value="newest">Sort: Recently Added</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="targetDate">Sort: Target Date</option>
            <option value="alpha">Sort: Alphabetical</option>
            <option value="status">Sort: Completion Status</option>
          </select>

          {/* Quick Layout Switcher */}
          <div style={{ display: 'flex', gap: 4, marginLeft: 'auto' }}>
            <Button
              variant={layoutMode === 'grid' || layoutMode === 'card' ? 'solid' : 'ghost'}
              size="sm"
              onClick={() => updateTheme((p) => ({ ...p, layout: { ...p.layout, mode: 'grid' } }))}
              title="Grid view"
              ariaLabel="Grid view"
              style={{ padding: 8 }}
            >
              <LayoutGrid size={15} />
            </Button>
            <Button
              variant={layoutMode === 'list' || layoutMode === 'compact' ? 'solid' : 'ghost'}
              size="sm"
              onClick={() => updateTheme((p) => ({ ...p, layout: { ...p.layout, mode: 'list' } }))}
              title="List view"
              ariaLabel="List view"
              style={{ padding: 8 }}
            >
              <List size={15} />
            </Button>
          </div>
        </div>

        {/* Save Custom Filter Combination */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', paddingTop: 6, borderTop: '1px solid rgba(var(--border-subtle-rgb), 0.08)' }}>
          <input
            type="text"
            className="glass-input"
            value={filterName}
            onChange={(e) => setFilterName(e.target.value)}
            placeholder="Name current filter preset..."
            style={{ maxWidth: 220, padding: '6px 12px', fontSize: '0.84rem' }}
          />
          <Button variant="glass" size="sm" onClick={handleSaveFilter}>
            <Bookmark size={14} /> Save Filter
          </Button>

          {savedFilters.map((f) => (
            <div
              key={f.id}
              className="badge-chip"
              style={{ gap: 6, padding: '4px 10px', cursor: 'pointer' }}
            >
              <span onClick={() => applySavedFilter(f)}>{f.name}</span>
              <button
                type="button"
                onClick={() => deleteSavedFilter(f.id)}
                aria-label={`Delete saved filter ${f.name}`}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 0, display: 'grid' }}
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}

          {(globalSearch || categoryFilter !== 'all' || priorityFilter !== 'all' || tagFilter !== 'all' || statusFilter !== 'active') && (
            <button
              type="button"
              onClick={() => {
                setGlobalSearch('');
                setCategoryFilter('all');
                setStatusFilter('active');
                setPriorityFilter('all');
                setTagFilter('all');
              }}
              className="bl-btn bl-btn-ghost bl-btn-sm"
              style={{ marginLeft: 'auto' }}
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Items List / Grid */}
      {filteredItems.length === 0 ? (
        <div className="glass-panel" style={{ padding: 42, textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 8px' }}>No matching bucket list items</h3>
          <p className="muted-text" style={{ margin: '0 0 18px' }}>
            Adjust your filters or capture a new life experience to get started.
          </p>
          <Button variant="solid" onClick={openNewItemModal}>
            <Plus size={16} /> Add New Dream
          </Button>
        </div>
      ) : (
        <div className={containerClass}>
          {filteredItems.map((item) => (
            <BucketItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}


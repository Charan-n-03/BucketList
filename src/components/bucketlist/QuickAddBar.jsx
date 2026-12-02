import React, { useState } from 'react';
import { Plus, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../common/Button';

export function QuickAddBar({ defaultCategoryId }) {
  const { categories, addItem, openNewItemModal } = useApp();
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(defaultCategoryId || categories[0]?.id || 'cat-todo');
  const [priority, setPriority] = useState(2);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addItem({
      title: title.trim(),
      categoryId,
      priority: Number(priority),
      personalRating: 4,
      difficulty: 'Moderate',
    });
    setTitle('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-panel"
      style={{
        padding: '12px 14px',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        flexWrap: 'wrap',
      }}
    >
      <input
        type="text"
        className="glass-input"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Quick add a dream, movie, skill, or destination..."
        aria-label="Quick add bucket list item"
        style={{ flex: '1 1 240px' }}
      />

      <select
        className="glass-input glass-select"
        value={categoryId}
        onChange={(e) => setCategoryId(e.target.value)}
        aria-label="Quick add category"
        style={{ width: 'auto', minWidth: 165 }}
      >
        {categories.map((cat) => (
          <option key={cat.id} value={cat.id}>
            {cat.name}
          </option>
        ))}
      </select>

      <select
        className="glass-input glass-select"
        value={priority}
        onChange={(e) => setPriority(Number(e.target.value))}
        aria-label="Quick add priority"
        style={{ width: 'auto', minWidth: 115 }}
      >
        <option value={1}>Priority 1</option>
        <option value={2}>Priority 2</option>
        <option value={3}>Priority 3</option>
        <option value={4}>Priority 4</option>
        <option value={5}>Priority 5</option>
      </select>

      <Button type="submit" variant="solid" disabled={!title.trim()}>
        <Plus size={16} />
        Quick Add
      </Button>

      <Button variant="glass" onClick={openNewItemModal} title="Open detailed Add Item modal">
        <SlidersHorizontal size={15} />
        Full Form
      </Button>
    </form>
  );
}


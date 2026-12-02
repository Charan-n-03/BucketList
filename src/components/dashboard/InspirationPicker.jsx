import React, { useState } from 'react';
import { Dices, Loader2, Plus, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { generateInspirationIdeas } from '../../services/prioritizationService';
import { Button } from '../common/Button';

export function InspirationPicker() {
  const { items, categories, aiConfig, addItem, setFocusItem } = useApp();
  const [scope, setScope] = useState('all'); // 'all' | 'high' | categoryId
  const [pickedItem, setPickedItem] = useState(null);
  const [interests, setInterests] = useState('stargazing, minimalist travel, culinary arts');
  const [ideas, setIdeas] = useState([]);
  const [loadingIdeas, setLoadingIdeas] = useState(false);

  const pickRandom = () => {
    const incomplete = items.filter((i) => i.status === 'pending' || i.status === 'someday');
    let pool = incomplete;
    if (scope === 'high') {
      pool = incomplete.filter((i) => Number(i.priority) <= 2 || Number(i.personalRating) >= 4);
    } else if (scope !== 'all') {
      pool = incomplete.filter((i) => i.categoryId === scope);
    }
    if (pool.length === 0) {
      toast('No incomplete items match this filter.');
      setPickedItem(null);
      return;
    }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setPickedItem(chosen);
  };

  const handleGenerateIdeas = async () => {
    if (!interests.trim() || loadingIdeas) return;
    setLoadingIdeas(true);
    try {
      if (!aiConfig.apiKey?.trim()) {
        // Graceful offline local inspiration ideas based on keywords
        const fallbackIdeas = [
          {
            title: `Weekend ${interests.split(',')[0].trim() || 'creative'} immersion challenge`,
            description: 'Dedicate a full Saturday morning with zero distractions to explore this interest deeply.',
            categoryId: categories.find((c) => c.name === 'Experiences')?.id || categories[0]?.id,
            difficulty: 'Moderate',
            estimatedDuration: '4 hours',
            personalRating: 4,
            tags: ['inspiration', 'weekend'],
          },
          {
            title: 'Document a 30-day micro-journal of new discoveries',
            description: 'Capture one small photo or insight each day around your favorite curiosity.',
            categoryId: categories.find((c) => c.name === 'Personal Goals')?.id || categories[0]?.id,
            difficulty: 'Easy',
            estimatedDuration: '30 days',
            personalRating: 4,
            tags: ['habit', 'reflection'],
          },
          {
            title: 'Plan an off-season solo day trip within 2 hours of home',
            description: 'Visit a quiet overlook, museum, or trail you have never explored before.',
            categoryId: categories.find((c) => c.name === 'Places to Visit')?.id || categories[0]?.id,
            difficulty: 'Easy',
            estimatedDuration: '1 day',
            personalRating: 5,
            tags: ['micro-adventure', 'travel'],
          },
        ];
        setIdeas(fallbackIdeas);
        toast('Generated local inspiration ideas (add OpenRouter key for live AI).', { icon: '✨' });
        return;
      }

      const generated = await generateInspirationIdeas({ aiConfig, interests, categories });
      setIdeas(generated);
      toast.success('Generated tailored bucket list ideas!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoadingIdeas(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--spacing-base)' }}>
      {/* Random Bucket List Picker */}
      <div className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Dices size={18} color="var(--accent-color)" />
            Random Bucket List Picker
          </h3>
        </div>
        <p className="muted-text" style={{ margin: 0 }}>
          Let serendipity pick your next experience from incomplete dreams.
        </p>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select
            className="glass-input glass-select"
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            aria-label="Random picker filter"
            style={{ flex: 1, minWidth: 160 }}
          >
            <option value="all">Entire Bucket List</option>
            <option value="high">High-Priority Items</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                Category: {c.name}
              </option>
            ))}
          </select>
          <Button variant="solid" onClick={pickRandom}>
            <Dices size={15} /> Pick One
          </Button>
        </div>

        {pickedItem && (
          <div className="glass-surface" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ fontWeight: 600, fontSize: '0.98rem' }}>{pickedItem.title}</div>
            {pickedItem.description && (
              <div className="muted-text" style={{ fontSize: '0.82rem' }}>{pickedItem.description}</div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
              <Button variant="glass" size="sm" onClick={() => setFocusItem(pickedItem)}>
                Open in Focus Mode
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* AI Bucket List Inspiration */}
      <div className="glass-panel" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={18} color="var(--accent-color)" />
          Bucket List Inspiration
        </h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            type="text"
            className="glass-input"
            value={interests}
            onChange={(e) => setInterests(e.target.value)}
            placeholder="Your interests (e.g., jazz, alpine hiking, cinema)"
            aria-label="Interests for inspiration"
          />
          <Button variant="glass" onClick={handleGenerateIdeas} disabled={loadingIdeas}>
            {loadingIdeas ? <Loader2 size={15} /> : <Sparkles size={15} />}
            Inspire
          </Button>
        </div>

        {ideas.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 210, overflowY: 'auto' }}>
            {ideas.map((idea, idx) => (
              <div
                key={idx}
                className="glass-surface"
                style={{
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.87rem' }}>{idea.title}</div>
                  <div className="muted-text" style={{ fontSize: '0.78rem' }}>{idea.description}</div>
                </div>
                <Button
                  variant="solid"
                  size="sm"
                  onClick={() => {
                    addItem(idea);
                    setIdeas((prev) => prev.filter((_, i) => i !== idx));
                  }}
                >
                  <Plus size={14} /> Add
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


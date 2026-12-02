import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Loader2, Send, Settings, Sparkles, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useApp } from '../../context/AppContext';
import { runAIAssistant } from '../../services/prioritizationService';
import { generateId } from '../../utils/helpers';
import { Button } from '../common/Button';

const SAMPLE_PROMPTS = [
  'Add Interstellar to my movie list.',
  'Show me five things I can complete this weekend.',
  'Which of my goals have I been ignoring?',
  'Suggest some interesting experiences for my bucket list.',
  'Reorganize my movie category based on my preferences.',
];

export function AIAssistantModal() {
  const navigate = useNavigate();
  const {
    isAIAssistantOpen,
    setIsAIAssistantOpen,
    aiConfig,
    items,
    categories,
    addItem,
    updateItem,
  } = useApp();

  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hello! I am BucketList AI. Ask me to add items, uncover neglected goals, suggest weekend wins, or reorganize priorities. Any changes I propose require your confirmation before modifying your list.',
      proposedActions: [],
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [appliedActionKeys, setAppliedActionKeys] = useState(new Set());
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (!isAIAssistantOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsAIAssistantOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isAIAssistantOpen, setIsAIAssistantOpen]);

  const handleLocalFallback = (queryText) => {
    const lower = queryText.toLowerCase();
    const pending = items.filter((i) => i.status === 'pending');

    if (lower.includes('ignoring') || lower.includes('neglected')) {
      const oldest = [...pending].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).slice(0, 4);
      const listText =
        oldest.length > 0
          ? oldest.map((i, idx) => `${idx + 1}. ${i.title} (added ${i.createdAt.slice(0, 10)})`).join('\n')
          : 'You have no neglected pending items right now.';
      return {
        reply: `Local analysis (no OpenRouter API key set):\nHere are your oldest pending items:\n${listText}`,
        proposedActions: [],
      };
    }

    if (lower.includes('weekend') || lower.includes('quick')) {
      const quickOnes = pending.filter((i) => i.difficulty === 'Easy' || i.difficulty === 'Moderate').slice(0, 5);
      return {
        reply:
          quickOnes.length > 0
            ? `Weekend-friendly picks from your list:\n${quickOnes.map((i, idx) => `${idx + 1}. ${i.title} (${i.estimatedDuration || i.difficulty})`).join('\n')}`
            : 'No quick pending items found yet.',
        proposedActions: [],
      };
    }

    if (lower.startsWith('add ')) {
      const titleMatch = queryText.replace(/^add\s+/i, '').replace(/\s+to\s+.*$/i, '').trim();
      const movieCat = categories.find((c) => lower.includes(c.name.toLowerCase().slice(0, 5))) || categories[0];
      if (titleMatch) {
        return {
          reply: `I prepared a draft item for "${titleMatch}" in ${movieCat?.name || 'your list'}. Confirm below to add it.`,
          proposedActions: [
            {
              type: 'add_item',
              label: `Add "${titleMatch}" to ${movieCat?.name}`,
              data: {
                title: titleMatch,
                categoryId: movieCat?.id || 'cat-todo',
                priority: 2,
                personalRating: 4,
                difficulty: 'Moderate',
              },
            },
          ],
        };
      }
    }

    return {
      reply:
        'To unlock full natural-language reasoning with OpenRouter, add your OpenRouter API key in Settings → AI Configuration. Meanwhile, you can still ask about "weekend" items, "neglected" goals, or say "Add <title>".',
      proposedActions: [],
    };
  };

  const sendMessage = async (promptText) => {
    const trimmed = (promptText || input).trim();
    if (!trimmed || loading) return;

    const userMsg = { id: generateId('msg'), role: 'user', content: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      if (!aiConfig.apiKey?.trim()) {
        const fallback = handleLocalFallback(trimmed);
        setMessages((prev) => [
          ...prev,
          {
            id: generateId('msg'),
            role: 'assistant',
            content: fallback.reply,
            proposedActions: fallback.proposedActions,
          },
        ]);
        return;
      }

      const history = messages.filter((m) => m.id !== 'welcome');
      const res = await runAIAssistant({
        aiConfig,
        userPrompt: trimmed,
        items,
        categories,
        history,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: generateId('msg'),
          role: 'assistant',
          content: res.reply,
          proposedActions: res.proposedActions || [],
          model: res.model,
        },
      ]);
    } catch (err) {
      toast.error(err.message);
      setMessages((prev) => [
        ...prev,
        {
          id: generateId('msg'),
          role: 'assistant',
          content: `AI Error: ${err.message}`,
          proposedActions: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const applyAction = (msgId, idx, action) => {
    const key = `${msgId}-${idx}`;
    if (appliedActionKeys.has(key)) return;

    if (action.type === 'add_item' && action.data) {
      addItem(action.data);
      setAppliedActionKeys((prev) => new Set(prev).add(key));
    } else if (action.type === 'update_priority' && action.itemId) {
      const target = items.find((i) => i.id === action.itemId);
      if (target?.priorityLocked) {
        toast.error(`"${target.title}" is priority-locked and cannot be modified by AI.`);
        return;
      }
      updateItem(action.itemId, { priority: Number(action.priority) || 1 });
      toast.success(`Updated priority for "${target?.title || 'item'}"`);
      setAppliedActionKeys((prev) => new Set(prev).add(key));
    }
  };

  return (
    <AnimatePresence>
      {isAIAssistantOpen && (
        <motion.div
          className="glass-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsAIAssistantOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="BucketList AI Assistant"
        >
          <motion.div
            className="glass-panel"
            style={{
              width: '100%',
              maxWidth: 700,
              height: '82vh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid rgba(var(--border-subtle-rgb), 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Sparkles size={19} color="var(--accent-color)" />
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>BucketList AI Assistant</div>
                  <div className="muted-text" style={{ fontSize: '0.76rem' }}>
                    {aiConfig.apiKey ? `Connected • ${aiConfig.model}` : 'Local Assist Mode (Add OpenRouter key in Settings)'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setIsAIAssistantOpen(false);
                    navigate('/settings');
                  }}
                  title="Configure OpenRouter API"
                >
                  <Settings size={15} /> API Config
                </Button>
                <button
                  type="button"
                  onClick={() => setIsAIAssistantOpen(false)}
                  aria-label="Close AI Assistant"
                  className="bl-btn bl-btn-ghost bl-btn-sm"
                  style={{ padding: 6 }}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Prompt Chips */}
            <div
              style={{
                padding: '10px 18px',
                display: 'flex',
                gap: 6,
                overflowX: 'auto',
                borderBottom: '1px solid rgba(var(--border-subtle-rgb), 0.06)',
              }}
            >
              {SAMPLE_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="badge-chip"
                  style={{ cursor: 'pointer', border: '1px solid rgba(var(--border-subtle-rgb), 0.12)', whiteSpace: 'nowrap' }}
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  style={{
                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '86%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div
                    className={msg.role === 'user' ? '' : 'glass-surface'}
                    style={{
                      padding: '11px 15px',
                      borderRadius: 16,
                      background: msg.role === 'user' ? 'var(--cta-bg)' : undefined,
                      color: msg.role === 'user' ? 'var(--cta-text)' : 'var(--text-primary)',
                      whiteSpace: 'pre-wrap',
                      fontSize: '0.91rem',
                    }}
                  >
                    {msg.content}
                  </div>

                  {msg.proposedActions?.length > 0 && (
                    <div className="glass-surface" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--accent-color)' }}>
                        Proposed Changes (Confirmation Required)
                      </div>
                      {msg.proposedActions.map((act, idx) => {
                        const applied = appliedActionKeys.has(`${msg.id}-${idx}`);
                        return (
                          <div
                            key={idx}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: 10,
                              padding: '7px 10px',
                              borderRadius: 10,
                              background: 'rgba(var(--border-subtle-rgb), 0.04)',
                            }}
                          >
                            <div style={{ fontSize: '0.84rem' }}>
                              <strong>{act.label}</strong>
                              {act.reasoning && <div className="muted-text" style={{ fontSize: '0.76rem' }}>{act.reasoning}</div>}
                            </div>
                            <Button
                              variant={applied ? 'ghost' : 'solid'}
                              size="sm"
                              disabled={applied}
                              onClick={() => applyAction(msg.id, idx, act)}
                            >
                              <Check size={13} /> {applied ? 'Applied' : 'Confirm'}
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="glass-surface" style={{ alignSelf: 'flex-start', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Loader2 size={15} className="spin" />
                  <span style={{ fontSize: '0.86rem' }}>Thinking...</span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              style={{
                padding: '12px 16px',
                borderTop: '1px solid rgba(var(--border-subtle-rgb), 0.1)',
                display: 'flex',
                gap: 10,
              }}
            >
              <input
                type="text"
                className="glass-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask BucketList AI anything..."
                aria-label="Message AI assistant"
              />
              <Button type="submit" variant="solid" disabled={!input.trim() || loading}>
                <Send size={15} />
                Send
              </Button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}


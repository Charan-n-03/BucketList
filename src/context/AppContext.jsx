import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  clearAllAppData,
  createDefaultState,
  loadAppState,
  saveAppState,
} from '../services/storageService';
import {
  heuristicPrioritize,
  runAIPrioritization,
} from '../services/prioritizationService';
import { generateId, playCompletionSound } from '../utils/helpers';
import { ThemeProvider } from './ThemeContext';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(() => loadAppState());

  // Transient UI state (not persisted to LocalStorage)
  const [globalSearch, setGlobalSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [focusItem, setFocusItem] = useState(null);
  const [celebrationTick, setCelebrationTick] = useState(0);
  const [aiBusy, setAiBusy] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const notifiedRemindersRef = useRef(new Set());

  // Persist state changes safely
  useEffect(() => {
    const res = saveAppState(state);
    if (!res.ok) {
      toast.error(res.error || 'Could not save to LocalStorage.');
    }
  }, [state]);

  // Local reminder watcher while app is open
  useEffect(() => {
    if (!state.appConfig?.remindersEnabled) return;

    const checkReminders = () => {
      const now = Date.now();
      state.items.forEach((item) => {
        if (item.status === 'completed' || item.status === 'archived' || !item.reminderAt) return;
        const due = new Date(item.reminderAt).getTime();
        if (!Number.isNaN(due) && due <= now && !notifiedRemindersRef.current.has(item.id)) {
          notifiedRemindersRef.current.add(item.id);
          const msg = `Reminder: "${item.title}"`;
          toast(msg, { icon: '⏰' });
          setNotifications((prev) => [
            {
              id: generateId('notif'),
              title: 'Bucket List Reminder',
              message: item.title,
              itemId: item.id,
              createdAt: new Date().toISOString(),
              read: false,
            },
            ...prev.slice(0, 19),
          ]);
        }
      });
    };

    checkReminders();
    const timer = setInterval(checkReminders, 30000);
    return () => clearInterval(timer);
  }, [state.items, state.appConfig?.remindersEnabled]);

  const addNotification = useCallback((title, message) => {
    setNotifications((prev) => [
      {
        id: generateId('notif'),
        title,
        message,
        createdAt: new Date().toISOString(),
        read: false,
      },
      ...prev.slice(0, 19),
    ]);
  }, []);

  const markNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  // --- Bucket List CRUD ---
  const addItem = useCallback((itemInput) => {
    const newItem = {
      id: generateId('item'),
      title: itemInput.title.trim(),
      description: (itemInput.description || '').trim(),
      categoryId: itemInput.categoryId || 'cat-todo',
      priority: Number(itemInput.priority) || 3,
      personalRating: Number(itemInput.personalRating) || 4,
      difficulty: itemInput.difficulty || 'Moderate',
      estimatedDuration: itemInput.estimatedDuration || '',
      status: itemInput.status || 'pending',
      createdAt: new Date().toISOString(),
      completedAt: itemInput.status === 'completed' ? new Date().toISOString() : null,
      targetDate: itemInput.targetDate || '',
      tags: Array.isArray(itemInput.tags) ? itemInput.tags : [],
      location: itemInput.location || '',
      links: Array.isArray(itemInput.links) ? itemInput.links : [],
      imageUrl: itemInput.imageUrl || '',
      notes: itemInput.notes || '',
      reminderAt: itemInput.reminderAt || '',
      priorityLocked: Boolean(itemInput.priorityLocked),
      aiRecommendation: null,
      subtasks: Array.isArray(itemInput.subtasks) ? itemInput.subtasks : [],
    };
    setState((prev) => ({
      ...prev,
      items: [newItem, ...prev.items],
    }));
    toast.success(`Added "${newItem.title}"`);
    return newItem;
  }, []);

  const updateItem = useCallback((itemId, patch) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
    }));
  }, []);

  const deleteItem = useCallback((itemId) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.id !== itemId),
    }));
    toast.success('Item deleted');
  }, []);

  const duplicateItem = useCallback((item) => {
    const copy = {
      ...item,
      id: generateId('item'),
      title: `${item.title} (Copy)`,
      status: 'pending',
      completedAt: null,
      createdAt: new Date().toISOString(),
      aiRecommendation: null,
      subtasks: (item.subtasks || []).map((s) => ({ ...s, id: generateId('st'), completed: false })),
    };
    setState((prev) => ({
      ...prev,
      items: [copy, ...prev.items],
    }));
    toast.success('Item duplicated');
  }, []);

  const toggleCompleteItem = useCallback(
    (itemId) => {
      let becameCompleted = false;
      let itemTitle = '';

      setState((prev) => {
        const nextItems = prev.items.map((item) => {
          if (item.id !== itemId) return item;
          itemTitle = item.title;
          if (item.status === 'completed') {
            becameCompleted = false;
            return { ...item, status: 'pending', completedAt: null };
          } else {
            becameCompleted = true;
            return { ...item, status: 'completed', completedAt: new Date().toISOString() };
          }
        });

        const nextHistory = becameCompleted
          ? [
              { id: generateId('hist'), itemId, title: itemTitle, completedAt: new Date().toISOString() },
              ...prev.completionHistory.slice(0, 199),
            ]
          : prev.completionHistory;

        return {
          ...prev,
          items: nextItems,
          completionHistory: nextHistory,
        };
      });

      if (becameCompleted) {
        if (state.themeConfig.completion?.soundEnabled) {
          playCompletionSound();
        }
        if (state.themeConfig.completion?.celebrationEnabled) {
          setCelebrationTick((t) => t + 1);
        }
        toast.success(`Completed "${itemTitle}"!`);
      } else {
        toast('Marked as pending');
      }
    },
    [state.themeConfig.completion]
  );

  const toggleArchiveItem = useCallback((itemId) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== itemId) return item;
        const nextStatus = item.status === 'archived' ? 'pending' : 'archived';
        return { ...item, status: nextStatus };
      }),
    }));
  }, []);

  const togglePriorityLock = useCallback((itemId) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === itemId ? { ...item, priorityLocked: !item.priorityLocked } : item
      ),
    }));
  }, []);

  const toggleSubtask = useCallback((itemId, subtaskId) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== itemId) return item;
        return {
          ...item,
          subtasks: (item.subtasks || []).map((s) =>
            s.id === subtaskId ? { ...s, completed: !s.completed } : s
          ),
        };
      }),
    }));
  }, []);

  // --- Categories CRUD ---
  const addCategory = useCallback((catInput) => {
    setState((prev) => {
      const nextOrder = prev.categories.length;
      const newCat = {
        id: generateId('cat'),
        name: catInput.name.trim(),
        icon: catInput.icon || 'Star',
        color: catInput.color || '#3b82f6',
        order: nextOrder,
        priority: Number(catInput.priority) || 3,
        parentId: catInput.parentId || null,
        displayPreference: catInput.displayPreference || 'grid',
        description: catInput.description || '',
      };
      return {
        ...prev,
        categories: [...prev.categories, newCat],
      };
    });
    toast.success(`Category "${catInput.name}" created`);
  }, []);

  const updateCategory = useCallback((catId, patch) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === catId ? { ...c, ...patch } : c)),
    }));
  }, []);

  const deleteCategory = useCallback((catId, fallbackCatId = null) => {
    setState((prev) => {
      const remaining = prev.categories.filter((c) => c.id !== catId);
      const targetFallback = fallbackCatId || remaining[0]?.id || 'cat-todo';
      return {
        ...prev,
        categories: remaining.map((c, idx) => ({
          ...c,
          order: idx,
          parentId: c.parentId === catId ? null : c.parentId,
        })),
        items: prev.items.map((item) =>
          item.categoryId === catId ? { ...item, categoryId: targetFallback } : item
        ),
      };
    });
    toast.success('Category deleted');
  }, []);

  const reorderCategories = useCallback((orderedIds) => {
    setState((prev) => {
      const map = new Map(prev.categories.map((c) => [c.id, c]));
      const reordered = orderedIds
        .map((id, idx) => {
          const cat = map.get(id);
          return cat ? { ...cat, order: idx } : null;
        })
        .filter(Boolean);
      return { ...prev, categories: reordered };
    });
  }, []);

  // --- AI Prioritization ---
  const prioritizeBucketList = useCallback(
    async (targetCategoryId = null) => {
      if (aiBusy) return;
      setAiBusy(true);
      try {
        let result;
        const hasKey = Boolean(state.aiConfig?.apiKey?.trim());
        if (hasKey) {
          try {
            result = await runAIPrioritization({
              aiConfig: state.aiConfig,
              items: state.items,
              categories: state.categories,
              targetCategoryId,
            });
          } catch (apiErr) {
            toast.error(`${apiErr.message} Falling back to local smart prioritization.`);
            result = heuristicPrioritize(state.items, state.categories, targetCategoryId);
          }
        } else {
          result = heuristicPrioritize(state.items, state.categories, targetCategoryId);
          toast('No OpenRouter key set — used local smart prioritization.', { icon: '🧠' });
        }

        const recMap = new Map(result.updates.map((u) => [u.itemId, u]));
        setState((prev) => ({
          ...prev,
          items: prev.items.map((item) => {
            const rec = recMap.get(item.id);
            if (!rec) return item;
            if (item.priorityLocked) {
              return {
                ...item,
                aiRecommendation: {
                  rank: item.priority,
                  reasoning: `${rec.reasoning} (Locked by user)`,
                  nextAction: rec.nextAction,
                  effort: rec.effort,
                  isNeglected: Boolean(rec.isNeglected),
                  status: 'locked',
                },
              };
            }
            return {
              ...item,
              aiRecommendation: {
                rank: Number(rec.rank) || item.priority,
                reasoning: rec.reasoning,
                nextAction: rec.nextAction,
                effort: rec.effort,
                isNeglected: Boolean(rec.isNeglected),
                status: 'pending',
              },
            };
          }),
        }));

        if (result.source === 'openrouter') {
          toast.success(`AI prioritized ${result.updates.length} items using ${result.model}`);
        }
        addNotification('Prioritization Complete', `Evaluated ${result.updates.length} bucket list items.`);
      } finally {
        setAiBusy(false);
      }
    },
    [aiBusy, state.aiConfig, state.items, state.categories, addNotification]
  );

  const acceptAIRecommendation = useCallback((itemId) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== itemId || !item.aiRecommendation) return item;
        if (item.priorityLocked) return item;
        return {
          ...item,
          priority: item.aiRecommendation.rank,
          aiRecommendation: { ...item.aiRecommendation, status: 'accepted' },
        };
      }),
    }));
    toast.success('AI priority accepted');
  }, []);

  const rejectAIRecommendation = useCallback((itemId) => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === itemId && item.aiRecommendation
          ? { ...item, aiRecommendation: { ...item.aiRecommendation, status: 'rejected' } }
          : item
      ),
    }));
    toast('AI suggestion dismissed');
  }, []);

  const acceptAllAIRecommendations = useCallback(() => {
    setState((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (!item.aiRecommendation || item.aiRecommendation.status !== 'pending' || item.priorityLocked) {
          return item;
        }
        return {
          ...item,
          priority: item.aiRecommendation.rank,
          aiRecommendation: { ...item.aiRecommendation, status: 'accepted' },
        };
      }),
    }));
    toast.success('Applied all unlocked AI priority recommendations');
  }, []);

  // --- Config & Settings updaters ---
  const updateAppConfig = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      appConfig: { ...prev.appConfig, ...patch },
    }));
  }, []);

  const updateThemeConfig = useCallback((updater) => {
    setState((prev) => {
      const nextTheme = typeof updater === 'function' ? updater(prev.themeConfig) : updater;
      return { ...prev, themeConfig: nextTheme };
    });
  }, []);

  const updateAIConfig = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      aiConfig: { ...prev.aiConfig, ...patch },
    }));
  }, []);

  const updateDashboardWidgets = useCallback((widgets) => {
    setState((prev) => ({ ...prev, dashboardWidgets: widgets }));
  }, []);

  const saveCustomFilter = useCallback((filterObj) => {
    setState((prev) => ({
      ...prev,
      savedFilters: [{ id: generateId('flt'), ...filterObj }, ...prev.savedFilters],
    }));
    toast.success(`Saved filter "${filterObj.name}"`);
  }, []);

  const deleteSavedFilter = useCallback((filterId) => {
    setState((prev) => ({
      ...prev,
      savedFilters: prev.savedFilters.filter((f) => f.id !== filterId),
    }));
  }, []);

  const importFullState = useCallback((importedPayload) => {
    setState((prev) => ({
      ...prev,
      ...importedPayload,
      aiConfig: {
        ...prev.aiConfig,
        ...(importedPayload.aiConfig || {}),
        apiKey: importedPayload.aiConfig?.apiKey || prev.aiConfig.apiKey || '',
      },
    }));
    toast.success('Backup restored successfully');
  }, []);

  const resetToDemoData = useCallback(() => {
    const fresh = createDefaultState();
    setState((prev) => ({
      ...fresh,
      items: prev.items,
      completionHistory: prev.completionHistory,
      aiConfig: { ...fresh.aiConfig, apiKey: prev.aiConfig.apiKey },
    }));
    toast.success('Restored default categories, theme, and layout');
  }, []);

  const wipeAllData = useCallback(() => {
    const clean = clearAllAppData();
    setState(clean);
    toast.success('All application data cleared');
  }, []);

  const openNewItemModal = useCallback(() => {
    setEditingItem(null);
    setIsAddModalOpen(true);
  }, []);

  const openEditItemModal = useCallback((item) => {
    setEditingItem(item);
    setIsAddModalOpen(true);
  }, []);

  const closeItemModal = useCallback(() => {
    setIsAddModalOpen(false);
    setEditingItem(null);
  }, []);

  const value = useMemo(
    () => ({
      state,
      items: state.items,
      categories: state.categories,
      appConfig: state.appConfig,
      aiConfig: state.aiConfig,
      dashboardWidgets: state.dashboardWidgets,
      savedFilters: state.savedFilters,
      completionHistory: state.completionHistory,
      globalSearch,
      setGlobalSearch,
      isAddModalOpen,
      editingItem,
      openNewItemModal,
      openEditItemModal,
      closeItemModal,
      isAIAssistantOpen,
      setIsAIAssistantOpen,
      focusItem,
      setFocusItem,
      celebrationTick,
      aiBusy,
      notifications,
      addNotification,
      markNotificationsRead,
      addItem,
      updateItem,
      deleteItem,
      duplicateItem,
      toggleCompleteItem,
      toggleArchiveItem,
      togglePriorityLock,
      toggleSubtask,
      addCategory,
      updateCategory,
      deleteCategory,
      reorderCategories,
      prioritizeBucketList,
      acceptAIRecommendation,
      rejectAIRecommendation,
      acceptAllAIRecommendations,
      updateAppConfig,
      updateThemeConfig,
      updateAIConfig,
      updateDashboardWidgets,
      saveCustomFilter,
      deleteSavedFilter,
      importFullState,
      resetToDemoData,
      wipeAllData,
    }),
    [
      state,
      globalSearch,
      isAddModalOpen,
      editingItem,
      openNewItemModal,
      openEditItemModal,
      closeItemModal,
      isAIAssistantOpen,
      focusItem,
      celebrationTick,
      aiBusy,
      notifications,
      addNotification,
      markNotificationsRead,
      addItem,
      updateItem,
      deleteItem,
      duplicateItem,
      toggleCompleteItem,
      toggleArchiveItem,
      togglePriorityLock,
      toggleSubtask,
      addCategory,
      updateCategory,
      deleteCategory,
      reorderCategories,
      prioritizeBucketList,
      acceptAIRecommendation,
      rejectAIRecommendation,
      acceptAllAIRecommendations,
      updateAppConfig,
      updateThemeConfig,
      updateAIConfig,
      updateDashboardWidgets,
      saveCustomFilter,
      deleteSavedFilter,
      importFullState,
      resetToDemoData,
      wipeAllData,
    ]
  );

  return (
    <AppContext.Provider value={value}>
      <ThemeProvider themeConfig={state.themeConfig} onUpdateTheme={updateThemeConfig}>
        {children}
      </ThemeProvider>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}


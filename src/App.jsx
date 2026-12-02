import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AppProvider, useApp } from './context/AppContext';
import { useTheme } from './context/ThemeContext';
import { usePageSEO } from './hooks/usePageSEO';
import { LiquidBackground } from './components/common/LiquidBackground';
import { Header } from './components/navigation/Header';
import { SidebarNav } from './components/navigation/SidebarNav';
import { ItemFormModal } from './components/modals/ItemFormModal';
import { FocusModeModal } from './components/modals/FocusModeModal';
import { AIAssistantModal } from './components/ai/AIAssistantModal';
import { CelebrationOverlay } from './components/common/CelebrationOverlay';
import Dashboard from './pages/Dashboard';
import BucketList from './pages/BucketList';

const Categories = lazy(() => import('./pages/Categories'));
const Statistics = lazy(() => import('./pages/Statistics'));
const Customization = lazy(() => import('./pages/Customization'));
const Settings = lazy(() => import('./pages/Settings'));

function RouteLoader() {
  return (
    <div className="glass-panel" style={{ padding: 36, textAlign: 'center' }}>
      <span className="muted-text">Loading view...</span>
    </div>
  );
}

function AppShell() {
  const { themeConfig } = useTheme();
  const { appConfig, openNewItemModal, setIsAIAssistantOpen, celebrationTick } = useApp();
  usePageSEO(appConfig?.appName);

  const sidebarPos = themeConfig.layout?.sidebarPosition || 'top';

  // Global keyboard shortcuts (disabled when typing in inputs/textareas/selects)
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const searchEl = document.querySelector('input[aria-label="Global search"]');
        searchEl?.focus();
        return;
      }

      if (isTyping) return;

      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        openNewItemModal();
      } else if (e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setIsAIAssistantOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openNewItemModal, setIsAIAssistantOpen]);

  const workspaceClass = [
    'app-workspace',
    sidebarPos === 'right' ? 'sidebar-right' : sidebarPos === 'top' ? 'sidebar-top' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <LiquidBackground />

      <div className="app-shell">
        <Header />
        <div className={workspaceClass}>
          <SidebarNav />
          <main className="app-main">
            <Suspense fallback={<RouteLoader />}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/bucket-list" element={<BucketList />} />
                <Route path="/categories" element={<Categories />} />
                <Route path="/statistics" element={<Statistics />} />
                <Route path="/customization" element={<Customization />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>
        </div>
      </div>

      <ItemFormModal />
      <FocusModeModal />
      <AIAssistantModal />
      <CelebrationOverlay trigger={celebrationTick} />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'rgba(15, 23, 42, 0.85)',
            color: '#f8fafc',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(255,255,255,0.18)',
            borderRadius: '14px',
          },
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </BrowserRouter>
  );
}


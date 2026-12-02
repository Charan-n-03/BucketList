import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bell,
  Moon,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { formatDate, getGreeting } from '../../utils/helpers';

const TOP_LINKS = [
  { to: '/', label: 'Dashboard' },
  { to: '/bucket-list', label: 'Bucket List' },
  { to: '/categories', label: 'Categories' },
  { to: '/statistics', label: 'Statistics' },
  { to: '/customization', label: 'Studio' },
];

export function Header() {
  const navigate = useNavigate();
  const {
    appConfig,
    globalSearch,
    setGlobalSearch,
    openNewItemModal,
    setIsAIAssistantOpen,
    notifications,
    markNotificationsRead,
  } = useApp();
  const { themeConfig, resolvedTheme, updateTheme } = useTheme();

  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const sidebarPosition = themeConfig.layout?.sidebarPosition || 'top';
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const todayLabel = formatDate(new Date().toISOString(), {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const cycleLightDark = () => {
    const nextMode = resolvedTheme === 'dark' ? 'light' : 'dark';
    updateTheme((prev) => ({ ...prev, mode: nextMode }));
  };

  return (
    <header
      className={`cj-header-row ${scrolled ? 'is-scrolled' : ''}`}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        pointerEvents: 'none',
        padding: '16px 36px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
      }}
    >
      {/* Left: Brand Mark */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, pointerEvents: 'auto', minWidth: 0 }}>
        <button
          type="button"
          onClick={() => navigate('/')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            background: 'transparent',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            color: 'var(--text-primary)',
            minWidth: 0,
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: '10px',
              background: 'rgba(var(--border-subtle-rgb), 0.1)',
              border: '1px solid rgba(var(--border-subtle-rgb), 0.14)',
              backdropFilter: 'blur(12px)',
              display: 'grid',
              placeItems: 'center',
              color: 'var(--text-primary)',
              flexShrink: 0,
            }}
          >
            <Sparkles size={17} />
          </div>
          <div style={{ textAlign: 'left', minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: '0.98rem', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
              {appConfig.appName || 'BucketList AI'}
            </div>
            {appConfig.showGreeting !== false && (
              <div className="cj-brand-greeting" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                {todayLabel} • {getGreeting()}, {appConfig.userName || 'Explorer'}
              </div>
            )}
          </div>
        </button>
      </div>

      {/* Right: Floating Cinejoy Glass Pill */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, pointerEvents: 'auto', flexShrink: 0 }}>
        {searchOpen && (
          <div
            className="cj-glass-header cj-search-pop"
            style={{ padding: '4px 12px', width: 250, justifyContent: 'space-between' }}
          >
            <Search size={15} color="var(--text-muted)" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && globalSearch.trim()) navigate('/bucket-list');
                if (e.key === 'Escape') setSearchOpen(false);
              }}
              placeholder="Search items..."
              aria-label="Global search"
              autoFocus
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--text-primary)',
                fontSize: '0.84rem',
                width: '100%',
                marginLeft: 6,
              }}
            />
            <button
              type="button"
              onClick={() => {
                setGlobalSearch('');
                setSearchOpen(false);
              }}
              aria-label="Close search"
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 2, display: 'grid' }}
            >
              <X size={14} />
            </button>
          </div>
        )}

        <nav
          aria-label="Primary navigation"
          className={`cj-glass-header ${scrolled ? 'is-scrolled' : ''}`}
          style={{ padding: scrolled ? '3px' : '4px' }}
        >
          {/* Text links inside pill when top nav is active (default) */}
          {sidebarPosition === 'top' && (
            <div className="cj-desktop-links" style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {TOP_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  style={({ isActive }) => ({
                    position: 'relative',
                    height: 38,
                    padding: '0 16px',
                    borderRadius: 9999,
                    display: 'inline-flex',
                    alignItems: 'center',
                    textDecoration: 'none',
                    fontSize: '0.86rem',
                    fontWeight: 500,
                    color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                    transition: 'color 0.2s ease',
                  })}
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="cj-nav-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                          style={{
                            position: 'absolute',
                            inset: 0,
                            borderRadius: 9999,
                            background: 'rgba(var(--border-subtle-rgb), 0.14)',
                            border: '1px solid rgba(var(--border-subtle-rgb), 0.16)',
                            boxShadow:
                              '0 2px 8px rgba(0, 0, 0, 0.3), 0 0 16px 1px color-mix(in srgb, var(--theme-global-accentA) 45%, transparent)',
                            zIndex: 0,
                          }}
                        />
                      )}
                      <span style={{ position: 'relative', zIndex: 1 }}>{link.label}</span>
                    </>
                  )}
                </NavLink>
              ))}

              <span
                aria-hidden="true"
                style={{
                  width: 1,
                  height: 18,
                  margin: '0 4px',
                  background:
                    'linear-gradient(rgba(255,255,255,0), rgba(var(--border-subtle-rgb), 0.18), rgba(255,255,255,0))',
                }}
              />
            </div>
          )}

          {/* Circular 38px Icon Controls */}
          <button
            type="button"
            onClick={() => setSearchOpen((s) => !s)}
            title="Search (Ctrl+K)"
            aria-label="Toggle search"
            className="cj-icon-circle"
          >
            <Search size={16} />
          </button>

          <button
            type="button"
            onClick={openNewItemModal}
            title="Add new bucket list item (N)"
            aria-label="Add item"
            className="cj-icon-circle"
          >
            <Plus size={17} />
          </button>

          <button
            type="button"
            onClick={() => setIsAIAssistantOpen(true)}
            title="Open AI Assistant (A)"
            aria-label="Open AI Assistant"
            className="cj-icon-circle"
          >
            <Sparkles size={16} />
          </button>

          <button
            type="button"
            onClick={cycleLightDark}
            title={`Switch to ${resolvedTheme === 'dark' ? 'Light' : 'Dark'} mode`}
            aria-label="Toggle theme mode"
            className="cj-icon-circle"
          >
            {resolvedTheme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <div style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((o) => !o);
                markNotificationsRead();
              }}
              title="Notifications"
              aria-label="Notifications"
              className="cj-icon-circle"
            >
              <Bell size={16} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: 7,
                    right: 7,
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: '#f87171',
                  }}
                />
              )}
            </button>

            {notifOpen && (
              <div
                className="cj-menu-panel"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 'calc(100% + 12px)',
                  width: 300,
                  padding: 14,
                  zIndex: 60,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <strong style={{ fontSize: '0.88rem' }}>Notifications</strong>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                  >
                    <X size={14} />
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <p className="muted-text" style={{ margin: '6px 0' }}>
                    No alerts yet. Local reminders and AI updates appear here.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 240, overflowY: 'auto' }}>
                    {notifications.map((n) => (
                      <div key={n.id} className="glass-surface" style={{ padding: '8px 10px' }}>
                        <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>{n.title}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{n.message}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <NavLink
            to="/settings"
            title="Settings"
            aria-label="Settings"
            className={({ isActive }) => `cj-icon-circle ${isActive ? 'is-active' : ''}`}
          >
            <Settings size={16} />
          </NavLink>
        </nav>
      </div>

      <style>{`
        .cj-icon-circle {
          position: relative;
          width: 38px;
          height: 38px;
          border-radius: 9999px;
          border: none;
          background: transparent;
          color: var(--text-muted);
          display: grid;
          place-items: center;
          cursor: pointer;
          text-decoration: none;
          transition: background-color 0.18s ease, color 0.18s ease;
        }
        .cj-icon-circle:hover,
        .cj-icon-circle.is-active {
          background: rgba(var(--border-subtle-rgb), 0.12);
          color: var(--text-primary);
        }
        .cj-header-row.is-scrolled {
          background: linear-gradient(to bottom, var(--bg-primary) 25%, transparent);
        }
        @media (max-width: 960px) {
          .cj-header-row {
            padding: 12px 14px !important;
          }
          .cj-desktop-links {
            display: none !important;
          }
          .cj-search-pop {
            position: fixed;
            top: 64px;
            left: 14px;
            right: 14px;
            width: auto !important;
          }
        }
        @media (max-width: 640px) {
          .cj-brand-greeting {
            display: none !important;
          }
          .cj-icon-circle {
            width: 31px;
            height: 31px;
          }
          .cj-header-row .cj-glass-header {
            height: 40px !important;
            gap: 1px !important;
            padding: 3px !important;
          }
        }
      `}</style>
    </header>
  );
}

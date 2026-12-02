import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  FolderKanban,
  LayoutDashboard,
  ListChecks,
  Sliders,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useApp } from '../../context/AppContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', mobileLabel: 'Home', icon: LayoutDashboard },
  { to: '/bucket-list', label: 'Bucket List', mobileLabel: 'List', icon: ListChecks },
  { to: '/categories', label: 'Categories', mobileLabel: 'Categories', icon: FolderKanban },
  { to: '/statistics', label: 'Stats', mobileLabel: 'Stats', icon: BarChart3 },
  { to: '/customization', label: 'Studio', mobileLabel: 'Studio', icon: Sliders },
  { to: '/settings', label: 'Settings', mobileLabel: 'Settings', icon: Wrench },
];

export function SidebarNav() {
  const { themeConfig } = useTheme();
  const { items, setIsAIAssistantOpen } = useApp();
  const position = themeConfig.layout?.sidebarPosition || 'top';
  const navStyle = themeConfig.layout?.navStyle || 'floating';
  const pendingCount = items.filter((i) => i.status === 'pending').length;

  return (
    <>
      {/* Render desktop left/right sidebar only when user explicitly chooses left/right in Customization Studio */}
      {position !== 'top' && (
        <nav
          aria-label="Side navigation"
          className="glass-card desktop-side-nav"
          style={{
            padding: navStyle === 'minimal' ? '10px' : '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            width: navStyle === 'dock' ? 76 : 224,
            flexShrink: 0,
            alignSelf: 'flex-start',
            position: 'sticky',
            top: 86,
          }}
        >
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              title={label}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                justifyContent: navStyle === 'dock' ? 'center' : 'space-between',
                gap: 10,
                padding: navStyle === 'dock' ? '12px' : '10px 14px',
                borderRadius: 9999,
                textDecoration: 'none',
                fontWeight: isActive ? 600 : 500,
                fontSize: '0.88rem',
                color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                background: isActive ? 'rgba(var(--border-subtle-rgb), 0.12)' : 'transparent',
                border: isActive
                  ? '1px solid rgba(var(--border-subtle-rgb), 0.14)'
                  : '1px solid transparent',
                transition: 'all 0.18s ease',
              })}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Icon size={17} />
                {navStyle !== 'dock' && <span>{label}</span>}
              </span>
              {to === '/bucket-list' && navStyle !== 'dock' && (
                <span className="badge-chip" style={{ fontSize: '0.72rem', padding: '1px 7px' }}>
                  {pendingCount}
                </span>
              )}
            </NavLink>
          ))}

          {navStyle !== 'dock' && (
            <div className="glass-surface" style={{ marginTop: 10, padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600, fontSize: '0.85rem' }}>
                <Sparkles size={15} />
                AI Planner
              </div>
              <button
                type="button"
                className="bl-btn bl-btn-solid bl-btn-sm"
                onClick={() => setIsAIAssistantOpen(true)}
              >
                Open Assistant
              </button>
            </div>
          )}
        </nav>
      )}

      {/* Mobile Floating Capsule Dock */}
      <nav aria-label="Mobile navigation" className="cj-glass-header mobile-dock">
        {NAV_ITEMS.map(({ to, mobileLabel, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            style={({ isActive }) => ({
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
              padding: '5px 2px',
              borderRadius: 9999,
              textDecoration: 'none',
              fontSize: '0.63rem',
              whiteSpace: 'nowrap',
              fontWeight: isActive ? 600 : 500,
              color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
              background: isActive ? 'rgba(var(--border-subtle-rgb), 0.14)' : 'transparent',
            })}
          >
            <Icon size={16} />
            <span>{mobileLabel}</span>
          </NavLink>
        ))}
      </nav>

      <style>{`
        .mobile-dock {
          display: none !important;
        }
        @media (max-width: 960px) {
          .desktop-side-nav {
            display: none !important;
          }
          .mobile-dock {
            display: flex !important;
            position: fixed;
            bottom: 12px;
            left: 50%;
            transform: translateX(-50%);
            width: calc(100vw - 20px);
            max-width: 420px;
            height: auto !important;
            z-index: 50;
            justify-content: space-between;
            gap: 2px !important;
            padding: 5px 6px !important;
          }
        }
      `}</style>
    </>
  );
}

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Flame, Menu, X } from 'lucide-react';
import { NAV_ITEMS } from '../data/navigation';
import { TopicIcon } from './TopicIcon';

interface SidebarProps {
  expanded: boolean;
  onToggleExpand: () => void;
  streakDays: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  expanded,
  onToggleExpand,
  streakDays,
}) => {
  const { pathname } = useLocation();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

  const toggleSubmenu = (id: string) => {
    setOpenMenus((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isActivePath = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <aside className={`sidebar ${expanded ? 'expanded' : ''}`} aria-label="Main navigation">
      <div className="sidebar-header">
        <button
          type="button"
          className="sidebar-toggle"
          onClick={onToggleExpand}
          aria-expanded={expanded}
          aria-label={expanded ? 'Collapse navigation menu' : 'Expand navigation menu'}
          title={expanded ? 'Collapse menu' : 'Expand menu'}
        >
          {expanded ? <X size={20} /> : <Menu size={20} />}
        </button>

        <Link to="/" className="sidebar-brand" tabIndex={expanded ? 0 : -1}>
          <span className="brand-mark" aria-hidden="true">
            D
          </span>
          <span className="brand-name">Dictogram</span>
        </Link>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => {
          const active = isActivePath(item.path);
          const hasSub = Boolean(item.subItems?.length);
          const isOpen = Boolean(openMenus[item.id]);

          return (
            <div key={item.id} className="sidebar-group">
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Link
                  to={item.path}
                  className={`nav-row ${active ? 'active' : ''}`}
                  aria-label={item.label}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => {
                    e.currentTarget.blur();
                  }}
                >
                  <span className="nav-row-icon">
                    <TopicIcon name={item.icon} size={20} />
                  </span>
                  <span className="nav-row-label">{item.label}</span>
                  {hasSub && expanded && (
                    <span
                      className={`nav-row-chevron ${isOpen ? 'open' : ''}`}
                      role="button"
                      tabIndex={0}
                      aria-label={`Toggle ${item.label} submenu`}
                      aria-expanded={isOpen}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        toggleSubmenu(item.id);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleSubmenu(item.id);
                        }
                      }}
                    >
                      <ChevronDown size={16} />
                    </span>
                  )}
                </Link>
              </div>

              {/* Collapsed icon-only mode: hover reveals label & submenu by the side with luminous glow */}
              {!expanded && (
                <div className="nav-flyout" role="menu">
                  <Link
                    to={item.path}
                    className={`nav-flyout-title ${pathname === item.path ? 'active' : ''}`}
                    onClick={(e) => {
                      e.currentTarget.blur();
                    }}
                  >
                    {item.label}
                  </Link>
                  {hasSub && item.subItems && (
                    <div className="nav-flyout-list">
                      {item.subItems.map((sub) => (
                        <Link
                          key={sub.path}
                          to={sub.path}
                          className={`nav-sub-link ${pathname === sub.path ? 'active' : ''}`}
                          onClick={(e) => {
                            e.currentTarget.blur();
                          }}
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Expanded mode: inline collapsible submenu */}
              {expanded && hasSub && isOpen && item.subItems && (
                <div className="nav-submenu">
                  {item.subItems.map((sub) => (
                    <Link
                      key={sub.path}
                      to={sub.path}
                      className={`nav-sub-link ${pathname === sub.path ? 'active' : ''}`}
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <Link to="/progress" className="sidebar-streak" title={`${streakDays} day streak`}>
          <Flame size={18} />
          <span>{streakDays} day streak</span>
        </Link>
      </div>
    </aside>
  );
};

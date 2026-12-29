import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Flame, Home, Target, Telescope } from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const { pathname } = useLocation();

  const items = [
    { label: 'Home', path: '/', icon: <Home size={20} /> },
    { label: 'Dictionary', path: '/dictoscope', icon: <Telescope size={20} /> },
    { label: 'Practice', path: '/practice-questions', icon: <Target size={20} /> },
    { label: 'Progress', path: '/progress', icon: <Flame size={20} /> },
  ];

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {items.map((item) => (
        <Link
          key={item.path}
          to={item.path}
          className={`mobile-nav-item ${isActive(item.path) ? 'active' : ''}`}
        >
          {item.icon}
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
};

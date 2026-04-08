import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, MessageSquare, BookOpen, Clock, Palette, Scissors, Menu, X, GraduationCap } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/',          label: 'Home',            icon: Home,           end: true },
  { to: '/chat',      label: 'AI Assistant',    icon: MessageSquare },
  { to: '/library',   label: 'Pattern Library', icon: BookOpen },
  { to: '/history',   label: 'My History',      icon: Clock },
  { to: '/palettes',  label: 'Colour Palettes', icon: Palette },
  { to: '/glossary',  label: 'Stitch Glossary', icon: GraduationCap },
];

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="sidebar-mobile-toggle"
        onClick={() => setMobileOpen(o => !o)}
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Overlay */}
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={() => setMobileOpen(false)} />
      )}

      <aside className={`sidebar ${mobileOpen ? 'sidebar--open' : ''}`}>
        {/* Brand */}
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <Scissors size={18} strokeWidth={2.5} />
          </div>
          <div>
            <p className="sidebar-brand-name">Crochet AI</p>
            <p className="sidebar-brand-tagline">Smart Assistant</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="sidebar-nav">
          <p className="sidebar-nav-label">Navigation</p>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `sidebar-nav-item${isActive ? ' sidebar-nav-item--active' : ''}`
              }
              onClick={() => setMobileOpen(false)}
            >
              <Icon size={17} className="sidebar-nav-icon" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer card */}
        <div className="sidebar-footer">
          <div className="sidebar-footer-card">
            <span className="sidebar-footer-avatar">🧶</span>
            <div>
              <p className="sidebar-footer-name">Maya AI</p>
              <p className="sidebar-footer-sub">Expert crochet assistant</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

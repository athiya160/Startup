import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCheck,
  Building2,
  Users,
  BarChart3,
  Mail,
  ClipboardCheck,
  ShieldCheck,
  Menu,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/profile', label: 'My Profile', icon: UserCheck },
  { to: '/startups', label: 'Discover Startups', icon: Building2 },
  { to: '/founders', label: 'Founder Profiles', icon: Users },
  { to: '/matching', label: 'Matching & Ranking', icon: BarChart3 },
  { to: '/emails', label: 'Email Generator', icon: Mail },
  { to: '/tracker', label: 'Outreach Tracker', icon: ClipboardCheck },
];

const PAGE_META = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Overview of verified startups, matches, drafts, and outreach progress',
  },
  '/profile': {
    title: 'My Profile & CV',
    subtitle: 'Configure your skills, experience, projects, and preferred startup roles',
  },
  '/startups': {
    title: 'Discover Indian Startups',
    subtitle: '20 startups in the database with public source links and career portals',
  },
  '/founders': {
    title: 'Founder Profiles',
    subtitle: 'Publicly verified founder backgrounds and transparent contact details',
  },
  '/matching': {
    title: 'Matching & Ranking',
    subtitle: 'Explainable rule-based scoring across skills, roles, interests, and location',
  },
  '/emails': {
    title: 'Personalized Email Generator',
    subtitle: 'Fact-grounded cold email drafts requiring human review before sending',
  },
  '/tracker': {
    title: 'Outreach Tracker',
    subtitle: 'Track drafts, follow-ups, and responses locally in your browser',
  },
};

export default function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { profile, hasProfileContent } = useApp();

  const baseRoute = location.pathname.startsWith('/startups/')
    ? '/startups'
    : location.pathname;
  const meta = PAGE_META[baseRoute] || PAGE_META['/'];

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <div className="brand-mark" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <span className="brand-icon" aria-hidden="true">SC</span>
              <div>
                <p className="brand-title">STARTUP CONNECT</p>
                <p className="brand-tagline">
                  Find the right startups. Connect with the right people.
                </p>
              </div>
            </div>
            <button
              type="button"
              className="sidebar-close-btn"
              aria-label="Close navigation menu"
              onClick={() => setMobileOpen(false)}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="safety-pill">
            <ShieldCheck size={16} />
            <span>Draft-only mode: no real emails sent</span>
          </div>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-toggle"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <div>
              <h2 className="topbar-page-title">{meta.title}</h2>
              <p className="topbar-subtitle">{meta.subtitle}</p>
            </div>
          </div>

          <div className="topbar-right">
            <NavLink to="/profile" className="profile-chip" title="Edit candidate profile">
              <UserCheck size={15} />
              <span>
                {hasProfileContent
                  ? profile.fullName || 'Profile Active'
                  : 'Profile Incomplete'}
              </span>
            </NavLink>
          </div>
        </header>

        <main className="content-area">{children}</main>
      </div>
    </div>
  );
}

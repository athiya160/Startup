import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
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
  PanelLeftClose,
  PanelLeftOpen,
  Home,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/profile', label: 'My Profile', icon: UserCheck },
  { to: '/startups', label: 'Discover Startups', icon: Building2 },
  { to: '/founders', label: 'Founder Profiles', icon: Users },
  { to: '/matching', label: 'Matching & Ranking', icon: BarChart3 },
  { to: '/emails', label: 'Email Generator', icon: Mail },
  { to: '/tracker', label: 'Outreach Tracker', icon: ClipboardCheck },
];

const PAGE_META = {
  '/dashboard': {
    title: 'Dashboard',
    subtitle: 'Overview of your profile, startup matches, drafts, and outreach',
  },
  '/profile': {
    title: 'My Profile & CV',
    subtitle: 'Configure your skills, projects, and preferred roles locally',
  },
  '/startups': {
    title: 'Discover Indian Startups',
    subtitle: '20 startups in the database with public source links and career portals',
  },
  '/founders': {
    title: 'Founder Profiles',
    subtitle: 'Publicly sourced founder backgrounds and transparent contact details',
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
    subtitle: 'Track draft readiness, notes, and follow-ups locally in your browser',
  },
};

export default function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { profile, hasProfileContent } = useApp();

  const baseRoute = location.pathname.startsWith('/startups/')
    ? '/startups'
    : location.pathname;
  const meta = PAGE_META[baseRoute] || PAGE_META['/dashboard'];

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside
        className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'open' : ''}`}
        aria-label="Workspace navigation"
      >
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Link to="/" className="brand-link" title="Back to Startup Connect landing page">
              <span className="brand-icon" aria-hidden="true">SC</span>
              <div className="brand-text">
                <p className="brand-title">Startup Connect</p>
                <p className="brand-tagline">Outreach Workspace</p>
              </div>
            </Link>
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
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              title={collapsed ? label : undefined}
              onClick={() => setMobileOpen(false)}
            >
              <Icon size={18} />
              <span className="nav-label">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="safety-pill" title="Draft-only mode: no real emails sent">
            <ShieldCheck size={16} color="#2563eb" style={{ flexShrink: 0 }} />
            <span className="sidebar-footer-text">Draft-only · No real emails sent</span>
          </div>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="collapse-btn"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              onClick={() => setCollapsed((prev) => !prev)}
            >
              {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
            </button>
            <button
              type="button"
              className="menu-toggle"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <div style={{ minWidth: 0 }}>
              <h2 className="topbar-page-title">{meta.title}</h2>
              <p className="topbar-subtitle">{meta.subtitle}</p>
            </div>
          </div>

          <div className="topbar-right">
            <Link to="/" className="btn btn-ghost btn-sm topbar-home-link" title="Return to Landing Page">
              <Home size={15} />
              <span className="topbar-home-text">Home</span>
            </Link>
            <NavLink to="/profile" className="profile-chip" title="Edit candidate profile">
              <UserCheck size={15} color="#2563eb" />
              <span className="profile-chip-label">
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

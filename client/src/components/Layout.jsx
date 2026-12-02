import { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { api, setActiveTenant } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useToast } from '../toast.jsx';
import { useTheme } from '../theme.jsx';
import { initials } from './Ui.jsx';
import CommandPalette from './CommandPalette.jsx';
import {
  LayoutDashboard,
  BarChart3,
  Users,
  GraduationCap,
  UserPlus,
  CalendarCheck,
  Clock,
  FileCheck,
  BookOpen,
  Building2,
  CreditCard,
  Truck,
  Hotel,
  Package,
  Calendar,
  Bell,
  MessageSquare,
  ShieldAlert,
  Award,
  Settings,
  Search,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  UserCheck,
  ChevronDown,
  School,
  Sparkles,
  DollarSign,
  ShieldCheck,
  Check,
} from 'lucide-react';

const DEMO_ROLES = [
  { role: 'admin', label: 'School Admin', name: 'Asha Rao', email: 'admin@hinok.school', icon: ShieldCheck, badge: 'Principal / Mgmt' },
  { role: 'teacher', label: 'Class Teacher', name: 'Ravi Menon', email: 'teacher@hinok.school', icon: GraduationCap, badge: 'Faculty / Grade 10-A' },
  { role: 'accountant', label: 'Accountant', name: 'Anita Kulkarni', email: 'accounts@hinok.school', icon: DollarSign, badge: 'Bursar & Finance' },
  { role: 'librarian', label: 'Librarian', name: 'Suresh Bhat', email: 'library@hinok.school', icon: BookOpen, badge: 'Library & Media' },
  { role: 'transport', label: 'Transport Head', name: 'Joseph Dsouza', email: 'transport@hinok.school', icon: Truck, badge: 'Fleet & Dispatch' },
  { role: 'student', label: 'Student (10-A)', name: 'Aanya Nair', email: 'student@hinok.school', icon: UserCheck, badge: 'Class X-A' },
  { role: 'parent', label: 'Parent / Guardian', name: 'Nikhil Nair', email: 'parent@hinok.school', icon: Users, badge: 'Ward: Aanya Nair' },
];

const groups = [
  {
    label: 'Overview',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'teacher', 'accountant', 'librarian', 'transport', 'student', 'parent'] },
      { to: '/reports', label: 'Reports & Analytics', icon: BarChart3, roles: ['admin', 'teacher', 'accountant'] },
    ],
  },
  {
    label: 'People',
    items: [
      { to: '/students', label: 'Students Directory', icon: GraduationCap, roles: ['admin', 'teacher', 'accountant', 'librarian', 'transport', 'parent', 'student'] },
      { to: '/parents', label: 'Parents & Guardians', icon: Users, roles: ['admin', 'teacher', 'accountant', 'transport'] },
      { to: '/staff', label: 'Staff & Teachers', icon: UserCheck, roles: ['admin', 'teacher'] },
      { to: '/admissions', label: 'Admissions CRM', icon: UserPlus, roles: ['admin', 'teacher', 'accountant'] },
      { to: '/id-cards', label: 'ID Card Studio', icon: CreditCard, roles: ['admin', 'teacher', 'accountant'] },
    ],
  },
  {
    label: 'Academics',
    items: [
      { to: '/attendance', label: 'Daily Attendance', icon: CalendarCheck, roles: ['admin', 'teacher', 'student', 'parent'] },
      { to: '/timetable', label: 'Class Timetable', icon: Clock, roles: ['admin', 'teacher', 'student', 'parent'] },
      { to: '/exams', label: 'Examinations', icon: FileCheck, roles: ['admin', 'teacher', 'student', 'parent'] },
      { to: '/homework', label: 'Homework & Tasks', icon: BookOpen, roles: ['admin', 'teacher', 'student', 'parent'] },
      { to: '/academics', label: 'Classes & Subjects', icon: Building2, roles: ['admin', 'teacher'] },
    ],
  },
  {
    label: 'Finance',
    items: [
      { to: '/fees', label: 'Fees & Invoices', icon: CreditCard, roles: ['admin', 'accountant', 'student', 'parent'] },
      { to: '/payroll', label: 'Staff Payroll', icon: DollarSign, roles: ['admin', 'accountant'] },
    ],
  },
  {
    label: 'Campus & Facilities',
    items: [
      { to: '/visitors', label: 'Visitor Gate Desk', icon: ShieldCheck, roles: ['admin', 'teacher', 'transport', 'accountant'] },
      { to: '/transport', label: 'School Transportation', icon: Truck, roles: ['admin', 'teacher', 'transport', 'student', 'parent', 'accountant'] },
      { to: '/hostel', label: 'Hostel & Boarding', icon: Hotel, roles: ['admin', 'teacher', 'student', 'parent'] },
      { to: '/library', label: 'Library & Media', icon: BookOpen, roles: ['admin', 'librarian', 'student', 'parent', 'teacher'] },
      { to: '/inventory', label: 'Stores & Inventory', icon: Package, roles: ['admin', 'accountant', 'teacher'] },
    ],
  },
  {
    label: 'Community & Comms',
    items: [
      { to: '/notices', label: 'Notice Board', icon: Bell, roles: ['admin', 'teacher', 'student', 'parent', 'accountant', 'librarian', 'transport'] },
      { to: '/calendar', label: 'Academic Calendar', icon: Calendar, roles: ['admin', 'teacher', 'student', 'parent', 'accountant', 'librarian', 'transport'] },
      { to: '/messages', label: 'Messages & SMS', icon: MessageSquare, roles: ['admin', 'teacher', 'student', 'parent'] },
      { to: '/leaves', label: 'Leave Requests', icon: CalendarCheck, roles: ['admin', 'teacher', 'student', 'parent'] },
      { to: '/discipline', label: 'Discipline Log', icon: ShieldAlert, roles: ['admin', 'teacher'] },
      { to: '/certificates', label: 'Certificates & TC', icon: Award, roles: ['admin', 'teacher'] },
    ],
  },
  {
    label: 'Administration',
    items: [
      { to: '/settings', label: 'School Settings', icon: Settings, roles: ['admin'] },
      { to: '/settings?tab=roles', label: 'Roles & Permissions', icon: ShieldCheck, roles: ['admin'] },
    ],
  },
];

const superAdminGroups = [
  {
    label: 'Platform Management',
    items: [
      { to: '/super-admin/overview', label: 'Platform Overview', icon: LayoutDashboard, roles: ['admin'] },
      { to: '/super-admin/tenants', label: 'School Tenants', icon: Building2, roles: ['admin'] },
      { to: '/super-admin/billing', label: 'Subscriptions & Billing', icon: CreditCard, roles: ['admin'] },
      { to: '/super-admin/modules', label: 'Module Licensing', icon: Package, roles: ['admin'] },
      { to: '/super-admin/users', label: 'Global User Directory', icon: Users, roles: ['admin'] },
    ],
  },
  {
    label: 'Platform Operations',
    items: [
      { to: '/super-admin/audit', label: 'System Health & Audit', icon: ShieldCheck, roles: ['admin'] },
      { to: '/super-admin/broadcasts', label: 'Broadcast Alerts', icon: Bell, roles: ['admin'] },
      { to: '/super-admin/settings', label: 'Platform Settings', icon: Settings, roles: ['admin'] },
    ],
  },
];

export default function Layout() {
  const { user, login, logout } = useAuth();
  const toast = useToast();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isCmdOpen, setIsCmdOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [quickRoleOpen, setQuickRoleOpen] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const toggleGroup = (label) => {
    setCollapsedGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  };
  const [openSubmenus, setOpenSubmenus] = useState({});
  const toggleSubmenu = (to) => {
    setOpenSubmenus((prev) => ({ ...prev, [to]: !prev[to] }));
  };
  const [schoolInfo, setSchoolInfo] = useState({
    name: 'Hinok International Academy',
    motto: 'Rooted learning. Quiet excellence.',
    affiliation: 'CBSE',
    year_name: 'AY 2026-27',
  });

  const [inspectingTenant, setInspectingTenant] = useState(() => {
    try {
      const raw = sessionStorage.getItem('hinok_inspect_tenant');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const role = user?.role;
  const isSuperAdmin = !!user?.is_super_admin;
  const onSuperAdminRoute = location.pathname.startsWith('/super-admin');
  const isInspectingSchool = isSuperAdmin && inspectingTenant && !onSuperAdminRoute;
  const activeGroups = isSuperAdmin
    ? (isInspectingSchool ? groups : superAdminGroups)
    : groups;

  const applyBrandTheme = (color) => {
    const hex = color && /^#[0-9A-Fa-f]{6}$/.test(color) ? color : '#2563eb';
    const root = document.documentElement;
    root.style.setProperty('--primary', hex);
    root.style.setProperty('--primary-hover', hex);
    root.style.setProperty('--primary-light', `${hex}18`);
    root.style.setProperty('--primary-border', `${hex}40`);
    root.style.setProperty('--primary-glow', `${hex}26`);
  };

  const loadSchoolInfo = () => {
    api('/public/info').then((data) => {
      if (data?.school) {
        setSchoolInfo(data.school);
        if (isSuperAdmin && !isInspectingSchool) {
          applyBrandTheme('#4338ca');
        } else if (data.school.theme_color) {
          applyBrandTheme(data.school.theme_color);
        }
      }
    }).catch(() => {});
  };

  useEffect(() => {
    const handleInspectChange = () => {
      try {
        const raw = sessionStorage.getItem('hinok_inspect_tenant');
        setInspectingTenant(raw ? JSON.parse(raw) : null);
      } catch {
        setInspectingTenant(null);
      }
    };
    const handleOpenCmd = () => setIsCmdOpen(true);
    document.addEventListener('open-command-palette', handleOpenCmd);
    window.addEventListener('school-info-updated', loadSchoolInfo);
    window.addEventListener('tenant-switched', loadSchoolInfo);
    window.addEventListener('tenant-inspect-changed', handleInspectChange);
    loadSchoolInfo();
    return () => {
      document.removeEventListener('open-command-palette', handleOpenCmd);
      window.removeEventListener('school-info-updated', loadSchoolInfo);
      window.removeEventListener('tenant-switched', loadSchoolInfo);
      window.removeEventListener('tenant-inspect-changed', handleInspectChange);
    };
  }, []);

  // Super Admin lands on Platform Console by default unless inspecting a school
  useEffect(() => {
    if (isSuperAdmin && !inspectingTenant && location.pathname === '/') {
      navigate('/super-admin/overview', { replace: true });
    }
  }, [isSuperAdmin, inspectingTenant, location.pathname, navigate]);

  const exitInspectionMode = () => {
    sessionStorage.removeItem('hinok_inspect_tenant');
    setActiveTenant(1, 'hinok-academy');
    setInspectingTenant(null);
    window.dispatchEvent(new CustomEvent('tenant-inspect-changed'));
    navigate('/super-admin/tenants');
  };

  const switchRole = async (demo) => {
    setRoleMenuOpen(false);
    setQuickRoleOpen(false);
    const email = typeof demo === 'string' ? demo : demo.email;
    const label = typeof demo === 'string' ? demo : demo.label;
    const name = typeof demo === 'string' ? '' : ` (${demo.name})`;
    try {
      await login(email, 'hinok123');
      toast.success(`Switched to ${label}${name}`);
      navigate('/');
    } catch (e) {
      console.error(e);
      toast.error(`Failed to switch role to ${label}`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
      {/* Super Admin Persistent School Inspection Header Banner (Full Width, Top of Screen) */}
      {isInspectingSchool && (
        <div style={{
          background: 'linear-gradient(90deg, #312e81 0%, #4338ca 50%, #6366f1 100%)',
          color: '#ffffff',
          padding: '9px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 13,
          fontWeight: 600,
          zIndex: 100,
          boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
          flexWrap: 'wrap',
          gap: 10,
          width: '100%',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              background: '#ffffff',
              color: '#312e81',
              padding: '2px 8px',
              borderRadius: 4,
              fontSize: 10.5,
              fontWeight: 800,
              letterSpacing: '0.04em',
            }}>
              👁️ INSPECTION MODE
            </span>
            <span>
              Inspecting School: <strong>{inspectingTenant.name}</strong> (Tenant #{inspectingTenant.id}) · Subdomain: <code style={{ color: '#fde047', background: 'rgba(0,0,0,0.25)', padding: '2px 6px', borderRadius: 4, fontWeight: 700 }}>{inspectingTenant.slug}.hinok.school</code>
            </span>
          </div>
          <button
            onClick={exitInspectionMode}
            style={{
              background: '#ffffff',
              color: '#312e81',
              border: 'none',
              borderRadius: 6,
              padding: '5px 14px',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
            }}
          >
            <span>← Return to Platform Console</span>
          </button>
        </div>
      )}

      {/* Main Flex Row Shell (Sidebar + Main Wrapper) */}
      <div className="shell" style={{ flex: 1, minHeight: 0 }}>
        {mobileMenuOpen ? (
          <div className="sidebar-backdrop" onClick={() => setMobileMenuOpen(false)} />
        ) : null}

        {/* 100vh Full-Height Left Sidebar */}
        <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
          {/* Top of Sidebar: Brand Header */}
          <div className="sidebar-header">
            {isSuperAdmin && !isInspectingSchool ? (
              /* Super Admin: Platform branding */
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%' }}>
                <div
                  className="school-crest-badge"
                  title="Hinok Cloud Platform"
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                    color: '#ffffff',
                    display: 'grid',
                    placeItems: 'center',
                    boxShadow: '0 3px 10px rgba(99, 102, 241, 0.3)',
                    flexShrink: 0,
                  }}
                >
                  <Sparkles size={18} />
                </div>
                <div className="brand-info" style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <h1 style={{ fontSize: 14.5, fontWeight: 800, margin: 0, color: 'var(--ink)' }}>Hinok Cloud</h1>
                    <span style={{ fontSize: 9, padding: '1px 5px', borderRadius: 4, background: '#ecfdf5', color: '#059669', fontWeight: 800, textTransform: 'uppercase' }}>
                      SaaS
                    </span>
                  </div>
                  <small style={{ fontSize: 10.5, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 5, marginTop: 1 }}>
                    <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#10b981' }} />
                    Platform Console
                  </small>
                </div>
              </div>
            ) : (
              /* School Admin: School branding */
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%' }}>
                <div
                  className="school-crest-badge"
                  title={schoolInfo.name}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: schoolInfo.logo_url ? '#ffffff' : 'var(--primary-light, #eff6ff)',
                    color: 'var(--primary, #2563eb)',
                    display: 'grid',
                    placeItems: 'center',
                    padding: schoolInfo.logo_url ? 2 : 0,
                    border: '1px solid var(--line, #e2e8f0)',
                    flexShrink: 0,
                  }}
                >
                  {schoolInfo.logo_url ? (
                    <img
                      src={schoolInfo.logo_url}
                      alt={schoolInfo.name}
                      style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 8 }}
                    />
                  ) : (
                    <School size={20} />
                  )}
                </div>
                <div className="brand-info" style={{ flex: 1, minWidth: 0 }}>
                  <h1
                    title={schoolInfo.name}
                    style={{
                      fontSize: 13.5,
                      fontWeight: 800,
                      margin: 0,
                      color: 'var(--ink)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {schoolInfo.name}
                  </h1>
                  <small style={{ fontSize: 10.5, color: 'var(--muted)', display: 'block', marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {schoolInfo.affiliation || 'CBSE'} · {schoolInfo.year_name || 'AY 2026-27'}
                  </small>
                </div>
              </div>
            )}
          </div>

          {/* Quick Search Shortcut */}
          <button
            type="button"
            className="sidebar-quick-search"
            onClick={() => setIsCmdOpen(true)}
            aria-label="Quick search navigation"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Search size={13} />
              <span>Search menu...</span>
            </div>
            <kbd>Ctrl+K</kbd>
          </button>

          {/* Middle of Sidebar: Collapsible Navigation Groups */}
          <nav className="nav">
            {activeGroups.map((g) => {
              const items = g.items.filter((i) => !role || i.roles.includes(role));
              if (!items.length) return null;
              const isCollapsed = !!collapsedGroups[g.label];

              return (
                <div key={g.label} style={{ marginBottom: 4 }}>
                  <div
                    className="nav-group-header"
                    onClick={() => toggleGroup(g.label)}
                    title={`Toggle ${g.label} group`}
                  >
                    <span>{g.label}</span>
                    <ChevronDown
                      size={13}
                      className={`group-chevron ${isCollapsed ? 'collapsed' : ''}`}
                    />
                  </div>

                  {!isCollapsed && (
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      {items.map((i) => {
                        const Icon = i.icon;
                        const isSubmenuOpen = openSubmenus[i.to] ?? (location.pathname === i.to);
                        const currentFullUrl = location.pathname + (location.search || '');
                        const isChildActive = (childTo) => {
                          if (childTo.includes('?')) {
                            return currentFullUrl === childTo;
                          }
                          return location.pathname === childTo && (!location.search || location.search === '');
                        };

                        return (
                          <div key={i.to} style={{ marginBottom: 2 }}>
                            <NavLink
                              to={i.to}
                              end={i.to === '/' || i.to === '/super-admin/overview'}
                              onClick={() => {
                                setMobileMenuOpen(false);
                                if (i.children) {
                                  setOpenSubmenus((prev) => ({ ...prev, [i.to]: true }));
                                }
                              }}
                              className={({ isActive }) => (isActive ? 'active' : '')}
                            >
                              <span className="nav-icon">
                                <Icon size={16} />
                              </span>
                              <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {role === 'parent' && i.to === '/transport'
                                  ? "Ward's Transport"
                                  : role === 'parent' && i.to === '/library'
                                    ? "Ward's Library Card"
                                    : role === 'parent' && i.to === '/hostel'
                                      ? "Ward's Hostel Room"
                                      : role === 'parent' && i.to === '/students'
                                        ? 'My Children'
                                        : i.label}
                              </span>
                              {i.children ? (
                                <span
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    toggleSubmenu(i.to);
                                  }}
                                  title={isSubmenuOpen ? 'Collapse submenus' : 'Expand submenus'}
                                  style={{ display: 'grid', placeItems: 'center', padding: '2px 4px', cursor: 'pointer' }}
                                >
                                  <ChevronDown
                                    size={13}
                                    className={`nav-item-chevron ${isSubmenuOpen ? 'open' : ''}`}
                                  />
                                </span>
                              ) : null}
                            </NavLink>

                            {i.children && isSubmenuOpen && (
                              <div className="nav-submenu">
                                {i.children.map((c) => {
                                  const active = isChildActive(c.to);
                                  return (
                                    <NavLink
                                      key={c.to}
                                      to={c.to}
                                      onClick={() => setMobileMenuOpen(false)}
                                      className={`nav-submenu-item ${active ? 'active' : ''}`}
                                    >
                                      <span className="nav-submenu-bullet" />
                                      <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {c.label}
                                      </span>
                                    </NavLink>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Bottom of Sidebar: Modern Institutional User Profile Card */}
          <div className="sidebar-footer">
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <div style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                background: isSuperAdmin && !isInspectingSchool ? 'linear-gradient(135deg, #4f46e5, #7c3aed)' : 'var(--primary-light, #eff6ff)',
                color: isSuperAdmin && !isInspectingSchool ? '#ffffff' : 'var(--primary, #2563eb)',
                fontWeight: 800,
                fontSize: 12.5,
                display: 'grid',
                placeItems: 'center',
                border: '1px solid rgba(0,0,0,0.06)',
              }}>
                {(user?.name || user?.email || 'U').slice(0, 2).toUpperCase()}
              </div>
              <span style={{
                position: 'absolute',
                bottom: -1,
                right: -1,
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: '#10b981',
                border: '2px solid #ffffff',
              }} title="Online" />
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: 12,
                fontWeight: 700,
                color: 'var(--ink, #1e293b)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                lineHeight: 1.2,
              }}>
                {user?.name || (user?.email?.split('@')[0]) || 'Platform Admin'}
              </div>
              <div style={{
                fontSize: 10,
                fontWeight: 600,
                color: 'var(--muted, #64748b)',
                textTransform: 'capitalize',
                marginTop: 2,
              }}>
                {isSuperAdmin && !isInspectingSchool ? 'Platform Owner' : (user?.role || 'Admin')}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <button
                type="button"
                onClick={toggleTheme}
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 6,
                  border: 'none',
                  background: 'var(--bg-subtle, #f1f5f9)',
                  color: 'var(--muted, #64748b)',
                  display: 'grid',
                  placeItems: 'center',
                  cursor: 'pointer',
                }}
              >
                {theme === 'dark' ? <Sun size={12} /> : <Moon size={12} />}
              </button>
              <button
                type="button"
                onClick={logout}
                title="Sign out"
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 6,
                  border: 'none',
                  background: 'var(--bg-subtle, #f1f5f9)',
                  color: '#ef4444',
                  display: 'grid',
                  placeItems: 'center',
                  cursor: 'pointer',
                }}
              >
                <LogOut size={12} />
              </button>
            </div>
          </div>
        </aside>

      {/* Right Side: Sticky Topbar & Main Content */}
      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen((p) => !p)}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          <div className="topbar-center">
            <button
              className="cmd-trigger-btn"
              onClick={() => setIsCmdOpen(true)}
              aria-label="Open search command palette"
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Search size={15} />
                <span>Search modules, students, pages...</span>
              </div>
              <span className="cmd-kbd">Ctrl+K</span>
            </button>
          </div>

          <div className="topbar-right">
            {/* Quick Demo Switcher Pill */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setQuickRoleOpen((p) => !p)}
                title="Switch demo role for testing (Admin, Teacher, Student, Parent, Accounts, etc.)"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '5px 12px',
                  borderRadius: 20,
                  background: 'var(--bg-subtle, #f1f5f9)',
                  border: '1px solid var(--line, #e2e8f0)',
                  color: 'var(--ink, #0f172a)',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <Sparkles size={13} style={{ color: 'var(--primary, #2563eb)' }} />
                <span style={{ textTransform: 'capitalize' }}>Demo: <strong>{user?.role || 'Switch'}</strong></span>
                <ChevronDown size={12} style={{ color: 'var(--muted, #64748b)' }} />
              </button>

              {quickRoleOpen && (
                <>
                  <div
                    style={{ position: 'fixed', inset: 0, zIndex: 60 }}
                    onClick={() => setQuickRoleOpen(false)}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 8px)',
                      right: 0,
                      width: 290,
                      background: 'var(--bg-card)',
                      border: '1px solid var(--line)',
                      borderRadius: 'var(--radius-lg)',
                      boxShadow: 'var(--shadow-lg)',
                      padding: '8px',
                      zIndex: 65,
                      animation: 'scaleUp 0.12s ease',
                    }}
                  >
                    <div style={{ padding: '8px 12px 10px', borderBottom: '1px solid var(--line)', marginBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--muted)' }}>
                          Switch Institutional Role
                        </span>
                        <span style={{ fontSize: 10, background: 'var(--primary-light)', color: 'var(--primary)', padding: '2px 6px', borderRadius: 4, fontWeight: 700 }}>
                          1-Click Demo
                        </span>
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 3 }}>
                        Instant live persona switching for client evaluation
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, maxHeight: 340, overflowY: 'auto' }}>
                      {DEMO_ROLES.map((r) => {
                        const Icon = r.icon;
                        const isCurrent = user?.role === r.role && user?.email === r.email;
                        return (
                          <button
                            key={r.role}
                            type="button"
                            onClick={() => switchRole(r)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              width: '100%',
                              padding: '8px 10px',
                              borderRadius: 'var(--radius-sm)',
                              border: isCurrent ? '1px solid var(--primary-border)' : '1px solid transparent',
                              background: isCurrent ? 'var(--primary-light)' : 'transparent',
                              cursor: 'pointer',
                              textAlign: 'left',
                              transition: 'all 0.15s ease',
                            }}
                            onMouseEnter={(e) => {
                              if (!isCurrent) e.currentTarget.style.background = 'var(--bg-subtle, #f8fafc)';
                            }}
                            onMouseLeave={(e) => {
                              if (!isCurrent) e.currentTarget.style.background = 'transparent';
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                              <div
                                style={{
                                  width: 28,
                                  height: 28,
                                  borderRadius: 6,
                                  background: isCurrent ? 'var(--primary)' : 'var(--bg-subtle, #e2e8f0)',
                                  color: isCurrent ? '#ffffff' : 'var(--ink)',
                                  display: 'grid',
                                  placeItems: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                <Icon size={14} />
                              </div>
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontSize: 12.5, fontWeight: isCurrent ? 700 : 600, color: 'var(--ink)', lineHeight: 1.2 }}>
                                  {r.label}
                                </div>
                                <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {r.name} · {r.badge}
                                </div>
                              </div>
                            </div>
                            {isCurrent && (
                              <Check size={14} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              className="theme-toggle-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <div style={{ position: 'relative' }}>
              <button
                className="user-profile-btn"
                onClick={() => setRoleMenuOpen((p) => !p)}
                aria-label="User account menu"
              >
                <div className="user-avatar">{initials(user?.name)}</div>
                <div className="user-details">
                  <strong>{user?.name}</strong>
                  <span>{user?.role}</span>
                </div>
                <ChevronDown size={14} style={{ color: 'var(--muted)', marginLeft: 4 }} />
              </button>

              {roleMenuOpen ? (
                <>
                  <div
                    style={{ position: 'fixed', inset: 0, zIndex: 60 }}
                    onClick={() => setRoleMenuOpen(false)}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 8px)',
                      right: 0,
                      width: 260,
                      background: 'var(--bg-card)',
                      border: '1px solid var(--line)',
                      borderRadius: 'var(--radius-lg)',
                      boxShadow: 'var(--shadow-lg)',
                      padding: '8px',
                      zIndex: 65,
                      animation: 'scaleUp 0.12s ease',
                    }}
                  >
                    <div
                      style={{
                        padding: '8px 12px 10px',
                        borderBottom: '1px solid var(--line)',
                        marginBottom: '6px',
                      }}
                    >
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--ink)' }}>{user?.name}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 1 }}>{user?.email}</div>
                      <div style={{
                        marginTop: 6,
                        display: 'inline-block',
                        padding: '2px 8px',
                        borderRadius: 12,
                        background: 'var(--primary-light)',
                        color: 'var(--primary)',
                        fontSize: 10.5,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em'
                      }}>
                        {user?.role}
                      </div>
                    </div>

                    <div style={{ padding: '6px 10px 4px', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--muted)' }}>
                      Switch Demo Role
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 8 }}>
                      {DEMO_ROLES.map((r) => {
                        const Icon = r.icon;
                        const isCurrent = user?.role === r.role && user?.email === r.email;
                        return (
                          <button
                            key={r.role}
                            type="button"
                            onClick={() => switchRole(r)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              width: '100%',
                              padding: '6px 10px',
                              borderRadius: 'var(--radius-sm)',
                              border: 'none',
                              background: isCurrent ? 'var(--primary-light)' : 'transparent',
                              cursor: 'pointer',
                              textAlign: 'left',
                              fontSize: 12,
                              color: isCurrent ? 'var(--primary)' : 'var(--ink)',
                              fontWeight: isCurrent ? 700 : 500,
                            }}
                          >
                            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <Icon size={14} />
                              <span>{r.label}</span>
                            </span>
                            {isCurrent && <Check size={13} />}
                          </button>
                        );
                      })}
                    </div>

                    <div style={{ borderTop: '1px solid var(--line)', paddingTop: 6, marginBottom: 4 }}>
                      <a
                        href="/user-manual.html"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '7px 12px',
                          borderRadius: 'var(--radius-sm)',
                          background: 'transparent',
                          color: 'var(--primary)',
                          fontSize: 12.5,
                          fontWeight: 600,
                          textDecoration: 'none',
                          cursor: 'pointer',
                          transition: 'background 0.15s ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--primary-light)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <BookOpen size={14} />
                        <span>Client User Manual</span>
                      </a>
                    </div>

                    <div style={{ borderTop: '1px solid var(--line)', paddingTop: 6 }}>
                      <button
                        onClick={() => {
                          setRoleMenuOpen(false);
                          logout();
                          navigate('/login');
                        }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '8px 12px',
                          borderRadius: 'var(--radius-sm)',
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--danger)',
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'background 0.15s ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(239, 68, 68, 0.08)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <LogOut size={15} />
                        <span>Log out</span>
                      </button>
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </header>

        <main className="main">
          <Outlet />
        </main>
      </div>

      <CommandPalette isOpen={isCmdOpen} onClose={() => setIsCmdOpen(false)} />
    </div>
  </div>
);
}

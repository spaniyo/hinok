import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import {
  Search,
  LayoutDashboard,
  Users,
  UserPlus,
  GraduationCap,
  Calendar,
  Clock,
  BookOpen,
  FileCheck,
  CreditCard,
  Building2,
  Truck,
  Hotel,
  Package,
  Bell,
  MessageSquare,
  ShieldAlert,
  CalendarCheck,
  Award,
  BarChart3,
  Settings,
  X,
  ArrowRight,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

const allNavItems = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, category: 'Overview', roles: ['admin', 'teacher', 'accountant', 'librarian', 'transport', 'student', 'parent'] },
  { label: 'Reports & Analytics', to: '/reports', icon: BarChart3, category: 'Overview', roles: ['admin', 'teacher', 'accountant'] },
  { label: 'Student Register', to: '/students', icon: GraduationCap, category: 'People', roles: ['admin', 'teacher', 'accountant', 'librarian', 'transport', 'parent', 'student'] },
  { label: 'Parents & Guardians Directory', to: '/parents', icon: Users, category: 'People', roles: ['admin', 'teacher', 'accountant', 'transport'] },
  { label: 'Admit New Student', to: '/students/new', icon: UserPlus, category: 'Quick Action', roles: ['admin', 'teacher'] },
  { label: 'Staff Directory', to: '/staff', icon: GraduationCap, category: 'People', roles: ['admin', 'teacher'] },
  { label: 'Admissions CRM', to: '/admissions', icon: UserPlus, category: 'People', roles: ['admin', 'teacher', 'accountant'] },
  { label: 'ID Card Studio (Print PVC Cards)', to: '/id-cards', icon: CreditCard, category: 'People', roles: ['admin', 'teacher', 'accountant'] },
  { label: 'Staff Payroll Engine (Salary Runs & Payslips)', to: '/payroll', icon: CreditCard, category: 'Finance', roles: ['admin', 'accountant'] },
  { label: 'Visitor Gate Desk (Front-Desk Passes & Logs)', to: '/visitors', icon: ShieldAlert, category: 'Campus', roles: ['admin', 'teacher', 'transport', 'accountant'] },
  { label: 'Daily Attendance', to: '/attendance', icon: CalendarCheck, category: 'Academics', roles: ['admin', 'teacher', 'student', 'parent'] },
  { label: 'Timetable & Schedules', to: '/timetable', icon: Clock, category: 'Academics', roles: ['admin', 'teacher', 'student', 'parent'] },
  { label: 'Examinations & Marks', to: '/exams', icon: FileCheck, category: 'Academics', roles: ['admin', 'teacher', 'student', 'parent'] },
  { label: 'Homework & Assignments', to: '/homework', icon: BookOpen, category: 'Academics', roles: ['admin', 'teacher', 'student', 'parent'] },
  { label: 'Classes & Subjects', to: '/academics', icon: Building2, category: 'Academics', roles: ['admin', 'teacher'] },
  { label: 'Fee Management & Invoices', to: '/fees', icon: CreditCard, category: 'Finance', roles: ['admin', 'accountant', 'student', 'parent'] },
  { label: 'Library Catalogue', to: '/library', icon: BookOpen, category: 'Campus', roles: ['admin', 'librarian', 'student', 'parent', 'teacher'] },
  { label: 'School Transportation & Fleet', to: '/transport', icon: Truck, category: 'Campus', roles: ['admin', 'teacher', 'transport', 'student', 'parent', 'accountant'] },
  { label: 'Hostel Rooms & Allotments', to: '/hostel', icon: Hotel, category: 'Campus', roles: ['admin', 'teacher', 'student', 'parent'] },
  { label: 'Inventory & Store', to: '/inventory', icon: Package, category: 'Campus', roles: ['admin', 'accountant', 'teacher'] },
  { label: 'School Calendar & Events', to: '/calendar', icon: Calendar, category: 'Campus', roles: ['admin', 'teacher', 'student', 'parent'] },
  { label: 'Notices & Circulars', to: '/notices', icon: Bell, category: 'Community', roles: ['admin', 'teacher', 'student', 'parent', 'accountant', 'librarian', 'transport'] },
  { label: 'Messages', to: '/messages', icon: MessageSquare, category: 'Community', roles: ['admin', 'teacher', 'student', 'parent'] },
  { label: 'Discipline Log', to: '/discipline', icon: ShieldAlert, category: 'Community', roles: ['admin', 'teacher', 'parent'] },
  { label: 'Leave Applications', to: '/leaves', icon: CalendarCheck, category: 'Community', roles: ['admin', 'teacher', 'student'] },
  { label: 'Certificates (TC / Bonafide)', to: '/certificates', icon: Award, category: 'Community', roles: ['admin', 'teacher', 'student', 'parent'] },
  { label: 'System Settings', to: '/settings', icon: Settings, category: 'School', roles: ['admin'] },
  { label: 'Super Admin: Platform Overview', to: '/super-admin/overview', icon: Sparkles, category: 'Platform', roles: ['admin'] },
  { label: 'Super Admin: School Tenants', to: '/super-admin/tenants', icon: Building2, category: 'Platform', roles: ['admin'] },
  { label: 'Super Admin: Subscriptions & Billing', to: '/super-admin/billing', icon: CreditCard, category: 'Platform', roles: ['admin'] },
  { label: 'Super Admin: Module Licensing', to: '/super-admin/modules', icon: Package, category: 'Platform', roles: ['admin'] },
  { label: 'Super Admin: Global User Directory', to: '/super-admin/users', icon: Users, category: 'Platform', roles: ['admin'] },
  { label: 'Super Admin: System Health & Audit', to: '/super-admin/audit', icon: ShieldCheck, category: 'Platform', roles: ['admin'] },
  { label: 'Super Admin: Broadcast Alerts', to: '/super-admin/broadcasts', icon: Bell, category: 'Platform', roles: ['admin'] },
  { label: 'Super Admin: Platform Settings', to: '/super-admin/settings', icon: Settings, category: 'Platform', roles: ['admin'] },
  { label: 'Swagger API Explorer (Interactive Docs)', to: 'http://localhost:4000/api/docs', isExternal: true, icon: Sparkles, category: 'Developer', roles: ['admin', 'teacher', 'accountant'] },
];

export default function CommandPalette({ isOpen, onClose }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  const availableItems = allNavItems.filter((item) => {
    if (item.category === 'Platform' && !user?.is_super_admin) return false;
    return !user?.role || item.roles.includes(user.role);
  });

  const filtered = query.trim() === ''
    ? availableItems
    : availableItems.filter((item) =>
        item.label.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase())
      );

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Open
          document.dispatchEvent(new CustomEvent('open-command-palette'));
        }
      }
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % (filtered.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + (filtered.length || 1)) % (filtered.length || 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selectedIndex]) {
          const item = filtered[selectedIndex];
          if (item.isExternal) {
            window.open(item.to, '_blank');
          } else {
            navigate(item.to);
          }
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, selectedIndex, navigate, onClose]);

  if (!isOpen) return null;

  return (
    <div className="cmd-backdrop palette-backdrop" onClick={onClose}>
      <div className="cmd-modal cmd-palette" onClick={(e) => e.stopPropagation()}>
        <div className="cmd-header">
          <Search size={18} className="cmd-search-icon" />
          <input
            ref={inputRef}
            className="cmd-input"
            placeholder="Search pages, modules, actions... (↑↓ to navigate, ↵ to jump)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="cmd-close" onClick={onClose} aria-label="Close search">
            <kbd>ESC</kbd>
          </button>
        </div>

        <div className="cmd-results">
          {filtered.length === 0 ? (
            <div className="cmd-empty">
              No matching pages or tools found for "{query}"
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.to + item.label}
                  className={`cmd-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    if (item.isExternal) {
                      window.open(item.to, '_blank');
                    } else {
                      navigate(item.to);
                    }
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                >
                  <div className="cmd-item-icon">
                    <Icon size={16} />
                  </div>
                  <div className="cmd-item-text">
                    <span className="cmd-item-label">{item.label}</span>
                    <span className="cmd-item-cat">{item.category}</span>
                  </div>
                  <ArrowRight size={14} className="cmd-item-arrow" />
                </div>
              );
            })
          )}
        </div>

        <div className="cmd-footer">
          <span>Navigate with <kbd>↑</kbd> <kbd>↓</kbd></span>
          <span>Select with <kbd>↵</kbd></span>
          <span>Close with <kbd>ESC</kbd></span>
        </div>
      </div>
    </div>
  );
}

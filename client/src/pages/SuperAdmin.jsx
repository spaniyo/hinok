import { useEffect, useState, useMemo } from 'react';
import { useNavigate, useSearchParams, useParams, Link, NavLink } from 'react-router-dom';
import { api, getActiveTenantId, setActiveTenant } from '../api.js';
import { Badge, money, initials, SideDrawer, Modal } from '../components/Ui.jsx';
import { useAuth } from '../auth.jsx';
import { useToast } from '../toast.jsx';
import {
  LayoutDashboard,
  Building2,
  Plus,
  Users,
  GraduationCap,
  CreditCard,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Edit2,
  RefreshCw,
  Search,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Globe,
  BarChart3,
  PieChart,
  Activity,
  Zap,
  ArrowUpRight,
  ArrowRight,
  Star,
  Crown,
  Server,
  Database,
  Mail,
  Phone,
  Package,
  Bell,
  Settings,
  Check,
  Trash2,
  Eye,
  Lock,
  Sliders,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Palette,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Layers,
  X,
} from 'lucide-react';

/* ─── Institutional Theme Color Presets ─── */
const THEME_COLOR_PRESETS = [
  { label: 'Royal Navy', hex: '#1e3a8a' },
  { label: 'Cobalt Blue', hex: '#2563eb' },
  { label: 'Emerald Green', hex: '#0f766e' },
  { label: 'Forest Green', hex: '#166534' },
  { label: 'Crimson Maroon', hex: '#991b1b' },
  { label: 'Deep Indigo', hex: '#4338ca' },
  { label: 'Royal Violet', hex: '#6b21a8' },
  { label: 'Slate Charcoal', hex: '#334155' },
];

const MODULE_KEYS = [
  { key: 'academics', label: 'Academics & Classes' },
  { key: 'attendance', label: 'Daily Attendance' },
  { key: 'timetable', label: 'Class Timetable' },
  { key: 'exams', label: 'Examinations' },
  { key: 'homework', label: 'Homework & Tasks' },
  { key: 'fees', label: 'Fees & Invoicing' },
  { key: 'admissions', label: 'Admissions CRM' },
  { key: 'library', label: 'Library Management' },
  { key: 'transport', label: 'Transportation Fleet' },
  { key: 'hostel', label: 'Hostel & Boarding' },
  { key: 'payroll', label: 'Staff Payroll' },
  { key: 'inventory', label: 'Store & Inventory' },
  { key: 'visitors', label: 'Visitor Desk' },
  { key: 'certificates', label: 'Certificates & TC' },
];

/* ─── Mini SVG Gauge ─── */
function UsageGauge({ used, total, size = 48, stroke = 5 }) {
  const pct = Math.min(100, Math.round((used / (total || 1)) * 100));
  const color = pct > 90 ? '#ef4444' : pct > 70 ? '#f59e0b' : '#10b981';
  const radius = (size - stroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = (pct / 100) * circumference;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="var(--line, #e2e8f0)" strokeWidth={stroke} />
      <circle
        cx={size/2} cy={size/2} r={radius}
        fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={`${dash} ${circumference - dash}`}
        strokeLinecap="round"
        style={{ transform: 'rotate(-90deg)', transformOrigin: 'center', transition: 'all 0.8s ease' }}
      />
      <text x="50%" y="50%" textAnchor="middle" dy="4" style={{ fontSize: 11, fontWeight: 800, fill: color }}>
        {pct}%
      </text>
    </svg>
  );
}

export default function SuperAdmin() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { section } = useParams();
  const [searchParams] = useSearchParams();

  // URL rewrite: If accessed via legacy ?tab=xyz or /super-admin root, redirect to clean RESTful route
  useEffect(() => {
    const queryTab = searchParams.get('tab');
    if (queryTab) {
      navigate(`/super-admin/${queryTab}`, { replace: true });
    } else if (!section) {
      navigate('/super-admin/overview', { replace: true });
    }
  }, [section, searchParams, navigate]);

  const activeTab = section || searchParams.get('tab') || 'overview';

  // Data States
  const [metrics, setMetrics] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [plans, setPlans] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [broadcasts, setBroadcasts] = useState([]);
  const [systemHealth, setSystemHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters & View Mode
  const [q, setQ] = useState('');
  const [planFilter, setPlanFilter] = useState('all');
  const [viewMode, setViewMode] = useState('cards');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [userSearch, setUserSearch] = useState('');

  // Sidebar Popups (Drawers) States
  const [createModal, setCreateModal] = useState(false); // Provision School Drawer
  const [editModal, setEditModal] = useState(null); // Manage School Drawer
  const [createPlanModal, setCreatePlanModal] = useState(false); // Create Plan Drawer
  const [editPlanModal, setEditPlanModal] = useState(null); // Edit Plan Drawer
  const [provisionSuccess, setProvisionSuccess] = useState(null);
  const [resetPasswordModal, setResetPasswordModal] = useState(null);
  const [newPasswordVal, setNewPasswordVal] = useState('hinok123');
  const [broadcastModal, setBroadcastModal] = useState(false);
  const [broadcastForm, setBroadcastForm] = useState({ title: '', message: '', priority: 'normal', target_audience: 'all' });

  // Provision School Form State
  const [form, setForm] = useState({
    name: '',
    slug: '',
    domain: '',
    board: 'CBSE',
    plan: 'starter',
    student_limit: 500,
    contact_email: '',
    phone: '',
    theme_color: '#2563eb',
    logo_url: '',
    admin_name: '',
    admin_email: '',
    admin_password: 'hinok123',
  });
  const [saving, setSaving] = useState(false);

  // Subscription Plan Form State
  const [planForm, setPlanForm] = useState({
    name: '',
    code: '',
    description: '',
    price_monthly: 4999,
    price_annual: 49990,
    student_limit: 500,
    staff_limit: 50,
    featuresText: 'Core Academics & Attendance\nClass Timetable Bell Engine\nFee Management & Tax Invoices\nBasic Examination Records\nStudent & Guardian Directory\nNotice Board & Circulars',
    modules: {
      academics: true,
      attendance: true,
      timetable: true,
      exams: true,
      homework: true,
      fees: true,
      admissions: false,
      library: false,
      transport: false,
      hostel: false,
      payroll: false,
      inventory: false,
      visitors: true,
      certificates: true,
    },
    is_popular: false,
    is_active: true,
  });

  // Modules editing state per tenant
  const [tenantModules, setTenantModules] = useState({});

  // Access control
  if (!user?.is_super_admin) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 16, padding: 40, textAlign: 'center' }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(239, 68, 68, 0.08)', display: 'grid', placeItems: 'center' }}>
          <ShieldAlert size={36} style={{ color: '#ef4444' }} />
        </div>
        <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--ink)', margin: 0 }}>Access Denied</h2>
        <p style={{ fontSize: 14, color: 'var(--muted)', maxWidth: 400, margin: 0 }}>
          The Platform Console is restricted to <strong>Super Admins</strong> only.
        </p>
        <button className="btn" onClick={() => navigate('/')} style={{ marginTop: 8 }}>
          ← Back to School Dashboard
        </button>
      </div>
    );
  }

  const loadData = async () => {
    setLoading(true);
    try {
      const [m, t, p] = await Promise.all([
        api('/super-admin/metrics'),
        api('/super-admin/tenants'),
        api('/super-admin/plans'),
      ]);
      setMetrics(m || {});
      setTenants(Array.isArray(t) ? t : []);
      setPlans(Array.isArray(p) ? p : []);

      const modMap = {};
      if (Array.isArray(t)) {
        t.forEach((item) => {
          modMap[item.id] = item.modules || {
            academics: true,
            attendance: true,
            timetable: true,
            exams: true,
            homework: true,
            fees: true,
            admissions: true,
            library: true,
            transport: true,
            hostel: true,
            payroll: true,
            inventory: true,
            visitors: true,
            certificates: true,
          };
        });
      }
      setTenantModules(modMap);

      api('/super-admin/users').then((u) => setUsersList(Array.isArray(u) ? u : [])).catch(() => {});
      api('/super-admin/billing/invoices').then((inv) => setInvoices(Array.isArray(inv) ? inv : [])).catch(() => {});
      api('/super-admin/audit-logs').then((a) => setAuditLogs(Array.isArray(a) ? a : [])).catch(() => {});
      api('/super-admin/broadcasts').then((b) => setBroadcasts(Array.isArray(b) ? b : [])).catch(() => {});
      api('/super-admin/system-health').then((h) => setSystemHealth(h || null)).catch(() => {});
    } catch (err) {
      toast.error(err.message || 'Failed to load platform data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleNameChange = (val) => {
    const autoSlug = val.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
    setForm((prev) => ({
      ...prev,
      name: val,
      slug: prev.slug === '' || prev.slug === autoSlug.slice(0, -1) ? autoSlug : prev.slug,
      admin_email: prev.admin_email === '' ? `admin@${autoSlug || 'school'}.hinok.school` : prev.admin_email,
    }));
  };

  const handlePlanNameChange = (val) => {
    const autoCode = val.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
    setPlanForm((prev) => ({
      ...prev,
      name: val,
      code: prev.code === '' || prev.code === autoCode.slice(0, -1) ? autoCode : prev.code,
    }));
  };

  // ─── School Tenant Handlers ───
  const handleCreateTenant = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api('/super-admin/tenants', { method: 'POST', body: form });
      toast.success(res.message || 'School provisioned!');
      setProvisionSuccess(res);
      setCreateModal(false);
      setForm({
        name: '',
        slug: '',
        domain: '',
        board: 'CBSE',
        plan: plans[0]?.code || 'starter',
        student_limit: 500,
        contact_email: '',
        phone: '',
        theme_color: '#2563eb',
        logo_url: '',
        admin_name: '',
        admin_email: '',
        admin_password: 'hinok123',
      });
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to provision school');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateTenant = async (e) => {
    e.preventDefault();
    if (!editModal) return;
    setSaving(true);
    try {
      await api(`/super-admin/tenants/${editModal.id}`, { method: 'PUT', body: editModal });
      toast.success(`School "${editModal.name}" updated successfully!`);
      setEditModal(null);
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to update school');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSuspendTenant = async (tenant) => {
    const newStatus = tenant.status === 'suspended' ? 'active' : 'suspended';
    try {
      await api(`/super-admin/tenants/${tenant.id}`, { method: 'PUT', body: { status: newStatus } });
      toast.success(`School "${tenant.name}" marked as ${newStatus}`);
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  const handleInspectSchool = (tenant) => {
    sessionStorage.setItem('hinok_inspect_tenant', JSON.stringify({
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
    }));
    setActiveTenant(tenant.id, tenant.slug);
    window.dispatchEvent(new CustomEvent('tenant-inspect-changed'));
    toast.success(`Entering Inspection Mode for "${tenant.name}"`);
    navigate('/');
  };

  const handleSaveModules = async (tenantId) => {
    try {
      await api(`/super-admin/tenants/${tenantId}/modules`, {
        method: 'PUT',
        body: { modules: tenantModules[tenantId] },
      });
      toast.success('Module licensing updated successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to update modules');
    }
  };

  const toggleModule = (tenantId, modKey) => {
    setTenantModules((prev) => ({
      ...prev,
      [tenantId]: {
        ...prev[tenantId],
        [modKey]: !prev[tenantId]?.[modKey],
      },
    }));
  };

  // ─── Subscription Plan CRUD Handlers ───
  const handleCreatePlan = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const features = planForm.featuresText
        .split('\n')
        .map((f) => f.trim())
        .filter(Boolean);

      const payload = {
        name: planForm.name,
        code: planForm.code,
        description: planForm.description,
        price_monthly: Number(planForm.price_monthly),
        price_annual: Number(planForm.price_annual),
        student_limit: Number(planForm.student_limit),
        staff_limit: Number(planForm.staff_limit),
        features,
        modules: planForm.modules,
        is_popular: planForm.is_popular ? 1 : 0,
        is_active: planForm.is_active ? 1 : 0,
      };

      const res = await api('/super-admin/plans', { method: 'POST', body: payload });
      toast.success(res.message || 'Subscription plan created!');
      setCreatePlanModal(false);
      setPlanForm({
        name: '',
        code: '',
        description: '',
        price_monthly: 4999,
        price_annual: 49990,
        student_limit: 500,
        staff_limit: 50,
        featuresText: 'Core Academics & Attendance\nClass Timetable Bell Engine\nFee Management & Tax Invoices',
        modules: { academics: true, attendance: true, timetable: true, exams: true, homework: true, fees: true, admissions: false, library: false, transport: false, hostel: false, payroll: false, inventory: false, visitors: true, certificates: true },
        is_popular: false,
        is_active: true,
      });
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to create plan');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePlan = async (e) => {
    e.preventDefault();
    if (!editPlanModal) return;
    setSaving(true);
    try {
      const features = typeof editPlanModal.featuresText === 'string'
        ? editPlanModal.featuresText.split('\n').map(f => f.trim()).filter(Boolean)
        : editPlanModal.features;

      const payload = {
        name: editPlanModal.name,
        description: editPlanModal.description,
        price_monthly: Number(editPlanModal.price_monthly),
        price_annual: Number(editPlanModal.price_annual),
        student_limit: Number(editPlanModal.student_limit),
        staff_limit: Number(editPlanModal.staff_limit),
        features,
        modules: editPlanModal.modules,
        is_popular: editPlanModal.is_popular ? 1 : 0,
        is_active: editPlanModal.is_active ? 1 : 0,
      };

      await api(`/super-admin/plans/${editPlanModal.id}`, { method: 'PUT', body: payload });
      toast.success(`Plan "${editPlanModal.name}" updated successfully!`);
      setEditPlanModal(null);
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to update plan');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePlan = async (plan) => {
    if (plan.subscriber_count > 0) {
      toast.error(`Cannot delete "${plan.name}" because ${plan.subscriber_count} school(s) are currently subscribed to it.`);
      return;
    }
    if (!window.confirm(`Are you sure you want to permanently delete "${plan.name}"?`)) return;

    try {
      await api(`/super-admin/plans/${plan.id}`, { method: 'DELETE' });
      toast.success(`Plan "${plan.name}" deleted.`);
      loadData();
    } catch (err) {
      toast.error(err.message || 'Failed to delete plan');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetPasswordModal) return;
    try {
      const res = await api(`/super-admin/users/${resetPasswordModal.id}/reset-password`, {
        method: 'POST',
        body: { new_password: newPasswordVal },
      });
      toast.success(res.message || 'Password reset successfully');
      setResetPasswordModal(null);
      setNewPasswordVal('hinok123');
    } catch (err) {
      toast.error(err.message || 'Failed to reset password');
    }
  };

  const handleCreateBroadcast = async (e) => {
    e.preventDefault();
    try {
      await api('/super-admin/broadcasts', { method: 'POST', body: broadcastForm });
      toast.success('Broadcast notice published to all school dashboards!');
      setBroadcastModal(false);
      setBroadcastForm({ title: '', message: '', priority: 'normal', target_audience: 'all' });
      api('/super-admin/broadcasts').then(setBroadcasts).catch(() => {});
    } catch (err) {
      toast.error(err.message || 'Failed to post broadcast');
    }
  };

  const handleDeleteBroadcast = async (id) => {
    try {
      await api(`/super-admin/broadcasts/${id}`, { method: 'DELETE' });
      toast.success('Broadcast deleted');
      setBroadcasts((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      toast.error(err.message || 'Failed to delete broadcast');
    }
  };

  const filteredTenants = tenants.filter((t) => {
    if (planFilter !== 'all' && t.plan !== planFilter) return false;
    if (q.trim() === '') return true;
    const s = q.toLowerCase();
    return (
      t.name.toLowerCase().includes(s) ||
      t.slug.toLowerCase().includes(s) ||
      t.contact_email?.toLowerCase().includes(s)
    );
  });

  const filteredUsers = usersList.filter((u) => {
    if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
    if (userSearch.trim() === '') return true;
    const s = userSearch.toLowerCase();
    return (
      u.name?.toLowerCase().includes(s) ||
      u.email?.toLowerCase().includes(s) ||
      u.tenant_name?.toLowerCase().includes(s)
    );
  });

  /* ─── Plan Badges ─── */
  const renderPlanBadge = (planCode) => {
    const code = (planCode || 'starter').toString().toLowerCase();
    const matchedPlan = Array.isArray(plans) ? plans.find((p) => p.code === code) : null;
    const planName = matchedPlan ? matchedPlan.name : code.toUpperCase();
    const isEnt = code === 'enterprise' || code.includes('enterprise');
    const isGrowth = code === 'growth' || code.includes('growth') || code.includes('pro');

    if (isEnt) {
      return (
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          padding: '3px 8px', borderRadius: 6,
          background: '#fef3c7', color: '#d97706', border: '1px solid #fde68a',
          fontSize: 10.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em',
        }}>
          <Crown size={11} /> {planName}
        </span>
      );
    }
    if (isGrowth) {
      return (
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          padding: '3px 8px', borderRadius: 6,
          background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0',
          fontSize: 10.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em',
        }}>
          <Zap size={11} /> {planName}
        </span>
      );
    }
    return (
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        padding: '3px 8px', borderRadius: 6,
        background: '#ede9fe', color: '#4f46e5', border: '1px solid #ddd6fe',
        fontSize: 10.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em',
      }}>
        <Star size={11} /> {planName}
      </span>
    );
  };

  return (
    <div style={{ maxWidth: 1400, margin: '0 auto' }}>
      {/* ═══════════════════════════════════════════════════════════════════════
          VIEW: PLATFORM OVERVIEW (EXECUTIVE SAAS DASHBOARD)
          ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'overview' && (
        <div>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22, flexWrap: 'wrap', gap: 14 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  EXECUTIVE PLATFORM CONSOLE
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '2px 8px', borderRadius: 12, background: '#ecfdf5', color: '#059669', fontSize: 11, fontWeight: 700 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} /> 99.98% SLA
                </span>
              </div>
              <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: '#111827', letterSpacing: '-0.02em' }}>
                Platform Overview
              </h1>
              <p style={{ margin: '4px 0 0', fontSize: 13.5, color: '#6b7280' }}>
                Consolidated cross-tenant performance, active subscriptions, platform ARR, and server diagnostics.
              </p>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                onClick={() => setCreateModal(true)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 18px',
                  borderRadius: 8,
                  background: '#2563eb',
                  color: '#ffffff',
                  border: 'none',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25)',
                }}
              >
                <Plus size={16} />
                <span>Provision New School</span>
              </button>
              <button
                type="button"
                onClick={() => setCreatePlanModal(true)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 16px',
                  borderRadius: 8,
                  background: 'var(--card, #ffffff)',
                  color: 'var(--ink, #1e293b)',
                  border: '1px solid var(--line, #e2e8f0)',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <CreditCard size={15} style={{ color: '#2563eb' }} />
                <span>Create Plan</span>
              </button>
            </div>
          </div>

          {/* 4 KPI Cards */}
          {metrics && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginBottom: 24 }}>
              <div style={{ background: 'var(--card, #fff)', borderRadius: 14, border: '1px solid var(--line, #e5e7eb)', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: '#eff6ff', color: '#2563eb', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <Building2 size={24} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280' }}>Total School Tenants</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#111827', marginTop: 2 }}>{metrics.total_schools}</div>
                  <div style={{ fontSize: 11, color: '#10b981', marginTop: 2, fontWeight: 600 }}>
                    {metrics.active_schools} Active · {metrics.trial_schools} Trial
                  </div>
                </div>
              </div>

              <div style={{ background: 'var(--card, #fff)', borderRadius: 14, border: '1px solid var(--line, #e5e7eb)', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: '#ecfdf5', color: '#059669', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <GraduationCap size={24} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280' }}>Total Enrolled Students</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#111827', marginTop: 2 }}>{metrics.total_students.toLocaleString()}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>Across all active schools</div>
                </div>
              </div>

              <div style={{ background: 'var(--card, #fff)', borderRadius: 14, border: '1px solid var(--line, #e5e7eb)', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: '#ede9fe', color: '#4f46e5', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <Users size={24} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280' }}>Total Faculty & Staff</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#111827', marginTop: 2 }}>{metrics.total_staff.toLocaleString()}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>Teachers & Administrators</div>
                </div>
              </div>

              <div style={{ background: 'var(--card, #fff)', borderRadius: 14, border: '1px solid var(--line, #e5e7eb)', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: '#fef3c7', color: '#d97706', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <CreditCard size={24} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280' }}>Monthly Recurring (MRR)</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#111827', marginTop: 2 }}>{money(metrics.monthly_recurring_revenue)}</div>
                  <div style={{ fontSize: 11, color: '#059669', marginTop: 2, fontWeight: 700 }}>
                    {money(metrics.monthly_recurring_revenue * 12)} ARR Run Rate
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Two Columns: Tiers & Recent Schools (Left), Health & Activity (Right) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.6fr) minmax(0, 1fr)', gap: 20, marginBottom: 24 }}>
            {/* Left Column: Subscriptions & Tenants */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Active Subscription Tiers */}
              <div style={{ background: 'var(--card, #fff)', borderRadius: 14, border: '1px solid var(--line, #e5e7eb)', padding: '20px 22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#111827' }}>Subscription Tier Distribution</h3>
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: '#6b7280' }}>Live packaging breakdown and school tenant counts.</p>
                  </div>
                  <Link to="/super-admin/billing" style={{ fontSize: 12, fontWeight: 700, color: '#2563eb', textDecoration: 'none' }}>
                    Manage Plans →
                  </Link>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                  {plans.map((p) => {
                    const subscriberSchools = tenants.filter(t => t.plan === p.code);
                    const subCount = subscriberSchools.length;
                    const tierRevenue = subCount * Number(p.price_monthly || 0);

                    return (
                      <div key={p.code} style={{ background: 'var(--bg-subtle, #f8fafc)', borderRadius: 10, border: '1px solid var(--line, #e2e8f0)', padding: 14 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                          <span style={{ fontWeight: 800, fontSize: 13, color: '#111827' }}>{p.name}</span>
                          {renderPlanBadge(p.code)}
                        </div>
                        <div style={{ fontSize: 18, fontWeight: 800, color: '#2563eb' }}>{money(p.price_monthly)}<span style={{ fontSize: 11, fontWeight: 500, color: '#6b7280' }}>/mo</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, fontSize: 11.5, color: '#6b7280', borderTop: '1px solid var(--line, #e2e8f0)', paddingTop: 8 }}>
                          <span><b>{subCount}</b> school{subCount === 1 ? '' : 's'}</span>
                          <span style={{ fontWeight: 700, color: '#059669' }}>{money(tierRevenue)}/mo</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent School Tenants Quick Table */}
              <div style={{ background: 'var(--card, #fff)', borderRadius: 14, border: '1px solid var(--line, #e5e7eb)', padding: '20px 22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#111827' }}>Recent School Tenants</h3>
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: '#6b7280' }}>Institutional portals provisioned on Hinok Cloud OS.</p>
                  </div>
                  <Link to="/super-admin/tenants" style={{ fontSize: 12, fontWeight: 700, color: '#2563eb', textDecoration: 'none' }}>
                    View All {tenants.length} Schools →
                  </Link>
                </div>

                <div className="table-wrap" style={{ border: 'none' }}>
                  <table style={{ margin: 0 }}>
                    <thead>
                      <tr>
                        <th>School Name</th>
                        <th>Subdomain</th>
                        <th>Tier</th>
                        <th>Capacity</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tenants.slice(0, 5).map((t) => (
                        <tr key={t.id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <span style={{
                                width: 28, height: 28, borderRadius: 6,
                                background: t.theme_color ? `${t.theme_color}18` : '#2563eb18',
                                color: t.theme_color || '#2563eb',
                                display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 11.5,
                              }}>
                                {initials(t.name)}
                              </span>
                              <strong style={{ fontSize: 13, color: 'var(--ink)' }}>{t.name}</strong>
                            </div>
                          </td>
                          <td>
                            <code style={{ fontSize: 11.5, color: '#2563eb' }}>{t.slug}.hinok.school</code>
                          </td>
                          <td>{renderPlanBadge(t.plan)}</td>
                          <td style={{ fontSize: 12 }}><b>{t.student_count || 0}</b> / {t.student_limit}</td>
                          <td>
                            <span style={{ fontSize: 11, fontWeight: 700, color: t.status === 'active' ? '#10b981' : '#ef4444' }}>
                              ● {t.status === 'active' ? 'Active' : 'Suspended'}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <button
                              className="btn small"
                              style={{ fontSize: 11.5, padding: '3px 8px', background: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' }}
                              onClick={() => handleInspectSchool(t)}
                            >
                              <Eye size={12} /><span>Inspect</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Right Column: Health & Operations */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Platform Health Snapshot */}
              <div style={{ background: 'var(--card, #fff)', borderRadius: 14, border: '1px solid var(--line, #e5e7eb)', padding: '20px 22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#111827' }}>System Diagnostics</h3>
                  <Link to="/super-admin/audit" style={{ fontSize: 12, fontWeight: 700, color: '#2563eb', textDecoration: 'none' }}>
                    Diagnostics →
                  </Link>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'var(--bg-subtle, #f8fafc)', borderRadius: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 600 }}>
                      <Database size={15} style={{ color: '#10b981' }} />
                      <span>Database Engine</span>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 800, color: '#10b981' }}>{systemHealth?.database?.toUpperCase() || 'HEALTHY'}</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'var(--bg-subtle, #f8fafc)', borderRadius: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 600 }}>
                      <Server size={15} style={{ color: '#2563eb' }} />
                      <span>Server Uptime</span>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#1e293b' }}>
                      {systemHealth ? `${Math.floor(systemHealth.server_uptime_seconds / 3600)}h ${Math.floor((systemHealth.server_uptime_seconds % 3600) / 60)}m` : 'Online'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'var(--bg-subtle, #f8fafc)', borderRadius: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 600 }}>
                      <Activity size={15} style={{ color: '#8b5cf6' }} />
                      <span>Memory Heap Used</span>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#1e293b' }}>
                      {systemHealth?.memory_heap_used_mb || 64} MB
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'var(--bg-subtle, #f8fafc)', borderRadius: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 600 }}>
                      <Bell size={15} style={{ color: '#f59e0b' }} />
                      <span>Active Broadcasts</span>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#1e293b' }}>
                      {broadcasts.length} banner{broadcasts.length === 1 ? '' : 's'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Recent Audit Stream */}
              <div style={{ background: 'var(--card, #fff)', borderRadius: 14, border: '1px solid var(--line, #e5e7eb)', padding: '20px 22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#111827' }}>Platform Audit Feed</h3>
                  <Link to="/super-admin/audit" style={{ fontSize: 12, fontWeight: 700, color: '#2563eb', textDecoration: 'none' }}>
                    Full Logs →
                  </Link>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {auditLogs.slice(0, 5).map((log) => (
                    <div key={log.id} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', fontSize: 12, paddingBottom: 8, borderBottom: '1px solid var(--line, #f1f5f9)' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                          <span style={{ fontWeight: 700, color: 'var(--ink)' }}>{log.action}</span>
                          <span style={{ fontSize: 11, color: 'var(--muted)' }}>· {log.tenant_name || `Tenant #${log.tenant_id}`}</span>
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                          {typeof log.details === 'object' ? JSON.stringify(log.details) : log.details || 'System event recorded'}
                        </div>
                      </div>
                      <span style={{ fontSize: 10.5, color: '#9ca3af', whiteSpace: 'nowrap', marginLeft: 8 }}>
                        {log.created_at || 'Just now'}
                      </span>
                    </div>
                  ))}
                  {auditLogs.length === 0 && (
                    <div style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'center', padding: 12 }}>
                      No recent audit entries.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          VIEW: SCHOOL TENANTS (MATCHING MOCKUP WITH SIDEBAR POPUP FORM)
          ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'tenants' && (
        <div>
          {/* Header Section */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22, flexWrap: 'wrap', gap: 14 }}>
            <div>
              <div style={{
                fontSize: 11,
                fontWeight: 800,
                color: '#6b7280',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: 4,
              }}>
                SCHOOL TENANTS
              </div>
              <h1 style={{
                margin: 0,
                fontSize: 28,
                fontWeight: 800,
                color: '#111827',
                letterSpacing: '-0.02em',
              }}>
                School Tenants
              </h1>
              <p style={{
                margin: '4px 0 0',
                fontSize: 13.5,
                color: '#6b7280',
              }}>
                Manage all onboarded schools, their subscriptions, module licensing, and platform access.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setCreateModal(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 18px',
                borderRadius: 8,
                background: '#2563eb',
                color: '#ffffff',
                border: 'none',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25)',
                transition: 'background 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#1d4ed8')}
              onMouseLeave={(e) => (e.currentTarget.style.background = '#2563eb')}
            >
              <Plus size={16} />
              <span>Provision New School</span>
            </button>
          </div>

          {/* 4 KPI Metric Cards in a Row */}
          {metrics && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 16,
              marginBottom: 20,
            }}>
              {/* Total Schools */}
              <div style={{
                background: 'var(--card, #ffffff)',
                borderRadius: 14,
                border: '1px solid var(--line, #e5e7eb)',
                padding: '18px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12,
                  background: '#eff6ff', color: '#2563eb',
                  display: 'grid', placeItems: 'center', flexShrink: 0,
                }}>
                  <Building2 size={24} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280' }}>Total Schools</div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 2 }}>
                    <span style={{ fontSize: 24, fontWeight: 800, color: '#111827', lineHeight: 1.1 }}>
                      {metrics.total_schools}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#10b981', background: '#ecfdf5', padding: '1px 6px', borderRadius: 4 }}>
                      ↑ 0%
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>Active tenants on platform</div>
                </div>
              </div>

              {/* Total Students */}
              <div style={{
                background: 'var(--card, #ffffff)',
                borderRadius: 14,
                border: '1px solid var(--line, #e5e7eb)',
                padding: '18px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12,
                  background: '#ecfdf5', color: '#059669',
                  display: 'grid', placeItems: 'center', flexShrink: 0,
                }}>
                  <GraduationCap size={24} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280' }}>Total Students</div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 2 }}>
                    <span style={{ fontSize: 24, fontWeight: 800, color: '#111827', lineHeight: 1.1 }}>
                      {metrics.total_students}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#10b981', background: '#ecfdf5', padding: '1px 6px', borderRadius: 4 }}>
                      ↑ 0%
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>Across all schools</div>
                </div>
              </div>

              {/* Total Staff */}
              <div style={{
                background: 'var(--card, #ffffff)',
                borderRadius: 14,
                border: '1px solid var(--line, #e5e7eb)',
                padding: '18px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12,
                  background: '#ede9fe', color: '#4f46e5',
                  display: 'grid', placeItems: 'center', flexShrink: 0,
                }}>
                  <Users size={24} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280' }}>Total Staff</div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 2 }}>
                    <span style={{ fontSize: 24, fontWeight: 800, color: '#111827', lineHeight: 1.1 }}>
                      {metrics.total_staff}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#10b981', background: '#ecfdf5', padding: '1px 6px', borderRadius: 4 }}>
                      ↑ 0%
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>Across all schools</div>
                </div>
              </div>

              {/* Monthly Revenue */}
              <div style={{
                background: 'var(--card, #ffffff)',
                borderRadius: 14,
                border: '1px solid var(--line, #e5e7eb)',
                padding: '18px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: 16,
              }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12,
                  background: '#fef3c7', color: '#d97706',
                  display: 'grid', placeItems: 'center', flexShrink: 0,
                }}>
                  <CreditCard size={24} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280' }}>Monthly Revenue</div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 2 }}>
                    <span style={{ fontSize: 24, fontWeight: 800, color: '#111827', lineHeight: 1.1 }}>
                      {money(metrics.monthly_recurring_revenue)}
                    </span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#10b981', background: '#ecfdf5', padding: '1px 6px', borderRadius: 4 }}>
                      ↑ 0%
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>Total MRR from tenants</div>
                </div>
              </div>
            </div>
          )}

          {/* Search, Filter & View Toggle Bar */}
          <div style={{
            background: 'var(--card, #ffffff)',
            borderRadius: 12,
            border: '1px solid var(--line, #e5e7eb)',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            marginBottom: 20,
            flexWrap: 'wrap',
          }}>
            <div style={{ position: 'relative', flex: '1 1 320px' }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              <input
                style={{
                  width: '100%',
                  paddingLeft: 36,
                  paddingTop: 8,
                  paddingBottom: 8,
                  fontSize: 13,
                  border: 'none',
                  background: 'transparent',
                  outline: 'none',
                  color: 'var(--ink, #111827)',
                }}
                placeholder="Search schools by name, subdomain, or admin email..."
                value={q} onChange={(e) => setQ(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <select
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value)}
                style={{
                  padding: '7px 14px',
                  borderRadius: 8,
                  border: '1px solid var(--line, #e5e7eb)',
                  background: 'var(--bg-card, #ffffff)',
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: 'var(--ink, #111827)',
                  cursor: 'pointer',
                  minWidth: 140,
                }}
              >
                <option value="all">All Plans</option>
                {plans.map((p) => (
                  <option key={p.code} value={p.code}>{p.name}</option>
                ))}
              </select>

              <div style={{
                display: 'flex',
                background: 'var(--bg-subtle, #f1f5f9)',
                borderRadius: 8,
                padding: 3,
                border: '1px solid var(--line, #e2e8f0)',
              }}>
                <button
                  type="button"
                  onClick={() => setViewMode('cards')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                    borderRadius: 6,
                    border: 'none',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: viewMode === 'cards' ? '#2563eb' : 'transparent',
                    color: viewMode === 'cards' ? '#ffffff' : '#64748b',
                    boxShadow: viewMode === 'cards' ? '0 1px 3px rgba(37,99,235,0.3)' : 'none',
                  }}
                >
                  <LayoutGrid size={14} />
                  <span>Cards</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                    borderRadius: 6,
                    border: 'none',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: viewMode === 'table' ? '#2563eb' : 'transparent',
                    color: viewMode === 'table' ? '#ffffff' : '#64748b',
                    boxShadow: viewMode === 'table' ? '0 1px 3px rgba(37,99,235,0.3)' : 'none',
                  }}
                >
                  <List size={14} />
                  <span>Table</span>
                </button>
              </div>
            </div>
          </div>

          {/* Cards View */}
          {viewMode === 'cards' ? (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
              gap: 18,
              marginBottom: 24,
            }}>
              {filteredTenants.map((t) => {
                const schoolColor = t.theme_color || '#2563eb';
                const hasLogo = !!t.logo_url;

                return (
                  <div
                    key={t.id}
                    style={{
                      background: 'var(--card, #ffffff)',
                      borderRadius: 16,
                      border: '1px solid var(--line, #e5e7eb)',
                      overflow: 'hidden',
                      position: 'relative',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{
                      height: 4,
                      background: schoolColor,
                    }} />

                    <div style={{ padding: '20px 22px' }}>
                      {/* Identity Row */}
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 16 }}>
                        <div style={{
                          width: 48,
                          height: 48,
                          borderRadius: 12,
                          background: hasLogo ? '#ffffff' : `${schoolColor}15`,
                          border: hasLogo ? '1px solid var(--line, #e2e8f0)' : `1px solid ${schoolColor}35`,
                          color: schoolColor,
                          display: 'grid',
                          placeItems: 'center',
                          fontSize: 16,
                          fontWeight: 800,
                          flexShrink: 0,
                          overflow: 'hidden',
                        }}>
                          {hasLogo ? (
                            <img
                              src={t.logo_url}
                              alt={t.name}
                              style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 4 }}
                            />
                          ) : (
                            initials(t.name)
                          )}
                        </div>

                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{
                            fontSize: 15.5,
                            fontWeight: 800,
                            color: 'var(--ink, #111827)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}>
                            {t.name}
                          </div>
                          <div style={{
                            fontSize: 11.5,
                            color: '#6b7280',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 5,
                            marginTop: 3,
                          }}>
                            <Globe size={11} style={{ color: '#9ca3af' }} />
                            <code style={{ fontSize: 11, color: '#4b5563', fontWeight: 600 }}>
                              {t.slug}.hinok.school
                            </code>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="btn-icon"
                          title="School Options"
                          onClick={() => setEditModal(t)}
                          style={{ color: '#9ca3af', padding: 4 }}
                        >
                          <MoreVertical size={16} />
                        </button>
                      </div>

                      {/* Plan & Status & Price Row */}
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        marginBottom: 14,
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          {renderPlanBadge(t.plan)}
                          <span style={{
                            display: 'inline-flex', alignItems: 'center', gap: 5,
                            fontSize: 11, fontWeight: 700,
                            color: t.status === 'active' ? '#10b981' : '#ef4444',
                            background: t.status === 'active' ? '#ecfdf5' : '#fef2f2',
                            padding: '3px 8px', borderRadius: 6,
                          }}>
                            ● {t.status === 'active' ? 'Active' : 'Suspended'}
                          </span>
                        </div>

                        <div style={{ fontSize: 13, fontWeight: 800, color: '#111827' }}>
                          {money(t.monthly_price)}<span style={{ fontSize: 10.5, color: '#6b7280', fontWeight: 500 }}>/mo</span>
                        </div>
                      </div>

                      {/* Stats Box */}
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr 1fr',
                        gap: 8,
                        background: 'var(--bg-subtle, #f8fafc)',
                        borderRadius: 10,
                        padding: '10px 12px',
                        marginBottom: 16,
                        border: '1px solid var(--line, #e2e8f0)',
                      }}>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, color: '#64748b', fontSize: 11, marginBottom: 2 }}>
                            <GraduationCap size={13} />
                            <span style={{ fontWeight: 800, fontSize: 15, color: '#0f172a' }}>{t.student_count || 0}</span>
                          </div>
                          <div style={{ fontSize: 10, color: '#64748b', fontWeight: 600 }}>Students</div>
                        </div>

                        <div style={{ textAlign: 'center' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, color: '#64748b', fontSize: 11, marginBottom: 2 }}>
                            <Users size={13} />
                            <span style={{ fontWeight: 800, fontSize: 15, color: '#0f172a' }}>{t.staff_count || 0}</span>
                          </div>
                          <div style={{ fontSize: 10, color: '#64748b', fontWeight: 600 }}>Staff</div>
                        </div>

                        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                          <UsageGauge used={t.student_count || 0} total={t.student_limit || 500} size={36} stroke={4} />
                          <div style={{ fontSize: 10, color: '#64748b', fontWeight: 600, marginTop: 2 }}>Capacity</div>
                        </div>
                      </div>

                      {/* Action Buttons Row */}
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <button
                          type="button"
                          onClick={() => handleInspectSchool(t)}
                          style={{
                            flex: 1,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 6,
                            padding: '8px 14px',
                            borderRadius: 8,
                            background: '#2563eb',
                            color: '#ffffff',
                            border: 'none',
                            fontSize: 12.5,
                            fontWeight: 700,
                            cursor: 'pointer',
                            boxShadow: '0 1px 4px rgba(37, 99, 235, 0.25)',
                          }}
                        >
                          <Eye size={14} />
                          <span>Inspect School</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditModal(t)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '8px 14px',
                            borderRadius: 8,
                            background: '#ffffff',
                            color: '#334155',
                            border: '1px solid #cbd5e1',
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          <Edit2 size={13} />
                          <span>Manage</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleSuspendTenant(t)}
                          title={t.status === 'suspended' ? 'Reactivate School' : 'Suspend School'}
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 8,
                            background: '#ffffff',
                            border: '1px solid #fecaca',
                            color: '#ef4444',
                            display: 'grid',
                            placeItems: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Table View */
            <div className="table-wrap" style={{ marginBottom: 24 }}>
              <table>
                <thead>
                  <tr>
                    <th>School Institution</th>
                    <th>Subdomain & URL</th>
                    <th>Theme Color</th>
                    <th>Plan</th>
                    <th>Capacity</th>
                    <th>Monthly Fee</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTenants.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span style={{
                            width: 32, height: 32, borderRadius: 8,
                            background: t.theme_color ? `${t.theme_color}18` : '#2563eb18',
                            color: t.theme_color || '#2563eb',
                            display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 13,
                          }}>
                            {initials(t.name)}
                          </span>
                          <div>
                            <div style={{ fontWeight: 700, color: 'var(--ink)' }}>{t.name}</div>
                            <small style={{ color: 'var(--muted)' }}>ID #{t.id} · {t.contact_email || t.admin_email}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <code style={{ color: '#2563eb', fontWeight: 600, fontSize: 12 }}>{t.slug}.hinok.school</code>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ width: 14, height: 14, borderRadius: '50%', background: t.theme_color || '#2563eb', border: '1px solid rgba(0,0,0,0.1)' }} />
                          <code style={{ fontSize: 11 }}>{t.theme_color || '#2563eb'}</code>
                        </div>
                      </td>
                      <td>{renderPlanBadge(t.plan)}</td>
                      <td><b>{t.student_count || 0}</b> / {t.student_limit}</td>
                      <td style={{ fontWeight: 700 }}>{money(t.monthly_price)}/mo</td>
                      <td>
                        <span style={{ fontSize: 11, fontWeight: 700, color: t.status === 'active' ? '#10b981' : '#ef4444' }}>
                          ● {t.status === 'active' ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                          <button className="btn small" style={{ fontSize: 12, padding: '4px 10px', background: '#2563eb', color: '#fff' }} onClick={() => handleInspectSchool(t)}>
                            <Eye size={13} /><span>Inspect</span>
                          </button>
                          <button className="btn-icon" onClick={() => setEditModal(t)}><Edit2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Footer & Pagination */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 12,
            color: '#6b7280',
            paddingTop: 8,
          }}>
            <div>
              Showing {filteredTenants.length} of {tenants.length} schools
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <button className="btn-icon" style={{ width: 28, height: 28 }} disabled><ChevronLeft size={14} /></button>
              <span style={{ width: 28, height: 28, borderRadius: 6, background: '#eff6ff', color: '#2563eb', display: 'grid', placeItems: 'center', fontWeight: 800 }}>1</span>
              <button className="btn-icon" style={{ width: 28, height: 28 }} disabled><ChevronRight size={14} /></button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          VIEW: SUBSCRIPTIONS & BILLING (WITH FULL PLAN CREATION & MANAGEMENT)
          ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'billing' && (
        <div>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 22, flexWrap: 'wrap', gap: 14 }}>
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
                MONETIZATION & PACKAGING
              </div>
              <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: '#111827', letterSpacing: '-0.02em' }}>
                Subscription Plans & Billing
              </h1>
              <p style={{ margin: '4px 0 0', fontSize: 13.5, color: '#6b7280' }}>
                Create, customize, and price institutional subscription tiers, seat quotas, and automated school billing invoices.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setCreatePlanModal(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 18px',
                borderRadius: 8,
                background: '#2563eb',
                color: '#ffffff',
                border: 'none',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25)',
              }}
            >
              <Plus size={16} />
              <span>Create Subscription Plan</span>
            </button>
          </div>

          {/* Dynamic Subscription Plans Grid */}
          <div style={{ marginBottom: 32 }}>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#111827', marginBottom: 14 }}>
              Active Subscription Tiers ({plans.length})
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 18,
            }}>
              {plans.map((p) => {
                const isPopular = p.is_popular;
                return (
                  <div
                    key={p.id}
                    style={{
                      background: 'var(--card, #ffffff)',
                      borderRadius: 16,
                      padding: '24px',
                      border: isPopular ? '2px solid #2563eb' : '1px solid var(--line, #e5e7eb)',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column',
                      boxShadow: isPopular ? '0 4px 16px rgba(37, 99, 235, 0.12)' : '0 1px 3px rgba(0,0,0,0.04)',
                    }}
                  >
                    {isPopular && (
                      <div style={{
                        position: 'absolute',
                        top: -11,
                        right: 20,
                        background: '#2563eb',
                        color: '#ffffff',
                        fontSize: 10,
                        fontWeight: 800,
                        letterSpacing: '0.05em',
                        padding: '2px 10px',
                        borderRadius: 20,
                        textTransform: 'uppercase',
                      }}>
                        ★ POPULAR TIER
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                      <div>
                        <h3 style={{ margin: 0, fontSize: 19, fontWeight: 800, color: '#0f172a' }}>{p.name}</h3>
                        <code style={{ fontSize: 11, color: '#64748b' }}>code: {p.code}</code>
                      </div>
                      <span style={{
                        fontSize: 11, fontWeight: 700,
                        background: '#eff6ff', color: '#2563eb',
                        padding: '3px 9px', borderRadius: 6,
                      }}>
                        {p.subscriber_count || 0} schools
                      </span>
                    </div>

                    <p style={{ margin: '0 0 16px', fontSize: 12.5, color: '#64748b', minHeight: 36, lineHeight: 1.45 }}>
                      {p.description || 'Institutional SaaS tier.'}
                    </p>

                    <div style={{ marginBottom: 16 }}>
                      <div style={{ fontSize: 26, fontWeight: 800, color: '#0f172a' }}>
                        {money(p.price_monthly)}
                        <span style={{ fontSize: 12, fontWeight: 500, color: '#64748b' }}> / month</span>
                      </div>
                      <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2 }}>
                        Annual: <strong>{money(p.price_annual)}</strong> / year
                      </div>
                    </div>

                    <div style={{
                      background: 'var(--bg-subtle, #f8fafc)',
                      borderRadius: 8,
                      padding: '10px 12px',
                      fontSize: 12,
                      color: '#334155',
                      marginBottom: 16,
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}>
                      <span>Quota: <strong>{p.student_limit} Students</strong></span>
                      <span>Staff: <strong>{p.staff_limit} Staff</strong></span>
                    </div>

                    <div style={{ flex: 1, marginBottom: 20 }}>
                      <div style={{ fontSize: 11.5, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: 8 }}>
                        Included Features:
                      </div>
                      {(() => {
                        const feats = Array.isArray(p.features)
                          ? p.features
                          : typeof p.features === 'string'
                          ? (() => { try { const parsed = JSON.parse(p.features); return Array.isArray(parsed) ? parsed : [p.features]; } catch { return p.features.split('\n').filter(Boolean); } })()
                          : [];
                        return (
                          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5, color: '#1e293b' }}>
                            {feats.map((f, idx) => (
                              <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Check size={14} style={{ color: '#10b981', flexShrink: 0 }} />
                                <span>{f}</span>
                              </li>
                            ))}
                            {feats.length === 0 && (
                              <li style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: 12 }}>Standard institutional module access.</li>
                            )}
                          </ul>
                        );
                      })()}
                    </div>

                    <div style={{ display: 'flex', gap: 8, borderTop: '1px solid var(--line, #e2e8f0)', paddingTop: 14 }}>
                      <button
                        type="button"
                        className="btn small ghost"
                        style={{ flex: 1, fontSize: 12 }}
                        onClick={() => {
                          const feats = Array.isArray(p.features)
                            ? p.features
                            : typeof p.features === 'string'
                            ? (() => { try { const parsed = JSON.parse(p.features); return Array.isArray(parsed) ? parsed : [p.features]; } catch { return p.features.split('\n').filter(Boolean); } })()
                            : [];
                          setEditPlanModal({
                            ...p,
                            featuresText: feats.join('\n'),
                          });
                        }}
                      >
                        <Edit2 size={13} />
                        <span>Edit Plan</span>
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        title="Delete Plan"
                        onClick={() => handleDeletePlan(p)}
                        style={{ color: '#ef4444' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Monthly Invoices Table */}
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#111827', marginBottom: 12 }}>
              Monthly School Subscription Invoices
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Invoice ID</th>
                    <th>School Institution</th>
                    <th>Plan Tier</th>
                    <th>Base Amount</th>
                    <th>GST (18%)</th>
                    <th>Total</th>
                    <th>Billing Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(Array.isArray(invoices) ? invoices : []).map((inv) => (
                    <tr key={inv.id}>
                      <td><code style={{ fontWeight: 700, color: '#2563eb' }}>{inv.id}</code></td>
                      <td style={{ fontWeight: 700 }}>{inv.school_name}</td>
                      <td>{renderPlanBadge(inv.plan)}</td>
                      <td>{money(inv.amount)}</td>
                      <td style={{ color: 'var(--muted)' }}>{money(inv.tax)}</td>
                      <td style={{ fontWeight: 800 }}>{money(inv.total)}</td>
                      <td>{inv.billing_date || '—'}</td>
                      <td><Badge tone={inv.status === 'paid' ? 'ok' : 'danger'}>{(inv.status || 'PAID').toUpperCase()}</Badge></td>
                    </tr>
                  ))}
                  {(!invoices || invoices.length === 0) && (
                    <tr>
                      <td colSpan={8} style={{ textAlign: 'center', padding: 24, color: 'var(--muted)' }}>
                        No billing invoices generated yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          VIEW: MODULE LICENSING
          ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'modules' && (
        <div>
          <div style={{ marginBottom: 20 }}>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: 'var(--ink)' }}>Module Licensing Matrix</h1>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>Configure module access per school according to contract.</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {tenants.map((t) => (
              <div key={t.id} style={{ background: 'var(--card)', borderRadius: 14, border: '1px solid var(--line)', padding: '18px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 12, height: 12, borderRadius: '50%', background: t.theme_color || '#2563eb' }} />
                    <strong style={{ fontSize: 16 }}>{t.name}</strong>
                    <code style={{ fontSize: 11, color: 'var(--muted)' }}>{t.slug}.hinok.school</code>
                  </div>
                  <button className="btn small" onClick={() => handleSaveModules(t.id)} style={{ fontSize: 12, background: '#2563eb', color: '#fff' }}>
                    <Check size={14} /><span>Save Permissions</span>
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10, background: 'var(--bg-subtle)', borderRadius: 10, padding: 12 }}>
                  {MODULE_KEYS.map((m) => {
                    const isEnabled = !!tenantModules[t.id]?.[m.key];
                    return (
                      <label key={m.key} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12, fontWeight: isEnabled ? 700 : 500 }}>
                        <input type="checkbox" checked={isEnabled} onChange={() => toggleModule(t.id, m.key)} style={{ accentColor: '#2563eb' }} />
                        <span>{m.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          VIEW: GLOBAL USERS
          ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'users' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: 'var(--ink)' }}>Global User Directory</h1>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>Cross-tenant administrator and faculty directory.</p>
            </div>
            <span style={{ fontSize: 11, fontWeight: 700, background: '#eff6ff', color: '#2563eb', padding: '3px 10px', borderRadius: 6 }}>
              {filteredUsers.length} total users
            </span>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User Identity</th>
                  <th>School Institution</th>
                  <th>Role</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{u.name}</div>
                      <small style={{ color: 'var(--muted)' }}>{u.email}</small>
                    </td>
                    <td>{u.tenant_name || 'Hinok Academy'}</td>
                    <td><Badge tone="neutral">{u.role.toUpperCase()}</Badge></td>
                    <td style={{ fontSize: 12, color: 'var(--muted)' }}>{u.phone || 'N/A'}</td>
                    <td><span style={{ fontSize: 11, fontWeight: 700, color: '#10b981' }}>● {u.status || 'Active'}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn ghost small" style={{ fontSize: 11 }} onClick={() => setResetPasswordModal(u)}>
                        <Lock size={12} /><span>Reset Password</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          VIEW: SYSTEM HEALTH & AUDIT
          ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'audit' && (
        <div>
          <div style={{ marginBottom: 20 }}>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: 'var(--ink)' }}>System Health & Audit Logs</h1>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>Database connection pool status and platform audit trail.</p>
          </div>
          {systemHealth && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 24 }}>
              <div style={{ background: 'var(--card)', borderRadius: 12, padding: 16, border: '1px solid var(--line)' }}>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>Database Health</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#10b981' }}>{systemHealth.database?.toUpperCase()}</div>
              </div>
              <div style={{ background: 'var(--card)', borderRadius: 12, padding: 16, border: '1px solid var(--line)' }}>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>Server Uptime</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--ink)' }}>{Math.floor(systemHealth.server_uptime_seconds / 3600)}h {Math.floor((systemHealth.server_uptime_seconds % 3600) / 60)}m</div>
              </div>
              <div style={{ background: 'var(--card)', borderRadius: 12, padding: 16, border: '1px solid var(--line)' }}>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>Heap Memory</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--ink)' }}>{systemHealth.memory_heap_used_mb} MB</div>
              </div>
            </div>
          )}
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Action</th>
                  <th>Entity</th>
                  <th>School</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td style={{ fontSize: 12, color: 'var(--muted)' }}>{log.created_at || 'Just now'}</td>
                    <td><Badge tone="active">{log.action}</Badge></td>
                    <td><code>{log.entity}</code></td>
                    <td>{log.tenant_name || `Tenant #${log.tenant_id}`}</td>
                    <td style={{ fontSize: 11.5, color: 'var(--muted)' }}>{typeof log.details === 'object' ? JSON.stringify(log.details) : log.details || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          VIEW: BROADCAST ALERTS
          ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'broadcasts' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: 'var(--ink)' }}>Broadcast Alerts</h1>
              <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>Post system-wide banners to school dashboards.</p>
            </div>
            <button className="btn" onClick={() => setBroadcastModal(true)} style={{ fontSize: 12.5, background: '#2563eb', color: '#fff' }}>
              <Plus size={14} /><span>Compose Broadcast</span>
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {broadcasts.map((b) => (
              <div key={b.id} style={{ background: 'var(--card)', borderRadius: 12, border: '1px solid var(--line)', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <strong>{b.title}</strong>
                    <Badge tone="neutral">{b.priority?.toUpperCase() || 'NORMAL'}</Badge>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--ink)' }}>{b.message}</p>
                </div>
                <button className="btn-icon" onClick={() => handleDeleteBroadcast(b.id)} style={{ color: '#ef4444' }}><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          VIEW: PLATFORM SETTINGS
          ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'settings' && (
        <div style={{ maxWidth: 640 }}>
          <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 800, color: 'var(--ink)' }}>Platform Settings</h1>
          <p style={{ margin: '0 0 20px', fontSize: 13, color: 'var(--muted)' }}>Global SaaS constants and defaults.</p>
          <div style={{ background: 'var(--card)', borderRadius: 14, border: '1px solid var(--line)', padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Platform Name</label>
              <input readOnly value="Hinok School Cloud OS" />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Subdomain Wildcard Root</label>
              <input readOnly value="*.hinok.school" />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Base Currency</label>
              <input readOnly value="INR (₹ Indian Rupee)" />
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          SIDEBAR POPUP (SLIDE-OVER DRAWER): PROVISION NEW SCHOOL
          ═══════════════════════════════════════════════════════════════════════ */}
      {createModal && (
        <SideDrawer
          title="Provision New School Tenant"
          subtitle="1-Click database isolation, grade structure, and root admin setup."
          icon={Building2}
          onClose={() => setCreateModal(false)}
          width={580}
        >
          <form onSubmit={handleCreateTenant} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>School Name *</label>
                <input required placeholder="e.g. Carmel High School" value={form.name} onChange={(e) => handleNameChange(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Subdomain Slug *</label>
                <input required placeholder="e.g. carmel" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
                <small style={{ fontSize: 11, color: '#2563eb', marginTop: 2, display: 'block' }}>URL: <b>{form.slug || 'school'}.hinok.school</b></small>
              </div>
            </div>

            {/* School Branding: Logo URL & Theme Color */}
            <div style={{ background: 'var(--bg-subtle, #f8fafc)', borderRadius: 10, padding: 14, border: '1px solid var(--line, #e2e8f0)' }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink, #111827)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Palette size={14} style={{ color: form.theme_color || '#2563eb' }} />
                <span>School Brand Identity & Theme Color</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 10 }}>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>Logo URL (optional)</label>
                  <input
                    placeholder="https://example.com/logo.png"
                    value={form.logo_url}
                    onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>Theme Color</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="color"
                      value={form.theme_color || '#2563eb'}
                      onChange={(e) => setForm({ ...form, theme_color: e.target.value })}
                      style={{ width: 36, height: 36, padding: 2, borderRadius: 6, border: '1px solid var(--line)', cursor: 'pointer' }}
                    />
                    <input
                      value={form.theme_color || '#2563eb'}
                      onChange={(e) => setForm({ ...form, theme_color: e.target.value })}
                      style={{ flex: 1, fontFamily: 'monospace', fontSize: 12 }}
                    />
                  </div>
                </div>
              </div>

              {/* Presets */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 10.5, color: 'var(--muted)', fontWeight: 600 }}>Presets:</span>
                {THEME_COLOR_PRESETS.map((p) => (
                  <button
                    key={p.hex}
                    type="button"
                    title={p.label}
                    onClick={() => setForm({ ...form, theme_color: p.hex })}
                    style={{
                      width: 22, height: 22, borderRadius: 4, background: p.hex,
                      border: form.theme_color === p.hex ? '2px solid #000' : '1px solid rgba(0,0,0,0.15)',
                      cursor: 'pointer',
                      transform: form.theme_color === p.hex ? 'scale(1.15)' : 'none',
                    }}
                  />
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Board Affiliation</label>
                <select value={form.board} onChange={(e) => setForm({ ...form, board: e.target.value })}>
                  <option value="CBSE">CBSE (Central Board)</option>
                  <option value="ICSE">ICSE / CISCE</option>
                  <option value="IB">IB (International Baccalaureate)</option>
                  <option value="State Board">State Board</option>
                </select>
              </div>

              {/* Dynamic Subscription Plan Selector */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <label style={{ fontSize: 12, fontWeight: 700 }}>Subscription Plan</label>
                  <button
                    type="button"
                    onClick={() => { setCreateModal(false); setCreatePlanModal(true); }}
                    style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: 11, fontWeight: 700, cursor: 'pointer', padding: 0 }}
                  >
                    + New Plan
                  </button>
                </div>
                <select value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })}>
                  {plans.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.name} ({money(p.price_monthly)}/mo · {p.student_limit} seats)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--line, #e2e8f0)', paddingTop: 14 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 8 }}>Root School Administrator</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>Admin Name</label>
                  <input placeholder="e.g. Principal Office" value={form.admin_name} onChange={(e) => setForm({ ...form, admin_name: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>Admin Email *</label>
                  <input type="email" required placeholder="admin@school.hinok.school" value={form.admin_email} onChange={(e) => setForm({ ...form, admin_email: e.target.value })} />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid var(--line, #e2e8f0)', paddingTop: 16, marginTop: 10 }}>
              <button type="button" className="btn ghost" onClick={() => setCreateModal(false)}>Cancel</button>
              <button type="submit" className="btn" disabled={saving} style={{ background: '#2563eb', color: '#fff' }}>
                <Plus size={15} /><span>{saving ? 'Provisioning…' : 'Provision School'}</span>
              </button>
            </div>
          </form>
        </SideDrawer>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          SIDEBAR POPUP (SLIDE-OVER DRAWER): MANAGE SCHOOL
          ═══════════════════════════════════════════════════════════════════════ */}
      {editModal && (
        <SideDrawer
          title={`Manage: ${editModal.name}`}
          subtitle={`School ID #${editModal.id} · Domain: ${editModal.slug}.hinok.school`}
          icon={Edit2}
          onClose={() => setEditModal(null)}
          width={580}
        >
          <form onSubmit={handleUpdateTenant} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>School Legal Name</label>
              <input required value={editModal.name} onChange={(e) => setEditModal({ ...editModal, name: e.target.value })} />
            </div>

            {/* School Theme Color & Logo */}
            <div style={{ background: 'var(--bg-subtle, #f8fafc)', borderRadius: 10, padding: 14, border: '1px solid var(--line, #e2e8f0)' }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink, #111827)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Palette size={14} style={{ color: editModal.theme_color || '#2563eb' }} />
                <span>School Brand Theme Color & Logo</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 10 }}>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>Logo Image URL</label>
                  <input
                    placeholder="https://example.com/logo.png"
                    value={editModal.logo_url || ''}
                    onChange={(e) => setEditModal({ ...editModal, logo_url: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11.5, fontWeight: 600, display: 'block', marginBottom: 4 }}>Brand Theme Color</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="color"
                      value={editModal.theme_color || '#2563eb'}
                      onChange={(e) => setEditModal({ ...editModal, theme_color: e.target.value })}
                      style={{ width: 36, height: 36, padding: 2, borderRadius: 6, border: '1px solid var(--line)', cursor: 'pointer' }}
                    />
                    <input
                      value={editModal.theme_color || '#2563eb'}
                      onChange={(e) => setEditModal({ ...editModal, theme_color: e.target.value })}
                      style={{ flex: 1, fontFamily: 'monospace', fontSize: 12 }}
                    />
                  </div>
                </div>
              </div>

              {/* Presets */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 10.5, color: 'var(--muted)', fontWeight: 600 }}>Presets:</span>
                {THEME_COLOR_PRESETS.map((p) => (
                  <button
                    key={p.hex}
                    type="button"
                    title={p.label}
                    onClick={() => setEditModal({ ...editModal, theme_color: p.hex })}
                    style={{
                      width: 22, height: 22, borderRadius: 4, background: p.hex,
                      border: editModal.theme_color === p.hex ? '2px solid #000' : '1px solid rgba(0,0,0,0.15)',
                      cursor: 'pointer',
                      transform: editModal.theme_color === p.hex ? 'scale(1.15)' : 'none',
                    }}
                  />
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Subscription Plan</label>
                <select value={editModal.plan} onChange={(e) => setEditModal({ ...editModal, plan: e.target.value })}>
                  {plans.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.name} ({money(p.price_monthly)}/mo)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Lifecycle Status</label>
                <select value={editModal.status} onChange={(e) => setEditModal({ ...editModal, status: e.target.value })}>
                  <option value="active">Active</option>
                  <option value="trial">Trial</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Student Capacity Limit</label>
              <input type="number" min="50" max="20000" value={editModal.student_limit} onChange={(e) => setEditModal({ ...editModal, student_limit: Number(e.target.value) })} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid var(--line, #e2e8f0)', paddingTop: 16, marginTop: 10 }}>
              <button type="button" className="btn ghost" onClick={() => setEditModal(null)}>Cancel</button>
              <button type="submit" className="btn" disabled={saving} style={{ background: '#2563eb', color: '#fff' }}>
                <Check size={15} /><span>{saving ? 'Updating…' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </SideDrawer>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          SIDEBAR POPUP (SLIDE-OVER DRAWER): CREATE SUBSCRIPTION PLAN
          ═══════════════════════════════════════════════════════════════════════ */}
      {createPlanModal && (
        <SideDrawer
          title="Create New Subscription Plan"
          subtitle="Define packaging, pricing, capacity limits, and included modules."
          icon={CreditCard}
          onClose={() => setCreatePlanModal(false)}
          width={600}
        >
          <form onSubmit={handleCreatePlan} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Plan Name *</label>
                <input required placeholder="e.g. CBSE Elite / Pro" value={planForm.name} onChange={(e) => handlePlanNameChange(e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Plan Code / Slug *</label>
                <input required placeholder="e.g. cbse-elite" value={planForm.code} onChange={(e) => setPlanForm({ ...planForm, code: e.target.value })} />
              </div>
            </div>

            <div>
              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Plan Description / Headline</label>
              <input placeholder="e.g. For large institutions requiring transport, payroll & hostel management." value={planForm.description} onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Monthly Price (₹) *</label>
                <input type="number" required min="0" value={planForm.price_monthly} onChange={(e) => setPlanForm({ ...planForm, price_monthly: Number(e.target.value) })} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Annual Price (₹)</label>
                <input type="number" required min="0" value={planForm.price_annual} onChange={(e) => setPlanForm({ ...planForm, price_annual: Number(e.target.value) })} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Student Capacity Limit</label>
                <input type="number" required min="10" max="50000" value={planForm.student_limit} onChange={(e) => setPlanForm({ ...planForm, student_limit: Number(e.target.value) })} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Staff Limit</label>
                <input type="number" required min="5" max="5000" value={planForm.staff_limit} onChange={(e) => setPlanForm({ ...planForm, staff_limit: Number(e.target.value) })} />
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12.5, fontWeight: 700, color: '#1e293b' }}>
              <input
                type="checkbox"
                checked={planForm.is_popular}
                onChange={(e) => setPlanForm({ ...planForm, is_popular: e.target.checked })}
                style={{ width: 16, height: 16, accentColor: '#2563eb' }}
              />
              <span>Highlight this tier as "Most Popular / Recommended"</span>
            </label>

            <div>
              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>
                Included Features (one per line)
              </label>
              <textarea
                rows={4}
                style={{ width: '100%', resize: 'vertical', fontSize: 12.5 }}
                value={planForm.featuresText}
                onChange={(e) => setPlanForm({ ...planForm, featuresText: e.target.value })}
                placeholder="Core Academics & Attendance&#10;Class Timetable Engine&#10;Fee Invoices"
              />
            </div>

            {/* Included Default Modules */}
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 6 }}>
                Included Default Modules
              </label>
              <div style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8,
                background: 'var(--bg-subtle, #f8fafc)', padding: 12, borderRadius: 8,
                border: '1px solid var(--line, #e2e8f0)', maxHeight: 180, overflowY: 'auto',
              }}>
                {MODULE_KEYS.map((m) => (
                  <label key={m.key} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={!!planForm.modules[m.key]}
                      onChange={(e) => setPlanForm({
                        ...planForm,
                        modules: { ...planForm.modules, [m.key]: e.target.checked }
                      })}
                      style={{ accentColor: '#2563eb' }}
                    />
                    <span>{m.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid var(--line, #e2e8f0)', paddingTop: 16, marginTop: 10 }}>
              <button type="button" className="btn ghost" onClick={() => setCreatePlanModal(false)}>Cancel</button>
              <button type="submit" className="btn" disabled={saving} style={{ background: '#2563eb', color: '#fff' }}>
                <Plus size={15} /><span>{saving ? 'Creating…' : 'Create Subscription Plan'}</span>
              </button>
            </div>
          </form>
        </SideDrawer>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          SIDEBAR POPUP (SLIDE-OVER DRAWER): EDIT SUBSCRIPTION PLAN
          ═══════════════════════════════════════════════════════════════════════ */}
      {editPlanModal && (
        <SideDrawer
          title={`Edit Plan: ${editPlanModal.name}`}
          subtitle={`Plan Code: ${editPlanModal.code}`}
          icon={CreditCard}
          onClose={() => setEditPlanModal(null)}
          width={600}
        >
          <form onSubmit={handleUpdatePlan} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Plan Name *</label>
              <input required value={editPlanModal.name} onChange={(e) => setEditPlanModal({ ...editPlanModal, name: e.target.value })} />
            </div>

            <div>
              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Plan Description</label>
              <input value={editPlanModal.description || ''} onChange={(e) => setEditPlanModal({ ...editPlanModal, description: e.target.value })} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Monthly Price (₹) *</label>
                <input type="number" required min="0" value={editPlanModal.price_monthly} onChange={(e) => setEditPlanModal({ ...editPlanModal, price_monthly: Number(e.target.value) })} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Annual Price (₹)</label>
                <input type="number" required min="0" value={editPlanModal.price_annual} onChange={(e) => setEditPlanModal({ ...editPlanModal, price_annual: Number(e.target.value) })} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Student Capacity Limit</label>
                <input type="number" required min="10" max="50000" value={editPlanModal.student_limit} onChange={(e) => setEditPlanModal({ ...editPlanModal, student_limit: Number(e.target.value) })} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Staff Limit</label>
                <input type="number" required min="5" max="5000" value={editPlanModal.staff_limit} onChange={(e) => setEditPlanModal({ ...editPlanModal, staff_limit: Number(e.target.value) })} />
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12.5, fontWeight: 700, color: '#1e293b' }}>
              <input
                type="checkbox"
                checked={!!editPlanModal.is_popular}
                onChange={(e) => setEditPlanModal({ ...editPlanModal, is_popular: e.target.checked })}
                style={{ width: 16, height: 16, accentColor: '#2563eb' }}
              />
              <span>Highlight this tier as "Most Popular / Recommended"</span>
            </label>

            <div>
              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>
                Included Features (one per line)
              </label>
              <textarea
                rows={4}
                style={{ width: '100%', resize: 'vertical', fontSize: 12.5 }}
                value={editPlanModal.featuresText}
                onChange={(e) => setEditPlanModal({ ...editPlanModal, featuresText: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid var(--line, #e2e8f0)', paddingTop: 16, marginTop: 10 }}>
              <button type="button" className="btn ghost" onClick={() => setEditPlanModal(null)}>Cancel</button>
              <button type="submit" className="btn" disabled={saving} style={{ background: '#2563eb', color: '#fff' }}>
                <Check size={15} /><span>{saving ? 'Updating…' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </SideDrawer>
      )}

      {/* Modal: Reset Password */}
      {resetPasswordModal && (
        <Modal title={`Reset Password for ${resetPasswordModal.name}`} onClose={() => setResetPasswordModal(null)} style={{ maxWidth: 440 }}>
          <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
              Enter a new temporary password for <strong>{resetPasswordModal.email}</strong>.
            </p>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>New Password</label>
              <input required value={newPasswordVal} onChange={(e) => setNewPasswordVal(e.target.value)} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid var(--line)', paddingTop: 14 }}>
              <button type="button" className="btn ghost" onClick={() => setResetPasswordModal(null)}>Cancel</button>
              <button type="submit" className="btn" style={{ background: '#2563eb', color: '#fff' }}>Reset Password</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal: Compose Broadcast */}
      {broadcastModal && (
        <Modal title="Compose Global Broadcast Announcement" onClose={() => setBroadcastModal(false)} style={{ maxWidth: 520 }}>
          <form onSubmit={handleCreateBroadcast} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Announcement Title *</label>
              <input required placeholder="e.g. Scheduled System Maintenance" value={broadcastForm.title} onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Message *</label>
              <textarea required rows={4} style={{ width: '100%' }} value={broadcastForm.message} onChange={(e) => setBroadcastForm({ ...broadcastForm, message: e.target.value })} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid var(--line)', paddingTop: 14 }}>
              <button type="button" className="btn ghost" onClick={() => setBroadcastModal(false)}>Cancel</button>
              <button type="submit" className="btn" style={{ background: '#2563eb', color: '#fff' }}>Publish Broadcast</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

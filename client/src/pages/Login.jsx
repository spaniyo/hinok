import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { useToast } from '../toast.jsx';
import { setActiveTenant } from '../api.js';
import {
  ShieldCheck,
  Sparkles,
  ArrowRight,
  GraduationCap,
  Users,
  UserCheck,
  KeyRound,
  School,
  Building,
} from 'lucide-react';

const superAdminDemo = {
  role: '☁️ Hinok Cloud Super Admin (Platform Owner)',
  email: 'superadmin@hinok.cloud',
  icon: Sparkles,
  desc: 'Multi-tenant SaaS & school provisioning',
  isSuper: true,
  tenantId: '1',
  slug: 'hinok-academy',
};

const hinokDemos = [
  { role: 'School Principal / Admin', email: 'admin@hinok.school', icon: School, desc: 'Full institutional administrative access', tenantId: '1', slug: 'hinok-academy' },
  { role: 'Teacher', email: 'teacher@hinok.school', icon: GraduationCap, desc: 'Classroom, attendance & marks register', tenantId: '1', slug: 'hinok-academy' },
  { role: 'Accountant', email: 'accounts@hinok.school', icon: KeyRound, desc: 'Fee collections & invoices', tenantId: '1', slug: 'hinok-academy' },
  { role: 'Librarian', email: 'library@hinok.school', icon: Users, desc: 'Books catalogue & issues', tenantId: '1', slug: 'hinok-academy' },
  { role: 'Transport Manager', email: 'transport@hinok.school', icon: UserCheck, desc: 'Routes, stops & fleets', tenantId: '1', slug: 'hinok-academy' },
  { role: 'Student', email: 'student@hinok.school', icon: GraduationCap, desc: 'Timetable, marks & homework', tenantId: '1', slug: 'hinok-academy' },
  { role: 'Parent', email: 'parent@hinok.school', icon: Users, desc: 'Child attendance & fee payments', tenantId: '1', slug: 'hinok-academy' },
];

const dpsDemos = [
  { role: 'DPS Principal / Admin', email: 'admin@dps.hinok.school', icon: School, desc: 'Full institutional administrative access', tenantId: '2', slug: 'dps-global' },
  { role: 'DPS Senior Teacher', email: 'teacher@dps.hinok.school', icon: GraduationCap, desc: 'Science & Mathematics faculty', tenantId: '2', slug: 'dps-global' },
  { role: 'DPS Accountant', email: 'accounts@dps.hinok.school', icon: KeyRound, desc: 'Fee collection & cashier ledger', tenantId: '2', slug: 'dps-global' },
  { role: 'DPS Librarian', email: 'library@dps.hinok.school', icon: Users, desc: 'Books catalogue & issue register', tenantId: '2', slug: 'dps-global' },
  { role: 'DPS Transport', email: 'transport@dps.hinok.school', icon: UserCheck, desc: 'Fleet tracking & routes', tenantId: '2', slug: 'dps-global' },
  { role: 'DPS Student (Grade 10)', email: 'student@dps.hinok.school', icon: GraduationCap, desc: 'Student assignments & timetable', tenantId: '2', slug: 'dps-global' },
  { role: 'DPS Parent Guardian', email: 'parent@dps.hinok.school', icon: Users, desc: 'Child attendance & fee payments', tenantId: '2', slug: 'dps-global' },
];

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@hinok.school');
  const [password, setPassword] = useState('hinok123');
  const [busy, setBusy] = useState(false);
  const [publicInfo, setPublicInfo] = useState(null);
  const [selectedCampus, setSelectedCampus] = useState('hinok'); // 'hinok' | 'dps'

  useEffect(() => {
    fetch('/api/public/info')
      .then((res) => res.json())
      .then((data) => setPublicInfo(data))
      .catch(() => {});
  }, []);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(email, password);
      if (u?.is_super_admin) {
        toast.success('Welcome to Hinok Cloud Platform Console');
        navigate('/super-admin/overview');
      } else {
        toast.success('Welcome back to Hinok School OS');
        navigate('/');
      }
    } catch (err) {
      toast.error(err.message || 'Login failed. Please check credentials.');
    } finally {
      setBusy(false);
    }
  }

  const handleQuickLogin = async (demo) => {
    setEmail(demo.email);
    setPassword('hinok123');
    setBusy(true);
    try {
      setActiveTenant(demo.tenantId, demo.slug);
      const u = await login(demo.email, 'hinok123');
      if (demo.isSuper || u?.is_super_admin) {
        toast.success('Welcome to Hinok Cloud Platform Console');
        navigate('/super-admin/overview');
      } else {
        toast.success(`Welcome back, ${u?.name || 'Administrator'}!`);
        navigate('/');
      }
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  const school = publicInfo?.school || {
    name: 'Hinok International Academy',
    motto: 'Rooted learning. Quiet excellence.',
    city: 'Bengaluru',
    affiliation: 'CBSE',
    year_name: '2026-27',
  };

  const activeRoleList = selectedCampus === 'hinok' ? hinokDemos : dpsDemos;

  return (
    <div className="login">
      <section className="login-art">
        <div style={{ zIndex: 1 }}>
          {/* Hinok Product Branding */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="brand-mark" style={{ width: 44, height: 44, fontSize: 22, boxShadow: '0 8px 24px rgba(37, 99, 235, 0.4)' }}>ヒ</div>
              <div>
                <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.02em', color: '#ffffff' }}>
                  Hinok School OS
                </span>
                <span style={{ display: 'block', fontSize: 11, color: '#38bdf8', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  Cloud SIS Platform
                </span>
              </div>
            </div>
            <div style={{
              background: 'rgba(255, 255, 255, 0.12)',
              backdropFilter: 'blur(8px)',
              padding: '4px 10px',
              borderRadius: 6,
              fontSize: 11.5,
              fontWeight: 700,
              color: '#e2e8f0',
              border: '1px solid rgba(255, 255, 255, 0.15)',
            }}>
              AY {school.year_name || '2026-27'}
            </div>
          </div>

          {/* Dynamic School Tenant Banner Card */}
          <div style={{
            background: 'rgba(15, 23, 42, 0.72)',
            backdropFilter: 'blur(14px)',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            borderRadius: 14,
            padding: '18px 20px',
            marginBottom: 24,
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.3)',
          }}>
            <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#38bdf8', fontWeight: 700, marginBottom: 4 }}>
              Active Institution
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#ffffff', letterSpacing: '-0.01em' }}>
              {selectedCampus === 'dps' ? 'Delhi Public Global School' : school.name}
            </div>
            <div style={{ fontSize: 13, color: '#cbd5e1', fontStyle: 'italic', marginTop: 2 }}>
              "{selectedCampus === 'dps' ? 'Service Before Self' : (school.motto || 'Rooted learning. Quiet excellence.')}"
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 12, fontSize: 12, color: '#94a3b8', flexWrap: 'wrap' }}>
              <span>📍 {selectedCampus === 'dps' ? 'New Delhi' : (school.city || 'Campus')}</span>
              <span>🎓 Affiliation: CBSE</span>
            </div>
          </div>

          <h2>Every campus section in one unified, modern workspace.</h2>
          <p style={{ maxWidth: 500, color: 'rgba(241, 245, 249, 0.88)', fontSize: 15, lineHeight: 1.6, marginTop: 12, textShadow: '0 1px 8px rgba(0,0,0,0.4)' }}>
            Designed for modern educational institutions. Seamlessly orchestrate student 360 lifecycles,
            examinations, CBSE gradebooks, automated fee collection, smart fleet tracking, and biometric attendance in real-time.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 24 }}>
            <div style={{
              background: 'rgba(15, 23, 42, 0.65)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: 10,
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}>
              <div style={{ width: 32, height: 32, borderRadius: 6, background: 'rgba(16, 185, 129, 0.2)', display: 'grid', placeItems: 'center', color: '#10b981' }}>
                <ShieldCheck size={18} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#ffffff' }}>100% Compliant</div>
                <div style={{ fontSize: 11.5, color: '#94a3b8' }}>CBSE, ICSE & State</div>
              </div>
            </div>

            <div style={{
              background: 'rgba(15, 23, 42, 0.65)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: 10,
              padding: '12px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}>
              <div style={{ width: 32, height: 32, borderRadius: 6, background: 'rgba(56, 189, 248, 0.2)', display: 'grid', placeItems: 'center', color: '#38bdf8' }}>
                <Sparkles size={18} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#ffffff' }}>Live Biometrics</div>
                <div style={{ fontSize: 11.5, color: '#94a3b8' }}>Real-Time Sync</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{
          zIndex: 1,
          paddingTop: 20,
          borderTop: '1px solid rgba(255, 255, 255, 0.12)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}>
          <span style={{ fontSize: 12, color: '#94a3b8' }}>
            Powered by <strong>Hinok School OS</strong> · Enterprise SIS
          </span>
          <span style={{
            fontSize: 11,
            fontWeight: 700,
            background: 'rgba(16, 185, 129, 0.18)',
            color: '#34d399',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            padding: '3px 8px',
            borderRadius: 999,
          }}>
            Multi-Tenant Secure
          </span>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-box">
          <div style={{ marginBottom: 20 }}>
            <h1 style={{ fontSize: 28, fontWeight: 800, margin: '0 0 6px', color: 'var(--ink)' }}>
              Sign in to Portal
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: 13.5, margin: 0 }}>
              Enter your institutional credentials or choose a 1-click role below.
            </p>
          </div>

          <form onSubmit={submit}>
            <div className="grid" style={{ gap: 14 }}>
              <div className="field">
                <span>Email Address <b style={{ color: 'var(--danger)' }}>*</b></span>
                <input
                  type="email"
                  name="email"
                  placeholder="name@hinok.school"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>

              <div className="field">
                <span>Password <b style={{ color: 'var(--danger)' }}>*</b></span>
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>

              <button
                type="submit"
                className="btn large primary"
                disabled={busy}
                style={{ width: '100%', marginTop: 4 }}
              >
                <span>{busy ? 'Verifying access…' : 'Enter Hinok School OS'}</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </form>

          <div style={{ marginTop: 24 }}>
            {/* Top Super Admin Card */}
            <div style={{ marginBottom: 12 }}>
              <button
                type="button"
                onClick={() => handleQuickLogin(superAdminDemo)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: '1px solid rgba(99, 102, 241, 0.35)',
                  background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08), rgba(139, 92, 246, 0.08))',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Sparkles size={14} style={{ color: '#6366f1' }} />
                    <strong style={{ fontSize: 13, color: '#4f46e5' }}>☁️ Super Admin (Platform Owner)</strong>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>
                    superadmin@hinok.cloud · hinok123
                  </div>
                </div>
                <span style={{ fontSize: 10, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', padding: '3px 8px', borderRadius: 6, fontWeight: 700 }}>
                  PLATFORM CONSOLE
                </span>
              </button>
            </div>

            {/* School Campus Selector Tabs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, background: 'var(--bg-subtle)', padding: 4, borderRadius: 8 }}>
              <button
                type="button"
                onClick={() => { setSelectedCampus('hinok'); setEmail('admin@hinok.school'); }}
                style={{
                  flex: 1,
                  padding: '6px 8px',
                  borderRadius: 6,
                  border: 'none',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: selectedCampus === 'hinok' ? 'var(--bg-card)' : 'transparent',
                  color: selectedCampus === 'hinok' ? 'var(--primary)' : 'var(--muted)',
                  boxShadow: selectedCampus === 'hinok' ? 'var(--shadow-sm)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <School size={14} />
                <span>Hinok Academy</span>
              </button>
              <button
                type="button"
                onClick={() => { setSelectedCampus('dps'); setEmail('admin@dps.hinok.school'); }}
                style={{
                  flex: 1,
                  padding: '6px 8px',
                  borderRadius: 6,
                  border: 'none',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: selectedCampus === 'dps' ? 'var(--bg-card)' : 'transparent',
                  color: selectedCampus === 'dps' ? '#0f766e' : 'var(--muted)',
                  boxShadow: selectedCampus === 'dps' ? 'var(--shadow-sm)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                }}
              >
                <Building size={14} />
                <span>DPS Global (Tenant 2)</span>
              </button>
            </div>

            {/* Role Buttons for Selected School */}
            <div className="demos">
              {activeRoleList.map((d) => {
                const Icon = d.icon;
                const isSelected = email === d.email;
                return (
                  <button
                    key={d.email}
                    type="button"
                    onClick={() => handleQuickLogin(d)}
                    style={{
                      borderColor: isSelected ? 'var(--primary)' : undefined,
                      background: isSelected ? 'var(--primary-light)' : undefined,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                      <Icon size={14} style={{ color: isSelected ? 'var(--primary)' : 'var(--muted)' }} />
                      <strong style={{ color: isSelected ? 'var(--primary)' : 'var(--ink)' }}>{d.role}</strong>
                    </div>
                    <span>{d.email}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

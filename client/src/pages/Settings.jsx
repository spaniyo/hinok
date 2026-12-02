import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useToast } from '../toast.jsx';
import { ContentCard, Field, PageHeader, ValidatedForm } from '../components/Ui.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  Settings as SettingsIcon,
  Save,
  Building,
  School,
  Upload,
  Image as ImageIcon,
  Trash2,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Shield,
  Users,
  Lock,
  Unlock,
  Eye,
  Edit3,
  RotateCcw,
  Check,
  X,
  Search,
  Filter,
  BookOpen,
} from 'lucide-react';

const MODULE_CATEGORIES = [
  {
    name: 'Academics & Curriculum',
    keys: ['academics', 'timetable', 'exams', 'homework'],
  },
  {
    name: 'Students & Staff Operations',
    keys: ['students', 'staff', 'admissions', 'attendance', 'discipline', 'certificates'],
  },
  {
    name: 'Finance & Administration',
    keys: ['fees', 'payroll', 'reports', 'settings'],
  },
  {
    name: 'Campus & Facilities',
    keys: ['library', 'transport', 'hostel', 'visitors', 'notices'],
  },
];

export default function Settings() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'profile';

  const fileInputRef = useRef(null);
  const [school, setSchool] = useState(null);
  const [busy, setBusy] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);

  // Role Permissions Matrix State
  const [matrixData, setMatrixData] = useState(null);
  const [selectedRole, setSelectedRole] = useState('teacher');
  const [rolePerms, setRolePerms] = useState({});
  const [savingMatrix, setSavingMatrix] = useState(false);

  // User Permissions Overrides State
  const [userList, setUserList] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [userOverrides, setUserOverrides] = useState({});
  const [loadingUserDetails, setLoadingUserDetails] = useState(false);
  const [savingUserOverrides, setSavingUserOverrides] = useState(false);

  const setTab = (tab) => {
    setSearchParams({ tab });
  };

  // Load school info
  useEffect(() => {
    api('/settings/school').then((d) => {
      setSchool(d.school);
      if (d.school?.logo_url) setLogoPreview(d.school.logo_url);
    });
  }, []);

  // Load Role Permissions Matrix
  const loadMatrix = () => {
    api('/permissions/matrix')
      .then((data) => {
        setMatrixData(data);
        if (data.matrix && data.matrix[selectedRole]) {
          setRolePerms(JSON.parse(JSON.stringify(data.matrix[selectedRole])));
        }
      })
      .catch((err) => toast.error(err.message || 'Failed to load permissions matrix'));
  };

  // Load User List for overrides
  const loadUsers = () => {
    api('/permissions/users')
      .then((data) => {
        setUserList(data.users || []);
        if (data.users?.length > 0 && !selectedUser) {
          // Default to first teacher or non-admin staff
          const firstStaff = data.users.find((u) => u.role !== 'admin') || data.users[0];
          setSelectedUser(firstStaff);
        }
      })
      .catch((err) => toast.error(err.message || 'Failed to load user list'));
  };

  useEffect(() => {
    if (currentTab === 'roles') {
      loadMatrix();
    } else if (currentTab === 'users') {
      loadUsers();
    }
  }, [currentTab]);

  // Sync role matrix state when role changes
  useEffect(() => {
    if (matrixData?.matrix?.[selectedRole]) {
      setRolePerms(JSON.parse(JSON.stringify(matrixData.matrix[selectedRole])));
    }
  }, [selectedRole, matrixData]);

  // Load user overrides when selectedUser changes
  useEffect(() => {
    if (selectedUser?.id && currentTab === 'users') {
      setLoadingUserDetails(true);
      api(`/permissions/users/${selectedUser.id}`)
        .then((data) => {
          setUserDetails(data);
          setUserOverrides(JSON.parse(JSON.stringify(data.overrides || {})));
        })
        .catch((err) => toast.error(err.message || 'Failed to load user details'))
        .finally(() => setLoadingUserDetails(false));
    }
  }, [selectedUser, currentTab]);

  // Handle Logo Upload
  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Logo file size must be less than 2MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      setLogoPreview(dataUrl);
      setSchool((prev) => ({ ...prev, logo_url: dataUrl }));
      toast.success('School logo loaded! Click "Save Institutional Settings" to apply.');
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setLogoPreview(null);
    setSchool((prev) => ({ ...prev, logo_url: null }));
    if (fileInputRef.current) fileInputRef.current.value = '';
    toast.info('Logo removed. Default institutional crest will be used.');
  };

  // Save School Profile
  async function saveSchool(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/settings/school', { method: 'PUT', body: school });
      toast.success('School profile and logo updated successfully!');
      window.dispatchEvent(new CustomEvent('school-info-updated'));
    } catch (err) {
      toast.error(err.message || 'Failed to save settings');
    } finally {
      setBusy(false);
    }
  }

  // Toggle role permission
  const toggleRolePerm = (modKey, action) => {
    setRolePerms((prev) => {
      const currMod = prev[modKey] || { read: false, write: false };
      return {
        ...prev,
        [modKey]: {
          ...currMod,
          [action]: !currMod[action],
        },
      };
    });
  };

  // Bulk actions for role permissions
  const setAllRolePerms = (readVal, writeVal) => {
    if (!matrixData?.modules) return;
    const next = {};
    for (const m of matrixData.modules) {
      next[m.key] = {
        read: readVal,
        write: writeVal,
      };
    }
    setRolePerms(next);
  };

  // Save Role Permissions
  const saveRolePermissions = async () => {
    setSavingMatrix(true);
    try {
      await api(`/permissions/matrix/${selectedRole}`, {
        method: 'PUT',
        body: { permissions: rolePerms },
      });
      toast.success(`Role permissions for "${selectedRole}" saved successfully!`);
      loadMatrix();
    } catch (err) {
      toast.error(err.message || 'Failed to save role permissions');
    } finally {
      setSavingMatrix(false);
    }
  };

  // Reset Role Permissions to Defaults
  const resetRoleDefaults = async () => {
    if (!window.confirm(`Reset permissions for role "${selectedRole}" back to institutional defaults?`)) {
      return;
    }
    setSavingMatrix(true);
    try {
      await api('/permissions/matrix/reset', {
        method: 'POST',
        body: { role: selectedRole },
      });
      toast.success(`Role permissions for "${selectedRole}" reset to defaults!`);
      loadMatrix();
    } catch (err) {
      toast.error(err.message || 'Failed to reset role permissions');
    } finally {
      setSavingMatrix(false);
    }
  };

  // Toggle user override state: 'inherit' -> 'allow' -> 'deny' -> 'inherit'
  const cycleUserOverride = (modKey, action) => {
    setUserOverrides((prev) => {
      const current = prev[modKey]?.[action] || 'inherit';
      let next = 'allow';
      if (current === 'allow') next = 'deny';
      else if (current === 'deny') next = 'inherit';
      else next = 'allow';

      return {
        ...prev,
        [modKey]: {
          ...(prev[modKey] || { read: 'inherit', write: 'inherit' }),
          [action]: next,
        },
      };
    });
  };

  // Set explicit user override
  const setUserOverrideState = (modKey, action, state) => {
    setUserOverrides((prev) => ({
      ...prev,
      [modKey]: {
        ...(prev[modKey] || { read: 'inherit', write: 'inherit' }),
        [action]: state,
      },
    }));
  };

  // Save User Permission Overrides
  const saveUserOverridesHandler = async () => {
    if (!selectedUser) return;
    setSavingUserOverrides(true);
    try {
      await api(`/permissions/users/${selectedUser.id}`, {
        method: 'PUT',
        body: { overrides: userOverrides },
      });
      toast.success(`Security overrides for ${selectedUser.name} saved successfully!`);
      loadUsers();
      // Reload user details
      const updated = await api(`/permissions/users/${selectedUser.id}`);
      setUserDetails(updated);
    } catch (err) {
      toast.error(err.message || 'Failed to save user overrides');
    } finally {
      setSavingUserOverrides(false);
    }
  };

  // Reset all overrides for current user
  const resetUserOverridesHandler = () => {
    if (!userDetails?.modules) return;
    const clean = {};
    for (const m of userDetails.modules) {
      clean[m.key] = { read: 'inherit', write: 'inherit' };
    }
    setUserOverrides(clean);
  };

  if (!school) return <p style={{ padding: 40, color: 'var(--muted)' }}>Loading institutional settings…</p>;

  const setField = (k) => (e) => {
    setSchool({ ...school, [k]: e.target.value });
  };

  // Filtered users for User Permissions tab
  const filteredUsers = userList.filter((u) => {
    const q = userSearch.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.toLowerCase().includes(q);
  });

  return (
    <div>
      <PageHeader
        kicker="System & Security Administration"
        title="School Settings & Security"
        description="Institutional legal identity, RBAC Role Permissions Matrix, and granular user-level security overrides."
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <a
              href="/user-manual.html"
              target="_blank"
              rel="noopener noreferrer"
              className="btn small ghost"
              style={{ fontSize: 12.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}
              title="Open comprehensive Client Operations & User Manual"
            >
              <BookOpen size={14} style={{ color: 'var(--primary)' }} />
              <span>User Manual</span>
            </a>
            <a
              href="http://localhost:4000/api/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="btn small ghost"
              style={{ fontSize: 12.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}
              title="Open interactive Swagger UI API Explorer in new tab"
            >
              <Sparkles size={14} style={{ color: 'var(--primary)' }} />
              <span>Swagger API Explorer</span>
            </a>
            <ImportExport resource="settings" onImported={() => window.location.reload()} />
          </div>
        }
      />

      {/* Top Level Tabs Navigation */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, borderBottom: '1px solid var(--line)', paddingBottom: 10, flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => setTab('profile')}
          className={`btn ${currentTab === 'profile' ? 'primary' : 'ghost'} small`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
        >
          <School size={15} />
          <span>Institution Profile & Branding</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('roles')}
          className={`btn ${currentTab === 'roles' ? 'primary' : 'ghost'} small`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
        >
          <ShieldCheck size={15} />
          <span>Role Permissions Matrix (RBAC)</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('users')}
          className={`btn ${currentTab === 'users' ? 'primary' : 'ghost'} small`}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
        >
          <Users size={15} />
          <span>User Security Overrides</span>
        </button>
      </div>

      {/* =====================================================================
          TAB 1: INSTITUTION PROFILE & LOGO
          ===================================================================== */}
      {currentTab === 'profile' && (
        <ContentCard style={{ maxWidth: 840 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{
              width: 36,
              height: 36,
              borderRadius: 'var(--radius-md)',
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              display: 'grid',
              placeItems: 'center',
            }}>
              <School size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 16 }}>Institution Profile & Logo</h3>
              <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
                Configure your school legal identity and emblem badge.
              </p>
            </div>
          </div>

          {/* School Logo Uploader Card */}
          <div style={{
            background: 'var(--bg-subtle)',
            border: '1px solid var(--line)',
            borderRadius: 'var(--radius-lg)',
            padding: '18px 20px',
            marginBottom: '22px',
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            flexWrap: 'wrap',
          }}>
            <div style={{
              width: 80,
              height: 80,
              borderRadius: 'var(--radius-lg)',
              border: '2px dashed var(--line)',
              background: 'var(--bg-card)',
              display: 'grid',
              placeItems: 'center',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-sm)',
              flexShrink: 0,
            }}>
              {logoPreview ? (
                <img
                  src={logoPreview}
                  alt="School Logo"
                  style={{ width: '100%', height: '100%', objectFit: 'contain', padding: 4 }}
                />
              ) : (
                <div style={{ textAlign: 'center', color: 'var(--muted)' }}>
                  <School size={30} style={{ color: 'var(--primary)' }} />
                </div>
              )}
            </div>

            <div style={{ flex: 1, minWidth: 240 }}>
              <h4 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 700, color: 'var(--ink)' }}>
                School Official Logo / Emblem
              </h4>
              <p style={{ margin: '0 0 10px', fontSize: 12, color: 'var(--muted)' }}>
                Upload your official school logo (PNG, JPG, SVG up to 2MB). Used on ID Cards, Report Cards, and Official Receipts.
              </p>

              <input
                type="file"
                ref={fileInputRef}
                accept="image/png, image/jpeg, image/webp, image/svg+xml"
                onChange={handleLogoUpload}
                style={{ display: 'none' }}
                id="school-logo-input"
              />

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn small"
                  onClick={() => fileInputRef.current?.click()}
                  style={{ fontSize: 12, padding: '6px 14px' }}
                >
                  <Upload size={14} />
                  <span>{logoPreview ? 'Change Logo' : 'Upload School Logo'}</span>
                </button>

                {logoPreview && (
                  <button
                    type="button"
                    className="btn small ghost"
                    onClick={handleRemoveLogo}
                    style={{ fontSize: 12, padding: '6px 12px', color: 'var(--danger)' }}
                  >
                    <Trash2 size={14} />
                    <span>Remove Logo</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <ValidatedForm className="grid form" onSubmit={saveSchool}>
            <Field label="Institution Legal Name *">
              <input value={school.name} onChange={setField('name')} placeholder="e.g. Hinok International Academy" required />
            </Field>
            <Field label="School Motto">
              <input value={school.motto || ''} onChange={setField('motto')} placeholder="e.g. Rooted learning. Quiet excellence." />
            </Field>
            <Field label="Campus Address">
              <input value={school.address || ''} onChange={setField('address')} placeholder="e.g. Survey No 35/1A, Off Bellary Road" />
            </Field>
            <Field label="City & State">
              <input value={school.city || ''} onChange={setField('city')} placeholder="e.g. Bengaluru, Karnataka" />
            </Field>
            <Field label="Official Phone">
              <input value={school.phone || ''} onChange={setField('phone')} placeholder="+91 80 2987 6543" />
            </Field>
            <Field label="Official Email">
              <input value={school.email || ''} onChange={setField('email')} placeholder="principal@hinok.school" />
            </Field>
            <Field label="Board Affiliation">
              <input value={school.affiliation || ''} onChange={setField('affiliation')} placeholder="e.g. CBSE / ICSE / IB" />
            </Field>
            <Field label="Head of Institution / Principal">
              <input value={school.principal || ''} onChange={setField('principal')} placeholder="e.g. Asha Rao, M.Ed, Ph.D." />
            </Field>

            {/* School Brand Theme Color */}
            <div style={{ gridColumn: '1 / -1', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-lg)', padding: '16px 20px', border: '1px solid var(--line)' }}>
              <label style={{ fontSize: 13, fontWeight: 700, display: 'block', marginBottom: 6, color: 'var(--ink)' }}>
                Official School Brand Theme Color
              </label>
              <p style={{ margin: '0 0 12px', fontSize: 12, color: 'var(--muted)' }}>
                Sets the primary brand color across your school portal, buttons, badges, and print cards.
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 12 }}>
                <input
                  type="color"
                  value={school.theme_color || '#2563eb'}
                  onChange={(e) => setSchool({ ...school, theme_color: e.target.value })}
                  style={{ width: 44, height: 44, padding: 3, borderRadius: 8, border: '1px solid var(--line)', cursor: 'pointer' }}
                />
                <input
                  value={school.theme_color || '#2563eb'}
                  onChange={(e) => setSchool({ ...school, theme_color: e.target.value })}
                  style={{ width: 140, fontFamily: 'monospace', fontWeight: 700, fontSize: 13 }}
                />
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {[
                    { label: 'Royal Navy', hex: '#1e3a8a' },
                    { label: 'Cobalt Blue', hex: '#2563eb' },
                    { label: 'Emerald Green', hex: '#0f766e' },
                    { label: 'Forest Green', hex: '#166534' },
                    { label: 'Crimson Maroon', hex: '#991b1b' },
                    { label: 'Deep Indigo', hex: '#4338ca' },
                    { label: 'Royal Violet', hex: '#6b21a8' },
                    { label: 'Slate Charcoal', hex: '#334155' },
                  ].map((p) => (
                    <button
                      key={p.hex}
                      type="button"
                      title={p.label}
                      onClick={() => setSchool({ ...school, theme_color: p.hex })}
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 6,
                        background: p.hex,
                        border: school.theme_color === p.hex ? '2px solid #000' : '1px solid rgba(0,0,0,0.2)',
                        cursor: 'pointer',
                        transform: school.theme_color === p.hex ? 'scale(1.15)' : 'none',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <button className="btn" disabled={busy} style={{ gridColumn: '1 / -1', marginTop: 10, padding: '12px 20px', fontSize: 14 }}>
              <Save size={16} />
              <span>{busy ? 'Saving changes…' : 'Save Institutional Settings'}</span>
            </button>
          </ValidatedForm>
        </ContentCard>
      )}

      {/* =====================================================================
          TAB 2: ROLE PERMISSIONS MATRIX (RBAC)
          ===================================================================== */}
      {currentTab === 'roles' && (
        <div style={{ maxWidth: 1060 }}>
          {/* Header & Role Switcher Bar */}
          <div className="card" style={{ marginBottom: 20, padding: '18px 22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 17, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ShieldCheck size={20} style={{ color: 'var(--primary)' }} />
                  <span>Role Permissions Matrix (RBAC)</span>
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--muted)' }}>
                  Configure what each institutional role can view (read) and manage (write) across the 19 school modules.
                </p>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={resetRoleDefaults}
                  disabled={savingMatrix}
                  className="btn small ghost"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <RotateCcw size={14} />
                  <span>Reset to Defaults</span>
                </button>
                <button
                  type="button"
                  onClick={saveRolePermissions}
                  disabled={savingMatrix}
                  className="btn small"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Save size={14} />
                  <span>{savingMatrix ? 'Saving…' : 'Save Role Permissions'}</span>
                </button>
              </div>
            </div>

            {/* Role Pills */}
            <div style={{ display: 'flex', gap: 8, marginTop: 18, overflowX: 'auto', paddingBottom: 4 }}>
              {(matrixData?.roles || []).map((r) => {
                const isSelected = selectedRole === r.key;
                return (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => setSelectedRole(r.key)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 20,
                      border: isSelected ? '1px solid var(--primary)' : '1px solid var(--line)',
                      background: isSelected ? 'var(--primary-light)' : 'var(--bg-card)',
                      color: isSelected ? 'var(--primary)' : 'var(--ink)',
                      fontWeight: isSelected ? 700 : 500,
                      fontSize: 12.5,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <span>{r.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Quick Presets Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--line)', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                Editing Role: <strong style={{ color: 'var(--ink)' }}>{matrixData?.roles?.find((r) => r.key === selectedRole)?.label || selectedRole}</strong>
                {' · '}{matrixData?.roles?.find((r) => r.key === selectedRole)?.description}
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setAllRolePerms(true, true)}
                  className="btn small ghost"
                  style={{ fontSize: 11.5, padding: '4px 8px' }}
                >
                  Grant Full Access to All
                </button>
                <button
                  type="button"
                  onClick={() => setAllRolePerms(true, false)}
                  className="btn small ghost"
                  style={{ fontSize: 11.5, padding: '4px 8px' }}
                >
                  Grant Read-Only to All
                </button>
                <button
                  type="button"
                  onClick={() => setAllRolePerms(false, false)}
                  className="btn small ghost"
                  style={{ fontSize: 11.5, padding: '4px 8px', color: 'var(--danger)' }}
                >
                  Revoke All
                </button>
              </div>
            </div>
          </div>

          {/* Module Categories & Permissions Matrix */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {MODULE_CATEGORIES.map((cat) => {
              const categoryModules = (matrixData?.modules || []).filter((m) => cat.keys.includes(m.key));
              if (!categoryModules.length) return null;

              return (
                <div key={cat.name} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                  <div style={{
                    padding: '12px 18px',
                    background: 'var(--bg-subtle)',
                    borderBottom: '1px solid var(--line)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}>
                    <strong style={{ fontSize: 13.5, color: 'var(--ink)' }}>{cat.name}</strong>
                    <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>{categoryModules.length} Modules</span>
                  </div>

                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                    <thead>
                      <tr style={{ background: 'var(--bg-body)', borderBottom: '1px solid var(--line)' }}>
                        <th style={{ textAlign: 'left', padding: '10px 18px', fontWeight: 600, color: 'var(--muted)' }}>Module</th>
                        <th style={{ textAlign: 'center', padding: '10px 18px', width: 140, fontWeight: 600, color: 'var(--muted)' }}>View / Read</th>
                        <th style={{ textAlign: 'center', padding: '10px 18px', width: 140, fontWeight: 600, color: 'var(--muted)' }}>Create & Edit</th>
                        <th style={{ textAlign: 'right', padding: '10px 18px', width: 130, fontWeight: 600, color: 'var(--muted)' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categoryModules.map((m) => {
                        const canRead = Boolean(rolePerms[m.key]?.read);
                        const canWrite = Boolean(rolePerms[m.key]?.write);

                        let statusBadge = (
                          <span className="badge" style={{ background: '#f1f5f9', color: '#64748b' }}>No Access</span>
                        );
                        if (canRead && canWrite) {
                          statusBadge = (
                            <span className="badge" style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0' }}>
                              ✓ Full Access
                            </span>
                          );
                        } else if (canRead) {
                          statusBadge = (
                            <span className="badge" style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
                              View Only
                            </span>
                          );
                        }

                        return (
                          <tr key={m.key} style={{ borderBottom: '1px solid var(--line)' }}>
                            <td style={{ padding: '12px 18px' }}>
                              <b style={{ color: 'var(--ink)' }}>{m.label}</b>
                              <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>
                                {m.description}
                              </div>
                            </td>

                            {/* Read Checkbox */}
                            <td style={{ textAlign: 'center', padding: '12px 18px' }}>
                              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                                <input
                                  type="checkbox"
                                  checked={canRead}
                                  onChange={() => toggleRolePerm(m.key, 'read')}
                                  style={{ width: 16, height: 16, cursor: 'pointer' }}
                                />
                                <span style={{ fontSize: 12, color: canRead ? 'var(--ink)' : 'var(--muted)' }}>
                                  Read
                                </span>
                              </label>
                            </td>

                            {/* Write Checkbox */}
                            <td style={{ textAlign: 'center', padding: '12px 18px' }}>
                              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                                <input
                                  type="checkbox"
                                  checked={canWrite}
                                  onChange={() => toggleRolePerm(m.key, 'write')}
                                  style={{ width: 16, height: 16, cursor: 'pointer' }}
                                />
                                <span style={{ fontSize: 12, color: canWrite ? 'var(--ink)' : 'var(--muted)' }}>
                                  Write
                                </span>
                              </label>
                            </td>

                            {/* Effective Status Badge */}
                            <td style={{ textAlign: 'right', padding: '12px 18px' }}>
                              {statusBadge}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              );
            })}
          </div>

          {/* Sticky Bottom Save Bar */}
          <div style={{
            position: 'sticky',
            bottom: 20,
            marginTop: 20,
            background: 'var(--bg-card)',
            padding: '14px 22px',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--line)',
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            zIndex: 10,
          }}>
            <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
              Changes will immediately take effect for all <strong>{selectedRole}</strong> users upon saving.
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                onClick={resetRoleDefaults}
                disabled={savingMatrix}
                className="btn ghost"
                style={{ fontSize: 13 }}
              >
                Reset to Defaults
              </button>
              <button
                type="button"
                onClick={saveRolePermissions}
                disabled={savingMatrix}
                className="btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13 }}
              >
                <Save size={15} />
                <span>{savingMatrix ? 'Saving Changes…' : 'Save Role Permissions'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 3: USER PERMISSION OVERRIDES
          ===================================================================== */}
      {currentTab === 'users' && (
        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 24, alignItems: 'start' }}>
          {/* Left Column: User Selector List */}
          <div className="card" style={{ padding: '16px' }}>
            <h4 style={{ margin: '0 0 10px', fontSize: 14 }}>Select User / Staff</h4>

            <div className="search-input-wrap" style={{ marginBottom: 12 }}>
              <Search size={14} style={{ color: 'var(--muted)' }} />
              <input
                type="text"
                placeholder="Search staff by name or email…"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                style={{ width: '100%', fontSize: 12.5, padding: '6px 8px' }}
              />
            </div>

            <div style={{ maxHeight: '600px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
              {filteredUsers.map((u) => {
                const isSelected = selectedUser?.id === u.id;
                const hasOverrides = Number(u.override_count) > 0;

                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setSelectedUser(u)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      border: isSelected ? '1px solid var(--primary)' : '1px solid transparent',
                      background: isSelected ? 'var(--primary-light)' : 'transparent',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.12s ease',
                      width: '100%',
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.background = 'var(--bg-subtle)';
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: isSelected ? 700 : 600, color: 'var(--ink)' }}>
                        {u.name}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {u.email}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3 }}>
                      <span className="badge" style={{ fontSize: 10, textTransform: 'capitalize' }}>
                        {u.role}
                      </span>
                      {hasOverrides && (
                        <span style={{ fontSize: 9.5, color: 'var(--primary)', fontWeight: 700 }}>
                          Custom
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: User Overrides Editor */}
          <div>
            {selectedUser && (
              <div className="card" style={{ marginBottom: 20, padding: '18px 22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <h3 style={{ margin: 0, fontSize: 17 }}>{selectedUser.name}</h3>
                      <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontWeight: 700 }}>
                        {selectedUser.role.toUpperCase()}
                      </span>
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--muted)' }}>
                      {selectedUser.email} · Security Overrides override the user's default role baseline.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      type="button"
                      onClick={resetUserOverridesHandler}
                      disabled={savingUserOverrides}
                      className="btn small ghost"
                      title="Clear all overrides and inherit purely from role baseline"
                    >
                      Reset to Role Baseline
                    </button>
                    <button
                      type="button"
                      onClick={saveUserOverridesHandler}
                      disabled={savingUserOverrides}
                      className="btn small"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    >
                      <Save size={14} />
                      <span>{savingUserOverrides ? 'Saving…' : 'Save User Overrides'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Overrides Table */}
            {loadingUserDetails ? (
              <p style={{ padding: 30, color: 'var(--muted)', textAlign: 'center' }}>Loading user permissions…</p>
            ) : userDetails ? (
              <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{
                  padding: '12px 18px',
                  background: 'var(--bg-subtle)',
                  borderBottom: '1px solid var(--line)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                  <strong style={{ fontSize: 13.5, color: 'var(--ink)' }}>Module Security Overrides</strong>
                  <div style={{ display: 'flex', gap: 12, fontSize: 11.5, color: 'var(--muted)' }}>
                    <span>🔘 Inherit (Role Baseline)</span>
                    <span style={{ color: '#15803d', fontWeight: 600 }}>🟢 Explicit Allow</span>
                    <span style={{ color: '#dc2626', fontWeight: 600 }}>🔴 Explicit Deny</span>
                  </div>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-body)', borderBottom: '1px solid var(--line)' }}>
                      <th style={{ textAlign: 'left', padding: '10px 18px', fontWeight: 600, color: 'var(--muted)' }}>Module</th>
                      <th style={{ textAlign: 'center', padding: '10px 14px', width: 140, fontWeight: 600, color: 'var(--muted)' }}>Role Baseline</th>
                      <th style={{ textAlign: 'center', padding: '10px 14px', width: 220, fontWeight: 600, color: 'var(--muted)' }}>Read Override</th>
                      <th style={{ textAlign: 'center', padding: '10px 14px', width: 220, fontWeight: 600, color: 'var(--muted)' }}>Write Override</th>
                      <th style={{ textAlign: 'right', padding: '10px 18px', width: 140, fontWeight: 600, color: 'var(--muted)' }}>Effective Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {userDetails.modules.map((m) => {
                      const roleRead = Boolean(userDetails.rolePermissions[m.key]?.read);
                      const roleWrite = Boolean(userDetails.rolePermissions[m.key]?.write);

                      const oRead = userOverrides[m.key]?.read || 'inherit';
                      const oWrite = userOverrides[m.key]?.write || 'inherit';

                      const effRead = userDetails.user.role === 'admin' ? true : (oRead === 'allow' ? true : (oRead === 'deny' ? false : roleRead));
                      const effWrite = userDetails.user.role === 'admin' ? true : (oWrite === 'allow' ? true : (oWrite === 'deny' ? false : roleWrite));

                      return (
                        <tr key={m.key} style={{ borderBottom: '1px solid var(--line)' }}>
                          <td style={{ padding: '11px 18px' }}>
                            <b style={{ color: 'var(--ink)' }}>{m.label}</b>
                            <div style={{ fontSize: 11, color: 'var(--muted)' }}>{m.key}</div>
                          </td>

                          {/* Role Baseline */}
                          <td style={{ textAlign: 'center', padding: '11px 14px', fontSize: 12, color: 'var(--muted)' }}>
                            {roleRead ? 'Read: Yes' : 'Read: No'} · {roleWrite ? 'Write: Yes' : 'Write: No'}
                          </td>

                          {/* Read Override Tri-State Pill */}
                          <td style={{ textAlign: 'center', padding: '11px 14px' }}>
                            <div style={{ display: 'inline-flex', borderRadius: 6, border: '1px solid var(--line)', overflow: 'hidden' }}>
                              {['inherit', 'allow', 'deny'].map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => setUserOverrideState(m.key, 'read', st)}
                                  style={{
                                    border: 'none',
                                    padding: '4px 8px',
                                    fontSize: 11,
                                    cursor: 'pointer',
                                    fontWeight: oRead === st ? 700 : 500,
                                    background:
                                      oRead === st
                                        ? st === 'allow'
                                          ? '#dcfce7'
                                          : st === 'deny'
                                          ? '#fee2e2'
                                          : 'var(--primary-light)'
                                        : 'var(--bg-card)',
                                    color:
                                      oRead === st
                                        ? st === 'allow'
                                          ? '#15803d'
                                          : st === 'deny'
                                          ? '#dc2626'
                                          : 'var(--primary)'
                                        : 'var(--muted)',
                                    textTransform: 'capitalize',
                                  }}
                                >
                                  {st}
                                </button>
                              ))}
                            </div>
                          </td>

                          {/* Write Override Tri-State Pill */}
                          <td style={{ textAlign: 'center', padding: '11px 14px' }}>
                            <div style={{ display: 'inline-flex', borderRadius: 6, border: '1px solid var(--line)', overflow: 'hidden' }}>
                              {['inherit', 'allow', 'deny'].map((st) => (
                                <button
                                  key={st}
                                  type="button"
                                  onClick={() => setUserOverrideState(m.key, 'write', st)}
                                  style={{
                                    border: 'none',
                                    padding: '4px 8px',
                                    fontSize: 11,
                                    cursor: 'pointer',
                                    fontWeight: oWrite === st ? 700 : 500,
                                    background:
                                      oWrite === st
                                        ? st === 'allow'
                                          ? '#dcfce7'
                                          : st === 'deny'
                                          ? '#fee2e2'
                                          : 'var(--primary-light)'
                                        : 'var(--bg-card)',
                                    color:
                                      oWrite === st
                                        ? st === 'allow'
                                          ? '#15803d'
                                          : st === 'deny'
                                          ? '#dc2626'
                                          : 'var(--primary)'
                                        : 'var(--muted)',
                                    textTransform: 'capitalize',
                                  }}
                                >
                                  {st}
                                </button>
                              ))}
                            </div>
                          </td>

                          {/* Effective Status */}
                          <td style={{ textAlign: 'right', padding: '11px 18px' }}>
                            {effRead && effWrite ? (
                              <span className="badge" style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0' }}>
                                Full Access
                              </span>
                            ) : effRead ? (
                              <span className="badge" style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
                                Read Only
                              </span>
                            ) : (
                              <span className="badge" style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
                                Forbidden
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

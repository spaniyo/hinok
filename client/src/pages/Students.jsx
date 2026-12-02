import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useToast } from '../toast.jsx';
import { Badge, initials, PageHeader, EmptyState, Pagination, usePagination } from '../components/Ui.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  UserPlus,
  Search,
  LayoutGrid,
  List,
  Eye,
  Edit2,
  GraduationCap,
  Sparkles,
  Users,
  KeyRound,
  Phone,
  Mail,
  Copy,
  Check,
  X,
  ShieldCheck,
} from 'lucide-react';

export default function Students({ initialTab }) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const isParentsPath = location.pathname.includes('/parents') || initialTab === 'parents';
  const [activeTab, setActiveTab] = useState(isParentsPath ? 'parents' : 'students'); // 'students' | 'parents'

  useEffect(() => {
    setActiveTab(isParentsPath ? 'parents' : 'students');
  }, [location.pathname, initialTab, isParentsPath]);
  const [rows, setRows] = useState([]);
  const [parentRows, setParentRows] = useState([]);
  const [meta, setMeta] = useState({ classes: [], sections: [] });
  const [q, setQ] = useState('');
  const [classId, setClassId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [myInfo, setMyInfo] = useState(null);

  const studentPagination = usePagination(rows, 12);
  const parentPagination = usePagination(parentRows, 12);

  // Password Reset Modal State
  const [resetModal, setResetModal] = useState(null); // { user_id, name, email, role, targetType }
  const [newPassword, setNewPassword] = useState('hinok123');
  const [resetting, setResetting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user.role === 'teacher') {
      api('/staff/me').then((me) => {
        setMyInfo(me);
        if (me?.homeroom && !classId) {
          setClassId(String(me.homeroom.class_id));
          setSectionId(String(me.homeroom.id));
        }
      }).catch(() => {});
    }
  }, []);

  function load() {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (classId) params.set('class_id', classId);
    if (sectionId) params.set('section_id', sectionId);

    Promise.all([
      api(`/students?${params}`),
      api(`/students/parents?${params}`).catch(() => []),
      api('/academics/classes'),
    ])
      .then(([list, parents, academics]) => {
        setRows(list);
        setParentRows(parents);
        setMeta(academics);
      })
      .catch(console.error);
  }

  useEffect(load, [q, classId, sectionId]);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetModal?.user_id) return;
    setResetting(true);
    try {
      const res = await api('/auth/admin-reset-password', {
        method: 'POST',
        body: { user_id: resetModal.user_id, new_password: newPassword },
      });
      toast.success(res.message || 'Password reset successfully!');
      setResetModal({ ...resetModal, success: true });
    } catch (err) {
      toast.error(err.message || 'Failed to reset password');
    } finally {
      setResetting(false);
    }
  };

  const copyCredentials = () => {
    const text = `Hinok Portal Login Credentials:\nName: ${resetModal.name}\nEmail/Login ID: ${resetModal.email}\nPassword: ${newPassword}\nPortal URL: ${window.location.origin}/login`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Credentials copied to clipboard!');
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div>
      <PageHeader
        kicker="People · Master Register"
        title={activeTab === 'students' ? 'Student Register' : 'Parents & Guardians Directory'}
        description="Master directory of student enrollment, family records, parent portal credentials, and class section allotments."
        chip={activeTab === 'students' ? `${rows.length} students` : `${parentRows.length} parents & guardians`}
        actions={
          ['admin', 'teacher'].includes(user.role) ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ImportExport resource="students" onImported={() => window.location.reload()} />
              <Link className="btn" to="/students/new">
                <UserPlus size={16} />
                <span>Admit student</span>
              </Link>
            </div>
          ) : null
        }
      />

      {/* Directory Tab Switcher */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, borderBottom: '1px solid var(--line)', paddingBottom: 8 }}>
        <button
          className={`btn small ${activeTab === 'students' ? '' : 'ghost'}`}
          onClick={() => {
            setActiveTab('students');
            navigate('/students');
          }}
          style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <GraduationCap size={15} />
          <span>Students Directory ({rows.length})</span>
        </button>
        {['admin', 'teacher', 'accountant', 'transport'].includes(user.role) && (
          <button
            className={`btn small ${activeTab === 'parents' ? '' : 'ghost'}`}
            onClick={() => {
              setActiveTab('parents');
              navigate('/parents');
            }}
            style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Users size={15} />
            <span>Parents & Guardians ({parentRows.length})</span>
          </button>
        )}

        {myInfo?.homeroom && (
          <button
            type="button"
            className="chip"
            onClick={() => {
              setClassId(String(myInfo.homeroom.class_id));
              setSectionId(String(myInfo.homeroom.id));
            }}
            style={{
              marginLeft: 'auto',
              cursor: 'pointer',
              background: classId === String(myInfo.homeroom.class_id) && sectionId === String(myInfo.homeroom.id) ? 'var(--primary-light)' : 'var(--bg-subtle)',
              borderColor: classId === String(myInfo.homeroom.class_id) && sectionId === String(myInfo.homeroom.id) ? 'var(--primary)' : 'var(--line)',
              color: classId === String(myInfo.homeroom.class_id) && sectionId === String(myInfo.homeroom.id) ? 'var(--primary)' : 'var(--ink)',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            🌟 My Class: Grade {myInfo.homeroom.class_name} - {myInfo.homeroom.name}
          </button>
        )}
      </div>

      {/* Modern Filter Toolbar */}
      <div className="toolbar">
        <div style={{ position: 'relative', flex: 1, minWidth: 260 }}>
          <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input
            style={{ paddingLeft: 38, width: '100%' }}
            placeholder={activeTab === 'students' ? "Search by student name or admission number..." : "Search parent name, student name, email, or phone..."}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <select value={classId} onChange={(e) => { setClassId(e.target.value); setSectionId(''); }}>
          <option value="">All academic grades</option>
          {meta.classes?.map((c) => (
            <option key={c.id} value={c.id}>
              Grade {c.name}
            </option>
          ))}
        </select>

        <select value={sectionId} onChange={(e) => setSectionId(e.target.value)}>
          <option value="">All sections</option>
          {meta.sections
            ?.filter((s) => !classId || String(s.class_id) === String(classId))
            .map((s) => (
              <option key={s.id} value={s.id}>
                Section {s.name} (Grade {s.class_name})
              </option>
            ))}
        </select>

        {activeTab === 'students' && (
          <div style={{ display: 'flex', border: '1px solid var(--line)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
            <button
              type="button"
              className="icon-btn"
              style={{
                borderRadius: 0,
                border: 'none',
                background: viewMode === 'grid' ? 'var(--primary-light)' : 'var(--bg-card)',
                color: viewMode === 'grid' ? 'var(--primary)' : 'var(--muted)',
              }}
              onClick={() => setViewMode('grid')}
              title="Grid view"
              aria-label="Grid view"
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type="button"
              className="icon-btn"
              style={{
                borderRadius: 0,
                border: 'none',
                borderLeft: '1px solid var(--line)',
                background: viewMode === 'table' ? 'var(--primary-light)' : 'var(--bg-card)',
                color: viewMode === 'table' ? 'var(--primary)' : 'var(--muted)',
              }}
              onClick={() => setViewMode('table')}
              title="Table view"
              aria-label="Table view"
            >
              <List size={16} />
            </button>
          </div>
        )}
      </div>

      {/* =========================================================================
          TAB 1: STUDENTS REGISTER
         ========================================================================= */}
      {activeTab === 'students' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {rows.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="No students found"
              description={q || classId ? 'No records match your search criteria. Try resetting filters.' : 'No students have been enrolled yet.'}
              action={
                ['admin', 'teacher'].includes(user.role) ? (
                  <Link className="btn small" to="/students/new">
                    <UserPlus size={14} />
                    <span>Admit first student</span>
                  </Link>
                ) : null
              }
            />
          ) : viewMode === 'grid' ? (
            <div className="grid record-grid">
              {studentPagination.pagedItems.map((r) => (
                <article className="card record-card person-card" key={r.id}>
                  <div className="record-card-header">
                    <Link className="person" to={`/students/${r.id}`}>
                      <span className="person-av">{initials(r.name)}</span>
                      <div>
                        <b>{r.name}</b>
                        <small>{r.admission_no}</small>
                      </div>
                    </Link>
                    <Badge tone={r.status}>{r.status}</Badge>
                  </div>

                  <dl className="record-meta">
                    <div>
                      <dt>Grade & Sec</dt>
                      <dd>{r.class_name}-{r.section_name}</dd>
                    </div>
                    <div>
                      <dt>Roll Number</dt>
                      <dd>#{r.roll_no || '—'}</dd>
                    </div>
                    <div>
                      <dt>Login Email</dt>
                      <dd style={{ fontSize: 11, fontFamily: 'monospace' }}>{r.email}</dd>
                    </div>
                    <div>
                      <dt>Gender</dt>
                      <dd>{r.gender || '—'}</dd>
                    </div>
                  </dl>

                  <div className="record-actions" style={{ justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Link className="btn small ghost" to={`/students/${r.id}`}>
                        <Eye size={14} />
                        <span>Profile</span>
                      </Link>
                      {['admin', 'teacher'].includes(user.role) && (
                        <Link className="btn-icon" title="Edit Student Record" to={`/students/${r.id}/edit`}>
                          <Edit2 size={15} />
                        </Link>
                      )}
                    </div>
                    {['admin', 'teacher'].includes(user.role) && (
                      <button
                        className="btn-icon"
                        title="Reset Student Password"
                        onClick={() => setResetModal({
                          user_id: r.user_id,
                          name: r.name,
                          email: r.email,
                          role: 'Student',
                          targetType: 'Student',
                        })}
                      >
                        <KeyRound size={15} style={{ color: 'var(--primary)' }} />
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Admission No</th>
                    <th>Grade</th>
                    <th>Section</th>
                    <th>Roll</th>
                    <th>Student Login</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {studentPagination.pagedItems.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <span className="person-av" style={{ width: 30, height: 30, fontSize: 11 }}>
                            {initials(r.name)}
                          </span>
                          <Link to={`/students/${r.id}`} style={{ fontWeight: 700, color: 'var(--ink)' }}>
                            {r.name}
                          </Link>
                        </div>
                      </td>
                      <td><code>{r.admission_no}</code></td>
                      <td>Grade {r.class_name}</td>
                      <td>Section {r.section_name}</td>
                      <td>{r.roll_no || '—'}</td>
                      <td><code style={{ fontSize: 11.5 }}>{r.email}</code></td>
                      <td><Badge tone={r.status}>{r.status}</Badge></td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Link className="btn-icon" title="View Student Profile" to={`/students/${r.id}`}>
                            <Eye size={15} />
                          </Link>
                          {['admin', 'teacher'].includes(user.role) && (
                            <>
                              <Link className="btn-icon" title="Edit Student Record" to={`/students/${r.id}/edit`}>
                                <Edit2 size={15} />
                              </Link>
                              <button
                                className="btn-icon"
                                title="Reset Password"
                                onClick={() => setResetModal({
                                  user_id: r.user_id,
                                  name: r.name,
                                  email: r.email,
                                  role: 'Student',
                                  targetType: 'Student',
                                })}
                              >
                                <KeyRound size={15} style={{ color: 'var(--primary)' }} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {rows.length > 0 && <Pagination {...studentPagination} />}
        </div>
      )}

      {/* =========================================================================
          TAB 2: PARENTS & GUARDIANS DIRECTORY (BY CLASS & SECTION)
         ========================================================================= */}
      {activeTab === 'parents' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {parentRows.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No parent records found"
              description={q || classId ? 'No parents match your search or grade filter.' : 'No guardians registered yet.'}
            />
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Parent / Guardian</th>
                    <th>Relationship</th>
                    <th>Student Ward</th>
                    <th>Class & Section</th>
                    <th>Parent Portal Login</th>
                    <th>Contact Phone</th>
                    <th>Portal Account</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {parentPagination.pagedItems.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--ink)' }}>{p.name}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{p.occupation || 'Guardian'}</div>
                      </td>
                      <td>
                        <span className="chip" style={{ fontSize: 11 }}>
                          {p.relation || 'Parent'} {p.is_primary ? '· Primary' : ''}
                        </span>
                      </td>
                      <td>
                        <Link to={`/students/${p.student_id}`} style={{ fontWeight: 600, color: 'var(--primary)' }}>
                          {p.student_name}
                        </Link>
                        <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'monospace' }}>
                          {p.admission_no}
                        </div>
                      </td>
                      <td>
                        <b>Grade {p.class_name}</b> - {p.section_name}
                      </td>
                      <td>
                        {p.portal_login_email || p.email ? (
                          <code style={{ fontSize: 12 }}>{p.portal_login_email || p.email}</code>
                        ) : (
                          <span style={{ color: 'var(--muted)', fontSize: 12 }}>No email linked</span>
                        )}
                      </td>
                      <td>
                        {p.phone ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5 }}>
                            <Phone size={12} style={{ color: 'var(--muted)' }} />
                            <span>{p.phone}</span>
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <span style={{
                          fontSize: 11,
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: 999,
                          background: p.user_id ? 'var(--ok-light)' : 'var(--bg-subtle)',
                          color: p.user_id ? 'var(--ok)' : 'var(--muted)',
                          border: `1px solid ${p.user_id ? 'var(--ok-border)' : 'var(--line)'}`,
                        }}>
                          {p.user_id ? '🔑 Active Login' : 'Unlinked'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Link className="btn-icon" title="View Student 360 Profile" to={`/students/${p.student_id}`}>
                            <Eye size={15} />
                          </Link>
                          {['admin', 'teacher'].includes(user.role) && p.user_id && (
                            <button
                              className="btn small ghost"
                              style={{ fontSize: 11.5, padding: '3px 8px', gap: 4 }}
                              onClick={() => setResetModal({
                                user_id: p.user_id,
                                name: p.name,
                                email: p.portal_login_email || p.email,
                                role: 'Parent',
                                targetType: `Parent of ${p.student_name}`,
                              })}
                            >
                              <KeyRound size={13} style={{ color: 'var(--primary)' }} />
                              <span>Reset Login</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {parentRows.length > 0 && <Pagination {...parentPagination} />}
        </div>
      )}

      {/* =========================================================================
          MODAL: ADMIN / PRIVILEGED PASSWORD RESET
         ========================================================================= */}
      {resetModal && (
        <div className="cmd-backdrop" onClick={() => { setResetModal(null); setCopied(false); }}>
          <div className="cmd-modal" style={{ maxWidth: 460, background: 'var(--bg-card)' }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <KeyRound size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Reset Portal Password</h3>
              </div>
              <button className="cmd-close" onClick={() => { setResetModal(null); setCopied(false); }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '20px 24px' }}>
              <div style={{
                background: 'var(--bg-subtle)',
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                marginBottom: 16,
                fontSize: 13,
              }}>
                <div><span style={{ color: 'var(--muted)' }}>User Account:</span> <b>{resetModal.name}</b> ({resetModal.role})</div>
                <div style={{ marginTop: 2 }}><span style={{ color: 'var(--muted)' }}>Login ID:</span> <code style={{ fontSize: 12 }}>{resetModal.email}</code></div>
              </div>

              {!resetModal.success ? (
                <form onSubmit={handleResetPassword}>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 6 }}>
                    New Portal Password
                  </label>
                  <input
                    type="text"
                    required
                    style={{ width: '100%', marginBottom: 8, fontFamily: 'monospace', fontSize: 14 }}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (e.g. hinok123)"
                  />
                  <p style={{ fontSize: 11.5, color: 'var(--muted)', margin: '0 0 16px' }}>
                    Password must be at least 4 characters. The user can log in immediately with this new password.
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                    <button type="button" className="btn ghost" onClick={() => setResetModal(null)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn" disabled={resetting}>
                      <KeyRound size={14} />
                      <span>{resetting ? 'Resetting…' : 'Set & Confirm Password'}</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div>
                  <div style={{
                    padding: '14px',
                    background: 'var(--ok-light)',
                    border: '1px solid var(--ok-border)',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: 16,
                    color: 'var(--ok)',
                  }}>
                    <div style={{ fontWeight: 800, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Check size={16} />
                      <span>Password Successfully Updated!</span>
                    </div>
                    <div style={{ fontSize: 12.5, marginTop: 4, color: 'var(--ink)' }}>
                      New Password: <strong style={{ fontFamily: 'monospace' }}>{newPassword}</strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                    <button type="button" className="btn ghost" onClick={copyCredentials}>
                      {copied ? <Check size={14} style={{ color: 'var(--ok)' }} /> : <Copy size={14} />}
                      <span>{copied ? 'Copied to Clipboard!' : 'Copy Credentials Card'}</span>
                    </button>
                    <button type="button" className="btn" onClick={() => setResetModal(null)}>
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

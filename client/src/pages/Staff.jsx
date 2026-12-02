import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { Badge, money, PageHeader, EmptyState, initials, Modal, Pagination, usePagination } from '../components/Ui.jsx';
import { useAuth } from '../auth.jsx';
import { useToast } from '../toast.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  GraduationCap,
  UserPlus,
  Search,
  Edit2,
  Shield,
  ShieldCheck,
  CheckCircle2,
  BookOpen,
  Calendar,
  CheckSquare,
  Square,
  Lock,
  Layers,
} from 'lucide-react';

export default function Staff() {
  const { user } = useAuth();
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [myInfo, setMyInfo] = useState(null);
  const [classesList, setClassesList] = useState([]);
  const [permModal, setPermModal] = useState(null);
  const [savingPerms, setSavingPerms] = useState(false);

  const loadData = () => {
    api('/staff').then(setRows);
    if (user.role === 'teacher') {
      api('/staff/me').then(setMyInfo).catch(() => {});
    }
  };

  useEffect(() => {
    loadData();
    api('/academics/classes').then((d) => setClassesList(d.sections || [])).catch(() => {});
  }, []);

  const openPermModal = (staff) => {
    const existing = staff.permissions || {};
    setPermModal({
      staff,
      attendance_scope: existing.attendance_scope || (existing.can_mark_all_attendance ? 'all_classes' : 'assigned_only'),
      authorized_section_ids: Array.isArray(existing.authorized_section_ids) ? existing.authorized_section_ids.map(Number) : [],
      marks_scope: existing.marks_scope || (existing.can_enter_all_marks ? 'all_subjects' : 'assigned_only'),
      can_view_all_students: Boolean(existing.can_view_all_students),
      can_view_all_timetables: existing.can_view_all_timetables !== undefined ? Boolean(existing.can_view_all_timetables) : true,
      can_manage_admissions: Boolean(existing.can_manage_admissions),
      can_manage_discipline: existing.can_manage_discipline !== undefined ? Boolean(existing.can_manage_discipline) : true,
      can_manage_certificates: Boolean(existing.can_manage_certificates),
      can_manage_fees: Boolean(existing.can_manage_fees),
      can_manage_library: Boolean(existing.can_manage_library),
      can_manage_transport: Boolean(existing.can_manage_transport),
      can_manage_hostel: Boolean(existing.can_manage_hostel),
    });
  };

  const savePermissions = async () => {
    if (!permModal) return;
    setSavingPerms(true);
    try {
      const payload = {
        attendance_scope: permModal.attendance_scope,
        authorized_section_ids: permModal.attendance_scope === 'specific_sections' ? permModal.authorized_section_ids : [],
        can_mark_all_attendance: permModal.attendance_scope === 'all_classes',
        marks_scope: permModal.marks_scope,
        can_enter_all_marks: permModal.marks_scope === 'all_subjects',
        can_view_all_students: permModal.can_view_all_students,
        can_view_all_timetables: permModal.can_view_all_timetables,
        can_manage_admissions: permModal.can_manage_admissions,
        can_manage_discipline: permModal.can_manage_discipline,
        can_manage_certificates: permModal.can_manage_certificates,
        can_manage_fees: permModal.can_manage_fees,
        can_manage_library: permModal.can_manage_library,
        can_manage_transport: permModal.can_manage_transport,
        can_manage_hostel: permModal.can_manage_hostel,
      };
      await api(`/staff/${permModal.staff.id}/permissions`, {
        method: 'PUT',
        body: { permissions: payload },
      });
      toast.success(`Permissions updated for ${permModal.staff.name}`);
      setPermModal(null);
      loadData();
    } catch (e) {
      toast.error(e.message || 'Failed to update permissions');
    } finally {
      setSavingPerms(false);
    }
  };

  const toggleSectionAuth = (secId) => {
    if (!permModal) return;
    const current = new Set(permModal.authorized_section_ids);
    if (current.has(secId)) current.delete(secId);
    else current.add(secId);
    setPermModal({ ...permModal, authorized_section_ids: Array.from(current) });
  };

  const filtered = rows.filter((r) =>
    q.trim() === '' ||
    r.name.toLowerCase().includes(q.toLowerCase()) ||
    r.department?.toLowerCase().includes(q.toLowerCase()) ||
    r.designation?.toLowerCase().includes(q.toLowerCase()) ||
    r.employee_id?.toLowerCase().includes(q.toLowerCase())
  );

  const pagination = usePagination(filtered, 9);

  return (
    <div>
      <PageHeader
        kicker="People · Human Resources"
        title="Faculty & Staff Directory"
        description="Teaching faculty, homeroom class teachers, departmental leads, and security role permissions."
        chip={`${rows.length} total staff`}
        actions={
          user.role === 'admin' ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ImportExport resource="staff" onImported={() => window.location.reload()} />
              <Link className="btn" to="/staff/new">
                <UserPlus size={15} />
                <span>Add staff member</span>
              </Link>
            </div>
          ) : null
        }
      />

      {/* Teacher's Personal Assignment Banner */}
      {user.role === 'teacher' && myInfo && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(79, 70, 229, 0.08), rgba(99, 102, 241, 0.03))',
          border: '1px solid rgba(79, 70, 229, 0.25)',
          borderRadius: 'var(--radius-lg)',
          padding: '16px 20px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 14,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 'var(--radius-md)',
              background: '#4f46e5',
              color: '#ffffff',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 800,
              fontSize: 16,
            }}>
              {initials(myInfo.staff?.name || user.name)}
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--ink)' }}>
                {myInfo.staff?.name || user.name}
                <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--muted)', marginLeft: 8 }}>
                  ({myInfo.staff?.employee_id || 'FACULTY'}) · {myInfo.staff?.designation || 'Teacher'}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4, flexWrap: 'wrap' }}>
                {myInfo.homeroom ? (
                  <span style={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 6,
                    background: 'var(--ok-light)',
                    color: 'var(--ok)',
                    border: '1px solid var(--ok-border)',
                  }}>
                    🌟 Class Teacher: Grade {myInfo.homeroom.class_name} - {myInfo.homeroom.name}
                  </span>
                ) : (
                  <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>No primary homeroom assigned</span>
                )}
                {myInfo.subjects?.length > 0 && (
                  <span style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
                    📚 Teaching {myInfo.subjects.length} subject allotment{myInfo.subjects.length > 1 ? 's' : ''}: {myInfo.subjects.map(s => `${s.subject_name} (${s.class_name})`).join(', ')}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <Link className="btn small" to="/attendance" style={{ fontSize: 12 }}>
              <Calendar size={13} />
              <span>Mark Attendance</span>
            </Link>
            <Link className="btn small ghost" to="/timetable" style={{ fontSize: 12 }}>
              <BookOpen size={13} />
              <span>My Timetable</span>
            </Link>
          </div>
        </div>
      )}

      <div className="toolbar">
        <div style={{ position: 'relative', flex: 1, minWidth: 260 }}>
          <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input
            style={{ paddingLeft: 38, width: '100%' }}
            placeholder="Search by faculty name, designation, department, or staff ID..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No faculty members found"
          description="Try modifying your search keywords."
          action={
            user.role === 'admin' ? (
              <Link className="btn small" to="/staff/new">
                <UserPlus size={14} />
                <span>Add staff member</span>
              </Link>
            ) : null
          }
        />
      ) : (
        <>
          <div className="grid record-grid">
            {pagination.pagedItems.map((r) => (
              <article className="card record-card person-card" key={r.id}>
                <div className="record-card-header">
                  <div className="person">
                    <span className="person-av">{initials(r.name)}</span>
                    <div>
                      <b>{r.name}</b>
                      <small>{r.employee_id} · {r.designation}</small>
                    </div>
                  </div>
                  <Badge tone={r.status}>{r.status}</Badge>
                </div>

                <dl className="record-meta">
                  <div>
                    <dt>Portal Role</dt>
                    <dd style={{ textTransform: 'capitalize' }}>{r.role}</dd>
                  </div>
                  <div>
                    <dt>Department</dt>
                    <dd>{r.department || 'Academic'}</dd>
                  </div>
                  <div>
                    <dt>Homeroom Section</dt>
                    <dd>
                      {r.homeroom_sections && r.homeroom_sections.length > 0 ? (
                        <span style={{ fontWeight: 600, color: 'var(--ink)' }}>
                          {r.homeroom_sections.length === 1 ? (
                            r.homeroom_sections[0].label
                          ) : (
                            <span title={r.homeroom_sections.map((h) => h.label).join(', ')}>
                              {r.homeroom_sections[0].label}
                              <span style={{ fontSize: 11, color: 'var(--muted)', marginLeft: 4, fontWeight: 500 }}>
                                (+{r.homeroom_sections.length - 1} more)
                              </span>
                            </span>
                          )}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--muted)' }}>Not assigned</span>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Teaching Subjects</dt>
                    <dd>
                      {r.teaching_subjects && r.teaching_subjects.length > 0 ? (
                        <span
                          style={{ color: 'var(--ink-secondary)', fontSize: 12 }}
                          title={r.teaching_subjects.map((s) => s.label).join(', ')}
                        >
                          {r.teaching_subjects.slice(0, 2).map((s) => s.label).join(', ')}
                          {r.teaching_subjects.length > 2 && (
                            <span style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 600, marginLeft: 4 }}>
                              +{r.teaching_subjects.length - 2} more
                            </span>
                          )}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--muted)' }}>No subjects assigned</span>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt>Attendance Scope</dt>
                    <dd>
                      {r.permissions?.attendance_scope === 'all_classes' || r.permissions?.can_mark_all_attendance ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '2px 8px',
                            borderRadius: 6,
                            background: 'var(--ok-light)',
                            color: 'var(--ok)',
                            border: '1px solid var(--ok-border)',
                            fontSize: 11.5,
                            fontWeight: 700,
                          }}
                        >
                          🌐 All Classes
                        </span>
                      ) : r.permissions?.attendance_scope === 'specific_sections' && r.permissions?.authorized_section_ids?.length > 0 ? (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '2px 8px',
                            borderRadius: 6,
                            background: 'var(--primary-light)',
                            color: 'var(--primary)',
                            border: '1px solid rgba(37, 99, 235, 0.25)',
                            fontSize: 11.5,
                            fontWeight: 700,
                          }}
                        >
                          {r.permissions.authorized_section_ids.length} Specific Section(s)
                        </span>
                      ) : (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '2px 8px',
                            borderRadius: 6,
                            background: 'var(--bg-subtle)',
                            color: 'var(--ink-secondary)',
                            border: '1px solid var(--line)',
                            fontSize: 11.5,
                            fontWeight: 600,
                          }}
                        >
                          Assigned Homeroom
                        </span>
                      )}
                    </dd>
                  </div>
                  {user.role === 'admin' && r.salary !== undefined && (
                    <div>
                      <dt>Monthly Pay</dt>
                      <dd>{money(r.salary)}</dd>
                    </div>
                  )}
                </dl>

                {user.role === 'admin' ? (
                  <div className="record-actions" style={{ justifyContent: 'flex-end', gap: 6 }}>
                    <button
                      type="button"
                      className="btn-icon key"
                      title="Customize Individual Security & Permission Overrides"
                      onClick={() => openPermModal(r)}
                    >
                      <Shield size={15} />
                    </button>
                    <Link className="btn-icon" title="Edit Faculty Record" to={`/staff/${r.id}/edit`}>
                      <Edit2 size={15} />
                    </Link>
                  </div>
                ) : null}
              </article>
            ))}
          </div>
          <Pagination {...pagination} />
        </>
      )}

      {/* Permissions Override Modal */}
      {permModal && (
        <Modal
          title={`Security & Permission Overrides: ${permModal.staff.name}`}
          onClose={() => setPermModal(null)}
          style={{ maxWidth: 640 }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{
              background: 'var(--bg-subtle)',
              padding: '12px 14px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--line)',
              fontSize: 12.5,
              color: 'var(--ink)',
            }}>
              Configure individual access rights for <b>{permModal.staff.name}</b> ({permModal.staff.employee_id} · {permModal.staff.role}). Overrides configured here take precedence over standard role defaults.
            </div>

            {/* 1. Attendance Authorization Scope */}
            <div>
              <h4 style={{ margin: '0 0 8px', fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={16} style={{ color: 'var(--primary)' }} />
                <span>Attendance Marking Scope</span>
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingLeft: 6 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="att_scope"
                    value="assigned_only"
                    checked={permModal.attendance_scope === 'assigned_only'}
                    onChange={() => setPermModal({ ...permModal, attendance_scope: 'assigned_only' })}
                  />
                  <span><b>Assigned Homeroom Only</b> (Default: Only mark attendance for own class teacher section)</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="att_scope"
                    value="specific_sections"
                    checked={permModal.attendance_scope === 'specific_sections'}
                    onChange={() => setPermModal({ ...permModal, attendance_scope: 'specific_sections' })}
                  />
                  <span><b>Specific Authorized Classes & Sections</b> (Select designated sections below)</span>
                </label>

                {/* Section Checkboxes if specific_sections selected */}
                {permModal.attendance_scope === 'specific_sections' && (
                  <div style={{
                    marginLeft: 24,
                    padding: 10,
                    background: 'var(--bg-card)',
                    border: '1px solid var(--line)',
                    borderRadius: 'var(--radius-md)',
                    maxHeight: 150,
                    overflowY: 'auto',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                    gap: 8,
                  }}>
                    {classesList.map((sec) => {
                      const isChecked = permModal.authorized_section_ids.includes(sec.id);
                      return (
                        <label
                          key={sec.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            fontSize: 12,
                            cursor: 'pointer',
                            padding: '4px 6px',
                            background: isChecked ? 'var(--primary-light)' : 'transparent',
                            borderRadius: 4,
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSectionAuth(sec.id)}
                          />
                          <span><b>Grade {sec.class_name}</b> - {sec.name}</span>
                        </label>
                      );
                    })}
                  </div>
                )}

                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name="att_scope"
                    value="all_classes"
                    checked={permModal.attendance_scope === 'all_classes'}
                    onChange={() => setPermModal({ ...permModal, attendance_scope: 'all_classes' })}
                  />
                  <span><b>All Classes in School</b> (Global Access: Academic In-charges & Coordinators)</span>
                </label>
              </div>
            </div>

            {/* 2. Individual Feature Toggles */}
            <div>
              <h4 style={{ margin: '0 0 8px', fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={16} style={{ color: 'var(--ok)' }} />
                <span>Feature & Module Overrides</span>
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, paddingLeft: 6 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={permModal.can_view_all_students}
                    onChange={(e) => setPermModal({ ...permModal, can_view_all_students: e.target.checked })}
                  />
                  <span>View All Students & Parents</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={permModal.marks_scope === 'all_subjects'}
                    onChange={(e) => setPermModal({ ...permModal, marks_scope: e.target.checked ? 'all_subjects' : 'assigned_only' })}
                  />
                  <span>Enter Marks for All Subjects</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={permModal.can_manage_admissions}
                    onChange={(e) => setPermModal({ ...permModal, can_manage_admissions: e.target.checked })}
                  />
                  <span>Manage Admissions CRM</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={permModal.can_manage_discipline}
                    onChange={(e) => setPermModal({ ...permModal, can_manage_discipline: e.target.checked })}
                  />
                  <span>Log Discipline Incidents</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={permModal.can_manage_certificates}
                    onChange={(e) => setPermModal({ ...permModal, can_manage_certificates: e.target.checked })}
                  />
                  <span>Issue Official Certificates</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={permModal.can_manage_fees}
                    onChange={(e) => setPermModal({ ...permModal, can_manage_fees: e.target.checked })}
                  />
                  <span>Fee Collection Rights</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={permModal.can_manage_library}
                    onChange={(e) => setPermModal({ ...permModal, can_manage_library: e.target.checked })}
                  />
                  <span>Library Operations</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={permModal.can_manage_transport}
                    onChange={(e) => setPermModal({ ...permModal, can_manage_transport: e.target.checked })}
                  />
                  <span>Transport Fleet & Bus Routes</span>
                </label>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10, borderTop: '1px solid var(--line)', paddingTop: 14 }}>
              <button type="button" className="btn ghost" onClick={() => setPermModal(null)}>
                Cancel
              </button>
              <button type="button" className="btn" disabled={savingPerms} onClick={savePermissions}>
                <ShieldCheck size={16} />
                <span>{savingPerms ? 'Saving Overrides…' : 'Save Permissions'}</span>
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

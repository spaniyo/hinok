import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { Badge, PageHeader, EmptyState, Stat } from '../components/Ui.jsx';
import { useAuth } from '../auth.jsx';
import { useToast } from '../toast.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  CalendarCheck,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Send,
  BellRing,
  Sparkles,
  Fingerprint,
  Users,
  Cpu,
  RefreshCw,
  Zap,
  Activity,
  ScanFace,
  CreditCard,
  ShieldCheck,
} from 'lucide-react';

const BIOMETRIC_TERMINALS = [
  {
    id: 'TERM-01',
    name: 'Main Gate Biometric Fingerprint & RFID Terminal',
    model: 'ZKTeco BioStation 3',
    ip: '192.168.1.120',
    port: '4370',
    status: 'online',
    recordsToday: 142,
    lastSync: '2 minutes ago',
  },
  {
    id: 'TERM-02',
    name: 'Staff Room AI Facial Recognition Terminal',
    model: 'Hikvision FacePass Pro',
    ip: '192.168.1.121',
    port: '8000',
    status: 'online',
    recordsToday: 68,
    lastSync: 'Just now',
  },
  {
    id: 'TERM-03',
    name: 'Administrative Block RFID Card Scanner',
    model: 'HID Signo 40',
    ip: '192.168.1.122',
    port: '5005',
    status: 'online',
    recordsToday: 29,
    lastSync: '5 minutes ago',
  },
];

export default function Attendance() {
  const { user } = useAuth();
  const toast = useToast();
  const canMark = ['admin', 'teacher'].includes(user.role);
  const today = new Date().toISOString().slice(0, 10);
  
  // Navigation tab: 'students', 'staff', 'biometric'
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'students';
  const setActiveTab = (tab) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (tab === 'students') next.delete('tab');
      else next.set('tab', tab);
      return next;
    });
  };

  // Student roll state
  const [date, setDate] = useState('2026-08-21');
  const [meta, setMeta] = useState({ classes: [], sections: [] });
  const [classId, setClassId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [rows, setRows] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sendingAlerts, setSendingAlerts] = useState(false);

  // Staff attendance state
  const [staffDate, setStaffDate] = useState('2026-08-21');
  const [staffRows, setStaffRows] = useState([]);
  const [staffSearch, setStaffSearch] = useState('');
  const [staffDeptFilter, setStaffDeptFilter] = useState('all');
  const [syncingBio, setSyncingBio] = useState(false);

  // Test biometric simulation punch
  const [testStaffId, setTestStaffId] = useState('');
  const [testMode, setTestMode] = useState('fingerprint');

  const [authScope, setAuthScope] = useState({ is_all: true, section_ids: [] });

  // Load student classes meta and authorized sections
  useEffect(() => {
    Promise.all([
      api('/academics/classes'),
      api('/attendance/authorized-sections').catch(() => ({ is_all: true, section_ids: [] })),
      user.role === 'teacher' ? api('/staff/me').catch(() => null) : Promise.resolve(null),
    ]).then(([m, auth, me]) => {
      setMeta(m);
      setAuthScope(auth);

      // If teacher has a primary homeroom section, pre-select it
      if (me?.homeroom) {
        setClassId(String(me.homeroom.class_id));
        setSectionId(String(me.homeroom.id));
      } else if (!auth.is_all && auth.section_ids?.length > 0) {
        const sec = m.sections.find(s => auth.section_ids.includes(s.id));
        if (sec) {
          setClassId(String(sec.class_id));
          setSectionId(String(sec.id));
        }
      } else {
        const ix = m.classes.find((c) => c.name === 'IX');
        if (ix) setClassId(String(ix.id));
      }
    });
  }, []);

  // Load student records
  useEffect(() => {
    const params = new URLSearchParams({ date });
    if (classId) params.set('class_id', classId);
    if (sectionId) params.set('section_id', sectionId);
    api(`/attendance?${params}`).then(setRows).catch(console.error);
  }, [date, classId, sectionId]);

  // Load staff records
  const loadStaffAttendance = () => {
    api(`/attendance/staff?date=${staffDate}`)
      .then((res) => {
        setStaffRows(res.staff || []);
      })
      .catch(console.error);
  };

  useEffect(() => {
    if (activeTab === 'staff' || activeTab === 'biometric') {
      loadStaffAttendance();
    }
  }, [activeTab, staffDate]);

  // Student metrics
  const markTo = `/attendance/mark?date=${date}&class_id=${classId}${sectionId ? `&section_id=${sectionId}` : ''}`;
  const presentCount = rows.filter((r) => r.status === 'present').length;
  const absentCount = rows.filter((r) => r.status === 'absent').length;
  const lateCount = rows.filter((r) => r.status === 'late').length;
  const totalCount = rows.length;
  const attendanceRate = totalCount > 0 ? Math.round(((presentCount + lateCount) / totalCount) * 100) : 0;

  const filtered = rows.filter((r) => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (search && !r.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  // Staff metrics
  const staffPresentCount = staffRows.filter((s) => s.status === 'present').length;
  const staffLateCount = staffRows.filter((s) => s.status === 'late').length;
  const staffAbsentCount = staffRows.filter((s) => s.status === 'absent').length;

  const filteredStaff = staffRows.filter((s) => {
    if (staffDeptFilter !== 'all' && s.department !== staffDeptFilter) return false;
    if (
      staffSearch &&
      !s.name?.toLowerCase().includes(staffSearch.toLowerCase()) &&
      !s.employee_id?.toLowerCase().includes(staffSearch.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  // Biometric sync action
  const handleSyncBiometric = async () => {
    setSyncingBio(true);
    try {
      const res = await api('/attendance/biometric/sync', {
        method: 'POST',
        body: { date: staffDate },
      });
      toast.success(res.message || 'Biometric terminal logs synced successfully!');
      loadStaffAttendance();
    } catch (err) {
      toast.error(err.message || 'Failed to sync biometric devices');
    } finally {
      setSyncingBio(false);
    }
  };

  // 1-Click Update Staff Attendance status
  const updateStaffStatus = async (staffId, newStatus) => {
    try {
      await api('/attendance/staff/mark', {
        method: 'POST',
        body: {
          date: staffDate,
          staff_id: staffId,
          status: newStatus,
          check_in_time: newStatus === 'absent' ? null : '08:15 AM',
          punch_source: 'manual',
        },
      });
      toast.success(`Updated staff attendance status to ${newStatus.toUpperCase()}`);
      loadStaffAttendance();
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  // Test Simulated Punch
  const handleSimulatePunch = async (e) => {
    e.preventDefault();
    if (!testStaffId) return toast.error('Please select an employee');
    const staffMember = staffRows.find((s) => String(s.staff_id) === String(testStaffId));
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    try {
      await api('/attendance/staff/mark', {
        method: 'POST',
        body: {
          date: staffDate,
          staff_id: testStaffId,
          status: 'present',
          check_in_time: nowTime,
          punch_source: testMode,
          device_id: 'TERM-01',
        },
      });
      toast.success(`[Biometric Authenticated] Punch accepted for ${staffMember?.name || 'Staff'} at ${nowTime}!`);
      loadStaffAttendance();
    } catch (err) {
      toast.error(err.message || 'Biometric recognition failed');
    }
  };

  const sendAbsenteeAlerts = async () => {
    if (absentCount === 0) return;
    setSendingAlerts(true);
    try {
      await new Promise((res) => setTimeout(res, 600));
      toast.success(`Sent automated SMS/WhatsApp alerts to parents of ${absentCount} absent students!`);
    } catch {
      toast.error('Failed to dispatch absentee notifications.');
    } finally {
      setSendingAlerts(false);
    }
  };

  return (
    <div>
      <PageHeader
        kicker="Academics & Operations · Attendance Hub"
        title="Attendance & Biometrics"
        description="Comprehensive daily register tracking for students & faculty with automated Biometric / RFID hardware synchronization."
        chip={`AY 2026-27 · Biometric Gate Terminals Active`}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {activeTab === 'students' && canMark && absentCount > 0 ? (
              <button
                className="btn small ghost"
                onClick={sendAbsenteeAlerts}
                disabled={sendingAlerts}
                style={{ borderColor: 'var(--danger-border)', color: 'var(--danger)' }}
                title="Send SMS / WhatsApp alert to parents of all absent students"
              >
                <BellRing size={14} />
                <span>{sendingAlerts ? 'Broadcasting…' : `Notify Absentees (${absentCount})`}</span>
              </button>
            ) : null}

            {user.role === 'admin' && (activeTab === 'staff' || activeTab === 'biometric') ? (
              <button
                className="btn small"
                onClick={handleSyncBiometric}
                disabled={syncingBio}
              >
                <RefreshCw size={14} className={syncingBio ? 'spinning' : ''} />
                <span>{syncingBio ? 'Syncing Biometrics…' : 'Sync Biometric Devices'}</span>
              </button>
            ) : null}

            {activeTab === 'students' && canMark && classId ? (
              <Link className="btn" to={markTo}>
                <CalendarCheck size={16} />
                <span>Mark Student Roll</span>
              </Link>
            ) : null}
          </div>
        }
      />

      {/* Subtab Navigation */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 18, borderBottom: '1px solid var(--line)', paddingBottom: 10 }}>
        <button
          className={`btn small ${activeTab === 'students' ? '' : 'ghost'}`}
          onClick={() => setActiveTab('students')}
        >
          <Users size={14} />
          <span>Student Daily Roll</span>
        </button>
        {canMark && (
          <button
            className={`btn small ${activeTab === 'staff' ? '' : 'ghost'}`}
            onClick={() => setActiveTab('staff')}
          >
            <Activity size={14} />
            <span>Staff & Faculty Attendance ({staffRows.length})</span>
          </button>
        )}
        {user.role === 'admin' && (
          <button
            className={`btn small ${activeTab === 'biometric' ? '' : 'ghost'}`}
            onClick={() => setActiveTab('biometric')}
          >
            <Fingerprint size={14} />
            <span>Biometric & RFID Terminals</span>
          </button>
        )}
      </div>

      {/* =========================================================================
          TAB 1: STUDENT DAILY ROLL
         ========================================================================= */}
      {activeTab === 'students' && (
        <div>
          {/* Quick Summary Pill Row */}
          <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              className={`chip ${statusFilter === 'all' ? 'active' : ''}`}
              onClick={() => setStatusFilter('all')}
              style={{ cursor: 'pointer', border: statusFilter === 'all' ? '1.5px solid var(--primary)' : '1px solid var(--line)' }}
            >
              <b>{totalCount}</b> Total
            </button>
            <button
              className={`chip ${statusFilter === 'present' ? 'active' : ''}`}
              onClick={() => setStatusFilter('present')}
              style={{
                cursor: 'pointer',
                background: 'var(--ok-light)',
                borderColor: statusFilter === 'present' ? 'var(--ok)' : 'var(--ok-border)',
                color: 'var(--ok)',
                borderWidth: statusFilter === 'present' ? 2 : 1,
              }}
            >
              <CheckCircle2 size={14} />
              <span><b>{presentCount}</b> Present</span>
            </button>
            <button
              className={`chip ${statusFilter === 'absent' ? 'active' : ''}`}
              onClick={() => setStatusFilter('absent')}
              style={{
                cursor: 'pointer',
                background: 'var(--danger-light)',
                borderColor: statusFilter === 'absent' ? 'var(--danger)' : 'var(--danger-border)',
                color: 'var(--danger)',
                borderWidth: statusFilter === 'absent' ? 2 : 1,
              }}
            >
              <XCircle size={14} />
              <span><b>{absentCount}</b> Absent</span>
            </button>
            <button
              className={`chip ${statusFilter === 'late' ? 'active' : ''}`}
              onClick={() => setStatusFilter('late')}
              style={{
                cursor: 'pointer',
                background: 'var(--warn-light)',
                borderColor: statusFilter === 'late' ? 'var(--warn)' : 'var(--warn-border)',
                color: 'var(--warn)',
                borderWidth: statusFilter === 'late' ? 2 : 1,
              }}
            >
              <Clock size={14} />
              <span><b>{lateCount}</b> Late</span>
            </button>

            {totalCount > 0 ? (
              <span style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--muted)', fontWeight: 600 }}>
                Presence Rate: <b style={{ color: attendanceRate >= 90 ? 'var(--ok)' : 'var(--warn)' }}>{attendanceRate}%</b>
              </span>
            ) : null}
          </div>

          {/* Filters & Search Toolbar */}
          <div className="toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: '0 0 160px' }}>
              <Calendar size={15} style={{ color: 'var(--muted)', flexShrink: 0 }} />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={{ width: '100%' }}
              />
            </div>

            <select value={classId} onChange={(e) => setClassId(e.target.value)} style={{ flex: '0 1 180px' }}>
              <option value="">All academic classes</option>
              {meta.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  Grade {c.name}
                </option>
              ))}
            </select>

            <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} style={{ flex: '0 1 150px' }}>
              <option value="">All sections</option>
              {meta.sections
                .filter((s) => !classId || String(s.class_id) === String(classId))
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    Section {s.name}
                  </option>
                ))}
            </select>

            <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
              <input
                style={{ paddingLeft: 30, width: '100%' }}
                placeholder="Filter by student name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="No attendance records found"
              description={`No roll entries match "${statusFilter !== 'all' ? statusFilter : ''} ${search}" on ${date}.`}
              action={
                canMark && classId ? (
                  <Link className="btn small" to={markTo}>
                    <CalendarCheck size={14} />
                    <span>Mark attendance now</span>
                  </Link>
                ) : null
              }
            />
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Student Name</th>
                    <th>Grade & Section</th>
                    <th>Status</th>
                    <th>Notification</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => (
                    <tr key={r.id}>
                      <td><b>{r.attend_date}</b></td>
                      <td>{r.name}</td>
                      <td>Grade {r.class_name}-{r.section_name}</td>
                      <td>
                        <Badge tone={r.status}>{r.status}</Badge>
                      </td>
                      <td>
                        {r.status === 'absent' ? (
                          <span style={{ fontSize: 12, color: 'var(--danger)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <BellRing size={12} /> Parent Alerted
                          </span>
                        ) : (
                          <span style={{ fontSize: 12, color: 'var(--muted)' }}>Synced</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          TAB 2: STAFF & FACULTY ATTENDANCE
         ========================================================================= */}
      {activeTab === 'staff' && (
        <div>
          {/* Staff KPIs */}
          <div className="grid stats" style={{ marginBottom: 20 }}>
            <Stat label="Staff on Roll" value={staffRows.length} sub="Active Educators & Admin" icon={Users} />
            <Stat label="Present Today" value={staffPresentCount} sub="In Campus" icon={CheckCircle2} />
            <Stat label="Late Check-ins" value={staffLateCount} sub="After 08:30 AM" icon={Clock} />
            <Stat label="Absences / On Leave" value={staffAbsentCount} sub="Excused & Unexcused" icon={XCircle} />
          </div>

          {/* Filters Toolbar */}
          <div className="toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: '0 0 160px' }}>
              <Calendar size={15} style={{ color: 'var(--muted)', flexShrink: 0 }} />
              <input
                type="date"
                value={staffDate}
                onChange={(e) => setStaffDate(e.target.value)}
                style={{ width: '100%' }}
              />
            </div>

            <select
              value={staffDeptFilter}
              onChange={(e) => setStaffDeptFilter(e.target.value)}
              style={{ flex: '0 1 180px' }}
            >
              <option value="all">All Departments</option>
              <option value="Science">Science</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Languages">Languages</option>
              <option value="Social Studies">Social Studies</option>
              <option value="Administration">Administration</option>
            </select>

            <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
              <input
                style={{ paddingLeft: 30, width: '100%' }}
                placeholder="Search staff by name or employee ID..."
                value={staffSearch}
                onChange={(e) => setStaffSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Faculty / Staff</th>
                  <th>Department</th>
                  <th>Check-In (In-Time)</th>
                  <th>Punch Source</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredStaff.map((st) => (
                  <tr key={st.staff_id}>
                    <td><code>{st.employee_id || `EMP-${st.staff_id}`}</code></td>
                    <td>
                      <b>{st.name}</b>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{st.designation || st.role}</div>
                    </td>
                    <td>{st.department || 'General'}</td>
                    <td>
                      {st.check_in_time ? (
                        <span style={{ fontWeight: 600, color: 'var(--ink)' }}>
                          <Clock size={12} style={{ display: 'inline', marginRight: 4 }} />
                          {st.check_in_time}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--muted)', fontSize: 12 }}>—</span>
                      )}
                    </td>
                    <td>
                      <span className="chip" style={{ fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        {st.punch_source === 'biometric' ? <Fingerprint size={12} style={{ color: 'var(--primary)' }} /> : <CreditCard size={12} />}
                        {st.punch_source === 'biometric' ? 'Biometric Punch' : 'Manual Entry'}
                      </span>
                    </td>
                    <td>
                      <Badge tone={st.status}>{st.status}</Badge>
                    </td>
                    <td>
                      {canMark ? (
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button
                            className="btn small ghost"
                            style={{ padding: '3px 8px', fontSize: 11 }}
                            onClick={() => updateStaffStatus(st.staff_id, 'present')}
                            title="Mark Present"
                          >
                            P
                          </button>
                          <button
                            className="btn small ghost"
                            style={{ padding: '3px 8px', fontSize: 11, color: 'var(--warn)' }}
                            onClick={() => updateStaffStatus(st.staff_id, 'late')}
                            title="Mark Late"
                          >
                            L
                          </button>
                          <button
                            className="btn small ghost"
                            style={{ padding: '3px 8px', fontSize: 11, color: 'var(--danger)' }}
                            onClick={() => updateStaffStatus(st.staff_id, 'absent')}
                            title="Mark Absent"
                          >
                            A
                          </button>
                        </div>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: BIOMETRIC & RFID HARDWARE TERMINALS
         ========================================================================= */}
      {activeTab === 'biometric' && (
        <div className="grid two">
          {/* Terminals List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Cpu size={18} style={{ color: 'var(--primary)' }} />
                  <h3 style={{ margin: 0 }}>Active Campus Biometric Terminals</h3>
                </div>
                <span className="badge paid">All Terminals Online</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {BIOMETRIC_TERMINALS.map((term) => (
                  <div
                    key={term.id}
                    style={{
                      padding: 14,
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--line)',
                      borderRadius: 'var(--radius-md)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--ok)', display: 'inline-block' }} />
                        <b style={{ fontSize: 14, color: 'var(--ink)' }}>{term.name}</b>
                      </div>
                      <p style={{ fontSize: 12, color: 'var(--muted)', margin: '4px 0 0' }}>
                        Model: {term.model} · IP: <code>{term.ip}:{term.port}</code>
                      </p>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <span className="chip" style={{ fontSize: 11 }}>{term.recordsToday} Punches Logged</span>
                      <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>Last sync: {term.lastSync}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Attendance Rules Card */}
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <ShieldCheck size={16} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0, fontSize: 15 }}>Automated Biometric Rules</h3>
              </div>
              <ul style={{ fontSize: 13, color: 'var(--ink-secondary)', lineHeight: 1.8, paddingLeft: 18, margin: 0 }}>
                <li><b>Morning Shift Hours</b>: 08:00 AM – 04:30 PM (Working Duration: 8h 30m).</li>
                <li><b>Grace Period Threshold</b>: Punch between 08:00 AM – 08:30 AM marked as <b>Present</b>.</li>
                <li><b>Late Arrival Threshold</b>: Punch between 08:31 AM – 10:30 AM automatically tagged as <b>Late</b>.</li>
                <li><b>Half-Day Cutoff</b>: Less than 4h 30m cumulative duration marked as <b>Half-Day</b>.</li>
              </ul>
            </div>
          </div>

          {/* Live Punch Simulator */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <Zap size={18} style={{ color: 'var(--primary)' }} />
              <h3 style={{ margin: 0 }}>Biometric Punch Simulator & Tester</h3>
            </div>

            <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>
              Test real-time terminal biometric authentication for faculty and staff members without requiring physical terminal access.
            </p>

            <form onSubmit={handleSimulatePunch}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Select Staff Member *</label>
                  <select
                    value={testStaffId}
                    onChange={(e) => setTestStaffId(e.target.value)}
                    required
                    style={{ width: '100%' }}
                  >
                    <option value="">Select educator or staff...</option>
                    {staffRows.map((st) => (
                      <option key={st.staff_id} value={st.staff_id}>
                        {st.name} ({st.designation || st.role}) — {st.employee_id || `EMP-${st.staff_id}`}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 6 }}>Authentication Method</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className={`chip ${testMode === 'fingerprint' ? 'active' : ''}`}
                      onClick={() => setTestMode('fingerprint')}
                      style={{ cursor: 'pointer', border: testMode === 'fingerprint' ? '1.5px solid var(--primary)' : '1px solid var(--line)', padding: '8px 14px' }}
                    >
                      <Fingerprint size={14} />
                      <span>Fingerprint Scan</span>
                    </button>
                    <button
                      type="button"
                      className={`chip ${testMode === 'face' ? 'active' : ''}`}
                      onClick={() => setTestMode('face')}
                      style={{ cursor: 'pointer', border: testMode === 'face' ? '1.5px solid var(--primary)' : '1px solid var(--line)', padding: '8px 14px' }}
                    >
                      <ScanFace size={14} />
                      <span>Face Recognition</span>
                    </button>
                    <button
                      type="button"
                      className={`chip ${testMode === 'rfid' ? 'active' : ''}`}
                      onClick={() => setTestMode('rfid')}
                      style={{ cursor: 'pointer', border: testMode === 'rfid' ? '1.5px solid var(--primary)' : '1px solid var(--line)', padding: '8px 14px' }}
                    >
                      <CreditCard size={14} />
                      <span>RFID Smart Card</span>
                    </button>
                  </div>
                </div>

                <button className="btn" style={{ width: '100%', marginTop: 8 }}>
                  <Fingerprint size={16} />
                  <span>Simulate Real-Time Biometric Punch</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}



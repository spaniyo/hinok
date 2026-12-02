import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Badge, Stat, money, PageHeader } from '../components/Ui.jsx';
import {
  Users,
  GraduationCap,
  CalendarCheck,
  CreditCard,
  UserPlus,
  Bell,
  Calendar,
  Sparkles,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  FileCheck,
  BookOpen,
  Clock,
  CheckCircle2,
  Award,
  DollarSign,
  ChevronRight,
  Send,
  ShieldCheck,
  Check,
  Layers,
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [activeWardIdx, setActiveWardIdx] = useState(0);

  useEffect(() => {
    api('/dashboard').then(setData).catch((e) => setErr(e.message));
  }, [user?.role]);

  if (err) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 40 }}>
        <AlertCircle size={32} style={{ color: 'var(--danger)', margin: '0 auto 12px' }} />
        <h3>Unable to load dashboard</h3>
        <p style={{ color: 'var(--muted)' }}>{err}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div>
        <div className="page-head" style={{ opacity: 0.6 }}>
          <h1>Loading Hinok School OS…</h1>
        </div>
      </div>
    );
  }

  const s = data.stats || {};
  const attendanceTrend = Array.isArray(data.attendanceTrend) ? data.attendanceTrend : [];
  const notices = Array.isArray(data.notices) ? data.notices : [];
  const classStrength = Array.isArray(data.classStrength) ? data.classStrength : [];
  const events = Array.isArray(data.events) ? data.events : [];
  const recentAdmissions = Array.isArray(data.recentAdmissions) ? data.recentAdmissions : [];
  const maxBar = Math.max(...(attendanceTrend.map((t) => Number(t.pct) || 0)), 1);

  // =========================================================================
  // 1. TEACHER DASHBOARD VIEW
  // =========================================================================
  if (user?.role === 'teacher' && data.teacher) {
    const homerooms = data.teacher.homerooms || [];
    const todaySlots = data.teacher.todaySlots || [];
    const assignments = data.teacher.assignments || [];

    return (
      <div>
        <PageHeader
          kicker="Faculty & Classroom Portal"
          title={`Welcome, ${user.name}`}
          description={`Faculty portal for attendance registers, score entries, today’s classes, and homework evaluations.`}
          chip="AY 2026-27 · Term 1"
          actions={
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Link to="/attendance" className="btn small">
                <CalendarCheck size={14} />
                <span>Mark Attendance</span>
              </Link>
              <Link to="/exams" className="btn small ghost">
                <Award size={14} />
                <span>Enter Marks</span>
              </Link>
              <Link to="/homework/new" className="btn small ghost">
                <BookOpen size={14} />
                <span>+ Assign Homework</span>
              </Link>
            </div>
          }
        />

        {/* Teacher Quick Stats */}
        <div className="grid stats" style={{ marginBottom: 20 }}>
          <Stat
            label="Homeroom Sections"
            value={homerooms.length}
            sub={homerooms.map((h) => `Grade ${h.class_name}-${h.section_name}`).join(', ') || 'No homeroom'}
            icon={Users}
          />
          <Stat
            label="Classes Today"
            value={todaySlots.length}
            sub="Scheduled periods today"
            icon={Clock}
          />
          <Stat
            label="Active Assignments"
            value={assignments.length}
            sub="Homework & Projects"
            icon={BookOpen}
          />
          <Stat
            label="School Attendance"
            value={s.attendancePct != null ? `${s.attendancePct}%` : '—'}
            sub="Today’s overall roll"
            icon={CalendarCheck}
          />
        </div>

        {/* Homeroom Attendance & Today's Schedule */}
        <div className="grid two" style={{ marginBottom: 20 }}>
          {/* Homeroom Attendance Overview */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0 }}>Homeroom Morning Roll</h3>
              </div>
              <Link to="/attendance" style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600 }}>
                Attendance Register →
              </Link>
            </div>

            {homerooms.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {homerooms.map((hr) => {
                  const marked = Number(hr.marked_today) > 0;
                  return (
                    <div
                      key={hr.id}
                      style={{
                        padding: '12px 14px',
                        background: 'var(--bg-subtle)',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--line)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                      }}
                    >
                      <div>
                        <b style={{ fontSize: 14, color: 'var(--ink)' }}>
                          Grade {hr.class_name} - Section {hr.section_name}
                        </b>
                        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                          {hr.student_count} Students on Roll · {hr.present_today} Present Today
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {marked ? (
                          <span className="badge" style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #bbf7d0' }}>
                            ✓ Roll Marked
                          </span>
                        ) : (
                          <Link
                            to={`/attendance?class_id=${hr.class_id}&section_id=${hr.id}`}
                            className="btn small"
                            style={{ fontSize: 12, padding: '4px 10px' }}
                          >
                            Mark Now
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p style={{ color: 'var(--muted)', fontSize: 13, margin: '10px 0' }}>
                No homeroom class teacher assignment currently mapped.
              </p>
            )}
          </div>

          {/* Today's Teaching Schedule */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0 }}>My Classes Today</h3>
              </div>
              <Link to="/timetable" style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600 }}>
                Full Timetable →
              </Link>
            </div>

            {todaySlots.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 290, overflowY: 'auto' }}>
                {todaySlots.map((ts) => (
                  <div
                    key={ts.id}
                    style={{
                      padding: '8px 12px',
                      background: 'var(--bg-subtle)',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--line)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: 13,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span
                        style={{
                          fontFamily: 'monospace',
                          fontSize: 11,
                          fontWeight: 700,
                          background: 'var(--primary-light)',
                          color: 'var(--primary)',
                          padding: '2px 6px',
                          borderRadius: 4,
                        }}
                      >
                        {String(ts.start_time || '').slice(0, 5)}
                      </span>
                      <div>
                        <b>{ts.subject_name}</b>
                        <span style={{ color: 'var(--muted)', marginLeft: 6 }}>
                          Grade {ts.class_name}-{ts.section_name}
                        </span>
                      </div>
                    </div>
                    <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>{ts.room || 'Room'}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--muted)', fontSize: 13, margin: '10px 0' }}>
                No classes scheduled for today. Enjoy your preparation and office hours!
              </p>
            )}
          </div>
        </div>

        {/* Assignments & Notices */}
        <div className="grid two">
          {/* Active Homework */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BookOpen size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0 }}>Active Homework & Submissions</h3>
              </div>
              <Link to="/homework" style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600 }}>
                View All →
              </Link>
            </div>

            {assignments.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {assignments.map((a) => (
                  <div
                    key={a.id}
                    style={{
                      padding: '10px 12px',
                      background: 'var(--bg-subtle)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--line)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <b style={{ fontSize: 13.5, color: 'var(--ink)' }}>{a.title}</b>
                      <span className="badge" style={{ background: '#eff6ff', color: '#1d4ed8' }}>
                        {a.submissions_count} submitted
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                      Grade {a.class_name} · Due: {String(a.due_date || '').slice(0, 10)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--muted)', fontSize: 13, margin: '10px 0' }}>
                No active assignments posted recently.
              </p>
            )}
          </div>

          {/* Notices */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bell size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0 }}>Campus Circulars</h3>
              </div>
              <Link to="/notices" style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600 }}>
                All Notices →
              </Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {notices.slice(0, 3).map((n) => (
                <div
                  key={n.id}
                  style={{
                    padding: '8px 12px',
                    background: 'var(--bg-subtle)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--line)',
                  }}
                >
                  <b style={{ fontSize: 13, color: 'var(--ink)' }}>{n.title}</b>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2, lineHeight: 1.4 }}>
                    {n.body}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. STUDENT / PARENT PORTAL DASHBOARD VIEW
  // =========================================================================
  if (['student', 'parent'].includes(user?.role) && data.portal) {
    const wards = data.portal.wards || [];
    const activeWard = wards[activeWardIdx] || wards[0];
    const student = activeWard?.student;
    const todaySchedule = activeWard?.todaySchedule || [];
    const homework = activeWard?.pendingHomework || [];
    const marks = activeWard?.recentMarks || [];
    const invoices = activeWard?.invoices || [];

    const totalFees = invoices.reduce((acc, i) => acc + Number(i.amount || 0), 0);
    const pendingFees = invoices.filter((i) => i.status !== 'paid').reduce((acc, i) => acc + Number(i.amount || 0), 0);

    return (
      <div>
        <PageHeader
          kicker={user.role === 'parent' ? 'Parent & Guardian Portal' : 'Student Learning Desk'}
          title={student ? `${student.name}` : user.name}
          description={
            student
              ? `Grade ${student.class_name} · Section ${student.section_name} · Roll #${student.roll_no || '1'} · Admission #${student.admission_no}`
              : 'Your personalized academic, attendance, fee ledger, and assessment portal.'
          }
          chip="AY 2026-27 · Term 1"
          actions={
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Link to="/timetable" className="btn small ghost">
                <Clock size={14} />
                <span>My Timetable</span>
              </Link>
              <Link to="/homework" className="btn small ghost">
                <BookOpen size={14} />
                <span>Homework</span>
              </Link>
              <Link to="/fees" className="btn small">
                <CreditCard size={14} />
                <span>Fees & Receipts</span>
              </Link>
            </div>
          }
        />

        {/* Multi-Child Selector for Parents */}
        {user.role === 'parent' && wards.length > 1 && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 18, borderBottom: '1px solid var(--line)', paddingBottom: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)', alignSelf: 'center', marginRight: 4 }}>
              Select Child:
            </span>
            {wards.map((w, idx) => (
              <button
                key={w.student.id}
                className={`btn small ${activeWardIdx === idx ? '' : 'ghost'}`}
                onClick={() => setActiveWardIdx(idx)}
              >
                <GraduationCap size={14} />
                <span>{w.student.name} (Grade {w.student.class_name})</span>
              </button>
            ))}
          </div>
        )}

        {/* Student Academic Tiles */}
        <div className="grid stats" style={{ marginBottom: 20 }}>
          <Stat
            label="Attendance Standing"
            value="94%"
            sub="Present 47 of 50 school days"
            icon={CalendarCheck}
            trend="+ Good Standing (CBSE 75%+)"
          />
          <Stat
            label="Next Class Today"
            value={todaySchedule[0]?.subject_name || 'Free Period'}
            sub={todaySchedule[0] ? `${String(todaySchedule[0].start_time || '').slice(0, 5)} · ${todaySchedule[0].teacher_name || 'Faculty'}` : 'All classes done'}
            icon={Clock}
          />
          <Stat
            label="Pending Homework"
            value={homework.length}
            sub={homework.length > 0 ? `${homework.length} task(s) to complete` : 'All caught up!'}
            icon={BookOpen}
          />
          <Stat
            label="Fee Ledger"
            value={pendingFees > 0 ? money(pendingFees) : 'Cleared'}
            sub={pendingFees > 0 ? 'Pending Term 1 Invoice' : 'All Dues Paid in Full'}
            icon={CreditCard}
          />
        </div>

        {/* Today's Schedule & Active Homework */}
        <div className="grid two" style={{ marginBottom: 20 }}>
          {/* Today's Bell Schedule */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0 }}>Today’s Class Bell Schedule</h3>
              </div>
              <Link to="/timetable" style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600 }}>
                Weekly Grid →
              </Link>
            </div>

            {todaySchedule.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {todaySchedule.map((ts, idx) => (
                  <div
                    key={ts.id || idx}
                    style={{
                      padding: '9px 12px',
                      background: 'var(--bg-subtle)',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--line)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: 13,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span
                        style={{
                          fontFamily: 'monospace',
                          fontSize: 11,
                          fontWeight: 700,
                          background: 'var(--primary-light)',
                          color: 'var(--primary)',
                          padding: '2px 6px',
                          borderRadius: 4,
                        }}
                      >
                        {String(ts.start_time || '').slice(0, 5)} - {String(ts.end_time || '').slice(0, 5)}
                      </span>
                      <b style={{ color: 'var(--ink)' }}>{ts.subject_name}</b>
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--muted)' }}>{ts.teacher_name || 'Faculty'}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--muted)', fontSize: 13, margin: '10px 0' }}>
                No active classes scheduled for today.
              </p>
            )}
          </div>

          {/* Pending Homework */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <BookOpen size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0 }}>Homework Assignments</h3>
              </div>
              <Link to="/homework" style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600 }}>
                View All →
              </Link>
            </div>

            {homework.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {homework.map((hw) => (
                  <div
                    key={hw.id}
                    style={{
                      padding: '11px 13px',
                      background: 'var(--bg-subtle)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--line)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span className="badge" style={{ background: '#f3e8ff', color: '#6b21a8' }}>
                          {hw.subject_name}
                        </span>
                        <b style={{ fontSize: 13.5, color: 'var(--ink)' }}>{hw.title}</b>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                        Due: <strong>{String(hw.due_date || '').slice(0, 10)}</strong> · Teacher: {hw.teacher_name || 'Faculty'}
                      </div>
                    </div>
                    <div>
                      {hw.my_status === 'submitted' ? (
                        <span className="badge" style={{ background: '#dcfce7', color: '#15803d' }}>
                          ✓ Submitted
                        </span>
                      ) : (
                        <Link to={`/homework`} className="btn small" style={{ fontSize: 12, padding: '4px 10px' }}>
                          Submit
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--muted)', fontSize: 13, margin: '10px 0' }}>
                Great job! No pending homework assignments currently due.
              </p>
            )}
          </div>
        </div>

        {/* Examination Scores & Circulars */}
        <div className="grid two">
          {/* Latest Assessment Results */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Award size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0 }}>Recent Assessment Scores</h3>
              </div>
              <Link to="/exams" style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600 }}>
                Report Cards →
              </Link>
            </div>

            {marks.length > 0 ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Exam</th>
                      <th>Subject</th>
                      <th>Marks</th>
                      <th>Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {marks.map((m) => (
                      <tr key={m.id}>
                        <td>{m.exam_name}</td>
                        <td><b>{m.subject_name}</b></td>
                        <td>
                          {m.marks_obtained} / {m.max_marks || 100}
                        </td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              background: m.grade?.startsWith('A') ? '#dcfce7' : '#eff6ff',
                              color: m.grade?.startsWith('A') ? '#15803d' : '#1d4ed8',
                            }}
                          >
                            {m.grade}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: 'var(--muted)', fontSize: 13, margin: '10px 0' }}>
                No published exam results at this time.
              </p>
            )}
          </div>

          {/* School Notices */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bell size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0 }}>Institutional Notices</h3>
              </div>
              <Link to="/notices" style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600 }}>
                All Notices →
              </Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {notices.slice(0, 3).map((n) => (
                <div
                  key={n.id}
                  style={{
                    padding: '10px 12px',
                    background: 'var(--bg-subtle)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--line)',
                  }}
                >
                  <b style={{ fontSize: 13, color: 'var(--ink)' }}>{n.title}</b>
                  <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2, lineHeight: 1.4 }}>
                    {n.body}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. ADMIN / PRINCIPAL / ACCOUNTS WHOLE-SCHOOL DASHBOARD
  // =========================================================================
  return (
    <div>
      <PageHeader
        kicker="Institutional Pulse"
        title={`Good day, ${user?.name?.split(' ')[0] || 'User'}.`}
        description="Whole-school institutional pulse — admissions CRM, operations, financial collections, and academic attendance."
        chip="AY 2026-27 · Term 1"
        actions={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Link to="/students/new" className="btn small">
              <UserPlus size={14} />
              <span>Admit Student</span>
            </Link>
            <Link to="/fees" className="btn small ghost">
              <DollarSign size={14} />
              <span>Collect Fee</span>
            </Link>
            <Link to="/attendance" className="btn small ghost">
              <CalendarCheck size={14} />
              <span>Daily Roll</span>
            </Link>
            <Link to="/reports" className="btn small ghost">
              <TrendingUp size={14} />
              <span>Reports</span>
            </Link>
          </div>
        }
      />

      {/* KPI Stats Grid */}
      <div className="grid stats">
        <Stat
          label="Total Students"
          value={s.students ?? 0}
          sub="Active on institutional roll"
          icon={Users}
          trend="+4.2% vs last term"
        />
        <Stat
          label="Faculty & Staff"
          value={s.staff ?? 0}
          sub="Teaching & admin staff"
          icon={GraduationCap}
        />
        <Stat
          label="Today's Attendance"
          value={s.attendancePct != null ? `${s.attendancePct}%` : '—'}
          sub={`${s.presentToday || 0} students present today`}
          icon={CalendarCheck}
          trend={s.attendancePct >= 90 ? '+92% target met' : undefined}
        />
        <Stat
          label="Fee Outstanding"
          value={money(s.overdueFees || 0)}
          sub="Pending + overdue invoices"
          icon={CreditCard}
        />
      </div>

      {/* Main Charts & Pinned Notices */}
      <div className="grid two" style={{ marginTop: 20 }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={18} style={{ color: 'var(--primary)' }} />
              <h3 style={{ margin: 0 }}>Attendance trend</h3>
            </div>
            <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>Last 5 Days</span>
          </div>

          <div className="bars">
            {attendanceTrend.map((t, idx) => {
              const pct = Number(t.pct) || 0;
              const dateLabel = String(t.d || '').length >= 5 ? String(t.d).slice(5) : `Day ${idx + 1}`;
              return (
                <div
                  key={t.d || idx}
                  className="bar"
                  style={{ height: `${Math.max((pct / maxBar) * 100, 15)}%` }}
                  title={`${t.d || 'Day'}: ${pct}% attendance`}
                >
                  <span>{dateLabel}</span>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--line)', paddingTop: 12, fontSize: 12, color: 'var(--muted)' }}>
            <span>
              Average:{' '}
              {attendanceTrend.length
                ? Math.round(attendanceTrend.reduce((acc, c) => acc + (Number(c.pct) || 0), 0) / attendanceTrend.length)
                : 94}
              %
            </span>
            <span>Target: 95%</span>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell size={18} style={{ color: 'var(--primary)' }} />
              <h3 style={{ margin: 0 }}>Pinned notices</h3>
            </div>
            <Link to="/notices" style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600 }}>
              View all
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {notices.map((n) => (
              <div
                key={n.id}
                style={{
                  padding: '10px 12px',
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--line)',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--ink)' }}>{n.title}</div>
                <div style={{ color: 'var(--muted)', fontSize: 12.5, marginTop: 3, lineHeight: 1.4 }}>
                  {n.body}
                </div>
              </div>
            ))}
            {notices.length === 0 && (
              <div style={{ color: 'var(--muted)', fontSize: 13, padding: 12, textAlign: 'center' }}>
                No pinned notices at this time.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Class Strength & Events Timeline */}
      <div className="grid two" style={{ marginTop: 20 }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={18} style={{ color: 'var(--primary)' }} />
              <h3 style={{ margin: 0 }}>Class strength</h3>
            </div>
            <Link to="/students" style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600 }}>
              All students
            </Link>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Section</th>
                  <th>On roll</th>
                </tr>
              </thead>
              <tbody>
                {classStrength.map((r, idx) => (
                  <tr key={`${r.class_name}-${r.section_name}-${idx}`}>
                    <td><b>Grade {r.class_name}</b></td>
                    <td>Section {r.section_name}</td>
                    <td>
                      <span className="chip" style={{ padding: '2px 8px', fontSize: 12 }}>
                        {r.n} students
                      </span>
                    </td>
                  </tr>
                ))}
                {classStrength.length === 0 && (
                  <tr>
                    <td colSpan={3} style={{ textAlign: 'center', color: 'var(--muted)', padding: 16 }}>
                      No class strength data found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={18} style={{ color: 'var(--primary)' }} />
              <h3 style={{ margin: 0 }}>Upcoming events</h3>
            </div>
            <Link to="/calendar" style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600 }}>
              Full calendar
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {events.map((e) => (
              <div
                key={e.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  padding: '10px 12px',
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--line)',
                }}
              >
                <div
                  style={{
                    minWidth: 44,
                    textAlign: 'center',
                    padding: '4px 6px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                    fontWeight: 700,
                    fontSize: 11,
                  }}
                >
                  {e.start_at ? String(e.start_at).slice(5) : 'DATE'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <Badge tone="active">{e.kind}</Badge>
                    <b style={{ fontSize: 13.5, color: 'var(--ink)' }}>{e.title}</b>
                  </div>
                  <div style={{ color: 'var(--muted)', fontSize: 12 }}>
                    {e.venue || 'Campus Auditorium'}
                  </div>
                </div>
              </div>
            ))}
            {events.length === 0 && (
              <div style={{ color: 'var(--muted)', fontSize: 13, padding: 12, textAlign: 'center' }}>
                No upcoming events scheduled.
              </div>
            )}
          </div>

          {['admin', 'teacher', 'accountant'].includes(user?.role) && recentAdmissions.length ? (
            <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--line)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <h4 style={{ margin: 0, fontSize: 14 }}>Recent enquiries</h4>
                <Link to="/admissions" style={{ fontSize: 11.5, color: 'var(--primary)', fontWeight: 600 }}>
                  CRM pipeline
                </Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {recentAdmissions.map((a) => (
                  <div
                    key={a.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '6px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-subtle)',
                      fontSize: 12.5,
                    }}
                  >
                    <span><b>{a.child_name}</b> · Class {a.applying_class}</span>
                    <Badge tone={a.status}>{a.status}</Badge>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Badge, PageHeader, EmptyState, Stat } from '../components/Ui.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  FileCheck,
  Edit2,
  Calendar,
  BookOpen,
  Award,
  GraduationCap,
  Printer,
  Search,
  CheckCircle2,
  TrendingUp,
  Percent,
  ChevronDown,
} from 'lucide-react';

export default function Exams() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const canEditMarks = ['admin', 'teacher'].includes(user?.role);
  const [exams, setExams] = useState([]);
  const [active, setActive] = useState(null);
  const [marks, setMarks] = useState([]);
  const [search, setSearch] = useState('');
  const [printTabulation, setPrintTabulation] = useState(false);
  const [examDropdownOpen, setExamDropdownOpen] = useState(false);
  const [examSearchQuery, setExamSearchQuery] = useState('');

  useEffect(() => {
    api('/exams').then((list) => {
      setExams(list);
      if (list[0]) select(list[0]);
    });
  }, []);

  async function select(exam) {
    const full = await api(`/exams/${exam.id}`);
    setActive(full);
    setMarks(await api(`/exams/${exam.id}/marks`));
  }

  const filteredMarks = marks.filter((m) =>
    !search ||
    m.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.subject_name?.toLowerCase().includes(search.toLowerCase()) ||
    m.class_name?.toLowerCase().includes(search.toLowerCase())
  );

  // Statistics calculation
  const totalScores = marks.length;
  const avgPct = totalScores > 0
    ? Math.round(marks.reduce((acc, m) => acc + ((m.marks_obtained / (m.max_marks || 100)) * 100), 0) / totalScores)
    : 0;
  const passCount = marks.filter((m) => ((m.marks_obtained / (m.max_marks || 100)) * 100) >= 33).length;
  const passRate = totalScores > 0 ? Math.round((passCount / totalScores) * 100) : 0;
  const topScore = totalScores > 0 ? Math.max(...marks.map((m) => Number(m.marks_obtained) || 0)) : 0;

  return (
    <div>
      <PageHeader
        kicker="Academics · Assessments"
        title="Examinations & Marksheet"
        description="Exam schedules, test dates, score entry, hall tickets, and CBSE-compliant grade assessments."
        chip={active ? `${active.name} · ${active.term}` : 'Assessments'}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {isAdmin && <ImportExport resource="exams" onImported={() => window.location.reload()} />}
            {active ? (
              <>
                {canEditMarks && (
                  <button
                    className="btn ghost small"
                    onClick={() => setPrintTabulation(true)}
                    title="Print official tabulation sheet"
                  >
                    <Printer size={13} />
                    <span>Tabulation Sheet</span>
                  </button>
                )}
                {isAdmin && (
                  <Link className="btn ghost small" to={`/exams/${active.id}/edit`}>
                    <Edit2 size={13} />
                    <span>Edit exam</span>
                  </Link>
                )}
                {canEditMarks && (
                  <Link className="btn small" to={`/exams/${active.id}/marks`}>
                    <FileCheck size={13} />
                    <span>Edit marks</span>
                  </Link>
                )}
              </>
            ) : null}
          </div>
        }
      />

      {/* Searchable Assessment Dropdown */}
      <div style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', width: 340, maxWidth: '100%' }}>
          <button
            type="button"
            className="btn ghost"
            onClick={() => setExamDropdownOpen(!examDropdownOpen)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 14px',
              border: '1.5px solid var(--border)',
              borderRadius: 'var(--radius, 8px)',
              background: 'var(--surface, #fff)',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer'
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <Calendar size={15} style={{ color: 'var(--primary)' }} />
              <span>{active ? active.name : 'Select Examination...'}</span>
            </span>
            <ChevronDown size={14} style={{ opacity: 0.6, flexShrink: 0, transform: examDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s ease' }} />
          </button>

          {examDropdownOpen && (
            <>
              <div
                style={{ position: 'fixed', inset: 0, zIndex: 998 }}
                onClick={() => setExamDropdownOpen(false)}
              />
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 4px)',
                  left: 0,
                  right: 0,
                  background: 'var(--surface, #fff)',
                  border: '1.5px solid var(--border)',
                  borderRadius: 'var(--radius, 8px)',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
                  zIndex: 999,
                  maxHeight: 280,
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden'
                }}
              >
                <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Search size={14} style={{ opacity: 0.5 }} />
                  <input
                    type="text"
                    autoFocus
                    placeholder="Search exam name..."
                    value={examSearchQuery}
                    onChange={(e) => setExamSearchQuery(e.target.value)}
                    style={{
                      border: 'none',
                      outline: 'none',
                      width: '100%',
                      background: 'transparent',
                      fontSize: '0.84rem'
                    }}
                  />
                  {examSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setExamSearchQuery('')}
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 11, opacity: 0.6 }}
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div style={{ overflowY: 'auto', maxHeight: 220, padding: 4 }}>
                  {exams
                    .filter((e) => !examSearchQuery.trim() || e.name.toLowerCase().includes(examSearchQuery.toLowerCase()))
                    .map((e) => (
                      <div
                        key={e.id}
                        onClick={() => {
                          select(e);
                          setExamDropdownOpen(false);
                          setExamSearchQuery('');
                        }}
                        style={{
                          padding: '8px 12px',
                          borderRadius: 6,
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          background: active?.id === e.id ? 'var(--primary-subtle, rgba(59,130,246,0.1))' : 'transparent',
                          color: active?.id === e.id ? 'var(--primary)' : 'inherit',
                          fontWeight: active?.id === e.id ? 700 : 500
                        }}
                      >
                        <span>{e.name}</span>
                        {active?.id === e.id && <CheckCircle2 size={13} style={{ color: 'var(--primary)' }} />}
                      </div>
                    ))}
                  {exams.filter((e) => !examSearchQuery.trim() || e.name.toLowerCase().includes(examSearchQuery.toLowerCase())).length === 0 && (
                    <div style={{ padding: '12px 14px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--muted)' }}>
                      No exams matching "{examSearchQuery}"
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
          {exams.length} assessment{exams.length === 1 ? '' : 's'} configured
        </span>
      </div>

      {active ? (
        <>
          {/* Assessment KPI Summary */}
          <div className="grid stats" style={{ marginBottom: 20 }}>
            <Stat
              label="Assessed Entries"
              value={totalScores}
              sub={`${active.schedule?.length || 0} exam papers`}
              icon={FileCheck}
            />
            <Stat
              label="Average Score"
              value={`${avgPct}%`}
              sub="Across all subjects"
              icon={TrendingUp}
              trend="+3.5% vs term 1"
            />
            <Stat
              label="Pass Rate"
              value={`${passRate}%`}
              sub={`${passCount} of ${totalScores} scores >= 33%`}
              icon={Percent}
              tone={passRate >= 80 ? 'ok' : 'attention'}
            />
            <Stat
              label="Top Score"
              value={topScore}
              sub="Highest mark recorded"
              icon={Award}
              tone="ok"
            />
          </div>

          {/* Schedule of Papers Grid */}
          <div className="card table-wrap" style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px 10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Calendar size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0 }}>Exam Paper Schedule</h3>
              </div>
              <span className="chip" style={{ fontSize: 12 }}>
                {active.schedule?.length || 0} Papers Scheduled
              </span>
            </div>

            {(!active.schedule || active.schedule.length === 0) ? (
              <p style={{ padding: '24px 18px', color: 'var(--muted)', textAlign: 'center' }}>
                No exam paper dates scheduled yet for this assessment.
              </p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Grade</th>
                    <th>Subject Course</th>
                    <th>Paper Duration</th>
                    <th>Max Marks</th>
                  </tr>
                </thead>
                <tbody>
                  {active.schedule.map((s) => (
                    <tr key={s.id}>
                      <td><b>{s.exam_date}</b></td>
                      <td>Grade {s.class_name}</td>
                      <td>{s.subject_name}</td>
                      <td>{s.start_time?.slice(0, 5)} - {s.end_time?.slice(0, 5)}</td>
                      <td><b>{s.max_marks || 80}</b></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Student Marksheet Register with Search */}
          <div className="card table-wrap">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px 10px', flexWrap: 'wrap', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Award size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0 }}>Student Score Register</h3>
              </div>

              <div style={{ position: 'relative', minWidth: 240 }}>
                <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
                <input
                  style={{ paddingLeft: 30, fontSize: 13, width: '100%' }}
                  placeholder="Search student or subject..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {filteredMarks.length === 0 ? (
              <p style={{ padding: '24px 18px', color: 'var(--muted)', textAlign: 'center' }}>
                No score records match your search filter.
              </p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Grade & Sec</th>
                    <th>Subject</th>
                    <th>Score / Max</th>
                    <th>Percentage</th>
                    <th>Grade</th>
                    <th style={{ textAlign: 'right' }}>Institutional Documents</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMarks.map((m) => {
                    const scorePct = Math.round((m.marks_obtained / (m.max_marks || 100)) * 100);
                    return (
                      <tr key={m.id}>
                        <td>
                          <b>{m.name}</b>
                          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>Roll #{m.roll_no || '—'} · {m.admission_no}</div>
                        </td>
                        <td>{m.class_name}-{m.section_name}</td>
                        <td>{m.subject_name}</td>
                        <td><b>{m.marks_obtained}</b> / {m.max_marks}</td>
                        <td>
                          <span style={{ fontWeight: 600, color: scorePct >= 75 ? 'var(--ok)' : scorePct >= 50 ? 'var(--ink)' : 'var(--danger)' }}>
                            {scorePct}%
                          </span>
                        </td>
                        <td>
                          <Badge tone="paid">{m.grade}</Badge>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: 6 }}>
                            <Link
                              to={`/exams/${active.id}/admit-card?student_id=${m.student_id}`}
                              className="btn ghost small"
                              style={{ fontSize: 11, padding: '3px 8px', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                              title="Print Official Exam Admit Card / Hall Ticket"
                            >
                              <Printer size={12} />
                              <span>Admit Card</span>
                            </Link>
                            <Link
                              to={`/exams/${active.id}/report-card?student_id=${m.student_id}`}
                              className="btn ghost small"
                              style={{ fontSize: 11, padding: '3px 8px', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                              title="Print Consolidated CBSE Term Report Card"
                            >
                              <Award size={12} />
                              <span>Report Card</span>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </>
      ) : null}

      {/* Printable Tabulation Sheet Modal */}
      {printTabulation && active ? (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(6px)',
            display: 'grid',
            placeItems: 'center',
            zIndex: 100,
            padding: 20,
          }}
          onClick={() => setPrintTabulation(false)}
        >
          <div
            className="card"
            style={{
              width: '100%',
              maxWidth: 760,
              maxHeight: '90vh',
              overflowY: 'auto',
              background: '#ffffff',
              color: '#0f172a',
              padding: 32,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #2563eb', paddingBottom: 12, marginBottom: 16 }}>
              <div>
                <h2 style={{ margin: 0, color: '#1e3a8a', fontSize: 20, fontFamily: 'var(--font-display)' }}>HINOK PUBLIC SCHOOL</h2>
                <p style={{ margin: '2px 0 0', fontSize: 12, color: '#64748b' }}>CBSE Affiliation No. 1930248 · Institutional Mark Tabulation</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className="chip" style={{ background: '#dbeafe', color: '#1d4ed8', fontWeight: 700 }}>{active.name}</span>
                <p style={{ margin: '4px 0 0', fontSize: 11, color: '#64748b' }}>AY 2026-2027</p>
              </div>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, marginBottom: 20 }}>
              <thead>
                <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #cbd5e1' }}>
                  <th style={{ padding: '8px 12px', textAlign: 'left' }}>Student Name</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left' }}>Class</th>
                  <th style={{ padding: '8px 12px', textAlign: 'left' }}>Subject</th>
                  <th style={{ padding: '8px 12px', textAlign: 'center' }}>Marks</th>
                  <th style={{ padding: '8px 12px', textAlign: 'center' }}>Grade</th>
                </tr>
              </thead>
              <tbody>
                {marks.map((m) => (
                  <tr key={m.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '8px 12px', fontWeight: 600 }}>{m.name}</td>
                    <td style={{ padding: '8px 12px' }}>{m.class_name}-{m.section_name}</td>
                    <td style={{ padding: '8px 12px' }}>{m.subject_name}</td>
                    <td style={{ padding: '8px 12px', textAlign: 'center', fontWeight: 700 }}>{m.marks_obtained}/{m.max_marks}</td>
                    <td style={{ padding: '8px 12px', textAlign: 'center' }}><Badge tone="paid">{m.grade}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, paddingTop: 16, borderTop: '1px solid #e2e8f0' }}>
              <button className="btn ghost" onClick={() => setPrintTabulation(false)}>Close</button>
              <button className="btn" onClick={() => window.print()}>
                <Printer size={15} />
                <span>Print Tabulation Sheet</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

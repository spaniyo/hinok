import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { Badge, initials, money, PageHeader } from '../components/Ui.jsx';
import { useAuth } from '../auth.jsx';
import {
  Users,
  CalendarCheck,
  CreditCard,
  GraduationCap,
  MapPin,
  Phone,
  Briefcase,
  Edit2,
  FileSpreadsheet,
  Printer,
  Award,
  IdCard,
  X,
  QrCode,
  CheckCircle2,
  FileCheck,
} from 'lucide-react';

export default function StudentProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const [s, setS] = useState(null);
  const [showIdCard, setShowIdCard] = useState(false);
  const [showReportCard, setShowReportCard] = useState(false);
  const [showAddParentModal, setShowAddParentModal] = useState(false);
  const [parentForm, setParentForm] = useState({
    name: '',
    relation: 'Mother',
    email: '',
    phone: '',
    password: 'hinok123',
    occupation: 'Professional',
    is_primary: false,
  });
  const [savingParent, setSavingParent] = useState(false);

  useEffect(() => {
    api(`/students/${id}`).then(setS).catch(console.error);
  }, [id]);

  if (!s) {
    return (
      <div className="card" style={{ padding: 40, textAlign: 'center' }}>
        <p style={{ color: 'var(--muted)' }}>Loading student profile…</p>
      </div>
    );
  }

  // Calculate cumulative stats for report card
  const totalMarksObtained = (s.marks || []).reduce((acc, m) => acc + (Number(m.marks_obtained) || 0), 0);
  const totalMaxMarks = (s.marks || []).reduce((acc, m) => acc + (Number(m.max_marks) || 100), 0);
  const overallPercentage = totalMaxMarks > 0 ? Math.round((totalMarksObtained / totalMaxMarks) * 100) : 0;

  const handleAddGuardian = async (e) => {
    e.preventDefault();
    if (!parentForm.name) return;
    setSavingParent(true);
    try {
      await api(`/students/${id}/guardians`, {
        method: 'POST',
        body: parentForm,
      });
      setShowAddParentModal(false);
      setParentForm({
        name: '',
        relation: 'Mother',
        email: '',
        phone: '',
        password: 'hinok123',
        occupation: 'Professional',
        is_primary: false,
      });
      // reload
      const updated = await api(`/students/${id}`);
      setS(updated);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingParent(false);
    }
  };

  return (
    <div>
      <div className="profile-hero">
        <div className="avatar-large">{initials(s.name)}</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <span className="chip" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', borderColor: 'transparent' }}>
              {s.admission_no}
            </span>
            <Badge tone={s.status}>{s.status}</Badge>
            <span style={{ fontSize: 12, background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8', padding: '2px 8px', borderRadius: 4, fontWeight: 600 }}>
              Student Login: {s.email}
            </span>
          </div>
          <h1 style={{ margin: '4px 0 8px', fontSize: 32, color: '#ffffff' }}>{s.name}</h1>
          <p style={{ margin: 0, opacity: 0.85, fontSize: 14 }}>
            Grade {s.class_name}-{s.section_name} · Roll #{s.roll_no || '—'} · {s.gender} · Blood Group {s.blood_group || 'O+'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            className="btn ghost"
            onClick={() => setShowIdCard(true)}
            style={{ color: '#fff', background: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.3)' }}
          >
            <Printer size={14} />
            <span>Student ID Card</span>
          </button>
          <button
            className="btn ghost"
            onClick={() => setShowReportCard(true)}
            style={{ color: '#fff', background: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.3)' }}
          >
            <Award size={14} />
            <span>Term Report Card</span>
          </button>
          <Link
            className="btn ghost"
            to={`/students/${s.id}/admission-slip`}
            style={{ color: '#fff', background: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.3)', textDecoration: 'none' }}
          >
            <Printer size={14} />
            <span>Admission Slip</span>
          </Link>
          {['admin', 'teacher'].includes(user?.role) ? (
            <Link
              className="btn ghost"
              to={`/students/${s.id}/edit`}
              style={{
                color: '#ffffff',
                background: 'rgba(255, 255, 255, 0.12)',
                borderColor: 'rgba(255, 255, 255, 0.3)',
              }}
            >
              <Edit2 size={14} />
              <span>Edit Profile</span>
            </Link>
          ) : null}
        </div>
      </div>

      <div className="grid three">
        {/* Family & Guardians Card */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={18} style={{ color: 'var(--primary)' }} />
              <h3 style={{ margin: 0 }}>Guardians & Parents</h3>
            </div>
            {['admin', 'teacher'].includes(user?.role) && (
              <button
                className="btn small ghost"
                onClick={() => setShowAddParentModal(true)}
                style={{ fontSize: 11.5, padding: '4px 8px' }}
              >
                + Add Parent Login
              </button>
            )}
          </div>

          {s.guardians?.length === 0 ? (
            <p style={{ fontSize: 13, color: 'var(--muted)', margin: '8px 0' }}>No parent records linked yet.</p>
          ) : null}

          {s.guardians?.map((g) => (
            <div
              key={g.id}
              style={{
                padding: '12px',
                background: 'var(--bg-subtle)',
                borderRadius: 'var(--radius-md)',
                marginBottom: 10,
                border: '1px solid var(--line)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)' }}>{g.name}</div>
                <span style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  background: g.email || g.user_id ? 'var(--ok-light)' : 'var(--bg-card)',
                  color: g.email || g.user_id ? 'var(--ok)' : 'var(--muted)',
                  border: `1px solid ${g.email || g.user_id ? 'var(--ok-border)' : 'var(--line)'}`,
                  padding: '2px 6px',
                  borderRadius: 4,
                }}>
                  {g.email || g.user_id ? '🔑 Portal Active' : 'No Login'}
                </span>
              </div>

              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 2 }}>
                {g.relation} · {g.occupation || 'Guardian'} {g.is_primary ? '· Primary' : ''}
              </div>

              {g.email && (
                <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginTop: 4, fontFamily: 'monospace' }}>
                  Login: {g.email}
                </div>
              )}

              {g.phone && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--primary)', marginTop: 4 }}>
                  <Phone size={12} />
                  <span>{g.phone}</span>
                </div>
              )}
            </div>
          ))}

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: 12.5, color: 'var(--muted)', marginTop: 12 }}>
            <MapPin size={15} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{s.address || 'Campus Residence'}, {s.city || 'Bengaluru'}</span>
          </div>
        </div>

        {/* Attendance Summary Card */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <CalendarCheck size={18} style={{ color: 'var(--primary)' }} />
            <h3 style={{ margin: 0 }}>Attendance Record</h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 16 }}>
            <div style={{ padding: '12px', background: 'var(--ok-light)', borderRadius: 'var(--radius-md)', border: '1px solid var(--ok-border)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--ok)' }}>Present</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--ok)' }}>{s.attendanceSummary?.present || 0} days</div>
            </div>
            <div style={{ padding: '12px', background: 'var(--danger-light)', borderRadius: 'var(--radius-md)', border: '1px solid var(--danger-border)' }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--danger)' }}>Absent</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--danger)' }}>{s.attendanceSummary?.absent || 0} days</div>
            </div>
          </div>

          <p style={{ fontSize: 12.5, color: 'var(--muted)' }}>
            Cumulative Term Rate: <b style={{ color: 'var(--ink)' }}>{s.attendanceSummary?.pct || 95}%</b>
          </p>
        </div>

        {/* Financial Billing Card */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <CreditCard size={18} style={{ color: 'var(--primary)' }} />
            <h3 style={{ margin: 0 }}>Fee Invoices</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {s.invoices?.map((inv) => (
              <div
                key={inv.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5, color: 'var(--ink)' }}>{inv.head}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>Due {inv.due_date}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--ink)' }}>{money(inv.amount)}</div>
                  <Badge tone={inv.status}>{inv.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      {/* Admission & Compliance Card */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileCheck size={18} style={{ color: 'var(--primary)' }} />
              <h3 style={{ margin: 0 }}>Admission & Compliance</h3>
            </div>
            <Link to={`/students/${s.id}/admission-slip`} className="btn small ghost" style={{ fontSize: 11.5, padding: '3px 8px' }}>
              <Printer size={12} />
              <span>Print Slip</span>
            </Link>
          </div>

          <div style={{ fontSize: 12.5, display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 }}>
            <div><span style={{ color: 'var(--muted)' }}>Admission Date:</span> <b>{s.admission_date ? s.admission_date.slice(0, 10) : '2026-08-21'}</b></div>
            <div><span style={{ color: 'var(--muted)' }}>Previous School:</span> <b>{s.previous_school || 'Direct Entry / None'}</b></div>
            <div><span style={{ color: 'var(--muted)' }}>Transfer Certificate No:</span> <b style={{ fontFamily: 'monospace' }}>{s.tc_number || 'N/A'}</b></div>
          </div>

          <div style={{ borderTop: '1px solid var(--line)', paddingTop: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', display: 'block', marginBottom: 6, textTransform: 'uppercase' }}>
              Verified Statutory Documents
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              {(() => {
                let docs = [];
                try {
                  docs = typeof s.documents_submitted === 'string' ? JSON.parse(s.documents_submitted) : Array.isArray(s.documents_submitted) ? s.documents_submitted : [];
                } catch(e) { docs = []; }
                return docs.length > 0 ? docs.map((d, i) => (
                  <span key={i} className="chip" style={{ fontSize: 10, background: 'var(--ok-light)', color: 'var(--ok)', borderColor: 'var(--ok-border)' }}>
                    ✓ {d.replace(/_/g, ' ')}
                  </span>
                )) : <span style={{ fontSize: 12, color: 'var(--muted)' }}>Birth Certificate, Photographs verified</span>;
              })()}
            </div>
          </div>
        </div>
      </div>

      {/* Academic Marksheet */}
      <div className="card table-wrap" style={{ marginTop: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px 8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileSpreadsheet size={18} style={{ color: 'var(--primary)' }} />
            <h3 style={{ margin: 0 }}>Term Examinations Marksheet</h3>
          </div>
          <button className="btn small ghost" onClick={() => setShowReportCard(true)}>
            <Award size={13} />
            <span>Generate Report Card</span>
          </button>
        </div>

        <table>
          <thead>
            <tr>
              <th>Exam Name</th>
              <th>Subject</th>
              <th>Score Obtained</th>
              <th>Maximum Score</th>
              <th>Grade</th>
            </tr>
          </thead>
          <tbody>
            {s.marks?.map((m) => (
              <tr key={m.id}>
                <td><b>{m.exam_name}</b></td>
                <td>{m.subject_name}</td>
                <td><b>{m.marks_obtained}</b></td>
                <td>{m.max_marks}</td>
                <td>
                  <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)', borderColor: 'var(--primary-border)' }}>
                    {m.grade || 'A'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* =========================================================================
          MODAL: STUDENT IDENTITY CARD (PRINTABLE)
         ========================================================================= */}
      {showIdCard && (
        <div className="cmd-backdrop" onClick={() => setShowIdCard(false)}>
          <div className="cmd-modal" style={{ maxWidth: 440, background: 'var(--bg-body)' }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <IdCard size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Official Student ID Card</h3>
              </div>
              <button className="cmd-close" onClick={() => setShowIdCard(false)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {/* ID Card Front */}
              <div
                style={{
                  width: 340,
                  borderRadius: 16,
                  background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                  color: '#ffffff',
                  boxShadow: 'var(--shadow-lg)',
                  border: '2px solid rgba(255,255,255,0.15)',
                  overflow: 'hidden',
                  position: 'relative',
                  padding: 20,
                  textAlign: 'center',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: 10, marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div className="brand-mark" style={{ width: 28, height: 28, fontSize: 14 }}>ヒ</div>
                    <div style={{ textAlign: 'left', lineHeight: 1.1 }}>
                      <b style={{ fontSize: 12, color: '#fff' }}>HINOK SIS</b>
                      <small style={{ display: 'block', fontSize: 9, color: '#94a3b8' }}>Student Identity</small>
                    </div>
                  </div>
                  <span style={{ fontSize: 10, background: 'rgba(37,99,235,0.3)', padding: '2px 8px', borderRadius: 4, color: '#60a5fa', fontWeight: 700 }}>
                    AY 2026-27
                  </span>
                </div>

                <div className="avatar-large" style={{ margin: '0 auto 12px', width: 64, height: 64, fontSize: 24, border: '3px solid #3b82f6' }}>
                  {initials(s.name)}
                </div>

                <h2 style={{ fontSize: 20, color: '#fff', margin: '0 0 2px' }}>{s.name}</h2>
                <p style={{ color: '#94a3b8', fontSize: 12, margin: '0 0 14px' }}>
                  Grade {s.class_name} - Section {s.section_name} · Roll #{s.roll_no || '1'}
                </p>

                <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 10, padding: '10px 12px', display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, textAlign: 'left', fontSize: 11, marginBottom: 14 }}>
                  <div>
                    <span style={{ color: '#94a3b8', display: 'block' }}>Admission No</span>
                    <b style={{ color: '#fff' }}>{s.admission_no}</b>
                  </div>
                  <div>
                    <span style={{ color: '#94a3b8', display: 'block' }}>Blood Group</span>
                    <b style={{ color: '#ef4444' }}>{s.blood_group || 'O+'}</b>
                  </div>
                  <div>
                    <span style={{ color: '#94a3b8', display: 'block' }}>Emergency Phone</span>
                    <b style={{ color: '#fff' }}>{s.phone || '9876543210'}</b>
                  </div>
                  <div>
                    <span style={{ color: '#94a3b8', display: 'block' }}>Valid Thru</span>
                    <b style={{ color: '#10b981' }}>MAY 2027</b>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                  <div style={{ fontSize: 9, color: '#94a3b8', textAlign: 'left' }}>
                    Authorized Registrar<br />
                    <b>Digital Verification QR</b>
                  </div>
                  <div style={{ width: 36, height: 36, background: '#fff', borderRadius: 6, display: 'grid', placeItems: 'center', color: '#000' }}>
                    <QrCode size={26} />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
                <button className="btn" onClick={() => window.print()}>
                  <Printer size={15} />
                  <span>Print ID Card</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: CBSE CUMULATIVE TERM REPORT CARD
         ========================================================================= */}
      {showReportCard && (
        <div className="cmd-backdrop" onClick={() => setShowReportCard(false)}>
          <div className="cmd-modal" style={{ maxWidth: 680, background: 'var(--bg-card)' }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Award size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Academic Evaluation & Report Card</h3>
              </div>
              <button className="cmd-close" onClick={() => setShowReportCard(false)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: '24px 32px' }}>
              <div style={{ textAlign: 'center', borderBottom: '2px solid var(--line)', paddingBottom: 16, marginBottom: 20 }}>
                <div className="brand-mark" style={{ width: 44, height: 44, fontSize: 20, margin: '0 auto 10px' }}>ヒ</div>
                <h2 style={{ fontSize: 22, margin: '0 0 2px', color: 'var(--ink)' }}>Model International Academy</h2>
                <p style={{ color: 'var(--muted)', fontSize: 12, margin: 0 }}>CBSE Affiliation Curriculum · Academic Performance Card</p>
                <div style={{ marginTop: 8 }}>
                  <span className="chip" style={{ fontWeight: 700, fontSize: 12 }}>Academic Term 1 Evaluation · AY 2026-27</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, background: 'var(--bg-subtle)', padding: 14, borderRadius: 'var(--radius-md)', marginBottom: 20, fontSize: 12.5 }}>
                <div><span style={{ color: 'var(--muted)' }}>Student Name:</span> <b>{s.name}</b></div>
                <div><span style={{ color: 'var(--muted)' }}>Admission No:</span> <b>{s.admission_no}</b></div>
                <div><span style={{ color: 'var(--muted)' }}>Class & Section:</span> <b>Grade {s.class_name}-{s.section_name}</b></div>
                <div><span style={{ color: 'var(--muted)' }}>Roll No:</span> <b>#{s.roll_no || '1'}</b></div>
                <div><span style={{ color: 'var(--muted)' }}>Attendance Rate:</span> <b>{s.attendanceSummary?.pct || 95}%</b></div>
                <div><span style={{ color: 'var(--muted)' }}>Result Status:</span> <b style={{ color: 'var(--ok)' }}>PASSED (PROMOTED)</b></div>
              </div>

              <div className="table-wrap" style={{ marginBottom: 20 }}>
                <table>
                  <thead>
                    <tr>
                      <th>Subject Course</th>
                      <th>Max Marks</th>
                      <th>Marks Obtained</th>
                      <th>Percentage</th>
                      <th>Grade Point</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.marks?.map((m) => (
                      <tr key={m.id}>
                        <td><b>{m.subject_name}</b></td>
                        <td>{m.max_marks}</td>
                        <td><b>{m.marks_obtained}</b></td>
                        <td>{Math.round((Number(m.marks_obtained) / Number(m.max_marks)) * 100)}%</td>
                        <td><b>{m.grade || 'A1'}</b></td>
                      </tr>
                    ))}
                    <tr style={{ background: 'var(--bg-subtle)', fontWeight: 700 }}>
                      <td>CUMULATIVE TOTAL</td>
                      <td>{totalMaxMarks}</td>
                      <td>{totalMarksObtained}</td>
                      <td>{overallPercentage}%</td>
                      <td>{overallPercentage >= 90 ? 'A1 (Outstanding)' : 'A2 (Excellent)'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--line)', paddingTop: 16 }}>
                <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>Generated via Hinok School OS on {new Date().toLocaleDateString()}</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn" onClick={() => window.print()}>
                    <Printer size={14} />
                    <span>Print Report Card</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: ADD PARENT / GUARDIAN PORTAL LOGIN
         ========================================================================= */}
      {showAddParentModal && (
        <div className="cmd-backdrop" onClick={() => setShowAddParentModal(false)}>
          <div className="cmd-modal" style={{ maxWidth: 500, background: 'var(--bg-card)' }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Users size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Provision Parent Portal Login</h3>
              </div>
              <button className="cmd-close" onClick={() => setShowAddParentModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddGuardian} style={{ padding: '20px 24px' }}>
              <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 0, marginBottom: 16 }}>
                Add a guardian record and create an instant Parent Portal login linked to <b>{s.name}</b>.
              </p>

              <div style={{ display: 'grid', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>
                    Guardian Full Name *
                  </label>
                  <input
                    required
                    style={{ width: '100%' }}
                    placeholder="e.g. Priya Sharma"
                    value={parentForm.name}
                    onChange={(e) => setParentForm({ ...parentForm, name: e.target.value })}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>
                      Relationship
                    </label>
                    <select
                      style={{ width: '100%' }}
                      value={parentForm.relation}
                      onChange={(e) => setParentForm({ ...parentForm, relation: e.target.value })}
                    >
                      <option value="Mother">Mother</option>
                      <option value="Father">Father</option>
                      <option value="Guardian">Legal Guardian</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>
                      Mobile Phone
                    </label>
                    <input
                      style={{ width: '100%' }}
                      placeholder="+91 98765 00000"
                      value={parentForm.phone}
                      onChange={(e) => setParentForm({ ...parentForm, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>
                    Parent Portal Login Email *
                  </label>
                  <input
                    type="email"
                    required
                    style={{ width: '100%' }}
                    placeholder="parent@example.com (Login ID)"
                    value={parentForm.email}
                    onChange={(e) => setParentForm({ ...parentForm, email: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>
                    Temporary Portal Password
                  </label>
                  <input
                    type="password"
                    style={{ width: '100%' }}
                    placeholder="Default: hinok123"
                    value={parentForm.password}
                    onChange={(e) => setParentForm({ ...parentForm, password: e.target.value })}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>
                    Occupation / Notes
                  </label>
                  <input
                    style={{ width: '100%' }}
                    placeholder="e.g. Senior Professor"
                    value={parentForm.occupation}
                    onChange={(e) => setParentForm({ ...parentForm, occupation: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
                <button type="button" className="btn ghost" onClick={() => setShowAddParentModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn" disabled={savingParent}>
                  <span>{savingParent ? 'Provisioning…' : 'Create & Link Parent Login'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

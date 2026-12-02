import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { Badge, PageHeader, EmptyState, Field } from '../components/Ui.jsx';
import { useAuth } from '../auth.jsx';
import { useToast } from '../toast.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  BookOpen,
  Edit2,
  CheckCircle2,
  Calendar,
  Clock,
  Search,
  AlertCircle,
  FileText,
  Users,
  Award,
  X,
  Save,
  Check,
} from 'lucide-react';

export default function Homework() {
  const { user } = useAuth();
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Student submit modal state
  const [studentSubmitTarget, setStudentSubmitTarget] = useState(null);
  const [studentWorkForm, setStudentWorkForm] = useState({ submission_text: '', attachment_url: '' });

  // Submissions review modal state
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);
  const [grading, setGrading] = useState({}); // subId -> { score, remarks }

  function load() {
    api('/homework').then(setRows);
  }
  useEffect(load, []);

  const handleOpenStudentSubmit = (assignment) => {
    setStudentSubmitTarget(assignment);
    setStudentWorkForm({ submission_text: '', attachment_url: '' });
  };

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    if (!studentSubmitTarget) return;
    try {
      await api(`/homework/${studentSubmitTarget.id}/submit`, {
        method: 'POST',
        body: {
          submission_text: studentWorkForm.submission_text || 'Completed and submitted.',
          attachment_url: studentWorkForm.attachment_url || null,
        },
      });
      toast.success('Assignment submitted successfully!');
      setStudentSubmitTarget(null);
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to submit assignment');
    }
  };

  async function openSubmissions(assignment) {
    setSelectedAssignment(assignment);
    setLoadingSubmissions(true);
    try {
      const data = await api(`/homework/${assignment.id}/submissions`);
      setSubmissions(data);
      const initial = {};
      data.forEach((s) => {
        initial[s.id] = { score: s.score || '', remarks: s.remarks || '' };
      });
      setGrading(initial);
    } catch (err) {
      toast.error(err.message || 'Failed to load submissions');
    } finally {
      setLoadingSubmissions(false);
    }
  }

  async function handleSaveGrade(submissionId) {
    const entry = grading[submissionId] || {};
    try {
      await api(`/homework/${selectedAssignment.id}/grade`, {
        method: 'PUT',
        body: {
          submission_id: submissionId,
          score: entry.score ? Number(entry.score) : null,
          remarks: entry.remarks || 'Graded by instructor',
        },
      });
      toast.success('Score & remarks saved!');
      // Refresh submissions
      const data = await api(`/homework/${selectedAssignment.id}/submissions`);
      setSubmissions(data);
    } catch (err) {
      toast.error(err.message || 'Failed to save grade');
    }
  }

  const subjects = Array.from(new Set(rows.map((r) => r.subject_name).filter(Boolean)));

  const filtered = rows.filter((r) => {
    if (subjectFilter !== 'all' && r.subject_name !== subjectFilter) return false;
    if (search && !r.title.toLowerCase().includes(search.toLowerCase()) && !r.description?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const getDueStatus = (dueDate) => {
    if (!dueDate) return { label: 'No due date', tone: 'neutral' };
    const today = new Date().toISOString().slice(0, 10);
    if (dueDate < today) return { label: 'Overdue', tone: 'danger', isOverdue: true };
    if (dueDate === today) return { label: 'Due Today', tone: 'warning', isToday: true };
    const diffDays = Math.ceil((new Date(dueDate) - new Date(today)) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) return { label: 'Due Tomorrow', tone: 'warning' };
    return { label: `Due in ${diffDays}d`, tone: 'ok' };
  };

  return (
    <div>
      <PageHeader
        kicker="Academics · Assignments & Submissions"
        title="Homework & Coursework"
        description="Daily subject assignments with due dates, student digital submission tracking, and teacher grading."
        chip={`${rows.length} active assignments`}
        actions={
          ['admin', 'teacher'].includes(user.role) ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ImportExport resource="homework" onImported={load} />
              <Link className="btn" to="/homework/new">
                <BookOpen size={15} />
                <span>Assign work</span>
              </Link>
            </div>
          ) : null
        }
      />

      {/* Filters & Search Toolbar */}
      <div className="toolbar">
        <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input
            style={{ paddingLeft: 34, width: '100%' }}
            placeholder="Search coursework title, chapter, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
          <option value="all">All Subjects</option>
          {subjects.map((sub) => (
            <option key={sub} value={sub}>{sub}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No pending homework"
          description={search || subjectFilter !== 'all' ? 'No assignments match the selected filters.' : 'There are currently no active assignments due.'}
        />
      ) : (
        <div className="grid record-grid content-grid">
          {filtered.map((r) => {
            const due = getDueStatus(r.due_date);
            return (
              <article className="card record-card content-card homework-card" key={r.id}>
                <div className="record-card-header">
                  <div>
                    <h3 style={{ fontSize: 16, margin: '0 0 4px' }}>{r.title}</h3>
                    <span className="badge admitted" style={{ fontSize: 11 }}>{r.subject_name}</span>
                  </div>
                  <span
                    className="chip"
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      background: due.tone === 'danger' ? 'var(--danger-light)' : due.tone === 'warning' ? 'var(--warn-light)' : 'var(--ok-light)',
                      color: due.tone === 'danger' ? 'var(--danger)' : due.tone === 'warning' ? 'var(--warn)' : 'var(--ok)',
                      borderColor: due.tone === 'danger' ? 'var(--danger-border)' : due.tone === 'warning' ? 'var(--warn-border)' : 'var(--ok-border)',
                    }}
                  >
                    <Clock size={12} /> {due.label}
                  </span>
                </div>

                <p className="record-card-body">{r.description}</p>

                <dl className="record-meta">
                  <div><dt>Class & Section</dt><dd>Grade {r.class_name}-{r.section_name}</dd></div>
                  <div><dt>Due Date</dt><dd><b>{r.due_date}</b></dd></div>
                  <div><dt>Faculty</dt><dd>{r.teacher_name}</dd></div>
                  <div><dt>Portal Submissions</dt><dd><span style={{ color: 'var(--ok)', fontWeight: 600 }}>Active</span></dd></div>
                </dl>

                <div className="record-actions" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  {['admin', 'teacher'].includes(user.role) ? (
                    <button
                      className="btn ghost small"
                      onClick={() => openSubmissions(r)}
                      style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12 }}
                    >
                      <Users size={13} />
                      <span>Submissions</span>
                    </button>
                  ) : <div />}

                  <div style={{ display: 'flex', gap: 6 }}>
                    {['admin', 'teacher'].includes(user.role) ? (
                      <Link className="btn-icon" title="Edit Homework Assignment" to={`/homework/${r.id}/edit`}>
                        <Edit2 size={15} />
                      </Link>
                    ) : null}
                    {user.role === 'student' ? (
                      <button className="btn small" onClick={() => handleOpenStudentSubmit(r)}>
                        <Upload size={13} />
                        <span>Submit Work</span>
                      </button>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* =========================================================================
          MODAL: SUBMISSIONS & GRADING DESK
         ========================================================================= */}
      {selectedAssignment && (
        <div className="cmd-backdrop" onClick={() => setSelectedAssignment(null)}>
          <div className="cmd-modal" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 16 }}>
                  Submissions: {selectedAssignment.title}
                </h3>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                  Grade {selectedAssignment.class_name} · {selectedAssignment.subject_name} · Due {selectedAssignment.due_date}
                </div>
              </div>
              <button className="cmd-close" onClick={() => setSelectedAssignment(null)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: 20 }}>
              {loadingSubmissions ? (
                <div style={{ padding: 30, textAlign: 'center', color: 'var(--muted)' }}>
                  Loading student submissions...
                </div>
              ) : submissions.length === 0 ? (
                <div style={{ padding: 30, textAlign: 'center', color: 'var(--muted)' }}>
                  <Users size={32} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
                  <div>No submissions recorded yet from students.</div>
                </div>
              ) : (
                <table style={{ width: '100%', fontSize: 13 }}>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Submitted At</th>
                      <th>Status</th>
                      <th>Score</th>
                      <th>Remarks</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.map((sub) => {
                      const entry = grading[sub.id] || {};
                      return (
                        <tr key={sub.id}>
                          <td>
                            <b>{sub.name}</b>
                            <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>Roll #{sub.roll_no || '—'}</div>
                            {sub.submission_text && (
                              <div style={{ fontSize: 11.5, color: '#334155', background: '#f8fafc', padding: '4px 6px', borderRadius: 4, marginTop: 4, maxWidth: 220 }}>
                                "{sub.submission_text}"
                              </div>
                            )}
                            {sub.attachment_url && (
                              <a
                                href={sub.attachment_url}
                                target="_blank"
                                rel="noreferrer"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--primary)', marginTop: 4, fontWeight: 600 }}
                              >
                                <ExternalLink size={11} /> View Attachment
                              </a>
                            )}
                          </td>
                          <td style={{ fontSize: 12 }}>{sub.submitted_at?.slice(0, 16)}</td>
                          <td>
                            <span
                              className="chip"
                              style={{
                                fontSize: 11,
                                background: sub.status === 'graded' ? '#ecfdf5' : '#eff6ff',
                                color: sub.status === 'graded' ? '#065f46' : '#1d4ed8',
                                textTransform: 'capitalize',
                              }}
                            >
                              {sub.status || 'submitted'}
                            </span>
                          </td>
                          <td>
                            <input
                              type="number"
                              value={entry.score}
                              onChange={(e) =>
                                setGrading((prev) => ({
                                  ...prev,
                                  [sub.id]: { ...prev[sub.id], score: e.target.value },
                                }))
                              }
                              placeholder="Score"
                              style={{ width: 64, padding: '4px 6px', fontSize: 12 }}
                            />
                          </td>
                          <td>
                            <input
                              value={entry.remarks}
                              onChange={(e) =>
                                setGrading((prev) => ({
                                  ...prev,
                                  [sub.id]: { ...prev[sub.id], remarks: e.target.value },
                                }))
                              }
                              placeholder="Feedback"
                              style={{ width: 140, padding: '4px 6px', fontSize: 12 }}
                            />
                          </td>
                          <td>
                            <button
                              className="btn ghost small"
                              onClick={() => handleSaveGrade(sub.id)}
                              style={{ fontSize: 11, padding: '3px 8px' }}
                            >
                              <Save size={12} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: STUDENT HOMEWORK SUBMISSION
         ========================================================================= */}
      {studentSubmitTarget && (
        <div className="cmd-backdrop" onClick={() => setStudentSubmitTarget(null)}>
          <div className="cmd-modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Upload size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Submit Homework</h3>
              </div>
              <button className="cmd-close" onClick={() => setStudentSubmitTarget(null)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleStudentSubmit} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}>
                <div><b>Assignment:</b> {studentSubmitTarget.title}</div>
                <div style={{ color: 'var(--muted)', fontSize: 12, marginTop: 2 }}>{studentSubmitTarget.subject_name} · Due {studentSubmitTarget.due_date}</div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Submission Comments / Answers</label>
                <textarea
                  rows={3}
                  value={studentWorkForm.submission_text}
                  onChange={(e) => setStudentWorkForm({ ...studentWorkForm, submission_text: e.target.value })}
                  placeholder="Summarize your completed answers or add student remarks..."
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13 }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>External Document / Work Attachment URL</label>
                <input
                  type="url"
                  value={studentWorkForm.attachment_url}
                  onChange={(e) => setStudentWorkForm({ ...studentWorkForm, attachment_url: e.target.value })}
                  placeholder="https://docs.google.com/document/... or OneDrive / GitHub link"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)', fontSize: 13 }}
                />
                <span style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2, display: 'block' }}>
                  Shareable link to your PDF, document, or slide deck.
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button type="button" className="btn ghost" onClick={() => setStudentSubmitTarget(null)}>Cancel</button>
                <button type="submit" className="btn primary">Submit Assignment</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

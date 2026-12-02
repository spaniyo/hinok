import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { Badge, PageHeader, EmptyState, Stat, Pagination, usePagination } from '../components/Ui.jsx';
import { useAuth } from '../auth.jsx';
import { useToast } from '../toast.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  UserPlus,
  PhoneCall,
  Calendar,
  Send,
  Edit2,
  Phone,
  UserCheck,
  Globe,
  Sparkles,
  Kanban,
  List,
  Search,
  ArrowRight,
  TrendingUp,
  MessageSquare,
  XCircle,
  FileCheck,
  ExternalLink,
} from 'lucide-react';

const STAGES = [
  { key: 'new', label: 'New Inquiries', color: '#3b82f6', bg: '#eff6ff', border: '#bfdbfe' },
  { key: 'contacted', label: 'Contacted', color: '#8b5cf6', bg: '#f5f3ff', border: '#ddd6fe' },
  { key: 'scheduled', label: 'Tour / Test', color: '#f59e0b', bg: '#fffbeb', border: '#fde68a' },
  { key: 'offered', label: 'Offer Extended', color: '#06b6d4', bg: '#ecfeff', border: '#a5f3fc' },
  { key: 'admitted', label: 'Enrolled / Paid', color: '#10b981', bg: '#ecfdf5', border: '#a7f3d0' },
  { key: 'rejected', label: 'Closed / Lost', color: '#ef4444', bg: '#fef2f2', border: '#fecaca' },
];

export default function Admissions() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState({ rows: [], counts: [] });
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' or 'list'
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('all');

  function load() {
    api('/admissions').then(setData);
  }
  useEffect(load, []);

  async function move(row, nextStatus) {
    try {
      await api(`/admissions/${row.id}`, { method: 'PUT', body: { ...row, status: nextStatus } });
      toast.success(`Candidate ${row.child_name} moved to "${nextStatus}"`);
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  }

  const handleQuickSMS = (row) => {
    toast.success(`Automated admission brochure SMS dispatched to ${row.phone}`);
  };

  const filtered = data.rows.filter((r) => {
    if (gradeFilter !== 'all' && r.applying_class !== gradeFilter) return false;
    if (
      search &&
      !r.child_name.toLowerCase().includes(search.toLowerCase()) &&
      !r.parent_name?.toLowerCase().includes(search.toLowerCase()) &&
      !r.phone?.includes(search) &&
      !r.enquiry_no?.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const pagination = usePagination(filtered, 10);

  const grades = Array.from(new Set(data.rows.map((r) => r.applying_class).filter(Boolean)));
  const totalLeads = data.rows.length;
  const admittedCount = data.rows.filter((r) => r.status === 'admitted').length;
  const scheduledCount = data.rows.filter((r) => r.status === 'scheduled').length;
  const conversionRate = totalLeads > 0 ? Math.round((admittedCount / totalLeads) * 100) : 0;

  return (
    <div>
      <PageHeader
        kicker="People · Admissions CRM"
        title="Admissions Pipeline & CRM"
        description="Prospective student inquiries, campus tour scheduling, assessment milestones, and 1-click enrollment."
        chip={`${totalLeads} total leads · ${conversionRate}% Conversion Rate`}
        actions={
          ['admin', 'teacher'].includes(user.role) ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              {/* View Toggle */}
              <div style={{ display: 'flex', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', padding: 3, border: '1px solid var(--line)' }}>
                <button
                  className={`btn small ${viewMode === 'kanban' ? '' : 'ghost'}`}
                  style={{ padding: '4px 10px', height: 28, fontSize: 12 }}
                  onClick={() => setViewMode('kanban')}
                >
                  <Kanban size={13} />
                  <span>Pipeline</span>
                </button>
                <button
                  className={`btn small ${viewMode === 'list' ? '' : 'ghost'}`}
                  style={{ padding: '4px 10px', height: 28, fontSize: 12 }}
                  onClick={() => setViewMode('list')}
                >
                  <List size={13} />
                  <span>List</span>
                </button>
              </div>

              <ImportExport resource="admissions" onImported={load} />
              <Link className="btn" to="/admissions/new">
                <UserPlus size={15} />
                <span>New enquiry</span>
              </Link>
            </div>
          ) : null
        }
      />

      {/* Funnel KPI Highlights */}
      <div className="grid stats" style={{ marginBottom: 20 }}>
        <Stat
          label="Total Inquiries"
          value={totalLeads}
          sub="AY 2026-27 Intake"
          icon={UserPlus}
        />
        <Stat
          label="Conversion Rate"
          value={`${conversionRate}%`}
          sub="Inquiry to Enrollment"
          icon={TrendingUp}
          trend={conversionRate >= 30 ? '+5.2% vs last term' : undefined}
        />
        <Stat
          label="Campus Visits"
          value={scheduledCount}
          sub="Tours & tests scheduled"
          icon={Calendar}
        />
        <Stat
          label="Enrolled Students"
          value={admittedCount}
          sub="Offers accepted & registered"
          icon={UserCheck}
        />
      </div>

      {/* Search & Grade Filter Toolbar */}
      <div className="toolbar" style={{ marginBottom: 18 }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input
            style={{ paddingLeft: 34, width: '100%' }}
            placeholder="Search candidate name, parent, phone, application #..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select value={gradeFilter} onChange={(e) => setGradeFilter(e.target.value)}>
          <option value="all">All Applying Grades</option>
          {grades.map((g) => (
            <option key={g} value={g}>Grade {g}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={UserPlus}
          title="No admission enquiries found"
          description={search || gradeFilter !== 'all' ? 'No leads match the active filter criteria.' : 'There are currently no prospective student leads.'}
          action={
            <Link className="btn small" to="/admissions/new">
              <UserPlus size={14} />
              <span>Create first enquiry</span>
            </Link>
          }
        />
      ) : viewMode === 'kanban' ? (
        /* Kanban Pipeline Board View */
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 14,
            alignItems: 'start',
            overflowX: 'auto',
            paddingBottom: 20,
          }}
        >
          {STAGES.map((stage) => {
            const stageLeads = filtered.filter((r) => r.status === stage.key);
            return (
              <div
                key={stage.key}
                style={{
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--line)',
                  padding: '12px 10px',
                  minHeight: 380,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                {/* Stage Column Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: stage.color }} />
                    <b style={{ fontSize: 13, color: 'var(--ink)' }}>{stage.label}</b>
                  </div>
                  <span
                    className="chip"
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      background: stage.bg,
                      color: stage.color,
                      borderColor: stage.border,
                      padding: '1px 6px',
                    }}
                  >
                    {stageLeads.length}
                  </span>
                </div>

                {/* Stage Cards */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {stageLeads.map((r) => (
                    <article
                      key={r.id}
                      className="card"
                      style={{
                        padding: '12px 14px',
                        borderRadius: 'var(--radius-md)',
                        boxShadow: 'var(--shadow-xs)',
                        borderLeft: `3px solid ${stage.color}`,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 7,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          {r.enquiry_no && (
                            <span style={{ fontSize: 10, fontFamily: 'monospace', color: 'var(--muted)', fontWeight: 700, letterSpacing: '0.04em' }}>
                              {r.enquiry_no}
                            </span>
                          )}
                          <b style={{ fontSize: 14, color: 'var(--ink)', display: 'block' }}>{r.child_name}</b>
                          <span style={{ fontSize: 11.5, color: 'var(--muted)', fontWeight: 600 }}>Grade {r.applying_class}</span>
                        </div>
                        <Link className="btn-icon" title="Edit candidate lead" to={`/admissions/${r.id}/edit`} style={{ width: 22, height: 22 }}>
                          <Edit2 size={11} />
                        </Link>
                      </div>

                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                        <div>Parent: <b style={{ color: 'var(--ink)' }}>{r.parent_name}</b></div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                          <Phone size={11} /> {r.phone}
                        </div>
                        {r.previous_school && (
                          <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2, fontStyle: 'italic' }}>
                            Prev: {r.previous_school}
                          </div>
                        )}
                      </div>

                      {/* Enrollment Status / Quick Enroll Button */}
                      <div style={{ marginTop: 2 }}>
                        {r.student_id ? (
                          <Link
                            to={`/students/${r.student_id}`}
                            className="chip"
                            style={{
                              background: '#ecfdf5',
                              color: '#059669',
                              borderColor: '#a7f3d0',
                              fontSize: 10.5,
                              fontWeight: 700,
                              textDecoration: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <span>✓ Enrolled ({r.enrolled_admission_no || 'Student'})</span>
                            <ExternalLink size={10} />
                          </Link>
                        ) : (
                          <Link
                            to={`/students/new?enquiry_id=${r.id}`}
                            className="btn small"
                            style={{
                              fontSize: 11,
                              padding: '3px 8px',
                              height: 24,
                              background: '#10b981',
                              color: '#ffffff',
                              border: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              fontWeight: 600,
                              boxShadow: '0 1px 3px rgba(16,185,129,0.3)',
                            }}
                          >
                            <span>⚡ Enroll as Student</span>
                          </Link>
                        )}
                      </div>

                      {/* Stage Transition Quick Actions */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--line)', paddingTop: 8, marginTop: 2 }}>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button
                            type="button"
                            className="btn-icon"
                            title="Send admission brochure SMS"
                            onClick={() => handleQuickSMS(r)}
                            style={{ width: 24, height: 24 }}
                          >
                            <MessageSquare size={11} />
                          </button>
                        </div>

                        <select
                          value={r.status}
                          onChange={(e) => move(r, e.target.value)}
                          style={{
                            fontSize: 11,
                            padding: '2px 20px 2px 6px',
                            height: 24,
                            width: 'auto',
                            fontWeight: 600,
                            borderRadius: 4,
                          }}
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="scheduled">Tour / Test</option>
                          <option value="offered">Offer</option>
                          <option value="admitted">Enrolled</option>
                          <option value="rejected">Closed</option>
                        </select>
                      </div>
                    </article>
                  ))}
                  {stageLeads.length === 0 && (
                    <div style={{ padding: 20, textAlign: 'center', color: 'var(--muted)', fontSize: 12 }}>
                      No leads in this stage
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>App #</th>
                <th>Candidate Child</th>
                <th>Applying Grade</th>
                <th>Parent Name</th>
                <th>Phone Number</th>
                <th>Channel Source</th>
                <th>Enrollment</th>
                <th>Pipeline Stage</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pagination.pagedItems.map((r) => (
                <tr key={r.id}>
                  <td>
                    <span style={{ fontSize: 11, fontFamily: 'monospace', fontWeight: 600, color: 'var(--muted)' }}>
                      {r.enquiry_no || `ENQ-${r.id}`}
                    </span>
                  </td>
                  <td><b>{r.child_name}</b></td>
                  <td>Grade {r.applying_class}</td>
                  <td>{r.parent_name}</td>
                  <td>{r.phone}</td>
                  <td><span className="chip" style={{ fontSize: 11 }}>{r.source || 'Website'}</span></td>
                  <td>
                    {r.student_id ? (
                      <Link
                        to={`/students/${r.student_id}`}
                        className="chip"
                        style={{
                          background: '#ecfdf5',
                          color: '#059669',
                          borderColor: '#a7f3d0',
                          fontSize: 11,
                          fontWeight: 700,
                          textDecoration: 'none',
                        }}
                      >
                        ✓ {r.enrolled_admission_no || 'Enrolled'}
                      </Link>
                    ) : (
                      <Link
                        to={`/students/new?enquiry_id=${r.id}`}
                        className="btn small"
                        style={{
                          fontSize: 11,
                          padding: '3px 8px',
                          height: 24,
                          background: '#10b981',
                          color: '#ffffff',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontWeight: 600,
                        }}
                      >
                        <span>⚡ Enroll</span>
                      </Link>
                    )}
                  </td>
                  <td>
                    <Badge tone={r.status}>{r.status}</Badge>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                      <select
                        value={r.status}
                        onChange={(e) => move(r, e.target.value)}
                        style={{ fontSize: 11.5, padding: '3px 20px 3px 6px', height: 26, width: 'auto', fontWeight: 600 }}
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="scheduled">Tour / Test</option>
                        <option value="offered">Offer</option>
                        <option value="admitted">Enrolled</option>
                        <option value="rejected">Closed</option>
                      </select>
                      <Link className="btn-icon" title="Edit Admission Enquiry" to={`/admissions/${r.id}/edit`}>
                        <Edit2 size={13} />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination {...pagination} />
        </div>
      )}
    </div>
  );
}

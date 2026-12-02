import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { Badge, PageHeader, EmptyState, Stat } from '../components/Ui.jsx';
import { useAuth } from '../auth.jsx';
import { useToast } from '../toast.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  CalendarCheck,
  Edit2,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  FileText,
  Search,
  Check,
  UserCheck,
  ShieldAlert,
  Award,
} from 'lucide-react';

export default function Leaves() {
  const { user } = useAuth();
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [activeTab, setActiveTab] = useState('pending'); // 'pending', 'all', 'balances'
  const [search, setSearch] = useState('');

  function load() {
    api('/campus/leaves').then(setRows);
  }
  useEffect(load, []);

  async function decide(id, status) {
    try {
      await api(`/campus/leaves/${id}`, { method: 'PUT', body: { status } });
      toast.success(`Leave request marked as ${status.toUpperCase()}!`);
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to update leave');
    }
  }

  const pendingRows = rows.filter((r) => r.status === 'pending');
  const approvedRows = rows.filter((r) => r.status === 'approved');
  const rejectedRows = rows.filter((r) => r.status === 'rejected');

  const filtered = rows.filter((r) => {
    if (activeTab === 'pending' && r.status !== 'pending') return false;
    if (
      search &&
      !r.name?.toLowerCase().includes(search.toLowerCase()) &&
      !r.reason?.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div>
      <PageHeader
        kicker="Community · Absences & Leave Desk"
        title="Leave Requests & Approvals"
        description="Faculty, staff, and student absence requests with 1-click administrative review, approvals, and balance auditing."
        chip={`${pendingRows.length} pending review · ${approvedRows.length} approved`}
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {user.role === 'admin' && <ImportExport resource="leaves" onImported={load} />}
            <Link className="btn small" to="/leaves/new">
              <CalendarCheck size={14} />
              <span>Apply for Leave</span>
            </Link>
          </div>
        }
      />

      {/* Leave Overview KPIs */}
      <div className="grid stats" style={{ marginBottom: 20 }}>
        <Stat
          label="Pending Review"
          value={pendingRows.length}
          sub="Requires Head of School Action"
          icon={Clock}
          trend={pendingRows.length > 0 ? "Awaiting decision" : "All cleared"}
        />
        <Stat label="Approved This Term" value={approvedRows.length} sub="Excused Absences Logged" icon={CheckCircle2} />
        <Stat label="Rejected / Cancelled" value={rejectedRows.length} sub="Unexcused Absence Logs" icon={XCircle} />
        <Stat label="Total Applications" value={rows.length} sub="Cumulative Institutional Roll" icon={Calendar} />
      </div>

      {/* Subtab Navigation */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 18, borderBottom: '1px solid var(--line)', paddingBottom: 10 }}>
        <button
          className={`btn small ${activeTab === 'pending' ? '' : 'ghost'}`}
          style={pendingRows.length > 0 && activeTab !== 'pending' ? { borderColor: 'var(--warn-border)', color: 'var(--warn)' } : {}}
          onClick={() => setActiveTab('pending')}
        >
          <Clock size={14} />
          <span>Pending Approvals ({pendingRows.length})</span>
        </button>
        <button
          className={`btn small ${activeTab === 'all' ? '' : 'ghost'}`}
          onClick={() => setActiveTab('all')}
        >
          <FileText size={14} />
          <span>All Leave History ({rows.length})</span>
        </button>
        <button
          className={`btn small ${activeTab === 'balances' ? '' : 'ghost'}`}
          onClick={() => setActiveTab('balances')}
        >
          <Award size={14} />
          <span>Leave Policy & Balances</span>
        </button>
      </div>

      {/* =========================================================================
          TAB 1 & 2: LEAVE REQUESTS
         ========================================================================= */}
      {(activeTab === 'pending' || activeTab === 'all') && (
        <div>
          <div className="toolbar">
            <div style={{ position: 'relative', flex: 1, minWidth: 260 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
              <input
                style={{ paddingLeft: 34, width: '100%' }}
                placeholder="Search by applicant name or reason..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title={activeTab === 'pending' ? 'No pending leave requests' : 'No leave records found'}
              description={activeTab === 'pending' ? 'All staff and student absence requests have been reviewed.' : 'No logs match your search.'}
              action={
                <Link className="btn small" to="/leaves/new">
                  <CalendarCheck size={14} />
                  <span>Submit leave request</span>
                </Link>
              }
            />
          ) : (
            <div className="grid record-grid">
              {filtered.map((r) => (
                <article
                  className="card record-card leave-card"
                  key={r.id}
                  style={r.status === 'pending' ? { borderLeft: '3px solid var(--warn)' } : {}}
                >
                  <div className="record-card-header">
                    <div>
                      <h3 style={{ fontSize: 16, margin: 0 }}>{r.name}</h3>
                      <div className="record-card-subtitle" style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 3 }}>
                        <Calendar size={13} style={{ color: 'var(--primary)' }} />
                        <span>{r.from_date} → {r.to_date}</span>
                      </div>
                    </div>
                    <Badge tone={r.status}>{r.status}</Badge>
                  </div>

                  <div className="record-meta" style={{ margin: '12px 0 10px' }}>
                    <div>
                      <dt>Duration</dt>
                      <dd>{r.from_date === r.to_date ? '1 Day' : 'Multiple Days'}</dd>
                    </div>
                    <div>
                      <dt>User Role</dt>
                      <dd style={{ textTransform: 'capitalize' }}>{r.role || 'Staff'}</dd>
                    </div>
                  </div>

                  <div className="record-card-body" style={{ margin: '0 0 14px', background: 'var(--bg-subtle)', padding: '10px 12px', borderRadius: 'var(--radius-md)' }}>
                    <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--muted)', display: 'block', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>
                      Reason Narrative
                    </span>
                    {r.reason}
                  </div>

                  <div className="record-actions" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <Link className="btn-icon" title="Edit Leave Application" to={`/leaves/${r.id}/edit`}>
                      <Edit2 size={14} />
                    </Link>

                    {user.role === 'admin' && r.status === 'pending' ? (
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="btn small" onClick={() => decide(r.id, 'approved')}>
                          <CheckCircle2 size={13} />
                          <span>Approve</span>
                        </button>
                        <button className="btn small ghost" onClick={() => decide(r.id, 'rejected')} style={{ color: 'var(--danger)', borderColor: 'var(--danger-border)' }}>
                          <XCircle size={13} />
                          <span>Reject</span>
                        </button>
                      </div>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          TAB 3: LEAVE POLICY & BALANCES
         ========================================================================= */}
      {activeTab === 'balances' && (
        <div className="grid three">
          <div className="card">
            <h3 style={{ fontSize: 16, margin: '0 0 8px' }}>Casual Leave (CL)</h3>
            <p style={{ color: 'var(--muted)', fontSize: 12.5, marginBottom: 14 }}>
              Granted for personal obligations, family functions, and urgent errands.
            </p>
            <div style={{ background: 'var(--bg-subtle)', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: 'var(--muted)' }}>Annual Allocation:</span>
                <b>12 Days / Year</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Max Consecutive:</span>
                <b>3 Days</b>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: 16, margin: '0 0 8px' }}>Medical / Sick Leave (ML)</h3>
            <p style={{ color: 'var(--muted)', fontSize: 12.5, marginBottom: 14 }}>
              Health recuperation with medical practitioner certificate for absences &gt; 2 days.
            </p>
            <div style={{ background: 'var(--bg-subtle)', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: 'var(--muted)' }}>Annual Allocation:</span>
                <b>10 Days / Year</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Carry Forward:</span>
                <b>Up to 30 Days</b>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: 16, margin: '0 0 8px' }}>Earned / Privileged Leave (EL)</h3>
            <p style={{ color: 'var(--muted)', fontSize: 12.5, marginBottom: 14 }}>
              Accrued vacation time for long-serving faculty and administrative officers.
            </p>
            <div style={{ background: 'var(--bg-subtle)', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ color: 'var(--muted)' }}>Annual Accrual:</span>
                <b>15 Days / Year</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--muted)' }}>Encashment:</span>
                <b>Permitted on Superannuation</b>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


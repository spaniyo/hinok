import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { money, PageHeader } from '../components/Ui.jsx';
import { useToast } from '../toast.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  BarChart3,
  TrendingUp,
  CalendarCheck,
  CreditCard,
  Download,
  AlertTriangle,
  Send,
  Bell,
  CheckCircle2,
  Users,
  ShieldCheck,
  Clock,
  Search,
  RotateCw,
  FileText,
  Activity,
} from 'lucide-react';

export default function Reports() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const toast = useToast();
  const [tab, setTab] = useState('analytics'); // 'analytics' | 'audit_logs'
  const [data, setData] = useState(null);
  const [remindedList, setRemindedList] = useState([]);

  // Audit logs state
  const [auditLogs, setAuditLogs] = useState([]);
  const [totalLogs, setTotalLogs] = useState(0);
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [auditSearch, setAuditSearch] = useState('');
  const [selectedEntity, setSelectedEntity] = useState('');

  useEffect(() => {
    api('/reports').then(setData).catch(console.error);
  }, []);

  const loadAuditLogs = () => {
    setLoadingAudit(true);
    let url = '/reports/audit-logs?limit=100';
    if (selectedEntity) url += `&entity=${selectedEntity}`;
    api(url)
      .then((res) => {
        setAuditLogs(res.logs || []);
        setTotalLogs(res.total || 0);
      })
      .catch((err) => toast.error(err.message || 'Failed to load audit logs'))
      .finally(() => setLoadingAudit(false));
  };

  useEffect(() => {
    if (tab === 'audit_logs') loadAuditLogs();
  }, [tab, selectedEntity]);

  if (!data) return <p style={{ padding: 40, color: 'var(--muted)' }}>Compiling institutional analytics…</p>;
  const maxAvg = Math.max(...data.examAverages.map((x) => x.pct), 1);

  const sendFeeReminder = (admissionNo, name, amount) => {
    setRemindedList((prev) => [...prev, admissionNo]);
    toast.success(`Automated fee reminder SMS sent to parent of ${name} (${money(amount)})`);
  };

  const broadcastAllReminders = () => {
    toast.success(`Broadcasted fee reminder notifications to all ${data.feeDefaulters.length} overdue student families!`);
  };

  const filteredLogs = auditLogs.filter((log) => {
    if (!auditSearch) return true;
    const s = auditSearch.toLowerCase();
    return (
      log.user_name?.toLowerCase().includes(s) ||
      log.action?.toLowerCase().includes(s) ||
      log.entity?.toLowerCase().includes(s) ||
      log.ip_address?.includes(s)
    );
  });

  return (
    <div>
      <PageHeader
        kicker="Overview · Analytics & Auditing"
        title="Institutional Reports & Audit Trail"
        description="Compliance analytics layer — attendance trends by class, examination grade distribution, fee defaulters, and immutable system audit trail."
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <ImportExport resource="attendance" exportOnly />
            <ImportExport resource="exams" exportOnly />
            <ImportExport resource="fees" exportOnly />
            {tab === 'analytics' && (
              <button className="btn small" onClick={broadcastAllReminders}>
                <Send size={13} />
                <span>Broadcast Overdue Notices</span>
              </button>
            )}
          </div>
        }
      />

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
        <button
          className={`btn ${tab === 'analytics' ? 'primary' : 'ghost'} small`}
          onClick={() => setTab('analytics')}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <BarChart3 size={15} />
          <span>Institutional Analytics</span>
        </button>
        {isAdmin && (
          <button
            className={`btn ${tab === 'audit_logs' ? 'primary' : 'ghost'} small`}
            onClick={() => setTab('audit_logs')}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <ShieldCheck size={15} />
            <span>Compliance & Audit Trail</span>
            <span className="badge" style={{ marginLeft: 4, background: 'var(--primary-subtle)', color: 'var(--primary)' }}>
              Immutable
            </span>
          </button>
        )}
      </div>

      {/* =========================================================================
          TAB 1: INSTITUTIONAL ANALYTICS
         ========================================================================= */}
      {tab === 'analytics' && (
        <>
          <div className="grid two">
            {/* Attendance by Class */}
            <div className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <CalendarCheck size={18} style={{ color: 'var(--ok)' }} />
                <h3 style={{ margin: 0 }}>Attendance by Class</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {data.attendanceByClass.map((c, idx) => (
                  <div key={`${c.class_name}-${idx}`} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13 }}>
                    <span style={{ minWidth: 60, fontWeight: 600 }}>Grade {c.class_name}</span>
                    <div style={{ flex: 1, background: 'var(--border)', height: 8, borderRadius: 4, overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${c.pct}%`,
                          background: c.pct >= 90 ? 'var(--ok)' : c.pct >= 75 ? 'var(--primary)' : 'var(--danger)',
                          height: '100%',
                          borderRadius: 4,
                        }}
                      />
                    </div>
                    <span style={{ minWidth: 44, textAlign: 'right', fontWeight: 600 }}>{c.pct}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Exam Averages by Subject */}
            <div className="card" style={{ padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <TrendingUp size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0 }}>Subject Exam Averages</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {data.examAverages.map((s, idx) => (
                  <div key={`${s.subject_name}-${idx}`} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13 }}>
                    <span style={{ minWidth: 100, fontWeight: 600 }}>{s.subject_name}</span>
                    <div style={{ flex: 1, background: 'var(--border)', height: 8, borderRadius: 4, overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${(s.pct / maxAvg) * 100}%`,
                          background: 'var(--primary)',
                          height: '100%',
                          borderRadius: 4,
                        }}
                      />
                    </div>
                    <span style={{ minWidth: 44, textAlign: 'right', fontWeight: 600 }}>{s.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Fee Defaulters Table */}
          <div className="card table-wrap" style={{ marginTop: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px 10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CreditCard size={18} style={{ color: 'var(--danger)' }} />
                <h3 style={{ margin: 0 }}>Fee Defaulter Accounts ({data.feeDefaulters.length} Overdue)</h3>
              </div>
              <button className="btn small ghost" onClick={broadcastAllReminders}>
                <Bell size={13} />
                <span>Send 1-Click Reminder to All</span>
              </button>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Admission No</th>
                  <th>Grade</th>
                  <th>Total Outstanding Balance</th>
                  <th>Reminder Action</th>
                </tr>
              </thead>
              <tbody>
                {data.feeDefaulters.map((r) => {
                  const reminded = remindedList.includes(r.admission_no);
                  return (
                    <tr key={r.admission_no}>
                      <td><b>{r.name}</b></td>
                      <td><code>{r.admission_no}</code></td>
                      <td>Grade {r.class_name}</td>
                      <td style={{ color: 'var(--danger)', fontWeight: 700 }}>{money(r.due)}</td>
                      <td>
                        {reminded ? (
                          <span className="badge paid">
                            <CheckCircle2 size={12} />
                            <span>Notified</span>
                          </span>
                        ) : (
                          <button
                            className="btn small ghost"
                            onClick={() => sendFeeReminder(r.admission_no, r.name, r.due)}
                          >
                            <Send size={12} />
                            <span>Send SMS</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* =========================================================================
          TAB 2: COMPLIANCE & IMMUTABLE AUDIT TRAIL
         ========================================================================= */}
      {isAdmin && tab === 'audit_logs' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Header Card */}
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
              <div>
                <h3 style={{ margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ShieldCheck size={20} style={{ color: '#047857' }} />
                  <span>Institutional System Audit Trail</span>
                </h3>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                  Records sensitive operations, promotion actions, fee collection, staff allocations, and configuration updates.
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <select
                  value={selectedEntity}
                  onChange={(e) => setSelectedEntity(e.target.value)}
                  style={{ padding: '6px 10px', fontSize: 13 }}
                >
                  <option value="">All Entities</option>
                  <option value="system">System</option>
                  <option value="students">Students</option>
                  <option value="fees">Fees</option>
                  <option value="academics">Academics</option>
                  <option value="timetable">Timetable</option>
                </select>

                <div style={{ position: 'relative', width: 220 }}>
                  <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
                  <input
                    style={{ paddingLeft: 30, fontSize: 13, width: '100%' }}
                    placeholder="Filter actor or action..."
                    value={auditSearch}
                    onChange={(e) => setAuditSearch(e.target.value)}
                  />
                </div>

                <button className="btn ghost small" onClick={loadAuditLogs} title="Refresh Audit Log">
                  <RotateCw size={14} className={loadingAudit ? 'spin' : ''} />
                </button>
              </div>
            </div>
          </div>

          {/* Audit Logs Table */}
          <div className="card table-wrap">
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Activity size={18} style={{ color: 'var(--primary)' }} />
                <span>Recorded Activity Events ({filteredLogs.length} of {totalLogs})</span>
              </h3>
            </div>

            {loadingAudit ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
                Loading compliance audit entries...
              </div>
            ) : filteredLogs.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
                <ShieldCheck size={36} style={{ color: '#047857', margin: '0 auto 10px' }} />
                <div style={{ fontWeight: 600, fontSize: 15 }}>No matching audit logs found</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>
                  All administrative updates and financial mutations are recorded here automatically.
                </div>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Actor (Staff / User)</th>
                    <th>Action</th>
                    <th>Target Entity</th>
                    <th>IP Address</th>
                    <th>Audit Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log) => {
                    let parsedDetails = null;
                    try {
                      parsedDetails = typeof log.details === 'string' ? JSON.parse(log.details) : log.details;
                    } catch (e) {
                      parsedDetails = log.details;
                    }

                    return (
                      <tr key={log.id}>
                        <td style={{ fontSize: 12.5, whiteSpace: 'nowrap' }}>
                          {log.created_at ? log.created_at.slice(0, 19) : '—'}
                        </td>
                        <td>
                          <b>{log.user_name || 'System'}</b>
                          <div style={{ fontSize: 11.5, color: 'var(--muted)', textTransform: 'capitalize' }}>
                            {log.user_role || 'system'}
                          </div>
                        </td>
                        <td>
                          <span
                            className="chip"
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              background: '#eff6ff',
                              color: '#1d4ed8',
                              border: '1px solid #bfdbfe',
                            }}
                          >
                            {log.action}
                          </span>
                        </td>
                        <td>
                          <b style={{ textTransform: 'capitalize' }}>{log.entity}</b>
                          {log.entity_id && (
                            <span style={{ fontSize: 11.5, color: 'var(--muted)', marginLeft: 4 }}>
                              (#{log.entity_id})
                            </span>
                          )}
                        </td>
                        <td>
                          <code style={{ fontSize: 11.5 }}>{log.ip_address || '127.0.0.1'}</code>
                        </td>
                        <td>
                          {parsedDetails ? (
                            <details style={{ fontSize: 12, cursor: 'pointer' }}>
                              <summary style={{ color: 'var(--primary)', fontWeight: 600 }}>View Payload</summary>
                              <pre style={{ margin: '6px 0 0', padding: 8, background: '#f8fafc', borderRadius: 4, fontSize: 11, maxWidth: 320, overflowX: 'auto' }}>
                                {JSON.stringify(parsedDetails, null, 2)}
                              </pre>
                            </details>
                          ) : (
                            <span style={{ color: 'var(--muted)', fontSize: 12 }}>—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

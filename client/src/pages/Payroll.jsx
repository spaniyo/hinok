import { useState, useEffect } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useToast } from '../toast.jsx';
import { PageHeader, Badge, Stat, money, Modal, Field, Spinner } from '../components/Ui.jsx';
import {
  CreditCard,
  DollarSign,
  Users,
  Play,
  Calendar,
  Download,
  Printer,
  ChevronRight,
  FileText,
  Building,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';

export default function Payroll() {
  const { user } = useAuth();
  const toast = useToast();
  const isAdminOrAccountant = ['admin', 'accountant'].includes(user?.role);

  const [runs, setRuns] = useState([]);
  const [stats, setStats] = useState({ total_disbursed: 0, total_runs: 0, last_month_payout: 0 });
  const [loading, setLoading] = useState(true);
  const [selectedRun, setSelectedRun] = useState(null);
  const [runDetails, setRunDetails] = useState({ run: null, items: [] });
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Run Payroll Modal
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [targetMonth, setTargetMonth] = useState(new Date().toISOString().slice(0, 7));
  const [customTitle, setCustomTitle] = useState('');
  const [processing, setProcessing] = useState(false);

  // Payslip Modal
  const [payslipItem, setPayslipItem] = useState(null);

  const loadPayrollData = () => {
    if (!isAdminOrAccountant) return;
    setLoading(true);
    api('/payroll/runs')
      .then((data) => {
        setRuns(data.runs || []);
        setStats(data.stats || { total_disbursed: 0, total_runs: 0, last_month_payout: 0 });
        if (data.runs && data.runs.length > 0 && !selectedRun) {
          viewRunDetails(data.runs[0].id);
        }
      })
      .catch((err) => toast.error(err.message || 'Failed to load payroll history'))
      .finally(() => setLoading(false));
  };

  const viewRunDetails = (runId) => {
    setSelectedRun(runId);
    setLoadingDetails(true);
    api(`/payroll/runs/${runId}`)
      .then((data) => {
        setRunDetails(data || { run: null, items: [] });
      })
      .catch((err) => toast.error(err.message || 'Failed to load run details'))
      .finally(() => setLoadingDetails(false));
  };

  useEffect(() => {
    if (isAdminOrAccountant) {
      loadPayrollData();
    } else {
      setLoading(false);
    }
  }, [user?.role]);

  if (!isAdminOrAccountant) {
    return (
      <div>
        <PageHeader
          kicker="Finance & Accounts · Staff Compensation"
          title="Staff Payroll & Disbursements"
          description="Institutional compensation cycles, statutory tax withholdings, and verifiable staff payslips."
        />
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px', marginTop: 20 }}>
          <ShieldCheck size={48} style={{ color: 'var(--muted)', margin: '0 auto 16px', display: 'block' }} />
          <h3 style={{ margin: '0 0 8px' }}>Administrative Access Restricted</h3>
          <p style={{ color: 'var(--muted)', maxWidth: 460, margin: '0 auto' }}>
            Staff payroll registers, salary disbursement batches, and statutory deductions are strictly restricted to the School Administration and Accounts Directorate.
          </p>
        </div>
      </div>
    );
  }

  const handleGeneratePayroll = async (e) => {
    e.preventDefault();
    setProcessing(true);
    try {
      const res = await api('/payroll/generate', {
        method: 'POST',
        body: JSON.stringify({
          month: targetMonth,
          title: customTitle || undefined,
        }),
      });
      toast.success(res.message || 'Monthly payroll processed successfully');
      setIsGenerateModalOpen(false);
      loadPayrollData();
      if (res.run_id) viewRunDetails(res.run_id);
    } catch (err) {
      toast.error(err.message || 'Failed to generate payroll');
    } finally {
      setProcessing(false);
    }
  };

  const openPayslip = (itemId) => {
    api(`/payroll/payslip/${itemId}`)
      .then((data) => setPayslipItem(data))
      .catch((err) => toast.error(err.message || 'Failed to fetch payslip'));
  };

  const printPayslip = () => {
    window.print();
  };

  return (
    <div className="payroll-page">
      <div className="no-print">
        <PageHeader
          kicker="Staff Compensation & HR"
          title="Staff Payroll Engine"
          description="Automated 1-click monthly salary disbursements, HRA allowances, PF/tax deductions, and official employee payslips."
          chip="Statutory Compliant · Instant Slip"
          actions={
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => {
                  setTargetMonth(new Date().toISOString().slice(0, 7));
                  setCustomTitle('');
                  setIsGenerateModalOpen(true);
                }}
                className="btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <Play size={16} />
                <span>Run Monthly Payroll</span>
              </button>
            </div>
          }
        />

        {/* Financial KPI Stats */}
        <div className="grid stats" style={{ marginBottom: 24 }}>
          <Stat
            label="Latest Monthly Payout"
            value={money(stats.last_month_payout || 0)}
            sub="Disbursed to active staff"
            icon={CreditCard}
            trend="+0.0% standard run"
          />
          <Stat
            label="Total Cumulative Payout"
            value={money(stats.total_disbursed || 0)}
            sub="All recorded payroll runs"
            icon={DollarSign}
          />
          <Stat
            label="Payroll Runs Logged"
            value={stats.total_runs}
            sub="Fiscal records on file"
            icon={Calendar}
          />
        </div>

        {/* Two-Column Layout: Runs List & Detailed Run View */}
        <div className="grid two" style={{ gridTemplateColumns: '1fr 1.6fr', alignItems: 'start', gap: 20 }}>
          {/* Left Column: Payroll Runs History */}
          <div className="card" style={{ padding: '20px 22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0 }}>Payroll Runs</h3>
              </div>
              <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 600 }}>{runs.length} runs</span>
            </div>

            {loading ? (
              <Spinner size="sm" text="Loading payroll runs…" />
            ) : runs.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>
                No payroll runs found. Click "Run Monthly Payroll" to disburse salaries.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {runs.map((r) => {
                  const isSelected = selectedRun === r.id;
                  return (
                    <div
                      key={r.id}
                      onClick={() => viewRunDetails(r.id)}
                      style={{
                        padding: '14px 16px',
                        borderRadius: 'var(--radius-md)',
                        border: isSelected ? '2px solid var(--primary)' : '1px solid var(--line)',
                        background: isSelected ? 'var(--primary-light)' : 'var(--bg-subtle)',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                        <strong style={{ fontSize: 14, color: isSelected ? 'var(--primary)' : 'var(--ink)' }}>
                          {r.title || r.month}
                        </strong>
                        <Badge tone={r.status === 'paid' ? 'paid' : 'active'}>{r.status}</Badge>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12.5, color: 'var(--muted)' }}>
                        <span>{r.total_staff} Staff Members</span>
                        <b style={{ color: 'var(--ink)', fontSize: 13.5 }}>{money(r.net_amount)}</b>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Detailed Staff Breakdown */}
          <div className="card" style={{ padding: '20px 22px' }}>
            {loadingDetails ? (
              <Spinner text="Calculating staff compensation…" subText="Loading allowances and deductions" />
            ) : !runDetails.run ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
                Select a payroll run from the left panel to inspect breakdown and payslips.
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h3 style={{ margin: '0 0 4px', fontSize: 16 }}>{runDetails.run.title}</h3>
                    <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                      Processed on {new Date(runDetails.run.processed_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 700 }}>Total Net Pay</div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--ok)' }}>{money(runDetails.run.net_amount)}</div>
                  </div>
                </div>

                {/* Summary Strip */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: 10,
                    padding: '12px 14px',
                    background: 'var(--bg-subtle)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--line)',
                    marginBottom: 16,
                    fontSize: 12.5,
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--muted)', display: 'block', fontSize: 11 }}>Gross Pay:</span>
                    <b>{money(runDetails.run.gross_amount)}</b>
                  </div>
                  <div>
                    <span style={{ color: 'var(--muted)', display: 'block', fontSize: 11 }}>PF & Deductions:</span>
                    <b style={{ color: 'var(--danger)' }}>-{money(runDetails.run.deductions_amount)}</b>
                  </div>
                  <div>
                    <span style={{ color: 'var(--muted)', display: 'block', fontSize: 11 }}>Status:</span>
                    <Badge tone="paid">Direct Bank Transfer</Badge>
                  </div>
                </div>

                {/* Staff Breakdown Table */}
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Employee</th>
                        <th>Designation</th>
                        <th>Basic</th>
                        <th>HRA (+20%)</th>
                        <th>PF (-12%)</th>
                        <th>Net Pay</th>
                        <th>Slip</th>
                      </tr>
                    </thead>
                    <tbody>
                      {runDetails.items.map((it) => (
                        <tr key={it.id}>
                          <td>
                            <div>
                              <b>{it.staff_name}</b>
                              <div style={{ fontSize: 11, color: 'var(--muted)' }}>{it.employee_id || 'HIS-STAFF'}</div>
                            </div>
                          </td>
                          <td>
                            <span style={{ fontSize: 12 }}>{it.designation}</span>
                          </td>
                          <td>{money(it.basic_salary)}</td>
                          <td style={{ color: 'var(--ok)' }}>+{money(it.allowances)}</td>
                          <td style={{ color: 'var(--danger)' }}>-{money(it.deductions)}</td>
                          <td>
                            <b style={{ color: 'var(--ink)' }}>{money(it.net_salary)}</b>
                          </td>
                          <td>
                            <button
                              type="button"
                              onClick={() => openPayslip(it.id)}
                              className="btn small ghost"
                              style={{ padding: '4px 8px', fontSize: 11.5 }}
                              title="View and Print Salary Slip"
                            >
                              <FileText size={13} />
                              <span>Slip</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 1-Click Run Payroll Modal */}
      {isGenerateModalOpen && (
        <Modal
          title="Run Monthly Staff Payroll"
          onClose={() => setIsGenerateModalOpen(false)}
        >
          <form onSubmit={handleGeneratePayroll}>
            <p style={{ color: 'var(--muted)', fontSize: 13.5, marginBottom: 16, lineHeight: 1.5 }}>
              This will calculate salaries for all active staff members in the school, adding standard 20% HRA allowances and applying 12% PF statutory deductions.
            </p>

            <Field label="Payroll Month (YYYY-MM)">
              <input
                type="month"
                value={targetMonth}
                onChange={(e) => setTargetMonth(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--line)',
                  background: 'var(--bg-card)',
                  color: 'var(--ink)',
                }}
              />
            </Field>

            <Field label="Payroll Run Title (Optional)">
              <input
                type="text"
                placeholder={`${targetMonth} Monthly Staff Payroll`}
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--line)',
                  background: 'var(--bg-card)',
                  color: 'var(--ink)',
                }}
              />
            </Field>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button
                type="button"
                onClick={() => setIsGenerateModalOpen(false)}
                className="btn ghost"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={processing}
                className="btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <Play size={15} />
                <span>{processing ? 'Processing Salaries…' : 'Disburse & Save Payroll'}</span>
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Official Printable Payslip Modal */}
      {payslipItem && (
        <Modal
          title={`Salary Slip — ${payslipItem.staff_name}`}
          onClose={() => setPayslipItem(null)}
        >
          <div className="printable-payslip-content" style={{ padding: '10px 4px' }}>
            {/* Payslip Header */}
            <div style={{ borderBottom: '2px solid #0f172a', paddingBottom: 14, marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 style={{ margin: '0 0 2px', fontSize: 18, fontWeight: 900, color: '#0f172a' }}>
                    {payslipItem.school_name || 'Hinok International Academy'}
                  </h2>
                  <div style={{ fontSize: 11.5, color: '#64748b' }}>
                    {payslipItem.school_address || '12 Cypress Grove, Whitefield'}, {payslipItem.school_city || 'Bengaluru'}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ background: '#f1f5f9', padding: '4px 10px', borderRadius: 6, fontWeight: 800, fontSize: 12, color: '#0f172a' }}>
                    PAYSLIP · {payslipItem.month}
                  </div>
                </div>
              </div>
            </div>

            {/* Employee Details Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '8px 20px',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                padding: '12px 16px',
                marginBottom: 16,
                fontSize: 12,
              }}
            >
              <div><span style={{ color: '#64748b' }}>Employee Name:</span> <b>{payslipItem.staff_name}</b></div>
              <div><span style={{ color: '#64748b' }}>Employee ID:</span> <b>{payslipItem.employee_id || 'HIS-STAFF-01'}</b></div>
              <div><span style={{ color: '#64748b' }}>Department:</span> <b>{payslipItem.department || 'Academics'}</b></div>
              <div><span style={{ color: '#64748b' }}>Designation:</span> <b>{payslipItem.designation || 'Teacher'}</b></div>
              <div><span style={{ color: '#64748b' }}>Payment Mode:</span> <b>Bank Transfer (NEFT)</b></div>
              <div><span style={{ color: '#64748b' }}>Disbursed Date:</span> <b>{payslipItem.paid_on || 'Today'}</b></div>
            </div>

            {/* Earnings vs Deductions Table */}
            <div style={{ border: '1px solid #e2e8f0', borderRadius: 8, overflow: 'hidden', marginBottom: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', background: '#f1f5f9', fontWeight: 800, fontSize: 12, borderBottom: '1px solid #e2e8f0' }}>
                <div style={{ padding: '8px 12px', borderRight: '1px solid #e2e8f0' }}>EARNINGS</div>
                <div style={{ padding: '8px 12px' }}>DEDUCTIONS</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', fontSize: 12.5 }}>
                {/* Earnings Column */}
                <div style={{ padding: '10px 12px', borderRight: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span>Basic Salary:</span>
                    <b>{money(payslipItem.basic_salary)}</b>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span>HRA / Special Allowance:</span>
                    <b style={{ color: '#059669' }}>+{money(payslipItem.allowances)}</b>
                  </div>
                  <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 6, marginTop: 10, display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}>
                    <span>Gross Earnings:</span>
                    <span>{money(Number(payslipItem.basic_salary) + Number(payslipItem.allowances))}</span>
                  </div>
                </div>

                {/* Deductions Column */}
                <div style={{ padding: '10px 12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span>Provident Fund (PF):</span>
                    <b style={{ color: '#dc2626' }}>-{money(payslipItem.deductions)}</b>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span>Unpaid Leave Deductions:</span>
                    <span>₹0</span>
                  </div>
                  <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 6, marginTop: 10, display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}>
                    <span>Total Deductions:</span>
                    <span style={{ color: '#dc2626' }}>-{money(payslipItem.deductions)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Net Pay Highlight */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#ecfdf5',
                border: '1px solid #a7f3d0',
                borderRadius: 8,
                padding: '12px 16px',
                marginBottom: 20,
              }}
            >
              <div>
                <span style={{ fontSize: 11.5, fontWeight: 700, color: '#065f46', textTransform: 'uppercase' }}>Net Take-Home Pay</span>
                <div style={{ fontSize: 11, color: '#047857' }}>Transferred directly to registered employee salary account</div>
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#065f46' }}>
                {money(payslipItem.net_salary)}
              </div>
            </div>

            {/* Signature Block */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 30, paddingTop: 16, borderTop: '1px dashed #cbd5e1', fontSize: 11, color: '#64748b' }}>
              <div>System-generated document · Hinok Payroll Engine</div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ width: 120, borderBottom: '1px solid #64748b', marginBottom: 4 }}></div>
                <b>Authorized Finance Officer</b>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
              <button
                type="button"
                onClick={() => setPayslipItem(null)}
                className="btn ghost"
              >
                Close
              </button>
              <button
                type="button"
                onClick={printPayslip}
                className="btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <Printer size={15} />
                <span>Print Payslip</span>
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Print Stylesheet for Payslip */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-payslip-content, .printable-payslip-content * {
            visibility: visible;
          }
          .printable-payslip-content {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px !important;
          }
          .no-print, .modal-backdrop {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}

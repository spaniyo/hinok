import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { Badge, money, PageHeader, EmptyState, Field, ValidatedForm, Pagination, usePagination } from '../components/Ui.jsx';
import { useAuth } from '../auth.jsx';
import { useToast } from '../toast.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  CreditCard,
  CheckCircle,
  Clock,
  AlertTriangle,
  Receipt,
  FileSpreadsheet,
  Edit2,
  Printer,
  X,
  CheckCircle2,
  Download,
  QrCode,
  Search,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Bell,
  Plus,
  Percent,
  Award,
  Users,
  Send,
  Trash2,
  Wallet,
  TrendingUp,
  DollarSign,
  Building,
  FileText,
  Save,
} from 'lucide-react';

export default function Fees() {
  const { user } = useAuth();
  const toast = useToast();
  const canPay = ['admin', 'accountant'].includes(user.role);

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'invoices';
  const setActiveTab = (tab) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (tab === 'invoices') next.delete('tab');
      else next.set('tab', tab);
      return next;
    });
  };
  const [invoices, setInvoices] = useState([]);
  const [structure, setStructure] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [payModalInvoice, setPayModalInvoice] = useState(null);
  const [paying, setPaying] = useState(false);

  // Defaulters & Reminders state
  const [defaulters, setDefaulters] = useState([]);
  const [loadingDefaulters, setLoadingDefaulters] = useState(false);
  const [reminding, setReminding] = useState(false);
  const [showRemindModal, setShowRemindModal] = useState(false);
  const [remindMessage, setRemindMessage] = useState(
    'Dear Parent, this is an institutional reminder to clear outstanding fee balances for your ward to prevent administrative late penalties.'
  );

  // Accounts & Operating Expenses state
  const [financeSummary, setFinanceSummary] = useState(null);
  const [expensesList, setExpensesList] = useState([]);
  const [expenseHeads, setExpenseHeads] = useState([]);
  const [incomesList, setIncomesList] = useState([]);
  const [incomeHeads, setIncomeHeads] = useState([]);
  const [expenseHeadFilter, setExpenseHeadFilter] = useState('all');
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    expense_head_id: '',
    name: '',
    amount: '',
    date: new Date().toISOString().slice(0, 10),
    invoice_number: '',
    description: '',
  });
  const [incomeForm, setIncomeForm] = useState({
    income_head_id: '',
    name: '',
    amount: '',
    date: new Date().toISOString().slice(0, 10),
    description: '',
  });

  // Fee Structures & Forecasting state
  const [classesList, setClassesList] = useState([]);
  const [feeHeads, setFeeHeads] = useState([]);
  const [forecastData, setForecastData] = useState(null);
  const [loadingForecast, setLoadingForecast] = useState(false);
  const [showStructureModal, setShowStructureModal] = useState(false);
  const [savingStructure, setSavingStructure] = useState(false);
  const [structForm, setStructForm] = useState({
    class_id: '',
    fee_head_id: '',
    new_head_name: '',
    frequency: 'annual',
    amount: '',
  });

  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generateForm, setGenerateForm] = useState({
    class_id: '',
    fee_head_id: '',
    amount: '',
    due_date: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
  });

  // Concessions state
  const [concessions, setConcessions] = useState([]);
  const [loadingConcessions, setLoadingConcessions] = useState(false);
  const [showConcessionModal, setShowConcessionModal] = useState(false);
  const [studentsList, setStudentsList] = useState([]);
  const [concessionForm, setConcessionForm] = useState({
    student_id: '',
    name: 'Sibling Scholarship',
    type: 'percentage',
    value: 15,
    reason: 'Younger sibling concession',
  });

  function load() {
    const q = status ? `?status=${status}` : '';
    api(`/fees/invoices${q}`).then(setInvoices);
    api('/fees/structure').then(setStructure);
  }

  function loadForecast() {
    setLoadingForecast(true);
    api('/fees/forecast')
      .then(setForecastData)
      .catch(() => {})
      .finally(() => setLoadingForecast(false));
    api('/fees/heads').then(setFeeHeads).catch(() => {});
    api('/academics/classes').then((d) => setClassesList(d.classes || [])).catch(() => {});
  }

  function loadDefaulters() {
    setLoadingDefaulters(true);
    api('/fees/defaulters')
      .then(setDefaulters)
      .catch((err) => toast.error(err.message || 'Failed to load defaulters'))
      .finally(() => setLoadingDefaulters(false));
  }

  function loadConcessions() {
    setLoadingConcessions(true);
    api('/fees/concessions')
      .then(setConcessions)
      .catch((err) => toast.error(err.message || 'Failed to load concessions'))
      .finally(() => setLoadingConcessions(false));
  }

  function loadAccounts() {
    api('/fees/finance-summary').then(setFinanceSummary).catch(() => {});
    api('/fees/expenses').then((data) => setExpensesList(data.rows || [])).catch(() => {});
    api('/fees/expense-heads').then((heads) => {
      setExpenseHeads(heads);
      if (heads.length > 0 && !expenseForm.expense_head_id) {
        setExpenseForm((prev) => ({ ...prev, expense_head_id: heads[0].id }));
      }
    }).catch(() => {});
    api('/fees/incomes').then((data) => setIncomesList(data.rows || [])).catch(() => {});
    api('/fees/income-heads').then((heads) => {
      setIncomeHeads(heads);
      if (heads.length > 0 && !incomeForm.income_head_id) {
        setIncomeForm((prev) => ({ ...prev, income_head_id: heads[0].id }));
      }
    }).catch(() => {});
  }

  const handleInstantGatewayPay = async (inv) => {
    setPaying(true);
    try {
      const res = await api('/fees/webhook', {
        method: 'POST',
        body: {
          invoice_id: inv.id,
          amount: inv.amount,
          txn_id: 'PG-SIM-' + Math.floor(100000 + Math.random() * 900000),
          method: 'upi_instant',
        },
      });
      toast.success(`Online payment settled! Receipt #${res.receipt?.receipt_no || 'issued'}`);
      load();
      if (activeTab === 'defaulters') loadDefaulters();
    } catch (err) {
      toast.error(err.message || 'Gateway settlement failed');
    } finally {
      setPaying(false);
    }
  };

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    try {
      await api('/fees/expenses', { method: 'POST', body: expenseForm });
      toast.success('Operating expense voucher recorded');
      setShowExpenseModal(false);
      setExpenseForm({
        expense_head_id: expenseHeads[0]?.id || '',
        name: '',
        amount: '',
        date: new Date().toISOString().slice(0, 10),
        invoice_number: '',
        description: '',
      });
      loadAccounts();
    } catch (err) {
      toast.error(err.message || 'Failed to record expense');
    }
  };

  const handleDeleteExpense = async (id) => {
    if (!window.confirm('Delete this expense voucher?')) return;
    try {
      await api(`/fees/expenses/${id}`, { method: 'DELETE' });
      toast.success('Expense voucher removed');
      loadAccounts();
    } catch (err) {
      toast.error(err.message || 'Failed to delete expense');
    }
  };

  const handleCreateIncome = async (e) => {
    e.preventDefault();
    try {
      await api('/fees/incomes', { method: 'POST', body: incomeForm });
      toast.success('Non-fee income receipt recorded');
      setShowIncomeModal(false);
      setIncomeForm({
        income_head_id: incomeHeads[0]?.id || '',
        name: '',
        amount: '',
        date: new Date().toISOString().slice(0, 10),
        description: '',
      });
      loadAccounts();
    } catch (err) {
      toast.error(err.message || 'Failed to record income');
    }
  };

  const handleDeleteIncome = async (id) => {
    if (!window.confirm('Delete this income record?')) return;
    try {
      await api(`/fees/incomes/${id}`, { method: 'DELETE' });
      toast.success('Income entry removed');
      loadAccounts();
    } catch (err) {
      toast.error(err.message || 'Failed to delete income');
    }
  };

  useEffect(() => {
    load();
    loadForecast();
  }, [status]);

  useEffect(() => {
    if (activeTab === 'defaulters') loadDefaulters();
    if (activeTab === 'concessions') {
      loadConcessions();
      api('/students').then(setStudentsList).catch(() => {});
    }
    if (activeTab === 'accounts') {
      loadAccounts();
    }
    if (activeTab === 'structures') {
      loadForecast();
    }
  }, [activeTab]);

  const handleSaveStructure = async (e) => {
    e.preventDefault();
    if (!structForm.class_id) {
      toast.error('Please select a grade class');
      return;
    }
    if (!structForm.amount || Number(structForm.amount) <= 0) {
      toast.error('Please enter a valid fee amount');
      return;
    }
    setSavingStructure(true);
    try {
      await api('/fees/structures', {
        method: 'POST',
        body: {
          class_id: Number(structForm.class_id),
          fee_head_id: structForm.fee_head_id && structForm.fee_head_id !== 'new' ? Number(structForm.fee_head_id) : undefined,
          fee_head_name: structForm.fee_head_id === 'new' ? structForm.new_head_name.trim() : undefined,
          frequency: structForm.frequency,
          amount: Number(structForm.amount),
        },
      });
      toast.success('Fee structure saved successfully!');
      setShowStructureModal(false);
      setStructForm({ class_id: '', fee_head_id: '', new_head_name: '', frequency: 'annual', amount: '' });
      load();
      loadForecast();
    } catch (err) {
      toast.error(err.message || 'Failed to save fee structure');
    } finally {
      setSavingStructure(false);
    }
  };

  const handleGenerateInvoices = async (e) => {
    e.preventDefault();
    if (!generateForm.class_id) {
      toast.error('Please select a grade class');
      return;
    }
    if (!generateForm.fee_head_id) {
      toast.error('Please select a fee category');
      return;
    }
    if (!generateForm.due_date) {
      toast.error('Please select an invoice due date');
      return;
    }
    setGenerating(true);
    try {
      const res = await api('/fees/generate', {
        method: 'POST',
        body: {
          class_id: Number(generateForm.class_id),
          fee_head_id: Number(generateForm.fee_head_id),
          amount: generateForm.amount ? Number(generateForm.amount) : undefined,
          due_date: generateForm.due_date,
        },
      });
      toast.success(res.message || 'Invoices generated successfully!');
      setShowGenerateModal(false);
      load();
      loadForecast();
    } catch (err) {
      toast.error(err.message || 'Failed to generate invoices');
    } finally {
      setGenerating(false);
    }
  };

  const handleDeleteStructure = async (id) => {
    if (!window.confirm('Delete this approved fee structure?')) return;
    try {
      await api(`/fees/structures/${id}`, { method: 'DELETE' });
      toast.success('Fee structure removed');
      load();
      loadForecast();
    } catch (err) {
      toast.error(err.message || 'Failed to delete fee structure');
    }
  };

  const handleSimulatePayment = async (inv) => {
    setPaying(true);
    try {
      await api(`/fees/collect/${inv.id}`, {
        method: 'POST',
        body: {
          amount: inv.amount,
          payment_method: 'upi',
          transaction_ref: `UPI-${Date.now().toString().slice(-8)}`,
        },
      });
      toast.success(`Payment of ${money(inv.amount)} settled via UPI!`);
      setPayModalInvoice(null);
      load();
      if (activeTab === 'defaulters') loadDefaulters();
    } catch (err) {
      toast.error(err.message || 'Payment simulation failed');
    } finally {
      setPaying(false);
    }
  };

  const handleDispatchReminders = async () => {
    setReminding(true);
    try {
      const res = await api('/fees/defaulters/remind', {
        method: 'POST',
        body: { message: remindMessage },
      });
      toast.success(res.message || 'Payment reminders dispatched successfully!');
      setShowRemindModal(false);
    } catch (err) {
      toast.error(err.message || 'Failed to dispatch reminders');
    } finally {
      setReminding(false);
    }
  };

  const handleAddConcession = async (e) => {
    e.preventDefault();
    if (!concessionForm.student_id) {
      toast.error('Please select a student');
      return;
    }
    try {
      await api('/fees/concessions', {
        method: 'POST',
        body: concessionForm,
      });
      toast.success('Fee concession granted!');
      setShowConcessionModal(false);
      setConcessionForm({
        student_id: '',
        name: 'Sibling Scholarship',
        type: 'percentage',
        value: 15,
        reason: '',
      });
      loadConcessions();
    } catch (err) {
      toast.error(err.message || 'Failed to record concession');
    }
  };

  const handleDeleteConcession = async (id) => {
    if (!window.confirm('Revoke this fee concession?')) return;
    try {
      await api(`/fees/concessions/${id}`, { method: 'DELETE' });
      toast.success('Fee concession revoked');
      loadConcessions();
    } catch (err) {
      toast.error(err.message || 'Failed to revoke concession');
    }
  };

  const totalCollected = invoices.filter((i) => i.status === 'paid').reduce((acc, i) => acc + Number(i.amount || 0), 0);
  const totalPending = invoices.filter((i) => i.status !== 'paid').reduce((acc, i) => acc + Number(i.amount || 0), 0);

  const totalOverdueDebt = defaulters.reduce((acc, d) => acc + Number(d.amount || 0), 0);

  const filteredInvoices = invoices.filter((inv) => {
    if (
      search &&
      !inv.name?.toLowerCase().includes(search.toLowerCase()) &&
      !inv.admission_no?.toLowerCase().includes(search.toLowerCase()) &&
      !inv.head?.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const invoicePagination = usePagination(filteredInvoices, 10);
  const defaulterPagination = usePagination(defaulters, 10);
  const filteredExpenses = expensesList.filter((e) => expenseHeadFilter === 'all' || String(e.expense_head_id) === String(expenseHeadFilter));
  const expensePagination = usePagination(filteredExpenses, 10);

  return (
    <div>
      <PageHeader
        kicker="Finance · Fee Management & Defaulters"
        title="Fees, Concessions & Defaulters"
        description="Fee heads, class tier structures, automated invoice generation, payment receipts, fee concessions, and overdue debt recovery."
        chip={`${invoices.length} invoices · ${money(totalCollected)} collected`}
        actions={
          canPay ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <ImportExport resource="fees" onImported={() => window.location.reload()} />
              <button className="btn small ghost" onClick={() => setShowStructureModal(true)}>
                <Plus size={14} />
                <span>Configure Class Fee</span>
              </button>
              <button className="btn small primary" onClick={() => setShowGenerateModal(true)}>
                <Sparkles size={14} />
                <span>Generate Invoices</span>
              </button>
              {activeTab === 'concessions' && (
                <button className="btn small" onClick={() => setShowConcessionModal(true)}>
                  <Plus size={14} />
                  <span>Grant Concession</span>
                </button>
              )}
              {activeTab === 'defaulters' && defaulters.length > 0 && (
                <button className="btn primary small" onClick={() => setShowRemindModal(true)}>
                  <Send size={13} />
                  <span>Remind All Defaulters ({defaulters.length})</span>
                </button>
              )}
            </div>
          ) : null
        }
      />

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
        <button
          className={`btn ${activeTab === 'invoices' ? 'primary' : 'ghost'} small`}
          onClick={() => setActiveTab('invoices')}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <Receipt size={15} />
          <span>Invoices & Ledger</span>
        </button>
        <button
          className={`btn ${activeTab === 'structures' ? 'primary' : 'ghost'} small`}
          onClick={() => setActiveTab('structures')}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <TrendingUp size={15} />
          <span>Fee Structures & Forecasting</span>
        </button>
        <button
          className={`btn ${activeTab === 'defaulters' ? 'primary' : 'ghost'} small`}
          onClick={() => setActiveTab('defaulters')}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <AlertTriangle size={15} />
          <span>Overdue Defaulters & Reminders</span>
          {defaulters.length > 0 && (
            <span className="badge" style={{ marginLeft: 4, background: '#fef2f2', color: '#991b1b' }}>
              {defaulters.length}
            </span>
          )}
        </button>
        <button
          className={`btn ${activeTab === 'concessions' ? 'primary' : 'ghost'} small`}
          onClick={() => setActiveTab('concessions')}
          style={{ display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <Award size={15} />
          <span>Fee Concessions & Scholarships</span>
        </button>
        {canPay && (
          <button
            className={`btn ${activeTab === 'accounts' ? 'primary' : 'ghost'} small`}
            onClick={() => setActiveTab('accounts')}
            style={{ display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <Wallet size={15} />
            <span>Operating Accounts & Cashflow</span>
          </button>
        )}
      </div>

      {/* =========================================================================
          TAB 1: INVOICES & LEDGER (ORIGINAL)
         ========================================================================= */}
      {activeTab === 'invoices' && (
        <>
          {/* Financial Summary Cards */}
          <div className="grid stats" style={{ marginBottom: 20 }}>
            <div className="card stat">
              <div className="stat-header">
                <span className="k">Total Collections</span>
                <span className="stat-icon" style={{ background: 'var(--ok-light)', color: 'var(--ok)' }}>
                  <CheckCircle size={18} />
                </span>
              </div>
              <div className="v">{money(totalCollected)}</div>
              <div className="s">Settled & cleared invoices</div>
            </div>

            <div className="card stat">
              <div className="stat-header">
                <span className="k">Pending & Overdue</span>
                <span className="stat-icon" style={{ background: 'var(--danger-light)', color: 'var(--danger)' }}>
                  <AlertTriangle size={18} />
                </span>
              </div>
              <div className="v">{money(totalPending)}</div>
              <div className="s">Outstanding fee balance</div>
            </div>
          </div>

          {/* Filters Toolbar */}
          <div className="toolbar">
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All invoice statuses</option>
              <option value="paid">Paid only</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
              <option value="partial">Partial</option>
            </select>

            <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
              <input
                style={{ paddingLeft: 34, width: '100%' }}
                placeholder="Search invoice by student name, admission number, or fee head..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {filteredInvoices.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No invoices found"
              description={search || status ? 'No invoice records match your active filters.' : 'There are no fee invoice records in the system.'}
            />
          ) : (
            <div className="card table-wrap" style={{ marginBottom: 24 }}>
              <table>
                <thead>
                  <tr>
                    <th>Invoice ID</th>
                    <th>Student Details</th>
                    <th>Fee Category</th>
                    <th>Amount</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoicePagination.pagedItems.map((i) => (
                    <tr key={i.id}>
                      <td>
                        <span className="chip" style={{ fontSize: 11, padding: '2px 6px' }}>
                          INV-{i.id.toString().padStart(4, '0')}
                        </span>
                      </td>
                      <td>
                        <Link to={`/students/${i.student_id}`} style={{ fontWeight: 600, color: 'var(--primary)' }}>
                          {i.name}
                        </Link>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                          {i.admission_no} · Grade {i.class_name}
                        </div>
                      </td>
                      <td>{i.head}</td>
                      <td><b>{money(i.amount)}</b></td>
                      <td>{i.due_date}</td>
                      <td><Badge tone={i.status}>{i.status}</Badge></td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          {i.status === 'paid' ? (
                            <button
                              className="btn ghost small"
                              title="Print Official Payment Receipt"
                              onClick={() => setSelectedReceipt(i)}
                              style={{ display: 'flex', alignItems: 'center', gap: 4 }}
                            >
                              <Printer size={13} />
                              <span>Receipt</span>
                            </button>
                          ) : canPay ? (
                            <>
                              <button
                                className="btn small"
                                title="Offline Cash / Bank Collection"
                                onClick={() => setPayModalInvoice(i)}
                                style={{ display: 'flex', alignItems: 'center', gap: 4 }}
                              >
                                <CreditCard size={13} />
                                <span>Collect</span>
                              </button>
                              <button
                                className="btn small ghost"
                                title="Instant Online Payment Gateway Simulation"
                                onClick={() => handleInstantGatewayPay(i)}
                                disabled={paying}
                                style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--primary)' }}
                              >
                                <Sparkles size={13} />
                                <span>Online Gateway</span>
                              </button>
                              <Link className="btn-icon" title="Edit Invoice Details" to={`/fees/invoices/${i.id}/edit`}>
                                <Edit2 size={14} />
                              </Link>
                            </>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination {...invoicePagination} />
            </div>
          )}

          {/* Fee Structure Reference */}
          <div className="card table-wrap">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px 10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileSpreadsheet size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0 }}>Approved Institutional Fee Structures</h3>
              </div>
              <span className="chip" style={{ fontSize: 12 }}>
                {structure.length} Schedulers Active
              </span>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Grade Level</th>
                  <th>Fee Category Head</th>
                  <th>Billing Frequency</th>
                  <th>Approved Amount</th>
                </tr>
              </thead>
              <tbody>
                {structure.map((s) => (
                  <tr key={s.id}>
                    <td><b>Grade {s.class_name}</b></td>
                    <td>{s.head}</td>
                    <td>
                      <span className="chip" style={{ textTransform: 'capitalize', fontSize: 11.5 }}>
                        {s.frequency}
                      </span>
                    </td>
                    <td><b>{money(s.amount)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* =========================================================================
          TAB 5: FEE STRUCTURES & REVENUE FORECASTING
         ========================================================================= */}
      {activeTab === 'structures' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Top Forecasting KPI Cards */}
          <div className="grid stats">
            <div className="card stat">
              <div className="stat-header">
                <span className="k">Total Enrolled Strength</span>
                <span className="stat-icon" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                  <Users size={18} />
                </span>
              </div>
              <div className="v">{forecastData?.summary?.total_students || 0} Students</div>
              <div className="s">Active students across all grades</div>
            </div>

            <div className="card stat">
              <div className="stat-header">
                <span className="k">Grand Revenue Forecast (100% Potential)</span>
                <span className="stat-icon" style={{ background: 'var(--ok-light)', color: 'var(--ok)' }}>
                  <TrendingUp size={18} />
                </span>
              </div>
              <div className="v">{money(forecastData?.summary?.grand_projected_revenue || 0)}</div>
              <div className="s">Approved class fees × enrolled students</div>
            </div>

            <div className="card stat">
              <div className="stat-header">
                <span className="k">Actual Invoiced Revenue</span>
                <span className="stat-icon" style={{ background: '#f3e8ff', color: '#7e22ce' }}>
                  <Receipt size={18} />
                </span>
              </div>
              <div className="v">{money(forecastData?.summary?.grand_invoiced || 0)}</div>
              <div className="s">Billed via formal student invoices</div>
            </div>

            <div className="card stat">
              <div className="stat-header">
                <span className="k">Collection Efficiency</span>
                <span className="stat-icon" style={{ background: '#ecfdf5', color: '#047857' }}>
                  <CheckCircle size={18} />
                </span>
              </div>
              <div className="v">{forecastData?.summary?.collection_efficiency_pct || 0}%</div>
              <div className="s">{money(forecastData?.summary?.grand_collected || 0)} recovered</div>
            </div>
          </div>

          {/* Class-by-Class Revenue Forecasting & Quick Invoicing Table */}
          <div className="card table-wrap" style={{ margin: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--line)', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <TrendingUp size={20} style={{ color: 'var(--primary)' }} />
                <div>
                  <h3 style={{ margin: 0, fontSize: 16 }}>Class-by-Class Revenue Forecast & Bill Generator</h3>
                  <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                    Forecasts expected income based on active student strength and approved fee heads. Generate batch student invoices in 1-click.
                  </div>
                </div>
              </div>

              {canPay && (
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn small ghost" onClick={() => setShowStructureModal(true)}>
                    <Plus size={13} />
                    <span>Configure Class Fee</span>
                  </button>
                  <button className="btn small primary" onClick={() => setShowGenerateModal(true)}>
                    <Sparkles size={13} />
                    <span>Batch Bill Class</span>
                  </button>
                </div>
              )}
            </div>

            <table>
              <thead>
                <tr>
                  <th>Grade / Class</th>
                  <th>Active Strength</th>
                  <th>Approved Fee Schedulers</th>
                  <th>Fee per Student</th>
                  <th>Projected Revenue (Forecast)</th>
                  <th>Collection Progress</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {forecastData?.classes?.map((c) => (
                  <tr key={c.class_id}>
                    <td><b>Grade {c.class_name}</b></td>
                    <td>
                      <span className="chip" style={{ fontSize: 12, fontWeight: 700 }}>
                        {c.enrolled_students} Students
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {c.fee_structures && c.fee_structures.length > 0 ? (
                          c.fee_structures.map((st) => (
                            <span key={st.id} className="badge" style={{ fontSize: 11, background: 'var(--bg-subtle)', border: '1px solid var(--line)' }}>
                              {st.head_name}: <b>{money(st.amount)}</b>
                            </span>
                          ))
                        ) : (
                          <span style={{ fontSize: 12, color: 'var(--muted)' }}>No fee configured</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <b>{money(c.fee_per_student)}</b>
                    </td>
                    <td>
                      <b style={{ color: 'var(--primary)', fontSize: 14 }}>
                        {money(c.projected_revenue)}
                      </b>
                    </td>
                    <td>
                      <div>
                        <div style={{ fontSize: 11.5, display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                          <span>{money(c.actual_collected)} paid</span>
                          <span style={{ color: 'var(--muted)' }}>{c.collection_efficiency_pct}%</span>
                        </div>
                        <div style={{ height: 6, background: '#e2e8f0', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${Math.min(100, c.collection_efficiency_pct)}%`, background: 'var(--ok)' }} />
                        </div>
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          className="btn small ghost"
                          style={{ fontSize: 11.5 }}
                          title="Add a fee category to this specific class"
                          onClick={() => {
                            setStructForm((prev) => ({ ...prev, class_id: String(c.class_id) }));
                            setShowStructureModal(true);
                          }}
                        >
                          <Plus size={12} />
                          <span>Add Fee</span>
                        </button>
                        <button
                          className="btn small"
                          style={{ fontSize: 11.5 }}
                          title="Generate invoices for all students in this class"
                          disabled={c.enrolled_students === 0 || !c.fee_structures?.length}
                          onClick={() => {
                            setGenerateForm((prev) => ({
                              ...prev,
                              class_id: String(c.class_id),
                              fee_head_id: c.fee_structures?.[0]?.fee_head_id ? String(c.fee_structures[0].fee_head_id) : '',
                              amount: c.fee_structures?.[0]?.amount ? String(c.fee_structures[0].amount) : '',
                            }));
                            setShowGenerateModal(true);
                          }}
                        >
                          <Sparkles size={12} />
                          <span>Bill Class</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Master Approved Fee Structures Table */}
          <div className="card table-wrap" style={{ margin: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--line)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <FileSpreadsheet size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0, fontSize: 15 }}>Master Approved Institutional Fee Schedulers</h3>
              </div>
              <span className="chip" style={{ fontSize: 12 }}>
                {structure.length} Active Schedulers
              </span>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Grade Level</th>
                  <th>Fee Category Head</th>
                  <th>Billing Frequency</th>
                  <th>Approved Amount</th>
                  {canPay && <th style={{ textAlign: 'right' }}>Action</th>}
                </tr>
              </thead>
              <tbody>
                {structure.map((s) => (
                  <tr key={s.id}>
                    <td><b>Grade {s.class_name}</b></td>
                    <td>{s.head}</td>
                    <td>
                      <span className="chip" style={{ textTransform: 'capitalize', fontSize: 11.5 }}>
                        {s.frequency}
                      </span>
                    </td>
                    <td><b>{money(s.amount)}</b></td>
                    {canPay && (
                      <td style={{ textAlign: 'right' }}>
                        <button
                          className="btn-icon danger"
                          title="Delete Fee Structure"
                          onClick={() => handleDeleteStructure(s.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 2: OVERDUE DEFAULTERS & BULK REMINDER DISPATCH
         ========================================================================= */}
      {activeTab === 'defaulters' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Defaulter Overview Card */}
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
              <div>
                <h3 style={{ margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <AlertTriangle size={20} style={{ color: '#b91c1c' }} />
                  <span>Fee Defaulters & Overdue Clearance Desk</span>
                </h3>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                  Tracks students with past-due fee invoices. Facilitates 1-click bulk reminder dispatch via institutional notices and SMS.
                </div>
              </div>

              {defaulters.length > 0 && canPay && (
                <button
                  className="btn primary small"
                  onClick={() => setShowRemindModal(true)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                >
                  <Send size={14} />
                  <span>Dispatch Bulk Reminders</span>
                </button>
              )}
            </div>

            {/* Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 18 }}>
              <div style={{ background: '#fef2f2', padding: '12px 16px', borderRadius: 8, border: '1px solid #fecaca' }}>
                <div style={{ fontSize: 12, color: '#991b1b' }}>Total Overdue Debt</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: '#b91c1c', marginTop: 2 }}>
                  {money(totalOverdueDebt)}
                </div>
              </div>
              <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>Overdue Invoices</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--ink)', marginTop: 2 }}>
                  {defaulters.length}
                </div>
              </div>
              <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>Max Days Overdue</div>
                <div style={{ fontSize: 22, fontWeight: 700, color: '#d97706', marginTop: 2 }}>
                  {defaulters.length > 0 ? `${Math.max(...defaulters.map((d) => d.days_overdue || 0))} Days` : '0 Days'}
                </div>
              </div>
            </div>
          </div>

          {/* Defaulters Table */}
          <div className="card table-wrap">
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ margin: 0 }}>Overdue Student Accounts ({defaulters.length})</h3>
            </div>

            {loadingDefaulters ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
                Scanning fee ledger for past-due invoices...
              </div>
            ) : defaulters.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
                <CheckCircle2 size={36} style={{ color: '#16a34a', margin: '0 auto 10px' }} />
                <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--ink)' }}>No Overdue Defaulters!</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>
                  All scheduled fee invoices are settled or within their regular payment grace period.
                </div>
              </div>
            ) : (
              <>
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Grade</th>
                      <th>Fee Category</th>
                      <th>Outstanding Due</th>
                      <th>Due Date</th>
                      <th>Aging Status</th>
                      <th>Parent / Contact</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {defaulterPagination.pagedItems.map((d) => (
                      <tr key={d.id}>
                        <td>
                          <Link to={`/students/${d.student_id}`} style={{ fontWeight: 600, color: 'var(--primary)' }}>
                            {d.student_name}
                          </Link>
                          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{d.admission_no}</div>
                        </td>
                        <td>Grade {d.class_name} ({d.section_name || 'A'})</td>
                        <td>{d.head}</td>
                        <td><b style={{ color: '#b91c1c' }}>{money(d.amount)}</b></td>
                        <td>{d.due_date}</td>
                        <td>
                          <span className="chip" style={{ background: '#fef2f2', color: '#991b1b', fontWeight: 600, fontSize: 11.5 }}>
                            {d.days_overdue} days overdue
                          </span>
                        </td>
                        <td>
                          <div><b>{d.parent_name || 'Parent'}</b></div>
                          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{d.parent_phone || '—'}</div>
                        </td>
                        <td>
                          <button
                            className="btn small"
                            onClick={() => setPayModalInvoice({ ...d, name: d.student_name })}
                            style={{ fontSize: 12, padding: '3px 8px' }}
                          >
                            Collect
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <Pagination {...defaulterPagination} />
              </>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          TAB 3: FEE CONCESSIONS & SCHOLARSHIPS
         ========================================================================= */}
      {activeTab === 'concessions' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
              <div>
                <h3 style={{ margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Award size={20} style={{ color: 'var(--primary)' }} />
                  <span>Institutional Fee Concessions & Scholarships</span>
                </h3>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                  Manage sibling discounts, staff child waivers, merit scholarships, and need-based fee relief programs.
                </div>
              </div>

              {canPay && (
                <button className="btn small" onClick={() => setShowConcessionModal(true)}>
                  <Plus size={14} />
                  <span>Grant Concession</span>
                </button>
              )}
            </div>
          </div>

          <div className="card table-wrap">
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
              <h3 style={{ margin: 0 }}>Active Concession Registry ({concessions.length})</h3>
            </div>

            {loadingConcessions ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
                Loading concession profiles...
              </div>
            ) : concessions.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
                <Award size={36} style={{ margin: '0 auto 10px', opacity: 0.4 }} />
                <div style={{ fontWeight: 600, fontSize: 15 }}>No Fee Concessions Recorded</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>
                  Grant sibling, merit, or staff-child waivers using the "Grant Concession" button above.
                </div>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Grade</th>
                    <th>Concession Title</th>
                    <th>Waiver Type</th>
                    <th>Value</th>
                    <th>Applicable Fee Head</th>
                    <th>Justification Notes</th>
                    {canPay && <th>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {concessions.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <Link to={`/students/${c.student_id}`} style={{ fontWeight: 600, color: 'var(--primary)' }}>
                          {c.student_name}
                        </Link>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{c.admission_no}</div>
                      </td>
                      <td>Grade {c.class_name}</td>
                      <td><b>{c.name}</b></td>
                      <td>
                        <span className="chip" style={{ fontSize: 11.5, textTransform: 'capitalize' }}>
                          {c.type}
                        </span>
                      </td>
                      <td>
                        <b style={{ color: '#047857' }}>
                          {c.type === 'percentage' ? `${c.value}% OFF` : money(c.value)}
                        </b>
                      </td>
                      <td>{c.fee_head_name || 'All Fee Heads'}</td>
                      <td style={{ fontSize: 12.5, color: 'var(--muted)' }}>{c.reason || '—'}</td>
                      {canPay && (
                        <td>
                          <button
                            className="btn-icon"
                            title="Revoke Concession"
                            onClick={() => handleDeleteConcession(c.id)}
                            style={{ color: '#ef4444' }}
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}


      {/* =========================================================================
          TAB 4: INSTITUTIONAL ACCOUNTS & OPERATING EXPENSES
         ========================================================================= */}
      {activeTab === 'accounts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Cashflow Summary Cards */}
          <div className="grid stats">
            <div className="card stat">
              <div className="stat-header">
                <span className="k">Total Inflow</span>
                <span className="stat-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
                  <TrendingUp size={18} />
                </span>
              </div>
              <div className="v">{money(financeSummary?.total_inflows || 0)}</div>
              <div className="s">{money(financeSummary?.total_fees || 0)} fees + {money(financeSummary?.other_incomes || 0)} misc income</div>
            </div>

            <div className="card stat">
              <div className="stat-header">
                <span className="k">Operating Expenses</span>
                <span className="stat-icon" style={{ background: '#fef2f2', color: '#dc2626' }}>
                  <CreditCard size={18} />
                </span>
              </div>
              <div className="v">{money(financeSummary?.operating_expenses || 0)}</div>
              <div className="s">Campus utilities, labs, maintenance & supplies</div>
            </div>

            <div className="card stat">
              <div className="stat-header">
                <span className="k">Payroll Outflows</span>
                <span className="stat-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
                  <Users size={18} />
                </span>
              </div>
              <div className="v">{money(financeSummary?.payroll_expenses || 0)}</div>
              <div className="s">Disbursed faculty & staff salaries</div>
            </div>

            <div className="card stat">
              <div className="stat-header">
                <span className="k">Net Cashflow Surplus</span>
                <span className="stat-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
                  <Wallet size={18} />
                </span>
              </div>
              <div className="v" style={{ color: (financeSummary?.net_surplus || 0) >= 0 ? '#059669' : '#dc2626' }}>
                {money(financeSummary?.net_surplus || 0)}
              </div>
              <div className="s">Operating cash surplus after overheads</div>
            </div>
          </div>

          {/* Operating Expenses Section */}
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h3 style={{ margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CreditCard size={18} style={{ color: 'var(--danger)' }} />
                  <span>Operating Expenses Register</span>
                </h3>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                  Institutional operational vouchers, bills, facilities, laboratory supplies, and utility invoices.
                </div>
              </div>
              <button className="btn small" onClick={() => setShowExpenseModal(true)}>
                <Plus size={14} />
                <span>Record Expense Voucher</span>
              </button>
            </div>

            {/* Category filter */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
              <button
                className={`chip ${expenseHeadFilter === 'all' ? 'active' : ''}`}
                onClick={() => setExpenseHeadFilter('all')}
                style={{ cursor: 'pointer' }}
              >
                All Categories ({expensesList.length})
              </button>
              {expenseHeads.map((h) => (
                <button
                  key={h.id}
                  className={`chip ${String(expenseHeadFilter) === String(h.id) ? 'active' : ''}`}
                  onClick={() => setExpenseHeadFilter(h.id)}
                  style={{ cursor: 'pointer' }}
                >
                  {h.name}
                </button>
              ))}
            </div>

            {expensesList.filter((e) => expenseHeadFilter === 'all' || String(e.expense_head_id) === String(expenseHeadFilter)).length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>
                No expense vouchers recorded under this category.
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Expense Title</th>
                      <th>Category</th>
                      <th>Voucher / Invoice #</th>
                      <th>Amount</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expensePagination.pagedItems.map((e) => (
                      <tr key={e.id}>
                        <td>{e.date}</td>
                        <td>
                          <b>{e.name}</b>
                          {e.description && <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{e.description}</div>}
                        </td>
                        <td><span className="badge">{e.head_name || 'General'}</span></td>
                        <td><span className="chip" style={{ fontSize: 11 }}>{e.invoice_number || '—'}</span></td>
                        <td><b style={{ color: 'var(--danger)' }}>{money(e.amount)}</b></td>
                        <td>
                          <button
                            className="btn-icon danger"
                            title="Delete voucher"
                            onClick={() => handleDeleteExpense(e.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <Pagination {...expensePagination} />
              </div>
            )}
          </div>

          {/* Non-Fee Miscellaneous Incomes Section */}
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h3 style={{ margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <TrendingUp size={18} style={{ color: 'var(--ok)' }} />
                  <span>Non-Fee Income & Grants</span>
                </h3>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                  Auditorium rentals, trust grants, cafeteria royalties, campus uniform store sales, and donations.
                </div>
              </div>
              <button className="btn small ghost" onClick={() => setShowIncomeModal(true)}>
                <Plus size={14} />
                <span>Record Non-Fee Income</span>
              </button>
            </div>

            {incomesList.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--muted)' }}>
                No non-fee income receipts recorded yet.
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Income Title</th>
                      <th>Category</th>
                      <th>Amount</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {incomesList.map((inc) => (
                      <tr key={inc.id}>
                        <td>{inc.date}</td>
                        <td>
                          <b>{inc.name}</b>
                          {inc.description && <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{inc.description}</div>}
                        </td>
                        <td><span className="badge admitted">{inc.head_name || 'Miscellaneous'}</span></td>
                        <td><b style={{ color: 'var(--ok)' }}>+{money(inc.amount)}</b></td>
                        <td>
                          <button
                            className="btn-icon danger"
                            title="Delete income entry"
                            onClick={() => handleDeleteIncome(inc.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: BULK REMINDER DISPATCH
         ========================================================================= */}
      {showRemindModal && (
        <div className="cmd-backdrop" onClick={() => setShowRemindModal(false)}>
          <div className="cmd-modal" style={{ maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Send size={18} style={{ color: '#2563eb' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Dispatch Overdue Fee Reminders</h3>
              </div>
              <button className="cmd-close" onClick={() => setShowRemindModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div style={{ padding: 20 }}>
              <div style={{ background: '#f8fafc', padding: 14, borderRadius: 8, border: '1px solid var(--border)', marginBottom: 16, fontSize: 13 }}>
                <div>Total Overdue Debt to Recover: <b>{money(totalOverdueDebt)}</b></div>
                <div>Target Accounts: <b>{defaulters.length} Overdue Invoices</b></div>
              </div>
              <Field label="Reminder Message / Circular Body">
                <textarea
                  rows={4}
                  value={remindMessage}
                  onChange={(e) => setRemindMessage(e.target.value)}
                  style={{ width: '100%', fontSize: 13, padding: 10 }}
                  required
                />
              </Field>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
                <button className="btn ghost" onClick={() => setShowRemindModal(false)}>Cancel</button>
                <button className="btn primary" disabled={reminding} onClick={handleDispatchReminders}>
                  {reminding ? 'Dispatching…' : `Send to All (${defaulters.length})`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* =========================================================================
          MODAL: RECORD OPERATING EXPENSE
         ========================================================================= */}
      {showExpenseModal && (
        <div className="cmd-backdrop" onClick={() => setShowExpenseModal(false)}>
          <div className="cmd-modal" style={{ maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CreditCard size={18} style={{ color: 'var(--danger)' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Record Operating Expense Voucher</h3>
              </div>
              <button className="cmd-close" onClick={() => setShowExpenseModal(false)}>
                <X size={18} />
              </button>
            </div>
            <ValidatedForm className="grid" style={{ padding: 20 }} onSubmit={handleCreateExpense}>
              <Field label="Expense Category / Head">
                <select
                  value={expenseForm.expense_head_id}
                  onChange={(e) => setExpenseForm({ ...expenseForm, expense_head_id: e.target.value })}
                  required
                >
                  {expenseHeads.map((h) => (
                    <option key={h.id} value={h.id}>{h.name}</option>
                  ))}
                </select>
              </Field>

              <Field label="Expense Title / Payee">
                <input
                  value={expenseForm.name}
                  onChange={(e) => setExpenseForm({ ...expenseForm, name: e.target.value })}
                  placeholder="e.g. Science Lab Reagents & Chemical Flasks"
                  required
                />
              </Field>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Field label="Amount (₹ / $)">
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                    placeholder="e.g. 14500"
                    required
                  />
                </Field>

                <Field label="Voucher / Bill Date">
                  <input
                    type="date"
                    value={expenseForm.date}
                    onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                    required
                  />
                </Field>
              </div>

              <Field label="Invoice / Reference Number">
                <input
                  value={expenseForm.invoice_number}
                  onChange={(e) => setExpenseForm({ ...expenseForm, invoice_number: e.target.value })}
                  placeholder="e.g. INV-VENDOR-8941"
                />
              </Field>

              <Field label="Description / Institutional Purpose">
                <textarea
                  rows={2}
                  value={expenseForm.description}
                  onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                  placeholder="Notes on budget approval or purpose"
                />
              </Field>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                <button type="button" className="btn ghost" onClick={() => setShowExpenseModal(false)}>Cancel</button>
                <button type="submit" className="btn primary">Record Voucher</button>
              </div>
            </ValidatedForm>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: RECORD NON-FEE INCOME
         ========================================================================= */}
      {showIncomeModal && (
        <div className="cmd-backdrop" onClick={() => setShowIncomeModal(false)}>
          <div className="cmd-modal" style={{ maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <TrendingUp size={18} style={{ color: 'var(--ok)' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Record Non-Fee Institutional Income</h3>
              </div>
              <button className="cmd-close" onClick={() => setShowIncomeModal(false)}>
                <X size={18} />
              </button>
            </div>
            <ValidatedForm className="grid" style={{ padding: 20 }} onSubmit={handleCreateIncome}>
              <Field label="Income Category / Head">
                <select
                  value={incomeForm.income_head_id}
                  onChange={(e) => setIncomeForm({ ...incomeForm, income_head_id: e.target.value })}
                  required
                >
                  {incomeHeads.map((h) => (
                    <option key={h.id} value={h.id}>{h.name}</option>
                  ))}
                </select>
              </Field>

              <Field label="Source / Description Title">
                <input
                  value={incomeForm.name}
                  onChange={(e) => setIncomeForm({ ...incomeForm, name: e.target.value })}
                  placeholder="e.g. Auditorium Weekend Rental - Inter-School Drama"
                  required
                />
              </Field>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Field label="Amount (₹ / $)">
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={incomeForm.amount}
                    onChange={(e) => setIncomeForm({ ...incomeForm, amount: e.target.value })}
                    placeholder="e.g. 25000"
                    required
                  />
                </Field>

                <Field label="Receipt Date">
                  <input
                    type="date"
                    value={incomeForm.date}
                    onChange={(e) => setIncomeForm({ ...incomeForm, date: e.target.value })}
                    required
                  />
                </Field>
              </div>

              <Field label="Notes / Donor or Payee Reference">
                <textarea
                  rows={2}
                  value={incomeForm.description}
                  onChange={(e) => setIncomeForm({ ...incomeForm, description: e.target.value })}
                  placeholder="Additional details on terms or payment mode"
                />
              </Field>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                <button type="button" className="btn ghost" onClick={() => setShowIncomeModal(false)}>Cancel</button>
                <button type="submit" className="btn primary">Record Receipt</button>
              </div>
            </ValidatedForm>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: ADD CONCESSION
         ========================================================================= */}
      {showConcessionModal && (
        <div className="cmd-backdrop" onClick={() => setShowConcessionModal(false)}>
          <div className="cmd-modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Award size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Grant Fee Concession / Scholarship</h3>
              </div>
              <button className="cmd-close" onClick={() => setShowConcessionModal(false)}>
                <X size={18} />
              </button>
            </div>
            <ValidatedForm className="grid" style={{ padding: 20 }} onSubmit={handleAddConcession}>
              <Field label="Select Student">
                <select
                  value={concessionForm.student_id}
                  onChange={(e) => setConcessionForm({ ...concessionForm, student_id: e.target.value })}
                  required
                >
                  <option value="">Select Candidate</option>
                  {studentsList.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.name} ({st.admission_no} · Grade {st.class_name})
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Concession Program Name">
                <input
                  value={concessionForm.name}
                  onChange={(e) => setConcessionForm({ ...concessionForm, name: e.target.value })}
                  placeholder="e.g. Sibling Concession, Staff Child, Merit 25%"
                  required
                />
              </Field>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
                <Field label="Waiver Type">
                  <select
                    value={concessionForm.type}
                    onChange={(e) => setConcessionForm({ ...concessionForm, type: e.target.value })}
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </Field>

                <Field label="Value">
                  <input
                    type="number"
                    value={concessionForm.value}
                    onChange={(e) => setConcessionForm({ ...concessionForm, value: e.target.value })}
                    required
                  />
                </Field>
              </div>

              <Field label="Justification / Council Notes">
                <input
                  value={concessionForm.reason}
                  onChange={(e) => setConcessionForm({ ...concessionForm, reason: e.target.value })}
                  placeholder="e.g. Second child policy approved by board"
                />
              </Field>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                <button type="button" className="btn ghost" onClick={() => setShowConcessionModal(false)}>
                  Cancel
                </button>
                <button className="btn primary">
                  <span>Grant Concession</span>
                </button>
              </div>
            </ValidatedForm>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: PAYMENT SETTLEMENT
         ========================================================================= */}
      {payModalInvoice && (
        <div className="cmd-backdrop" onClick={() => setPayModalInvoice(null)}>
          <div className="cmd-modal" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CreditCard size={18} style={{ color: '#2563eb' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Settle Fee Payment</h3>
              </div>
              <button className="cmd-close" onClick={() => setPayModalInvoice(null)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: 24, textAlign: 'center' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#dbeafe', color: '#2563eb', display: 'grid', placeItems: 'center', margin: '0 auto 14px' }}>
                <CreditCard size={28} />
              </div>
              <h4 style={{ margin: '0 0 6px', fontSize: 16 }}>Instant Gateway Settlement</h4>
              <p style={{ margin: 0, fontSize: 13, color: '#64748b' }}>
                Collect fee and reconcile payment via UPI QR or Card gateway.
              </p>

              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: '12px 16px',
                  margin: '18px 0',
                  textAlign: 'left',
                  fontSize: 13,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <b style={{ color: '#0f172a', display: 'block' }}>{payModalInvoice.name}</b>
                  <span style={{ fontSize: 11.5, color: '#64748b' }}>{payModalInvoice.head} (Due: {payModalInvoice.due_date})</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <b style={{ fontSize: 18, color: '#2563eb' }}>{money(payModalInvoice.amount)}</b>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn ghost" style={{ flex: 1 }} onClick={() => setPayModalInvoice(null)}>
                  Cancel
                </button>
                <button
                  className="btn"
                  style={{ flex: 2 }}
                  disabled={paying}
                  onClick={() => handleSimulatePayment(payModalInvoice)}
                >
                  <CheckCircle2 size={15} />
                  <span>{paying ? 'Verifying UPI…' : 'Confirm & Mark Paid'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: OFFICIAL FEE RECEIPT
         ========================================================================= */}
      {selectedReceipt && (
        <div className="cmd-backdrop" onClick={() => setSelectedReceipt(null)}>
          <div className="cmd-modal" style={{ maxWidth: 560, background: '#ffffff', color: '#0f172a', borderRadius: 'var(--radius-lg)' }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', padding: '16px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Receipt size={18} style={{ color: '#16a34a' }} />
                <h3 style={{ margin: 0, fontSize: 16, color: '#0f172a' }}>Official Fee Payment Receipt</h3>
              </div>
              <button className="cmd-close" onClick={() => setSelectedReceipt(null)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ padding: 24 }}>
              <div style={{ border: '2px dashed #cbd5e1', borderRadius: 'var(--radius-lg)', padding: 22, background: '#f8fafc' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #2563eb', paddingBottom: 12, marginBottom: 14 }}>
                  <div>
                    <h3 style={{ fontSize: 19, color: '#1e3a8a', margin: 0, fontFamily: 'var(--font-display)' }}>HINOK PUBLIC SCHOOL</h3>
                    <p style={{ color: '#64748b', fontSize: 11, margin: '2px 0 0' }}>CBSE Affiliation No. 1930248 · Bursar Office</p>
                  </div>
                  <span className="badge" style={{ background: '#dcfce7', color: '#15803d', borderColor: '#86efac', fontWeight: 700 }}>
                    ✓ PAID & CLEARED
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, fontSize: 12.5, marginBottom: 14 }}>
                  <div><span style={{ color: '#64748b' }}>Receipt No:</span> <b>REC-2026-{selectedReceipt.id.toString().padStart(4, '0')}</b></div>
                  <div><span style={{ color: '#64748b' }}>Date of Payment:</span> <b>{selectedReceipt.due_date}</b></div>
                  <div><span style={{ color: '#64748b' }}>Student Name:</span> <b>{selectedReceipt.name}</b></div>
                  <div><span style={{ color: '#64748b' }}>Admission No:</span> <b>{selectedReceipt.admission_no}</b></div>
                  <div><span style={{ color: '#64748b' }}>Fee Description:</span> <b>{selectedReceipt.head}</b></div>
                  <div><span style={{ color: '#64748b' }}>Channel Mode:</span> <b>Instant Online / UPI</b></div>
                </div>

                <div style={{ borderTop: '2px solid #e2e8f0', borderBottom: '2px solid #e2e8f0', padding: '10px 0', margin: '14px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <b style={{ fontSize: 14, color: '#0f172a' }}>TOTAL SETTLED AMOUNT</b>
                  <b style={{ fontSize: 22, color: '#2563eb' }}>{money(selectedReceipt.amount)}</b>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', paddingTop: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=${encodeURIComponent(
                        `VERIFIED-RECEIPT-REC-2026-${selectedReceipt.id}-${selectedReceipt.amount}`
                      )}`}
                      alt="Verification QR"
                      style={{ width: 48, height: 48, borderRadius: 4 }}
                    />
                    <div style={{ fontSize: 10.5, color: '#64748b' }}>
                      Digitally Verified<br />
                      <b>Hinok School OS</b>
                    </div>
                  </div>
                  <div style={{ textAlign: 'center', fontSize: 11, color: '#64748b' }}>
                    <div style={{ borderBottom: '1px solid #94a3b8', width: 120, marginBottom: 4 }} />
                    Bursar Signatory
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
                <button className="btn ghost" onClick={() => setSelectedReceipt(null)}>
                  Close
                </button>
                <button className="btn" onClick={() => window.print()}>
                  <Printer size={15} />
                  <span>Print Official Receipt</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: CONFIGURE FEE FOR A CLASS
         ========================================================================= */}
      {showStructureModal && (
        <div className="cmd-backdrop" onClick={() => setShowStructureModal(false)}>
          <div className="cmd-modal" style={{ maxWidth: 500 }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Plus size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Configure Class Fee Structure</h3>
              </div>
              <button className="cmd-close" onClick={() => setShowStructureModal(false)}>
                <X size={18} />
              </button>
            </div>
            <ValidatedForm className="grid" style={{ padding: 20 }} onSubmit={handleSaveStructure}>
              <Field label="Target Grade Class">
                <select
                  value={structForm.class_id}
                  onChange={(e) => setStructForm({ ...structForm, class_id: e.target.value })}
                  required
                >
                  <option value="">Select Grade Class</option>
                  {classesList.map((c) => (
                    <option key={c.id} value={c.id}>
                      Grade {c.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Fee Category / Head">
                <select
                  value={structForm.fee_head_id}
                  onChange={(e) => setStructForm({ ...structForm, fee_head_id: e.target.value })}
                  required={!structForm.new_head_name}
                >
                  <option value="">Select Fee Category</option>
                  {feeHeads.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.frequency})
                    </option>
                  ))}
                  <option value="new">➕ Add Brand New Fee Category...</option>
                </select>
              </Field>

              {structForm.fee_head_id === 'new' && (
                <Field label="New Fee Category Name (e.g. Robotics Kit, Study Tour, Smart Class)">
                  <input
                    type="text"
                    placeholder="e.g. Robotics Kit Fee"
                    value={structForm.new_head_name}
                    onChange={(e) => setStructForm({ ...structForm, new_head_name: e.target.value })}
                    required
                  />
                </Field>
              )}

              <Field label="Billing Frequency">
                <select
                  value={structForm.frequency}
                  onChange={(e) => setStructForm({ ...structForm, frequency: e.target.value })}
                >
                  <option value="annual">Annual / Year-End Fee</option>
                  <option value="term">Termly / Quarterly Fee</option>
                  <option value="monthly">Monthly Recurring Fee</option>
                  <option value="one_time">One-Time Admission / Kit Fee</option>
                </select>
              </Field>

              <Field label="Approved Fee Amount (₹ per Student)">
                <input
                  type="number"
                  min="1"
                  step="1"
                  placeholder="e.g. 2500"
                  value={structForm.amount}
                  onChange={(e) => setStructForm({ ...structForm, amount: e.target.value })}
                  required
                />
              </Field>

              {/* Live Preview & Revenue Forecast Calculation */}
              {structForm.class_id && structForm.amount && (
                <div style={{
                  gridColumn: '1 / -1',
                  background: 'var(--primary-light)',
                  border: '1px solid rgba(37, 99, 235, 0.25)',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px 14px',
                  fontSize: 13,
                }}>
                  <div style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: 2 }}>
                    📊 Instant Revenue Forecast:
                  </div>
                  <div>
                    {(() => {
                      const selClass = forecastData?.classes?.find((c) => String(c.class_id) === String(structForm.class_id));
                      const enrolled = selClass ? selClass.enrolled_students : 0;
                      const yieldAmount = enrolled * Number(structForm.amount || 0);
                      return (
                        <span>
                          Grade {selClass?.class_name || ''} has <b>{enrolled} enrolled students</b>. At <b>{money(structForm.amount)}</b> per student, this fee will yield a projected <b>{money(yieldAmount)}</b> for the institution.
                        </span>
                      );
                    })()}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                <button type="button" className="btn ghost" onClick={() => setShowStructureModal(false)}>
                  Cancel
                </button>
                <button className="btn" disabled={savingStructure}>
                  <Save size={15} />
                  <span>{savingStructure ? 'Saving...' : 'Save Fee Structure'}</span>
                </button>
              </div>
            </ValidatedForm>
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: BATCH BILL / GENERATE INVOICES FOR CLASS
         ========================================================================= */}
      {showGenerateModal && (
        <div className="cmd-backdrop" onClick={() => setShowGenerateModal(false)}>
          <div className="cmd-modal" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Sparkles size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Batch Bill Class (Generate Invoices)</h3>
              </div>
              <button className="cmd-close" onClick={() => setShowGenerateModal(false)}>
                <X size={18} />
              </button>
            </div>
            <ValidatedForm className="grid" style={{ padding: 20 }} onSubmit={handleGenerateInvoices}>
              <Field label="Target Grade Class">
                <select
                  value={generateForm.class_id}
                  onChange={(e) => {
                    const cId = e.target.value;
                    const selClass = forecastData?.classes?.find((c) => String(c.class_id) === String(cId));
                    const firstStruct = selClass?.fee_structures?.[0];
                    setGenerateForm({
                      ...generateForm,
                      class_id: cId,
                      fee_head_id: firstStruct?.fee_head_id ? String(firstStruct.fee_head_id) : generateForm.fee_head_id,
                      amount: firstStruct?.amount ? String(firstStruct.amount) : generateForm.amount,
                    });
                  }}
                  required
                >
                  <option value="">Select Grade Class</option>
                  {classesList.map((c) => (
                    <option key={c.id} value={c.id}>
                      Grade {c.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Fee Category / Head">
                <select
                  value={generateForm.fee_head_id}
                  onChange={(e) => {
                    const hId = e.target.value;
                    const selClass = forecastData?.classes?.find((c) => String(c.class_id) === String(generateForm.class_id));
                    const matchStruct = selClass?.fee_structures?.find((st) => String(st.fee_head_id) === String(hId));
                    setGenerateForm({
                      ...generateForm,
                      fee_head_id: hId,
                      amount: matchStruct?.amount ? String(matchStruct.amount) : generateForm.amount,
                    });
                  }}
                  required
                >
                  <option value="">Select Fee Category to Bill</option>
                  {feeHeads.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.frequency})
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Fee Amount per Student (₹)">
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={generateForm.amount}
                  onChange={(e) => setGenerateForm({ ...generateForm, amount: e.target.value })}
                  placeholder="Auto-filled from fee structure or custom amount"
                  required
                />
              </Field>

              <Field label="Payment Due Date">
                <input
                  type="date"
                  value={generateForm.due_date}
                  onChange={(e) => setGenerateForm({ ...generateForm, due_date: e.target.value })}
                  required
                />
              </Field>

              {/* Forecast Impact Card */}
              {generateForm.class_id && generateForm.amount && (
                <div style={{
                  gridColumn: '1 / -1',
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: 'var(--radius-md)',
                  padding: '14px',
                  fontSize: 13,
                }}>
                  <div style={{ fontWeight: 800, color: '#0f172a', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <TrendingUp size={15} style={{ color: 'var(--primary)' }} />
                    <span>Billing Forecast & Scope</span>
                  </div>
                  {(() => {
                    const selClass = forecastData?.classes?.find((c) => String(c.class_id) === String(generateForm.class_id));
                    const enrolled = selClass ? selClass.enrolled_students : 0;
                    const totalYield = enrolled * Number(generateForm.amount || 0);
                    return (
                      <div style={{ color: '#475569', lineHeight: 1.5 }}>
                        Generating invoices for <b>{enrolled} enrolled students</b> in Grade {selClass?.class_name || ''}.<br />
                        Total Projected Inflow: <b style={{ color: 'var(--primary)', fontSize: 14 }}>{money(totalYield)}</b>.<br />
                        <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                          💡 Sibling discounts and approved scholarships are automatically deducted per student.
                        </span>
                      </div>
                    );
                  })()}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                <button type="button" className="btn ghost" onClick={() => setShowGenerateModal(false)}>
                  Cancel
                </button>
                <button className="btn primary" disabled={generating}>
                  <Sparkles size={15} />
                  <span>{generating ? 'Generating Invoices…' : 'Confirm & Dispatch Invoices'}</span>
                </button>
              </div>
            </ValidatedForm>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useToast } from '../toast.jsx';
import { PageHeader, Badge, Stat, Modal, Field, initials, Spinner } from '../components/Ui.jsx';
import {
  ShieldCheck,
  UserPlus,
  Search,
  LogOut,
  Clock,
  Car,
  Printer,
  QrCode,
  Calendar,
  CheckCircle2,
  Users,
  AlertCircle,
  FileCheck,
  Phone,
  Building,
} from 'lucide-react';

export default function Visitors() {
  const { user } = useAuth();
  const toast = useToast();

  const [visitors, setVisitors] = useState([]);
  const [stats, setStats] = useState({ total_today: 0, active_now: 0, checked_out_today: 0 });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('checked_in'); // 'checked_in' | '' (all)
  const [searchQuery, setSearchQuery] = useState('');

  // Check-In Modal
  const [isCheckInOpen, setIsCheckInOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    id_proof_type: 'Aadhaar Card',
    id_proof_number: '',
    visiting_person_type: 'staff',
    visiting_person_name: '',
    purpose: '',
    vehicle_number: '',
  });
  const [submitting, setSubmitting] = useState(false);

  // Print Pass Modal
  const [passVisitor, setPassVisitor] = useState(null);

  const loadVisitors = () => {
    setLoading(true);
    let url = `/visitors?`;
    if (statusFilter) url += `status=${statusFilter}&`;
    if (searchQuery) url += `q=${encodeURIComponent(searchQuery)}&`;

    api(url)
      .then((data) => {
        setVisitors(data.rows || []);
        setStats(data.stats || { total_today: 0, active_now: 0, checked_out_today: 0 });
      })
      .catch((err) => toast.error(err.message || 'Failed to load visitors'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadVisitors();
  }, [statusFilter, searchQuery]);

  const handleCheckIn = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api('/visitors/check-in', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      toast.success(res.message || 'Visitor checked in successfully');
      setIsCheckInOpen(false);
      setForm({
        name: '',
        phone: '',
        email: '',
        id_proof_type: 'Aadhaar Card',
        id_proof_number: '',
        visiting_person_type: 'staff',
        visiting_person_name: '',
        purpose: '',
        vehicle_number: '',
      });
      loadVisitors();
    } catch (err) {
      toast.error(err.message || 'Check-in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckOut = async (visitorId, name) => {
    try {
      await api(`/visitors/${visitorId}/check-out`, { method: 'PUT' });
      toast.success(`${name} has checked out of campus`);
      loadVisitors();
    } catch (err) {
      toast.error(err.message || 'Check-out failed');
    }
  };

  const handlePrintPass = () => {
    window.print();
  };

  return (
    <div className="visitors-page">
      <div className="no-print">
        <PageHeader
          kicker="Campus Security & Front Desk"
          title="Visitor Management"
          description="Track incoming guests, issue physical/digital gate passes, monitor live campus occupancy, and log check-out timestamps."
          chip="Live Gate Desk"
          actions={
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => setIsCheckInOpen(true)}
                className="btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <UserPlus size={16} />
                <span>Check-in Visitor</span>
              </button>
            </div>
          }
        />

        {/* Live Occupancy KPI Counters */}
        <div className="grid stats" style={{ marginBottom: 24 }}>
          <Stat
            label="Currently on Campus"
            value={stats.active_now}
            sub="Active visitor badges inside"
            icon={ShieldCheck}
            trend={stats.active_now > 0 ? `${stats.active_now} badge(s) active` : 'No visitors'}
          />
          <Stat
            label="Today's Total Entries"
            value={stats.total_today}
            sub="All gate entries logged today"
            icon={Users}
          />
          <Stat
            label="Completed Visits Today"
            value={stats.checked_out_today}
            sub="Safely checked out of gate"
            icon={LogOut}
          />
        </div>

        {/* Filter & Search Bar */}
        <div className="card" style={{ padding: '16px 20px', marginBottom: 20 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                onClick={() => setStatusFilter('checked_in')}
                className={`btn small ${statusFilter === 'checked_in' ? '' : 'ghost'}`}
              >
                <span>Inside Campus ({stats.active_now})</span>
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('')}
                className={`btn small ${statusFilter === '' ? '' : 'ghost'}`}
              >
                <span>All Visit Logs ({stats.total_today})</span>
              </button>
            </div>

            <div style={{ position: 'relative', minWidth: 260 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
              <input
                type="text"
                placeholder="Search visitor, badge #, host..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '7px 12px 7px 34px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--line)',
                  background: 'var(--bg-card)',
                  color: 'var(--ink)',
                  fontSize: 13,
                }}
              />
            </div>
          </div>
        </div>

        {/* Visitors Log Table */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          {loading ? (
            <Spinner text="Loading campus gate registers…" subText="Fetching live visitor logs and badge occupancy" />
          ) : visitors.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center' }}>
              <AlertCircle size={32} style={{ color: 'var(--muted)', margin: '0 auto 10px' }} />
              <h3 style={{ margin: '0 0 6px' }}>No visitor records found</h3>
              <p style={{ color: 'var(--muted)', fontSize: 13.5 }}>Click "Check-in Visitor" above to register a new campus entry.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Visitor & Badge</th>
                    <th>Contact & ID</th>
                    <th>Host / Meeting With</th>
                    <th>Purpose</th>
                    <th>Check-in</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visitors.map((v) => {
                    const isInside = v.status === 'checked_in';
                    return (
                      <tr key={v.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div
                              style={{
                                width: 34,
                                height: 34,
                                borderRadius: '50%',
                                background: isInside ? 'var(--primary-light)' : 'var(--bg-subtle)',
                                color: isInside ? 'var(--primary)' : 'var(--muted)',
                                display: 'grid',
                                placeItems: 'center',
                                fontWeight: 800,
                                fontSize: 12,
                              }}
                            >
                              {initials(v.name)}
                            </div>
                            <div>
                              <b style={{ color: 'var(--ink)', fontSize: 13.5 }}>{v.name}</b>
                              <div style={{ fontSize: 11.5, color: 'var(--primary)', fontWeight: 700 }}>
                                Badge #{v.badge_number}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div style={{ fontSize: 12.5 }}>{v.phone}</div>
                          <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                            {v.id_proof_type} {v.id_proof_number ? `(${v.id_proof_number})` : ''}
                          </div>
                        </td>

                        <td>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{v.visiting_person_name}</div>
                          <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'capitalize' }}>
                            {v.visiting_person_type}
                          </div>
                        </td>

                        <td>
                          <div style={{ fontSize: 12.5, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={v.purpose}>
                            {v.purpose}
                          </div>
                          {v.vehicle_number && (
                            <div style={{ fontSize: 11, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                              <Car size={11} />
                              <span>{v.vehicle_number}</span>
                            </div>
                          )}
                        </td>

                        <td>
                          <div style={{ fontSize: 12.5, fontWeight: 600 }}>
                            {new Date(v.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                            {new Date(v.check_in).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                          </div>
                        </td>

                        <td>
                          <Badge tone={isInside ? 'active' : 'paid'}>
                            {isInside ? 'On Campus' : 'Checked Out'}
                          </Badge>
                        </td>

                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              type="button"
                              onClick={() => setPassVisitor(v)}
                              className="btn small ghost"
                              style={{ padding: '4px 8px' }}
                              title="Print Visitor Gate Pass"
                            >
                              <Printer size={13} />
                              <span>Badge</span>
                            </button>

                            {isInside && (
                              <button
                                type="button"
                                onClick={() => handleCheckOut(v.id, v.name)}
                                className="btn small"
                                style={{ padding: '4px 8px', background: 'var(--danger)', borderColor: 'var(--danger)', color: '#fff' }}
                                title="Mark as Checked Out"
                              >
                                <LogOut size={13} />
                                <span>Out</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Check-In Modal */}
      {isCheckInOpen && (
        <Modal
          title="Campus Gate Check-in"
          onClose={() => setIsCheckInOpen(false)}
        >
          <form onSubmit={handleCheckIn}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 16px' }}>
              <Field label="Visitor Full Name *">
                <input
                  type="text"
                  placeholder="e.g. Rajesh Sharma"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </Field>

              <Field label="Contact Phone *">
                <input
                  type="tel"
                  placeholder="+91 98450 12345"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  required
                />
              </Field>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 16px', marginTop: 12 }}>
              <Field label="ID Proof Type">
                <select
                  value={form.id_proof_type}
                  onChange={(e) => setForm({ ...form, id_proof_type: e.target.value })}
                >
                  <option value="Aadhaar Card">Aadhaar Card</option>
                  <option value="Driving License">Driving License</option>
                  <option value="Passport">Passport</option>
                  <option value="Voter ID">Voter ID</option>
                  <option value="PAN Card">PAN Card</option>
                  <option value="Company ID">Company ID</option>
                </select>
              </Field>

              <Field label="ID Proof Number (Optional)">
                <input
                  type="text"
                  placeholder="e.g. DL-04-2021-9988"
                  value={form.id_proof_number}
                  onChange={(e) => setForm({ ...form, id_proof_number: e.target.value })}
                />
              </Field>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '12px 16px', marginTop: 12 }}>
              <Field label="Visiting Type">
                <select
                  value={form.visiting_person_type}
                  onChange={(e) => setForm({ ...form, visiting_person_type: e.target.value })}
                >
                  <option value="staff">Staff / Faculty</option>
                  <option value="student">Student / Parent</option>
                  <option value="admin">Principal / Management</option>
                  <option value="other">Front Office / Admissions</option>
                </select>
              </Field>

              <Field label="Person / Department Meeting With *">
                <input
                  type="text"
                  placeholder="e.g. Dr. Meera Nambiar or Grade 10 A"
                  value={form.visiting_person_name}
                  onChange={(e) => setForm({ ...form, visiting_person_name: e.target.value })}
                  required
                />
              </Field>
            </div>

            <Field label="Purpose of Visit *" style={{ marginTop: 12 }}>
              <input
                type="text"
                placeholder="e.g. Admission Inquiry, Parent-Teacher Meeting, Vendor Demo"
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                required
              />
            </Field>

            <Field label="Vehicle Registration Number (Optional)" style={{ marginTop: 12 }}>
              <input
                type="text"
                placeholder="e.g. KA-04-MB-1234"
                value={form.vehicle_number}
                onChange={(e) => setForm({ ...form, vehicle_number: e.target.value })}
              />
            </Field>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
              <button
                type="button"
                onClick={() => setIsCheckInOpen(false)}
                className="btn ghost"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <ShieldCheck size={16} />
                <span>{submitting ? 'Checking in…' : 'Issue Gate Badge & Check In'}</span>
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Visitor Gate Pass Modal */}
      {passVisitor && (
        <Modal
          title={`Campus Gate Pass — #${passVisitor.badge_number}`}
          onClose={() => setPassVisitor(null)}
        >
          <div className="printable-pass-card" style={{ padding: '12px 8px' }}>
            <div
              style={{
                background: '#ffffff',
                border: '2px solid #0f172a',
                borderRadius: 12,
                overflow: 'hidden',
                maxWidth: 420,
                margin: '0 auto',
                boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
              }}
            >
              {/* Badge Header */}
              <div style={{ background: '#0f172a', color: '#ffffff', padding: '12px 16px', textAlign: 'center' }}>
                <div style={{ fontWeight: 900, fontSize: 14, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  HINOK INTERNATIONAL ACADEMY
                </div>
                <div style={{ fontSize: 10, color: '#38bdf8', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: 2 }}>
                  CAMPUS VISITOR PASS
                </div>
              </div>

              {/* Badge Content */}
              <div style={{ padding: '16px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: '50%',
                        background: '#f1f5f9',
                        color: '#0f172a',
                        display: 'grid',
                        placeItems: 'center',
                        fontWeight: 900,
                        fontSize: 18,
                        border: '2px solid #cbd5e1',
                      }}
                    >
                      {initials(passVisitor.name)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 16, color: '#0f172a' }}>{passVisitor.name}</div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>{passVisitor.phone}</div>
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0', padding: '3px 8px', borderRadius: 6, fontWeight: 800, fontSize: 12 }}>
                      #{passVisitor.badge_number}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: 8,
                    padding: '10px 14px',
                    fontSize: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    marginBottom: 14,
                  }}
                >
                  <div><span style={{ color: '#64748b' }}>Host / Person:</span> <b style={{ color: '#0f172a' }}>{passVisitor.visiting_person_name}</b></div>
                  <div><span style={{ color: '#64748b' }}>Purpose:</span> <b style={{ color: '#0f172a' }}>{passVisitor.purpose}</b></div>
                  {passVisitor.vehicle_number && (
                    <div><span style={{ color: '#64748b' }}>Vehicle:</span> <b style={{ color: '#0f172a' }}>{passVisitor.vehicle_number}</b></div>
                  )}
                  <div><span style={{ color: '#64748b' }}>Checked In:</span> <b>{new Date(passVisitor.check_in).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}</b></div>
                </div>

                {/* QR Code & Barcode Mock */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px dashed #cbd5e1', paddingTop: 10 }}>
                  <div>
                    <div style={{ display: 'flex', gap: 1.5, height: 18, alignItems: 'flex-end', marginBottom: 2 }}>
                      {[2, 1, 3, 1, 2, 4, 1, 2, 3, 1, 2, 1, 3, 2, 1].map((w, i) => (
                        <div key={i} style={{ width: w, height: '100%', background: '#0f172a' }} />
                      ))}
                    </div>
                    <span style={{ fontSize: 9, color: '#64748b', fontFamily: 'monospace' }}>*{passVisitor.badge_number}*</span>
                  </div>

                  <div style={{ width: 36, height: 36, border: '1px solid #cbd5e1', borderRadius: 4, padding: 1, display: 'grid', placeItems: 'center' }}>
                    <QrCode size={28} style={{ color: '#0f172a' }} />
                  </div>
                </div>
              </div>

              {/* Badge Footer */}
              <div style={{ background: '#f1f5f9', borderTop: '1px solid #e2e8f0', padding: '6px 16px', textAlign: 'center', fontSize: 9.5, color: '#64748b' }}>
                Please return this badge to the security desk upon exiting the campus.
              </div>
            </div>

            {/* Modal Actions */}
            <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button
                type="button"
                onClick={() => setPassVisitor(null)}
                className="btn ghost"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handlePrintPass}
                className="btn"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <Printer size={15} />
                <span>Print Gate Pass Badge</span>
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Print Stylesheet for Visitor Pass */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-pass-card, .printable-pass-card * {
            visibility: visible;
          }
          .printable-pass-card {
            position: absolute;
            left: 50%;
            top: 50px;
            transform: translateX(-50%);
            width: 400px !important;
          }
          .no-print, .modal-backdrop {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}

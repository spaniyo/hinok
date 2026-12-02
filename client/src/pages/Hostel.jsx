import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { Badge, PageHeader, EmptyState, Stat, Field, ValidatedForm } from '../components/Ui.jsx';
import { useAuth } from '../auth.jsx';
import { useToast } from '../toast.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  Hotel,
  Edit2,
  Users,
  Bed,
  Building,
  Search,
  CheckCircle2,
  AlertCircle,
  Home,
  ShieldCheck,
  Plus,
  X,
  Clock,
  LogOut,
  LogIn,
  Send,
  Calendar,
  Phone,
} from 'lucide-react';

export default function Hostel() {
  const { user } = useAuth();
  const toast = useToast();
  const canEdit = user.role === 'admin';
  const [data, setData] = useState({ hostels: [], rooms: [] });
  const [alloc, setAlloc] = useState([]);
  const [activeTab, setActiveTab] = useState('houses'); // 'houses', 'matrix', 'residents', 'gatepasses'
  const [search, setSearch] = useState('');
  const [houseFilter, setHouseFilter] = useState('all');

  // Gate Passes State
  const [gatePasses, setGatePasses] = useState([]);
  const [loadingPasses, setLoadingPasses] = useState(false);
  const [showPassModal, setShowPassModal] = useState(false);
  const [passForm, setPassForm] = useState({
    student_id: '',
    purpose: 'Weekend Home Visit',
    destination: '',
    out_time: new Date().toISOString().slice(0, 16),
    expected_in_time: new Date(Date.now() + 48 * 3600 * 1000).toISOString().slice(0, 16),
    escort_name: '',
    escort_phone: '',
  });

  function load() {
    api('/hostel').then(setData);
    api('/hostel/allocations').then(setAlloc);
  }

  function loadGatePasses() {
    setLoadingPasses(true);
    api('/hostel/gate-passes')
      .then(setGatePasses)
      .catch((err) => toast.error(err.message || 'Failed to load gate passes'))
      .finally(() => setLoadingPasses(false));
  }

  useEffect(() => {
    load();
    if (['parent', 'student'].includes(user?.role)) {
      loadGatePasses();
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'gatepasses') loadGatePasses();
  }, [activeTab]);

  const handleIssuePass = async (e) => {
    e.preventDefault();
    if (!passForm.student_id) {
      toast.error('Please select a student');
      return;
    }
    try {
      await api('/hostel/gate-passes', {
        method: 'POST',
        body: passForm,
      });
      toast.success('Gate Pass issued successfully!');
      setShowPassModal(false);
      setPassForm({
        student_id: '',
        purpose: 'Weekend Home Visit',
        destination: '',
        out_time: new Date().toISOString().slice(0, 16),
        expected_in_time: new Date(Date.now() + 48 * 3600 * 1000).toISOString().slice(0, 16),
        escort_name: '',
        escort_phone: '',
      });
      loadGatePasses();
    } catch (err) {
      toast.error(err.message || 'Failed to issue gate pass');
    }
  };

  const handleUpdatePassStatus = async (passId, newStatus) => {
    try {
      await api(`/hostel/gate-passes/${passId}`, {
        method: 'PUT',
        body: { status: newStatus },
      });
      toast.success(`Gate pass status updated to ${newStatus}`);
      loadGatePasses();
    } catch (err) {
      toast.error(err.message || 'Failed to update pass status');
    }
  };

  // PARENT / STUDENT HOSTEL RESIDENCE DESK (SCOPED PRIVACY VIEW)
  if (['parent', 'student'].includes(user?.role)) {
    const myAlloc = alloc[0];

    return (
      <div>
        <PageHeader
          kicker={user.role === 'parent' ? "Ward's Boarding · Residence Desk" : "My Boarding Residence Desk"}
          title={user.role === 'parent' ? "Ward's Hostel Accommodation & Gate Passes" : "My Hostel Room & Gate Passes"}
          description={
            user.role === 'parent'
              ? 'Room allotment details, residential warden contact, and weekend home visit digital gate passes for your ward.'
              : 'Your hostel room assignment, warden contact, and outing gate pass requests.'
          }
          chip={myAlloc ? `${myAlloc.hostel_name} · Room ${myAlloc.room_no}` : 'Day Scholar'}
          actions={
            myAlloc ? (
              <button
                className="btn"
                onClick={() => {
                  setPassForm({ ...passForm, student_id: myAlloc.student_id });
                  setShowPassModal(true);
                }}
              >
                <LogOut size={14} />
                <span>Request Gate Pass / Leave</span>
              </button>
            ) : null
          }
        />

        {/* Scoped Privacy Guarantee Notice */}
        <div
          style={{
            background: 'var(--bg-subtle)',
            border: '1px solid var(--line)',
            borderRadius: 8,
            padding: '12px 16px',
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            fontSize: 13,
            color: 'var(--ink)',
          }}
        >
          <span style={{ fontSize: 16 }}>🔒</span>
          <div>
            <b>Scoped Privacy Guarantee:</b> Displaying strictly residential room allotment and digital gate passes for{' '}
            <b>{myAlloc?.name || user.name}</b>. Dormitory room numbers and rosters of other students are restricted.
          </div>
        </div>

        {!myAlloc ? (
          <EmptyState
            icon={Home}
            title="Day Scholar · Not Enrolled in Boarding Hostel"
            description="Your child commutes daily from home and is registered as a Day Scholar. If you are interested in residential hostel accommodation, please reach out to the hostel administration office."
          />
        ) : (
          <div>
            {/* Scoped KPI Stats */}
            <div className="grid stats" style={{ marginBottom: 20 }}>
              <Stat label="Hostel House" value={myAlloc.hostel_name} sub={`${myAlloc.kind || 'Residential'} Dormitory`} icon={Building} />
              <Stat label="Room Allocation" value={`Room ${myAlloc.room_no}`} sub="Allotted Bed Space" icon={Bed} />
              <Stat label="Boarder Status" value="Active Boarder" sub={`Since ${myAlloc.from_date || '2026-06-01'}`} icon={CheckCircle2} />
              <Stat label="Gate Passes" value={gatePasses.length} sub="Outings & Home Visits" icon={LogOut} />
            </div>

            <div className="grid two" style={{ gap: 20 }}>
              {/* Left Column: Residence & Warden Details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div className="card">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 8,
                          background: 'var(--primary-light)',
                          color: 'var(--primary)',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        <Hotel size={20} />
                      </span>
                      <div>
                        <h3 style={{ margin: 0, fontSize: 16 }}>{myAlloc.hostel_name}</h3>
                        <span style={{ fontSize: 12, color: 'var(--muted)' }}>Dormitory Residence</span>
                      </div>
                    </div>
                    <span className="badge" style={{ background: '#ecfdf5', color: '#065f46', fontSize: 11 }}>
                      ● Current Allocation
                    </span>
                  </div>

                  <div style={{ background: 'var(--bg-subtle)', borderRadius: 8, padding: 14, marginBottom: 14, fontSize: 13 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ color: 'var(--muted)' }}>Resident Student:</span>
                      <b>{myAlloc.name} ({myAlloc.admission_no})</b>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ color: 'var(--muted)' }}>Assigned Room:</span>
                      <b style={{ color: 'var(--primary)', fontSize: 14 }}>Room {myAlloc.room_no}</b>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ color: 'var(--muted)' }}>Dormitory Wing:</span>
                      <b style={{ textTransform: 'capitalize' }}>{myAlloc.kind || 'Senior Wing'}</b>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--muted)' }}>Allocation Effective:</span>
                      <b>{myAlloc.from_date || '2026-06-01'}</b>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 8 }}>
                      Residential House Warden
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <b style={{ fontSize: 15 }}>Dr. K. S. Varma</b>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>Resident Chief Warden · Cedar House</div>
                      </div>
                      <a
                        href="tel:9845055667"
                        className="btn small"
                        style={{ display: 'flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}
                      >
                        <Phone size={13} />
                        <span>Call Warden</span>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Campus Support */}
                <div className="card">
                  <h4 style={{ margin: '0 0 10px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <ShieldCheck size={16} style={{ color: 'var(--primary)' }} />
                    <span>Hostel Care & Safety Desk</span>
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5 }}>
                    <div><b>Chief Warden Office:</b> +91 98450 55667</div>
                    <div><b>Campus Medical Center:</b> Ext. 104 (24/7 Infirmary)</div>
                    <div><b>Main Campus Security:</b> +91 80 2345 6789</div>
                  </div>
                </div>
              </div>

              {/* Right Column: Gate Passes & Weekend Leaves */}
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 16 }}>Digital Gate Passes & Outings</h3>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>Authorized leaves and weekend home visits</div>
                  </div>
                  <button
                    className="btn small"
                    onClick={() => {
                      setPassForm({ ...passForm, student_id: myAlloc.student_id });
                      setShowPassModal(true);
                    }}
                  >
                    <Plus size={13} />
                    <span>Request Pass</span>
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {gatePasses.map((gp) => (
                    <div
                      key={gp.id}
                      style={{
                        padding: '12px 14px',
                        background: 'var(--bg-subtle)',
                        border: '1px solid var(--line)',
                        borderRadius: 8,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <b style={{ fontSize: 13.5, color: 'var(--ink)' }}>{gp.pass_no}</b>
                        <Badge tone={gp.status === 'approved' ? 'ok' : gp.status === 'returned' ? 'neutral' : 'pending'}>
                          {gp.status}
                        </Badge>
                      </div>

                      <div style={{ fontSize: 12.5, marginBottom: 4 }}>
                        <b>Purpose:</b> {gp.purpose} · <b>Destination:</b> {gp.destination || 'Home'}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                        Out: <b>{String(gp.out_time).slice(0, 16).replace('T', ' ')}</b> · Expected In:{' '}
                        <b>{String(gp.expected_in_time).slice(0, 16).replace('T', ' ')}</b>
                      </div>
                      {gp.escort_name && (
                        <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 4 }}>
                          Escort: <b>{gp.escort_name}</b> ({gp.escort_phone})
                        </div>
                      )}
                    </div>
                  ))}

                  {gatePasses.length === 0 && (
                    <p style={{ color: 'var(--muted)', fontSize: 13, padding: 12, textAlign: 'center' }}>
                      No gate passes requested for your ward this term.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Issue / Request Gate Pass (Full-Height Drawer) */}
        {showPassModal && (
          <div className="cmd-backdrop" onClick={() => setShowPassModal(false)}>
            <div className="cmd-modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
              <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <LogOut size={18} style={{ color: 'var(--primary)' }} />
                  <h3 style={{ margin: 0, fontSize: 16 }}>Request Gate Pass / Leave</h3>
                </div>
                <button className="cmd-close" onClick={() => setShowPassModal(false)}>
                  <X size={18} />
                </button>
              </div>

              <ValidatedForm className="grid" style={{ padding: 20 }} onSubmit={handleIssuePass}>
                <Field label="Ward Student">
                  <input
                    type="text"
                    disabled
                    value={`${myAlloc?.name || user.name} (${myAlloc?.admission_no || 'Ward'})`}
                  />
                </Field>

                <Field label="Purpose of Outing / Leave">
                  <select
                    value={passForm.purpose}
                    onChange={(e) => setPassForm({ ...passForm, purpose: e.target.value })}
                  >
                    <option value="Weekend Home Visit">Weekend Home Visit</option>
                    <option value="Medical Appointment">Medical Appointment</option>
                    <option value="Family Function">Family Function</option>
                    <option value="Emergency Leave">Emergency Leave</option>
                  </select>
                </Field>

                <Field label="Destination">
                  <input
                    type="text"
                    placeholder="e.g. Bangalore Residence / Apollo Clinic"
                    value={passForm.destination}
                    onChange={(e) => setPassForm({ ...passForm, destination: e.target.value })}
                    required
                  />
                </Field>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <Field label="Departure Time">
                    <input
                      type="datetime-local"
                      value={passForm.out_time}
                      onChange={(e) => setPassForm({ ...passForm, out_time: e.target.value })}
                      required
                    />
                  </Field>
                  <Field label="Expected Return">
                    <input
                      type="datetime-local"
                      value={passForm.expected_in_time}
                      onChange={(e) => setPassForm({ ...passForm, expected_in_time: e.target.value })}
                      required
                    />
                  </Field>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <Field label="Accompanying Escort">
                    <input
                      type="text"
                      placeholder="e.g. Nikhil Nair (Parent)"
                      value={passForm.escort_name}
                      onChange={(e) => setPassForm({ ...passForm, escort_name: e.target.value })}
                    />
                  </Field>
                  <Field label="Escort Contact Number">
                    <input
                      type="tel"
                      placeholder="e.g. 9845099001"
                      value={passForm.escort_phone}
                      onChange={(e) => setPassForm({ ...passForm, escort_phone: e.target.value })}
                    />
                  </Field>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
                  <button type="button" className="btn ghost" onClick={() => setShowPassModal(false)}>
                    Cancel
                  </button>
                  <button className="btn">
                    <span>Submit Request</span>
                  </button>
                </div>
              </ValidatedForm>
            </div>
          </div>
        )}
      </div>
    );
  }

  const totalCapacity = data.hostels.reduce((sum, h) => sum + Number(h.capacity || 0), 0);
  const totalOccupied = data.rooms.reduce((sum, r) => sum + Number(r.occupancy || 0), 0);
  const totalAvailable = Math.max(0, totalCapacity - totalOccupied);
  const occupancyPct = totalCapacity > 0 ? Math.round((totalOccupied / totalCapacity) * 100) : 0;

  const filteredAlloc = alloc.filter((a) => {
    if (houseFilter !== 'all' && a.hostel_name !== houseFilter) return false;
    if (
      search &&
      !a.name?.toLowerCase().includes(search.toLowerCase()) &&
      !a.room_no?.toString().includes(search)
    ) {
      return false;
    }
    return true;
  });

  const offCampusCount = gatePasses.filter((g) => g.status === 'checked_out').length;

  return (
    <div>
      <PageHeader
        kicker="Campus · Boarding & Houses"
        title="Hostel & Residential Houses"
        description="Boarding facilities, house wardens, room occupancy, bed availability matrix, and student outing gate passes."
        chip={`${data.hostels.length} hostel houses · ${occupancyPct}% Occupancy`}
        actions={
          canEdit ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ImportExport resource="hostel" onImported={load} />
              {activeTab === 'gatepasses' && (
                <button className="btn small" onClick={() => setShowPassModal(true)}>
                  <Plus size={14} />
                  <span>Issue Gate Pass</span>
                </button>
              )}
            </div>
          ) : null
        }
      />

      {/* Hostel KPI Metrics */}
      <div className="grid stats" style={{ marginBottom: 20 }}>
        <Stat label="Total Houses" value={data.hostels.length} sub="Boys & Girls Wings" icon={Hotel} />
        <Stat label="Total Bed Capacity" value={totalCapacity} sub="Across All Dormitories" icon={Bed} />
        <Stat label="Occupied Beds" value={totalOccupied} sub={`${occupancyPct}% Boarder Density`} icon={Users} />
        <Stat label="Available Beds" value={totalAvailable} sub="Ready for Check-in" icon={CheckCircle2} />
      </div>

      {/* Subtab Navigation */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 18, borderBottom: '1px solid var(--line)', paddingBottom: 10 }}>
        <button
          className={`btn small ${activeTab === 'houses' ? '' : 'ghost'}`}
          onClick={() => setActiveTab('houses')}
        >
          <Building size={14} />
          <span>House Blocks ({data.hostels.length})</span>
        </button>
        <button
          className={`btn small ${activeTab === 'matrix' ? '' : 'ghost'}`}
          onClick={() => setActiveTab('matrix')}
        >
          <Bed size={14} />
          <span>Room & Bed Matrix ({data.rooms.length} rooms)</span>
        </button>
        <button
          className={`btn small ${activeTab === 'residents' ? '' : 'ghost'}`}
          onClick={() => setActiveTab('residents')}
        >
          <Users size={14} />
          <span>Resident Boarders ({alloc.length})</span>
        </button>
        <button
          className={`btn small ${activeTab === 'gatepasses' ? '' : 'ghost'}`}
          onClick={() => setActiveTab('gatepasses')}
        >
          <LogOut size={14} />
          <span>Gate Passes & Outings</span>
          {offCampusCount > 0 && (
            <span className="badge" style={{ marginLeft: 4, background: '#fef2f2', color: '#991b1b' }}>
              {offCampusCount} Off-Campus
            </span>
          )}
        </button>
      </div>

      {/* =========================================================================
          TAB 1: HOUSE BLOCKS
         ========================================================================= */}
      {activeTab === 'houses' && (
        <div className="grid record-grid hostel-grid">
          {data.hostels.map((h) => {
            const houseRooms = data.rooms.filter((r) => r.hostel_id === h.id);
            const houseOccupied = houseRooms.reduce((sum, r) => sum + Number(r.occupancy || 0), 0);
            const housePct = h.capacity > 0 ? Math.round((houseOccupied / h.capacity) * 100) : 0;

            return (
              <article className="card record-card hostel-card" key={h.id}>
                <div className="record-card-header">
                  <div>
                    <h3 style={{ fontSize: 16, margin: '0 0 4px' }}>{h.name}</h3>
                    <span className="chip" style={{ fontSize: 11, textTransform: 'capitalize' }}>
                      {h.kind} Dormitory
                    </span>
                  </div>
                  <span
                    className="chip"
                    style={{
                      fontSize: 11.5,
                      fontWeight: 700,
                      background: housePct >= 90 ? 'var(--danger-light)' : 'var(--ok-light)',
                      color: housePct >= 90 ? 'var(--danger)' : 'var(--ok)',
                    }}
                  >
                    {housePct}% Full
                  </span>
                </div>

                <div style={{ margin: '14px 0 8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                    <span style={{ color: 'var(--muted)' }}>Dormitory Occupancy</span>
                    <b>{houseOccupied} / {h.capacity} Beds</b>
                  </div>
                  <div style={{ background: 'var(--border)', height: 7, borderRadius: 4, overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${housePct}%`,
                        background: housePct >= 90 ? 'var(--danger)' : 'var(--primary)',
                        height: '100%',
                        borderRadius: 4,
                      }}
                    />
                  </div>
                </div>

                <dl className="record-meta">
                  <div><dt>Warden in Charge</dt><dd>{h.warden_name || 'Assigned Faculty'}</dd></div>
                  <div><dt>Warden Contact</dt><dd>{h.warden_phone || '+91 80 4123 4567'}</dd></div>
                  <div><dt>Total Rooms</dt><dd>{houseRooms.length} dorm units</dd></div>
                </dl>
              </article>
            );
          })}
        </div>
      )}

      {/* =========================================================================
          TAB 2: ROOM & BED MATRIX
         ========================================================================= */}
      {activeTab === 'matrix' && (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Room Number</th>
                <th>House Building</th>
                <th>Bed Capacity</th>
                <th>Occupancy Status</th>
                <th>Vacancy</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.rooms.map((r) => {
                const isFull = Number(r.occupancy) >= Number(r.capacity);
                const vacantBeds = Math.max(0, Number(r.capacity) - Number(r.occupancy));
                return (
                  <tr key={r.id}>
                    <td><b>Room {r.room_no}</b></td>
                    <td>{r.hostel_name}</td>
                    <td>{r.capacity} Beds</td>
                    <td>
                      <span
                        className="chip"
                        style={{
                          fontSize: 11.5,
                          background: isFull ? 'var(--danger-light)' : 'var(--ok-light)',
                          color: isFull ? 'var(--danger)' : 'var(--ok)',
                          fontWeight: 700,
                        }}
                      >
                        {r.occupancy} / {r.capacity} Occupied
                      </span>
                    </td>
                    <td><b>{vacantBeds}</b> available</td>
                    <td>
                      {canEdit ? (
                        <Link className="btn-icon" title="Edit Room Capacity" to={`/hostel/rooms/${r.id}/edit`}>
                          <Edit2 size={13} />
                        </Link>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* =========================================================================
          TAB 3: RESIDENT BOARDERS
         ========================================================================= */}
      {activeTab === 'residents' && (
        <div>
          <div className="toolbar">
            <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
              <input
                style={{ paddingLeft: 34, width: '100%' }}
                placeholder="Search resident student name, room number..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select value={houseFilter} onChange={(e) => setHouseFilter(e.target.value)}>
              <option value="all">All Boarding Houses</option>
              {data.hostels.map((h) => (
                <option key={h.id} value={h.name}>{h.name}</option>
              ))}
            </select>
          </div>

          {filteredAlloc.length === 0 ? (
            <EmptyState
              icon={Bed}
              title="No resident boarders found"
              description="No students match the active search filter."
            />
          ) : (
            <div className="table-wrap card">
              <table>
                <thead>
                  <tr>
                    <th>Resident Student</th>
                    <th>Boarding House</th>
                    <th>Allotted Room</th>
                    <th>Check-in Date</th>
                    <th>Boarding Type</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAlloc.map((a) => (
                    <tr key={a.id}>
                      <td><b>{a.name}</b></td>
                      <td>{a.hostel_name}</td>
                      <td><span className="chip" style={{ fontSize: 11.5, fontWeight: 700 }}>Room {a.room_no}</span></td>
                      <td>{a.from_date}</td>
                      <td>Full Term Boarder</td>
                      <td><Badge tone={a.status}>{a.status}</Badge></td>
                      <td>
                        {canEdit ? (
                          <Link className="btn-icon" title="Edit Boarding Allocation" to={`/hostel/allocations/${a.id}/edit`}>
                            <Edit2 size={13} />
                          </Link>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* =========================================================================
          TAB 4: GATE PASSES & OUTINGS
         ========================================================================= */}
      {activeTab === 'gatepasses' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card table-wrap">
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0 }}>Boarder Outing & Gate Pass Log</h3>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 2 }}>
                  Official gate passes issued for weekend outings, medical leaves, and family visits.
                </div>
              </div>
              <button className="btn small" onClick={() => setShowPassModal(true)}>
                <Plus size={14} />
                <span>Issue Gate Pass</span>
              </button>
            </div>

            {loadingPasses ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
                Loading gate pass records...
              </div>
            ) : gatePasses.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
                <LogOut size={36} style={{ margin: '0 auto 10px', opacity: 0.4 }} />
                <div style={{ fontWeight: 600, fontSize: 15 }}>No Outing Gate Passes Recorded</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>
                  Issue a weekend or medical gate pass for a residential student above.
                </div>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Pass ID</th>
                    <th>Boarder</th>
                    <th>Room / House</th>
                    <th>Purpose & Destination</th>
                    <th>Out Time</th>
                    <th>Expected Return</th>
                    <th>Escort Details</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {gatePasses.map((gp) => (
                    <tr key={gp.id}>
                      <td>
                        <span className="chip" style={{ fontSize: 11, padding: '2px 6px' }}>
                          {gp.pass_no}
                        </span>
                      </td>
                      <td>
                        <b>{gp.student_name}</b>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{gp.admission_no}</div>
                      </td>
                      <td>
                        <div>Room {gp.room_no || '—'}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{gp.hostel_name || 'Boarding'}</div>
                      </td>
                      <td>
                        <b>{gp.purpose}</b>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{gp.destination}</div>
                      </td>
                      <td style={{ fontSize: 12 }}>{gp.out_time?.slice(0, 16)}</td>
                      <td style={{ fontSize: 12 }}>{gp.expected_in_time?.slice(0, 16)}</td>
                      <td>
                        <div>{gp.escort_name || 'Self / Guardian'}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{gp.escort_phone || '—'}</div>
                      </td>
                      <td>
                        <span
                          className="chip"
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            background:
                              gp.status === 'checked_out'
                                ? '#fef2f2'
                                : gp.status === 'returned'
                                ? '#ecfdf5'
                                : '#eff6ff',
                            color:
                              gp.status === 'checked_out'
                                ? '#991b1b'
                                : gp.status === 'returned'
                                ? '#065f46'
                                : '#1d4ed8',
                            textTransform: 'uppercase',
                          }}
                        >
                          {gp.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {gp.status === 'approved' && (
                            <button
                              className="btn ghost small"
                              onClick={() => handleUpdatePassStatus(gp.id, 'checked_out')}
                              style={{ fontSize: 11, padding: '3px 8px' }}
                              title="Mark Security Gate Check-out"
                            >
                              <LogOut size={12} />
                              <span>Check Out</span>
                            </button>
                          )}
                          {gp.status === 'checked_out' && (
                            <button
                              className="btn primary small"
                              onClick={() => handleUpdatePassStatus(gp.id, 'returned')}
                              style={{ fontSize: 11, padding: '3px 8px' }}
                              title="Mark Security Gate Return Check-in"
                            >
                              <LogIn size={12} />
                              <span>Check In</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          MODAL: ISSUE GATE PASS
         ========================================================================= */}
      {showPassModal && (
        <div className="cmd-backdrop" onClick={() => setShowPassModal(false)}>
          <div className="cmd-modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <LogOut size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Issue Residential Gate Pass</h3>
              </div>
              <button className="cmd-close" onClick={() => setShowPassModal(false)}>
                <X size={18} />
              </button>
            </div>
            <ValidatedForm className="grid" style={{ padding: 20 }} onSubmit={handleIssuePass}>
              <Field label="Boarder Student">
                <select
                  value={passForm.student_id}
                  onChange={(e) => setPassForm({ ...passForm, student_id: e.target.value })}
                  required
                >
                  <option value="">Select Boarder</option>
                  {alloc.map((a) => (
                    <option key={a.student_id} value={a.student_id}>
                      {a.name} ({a.hostel_name} · Room {a.room_no})
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Outing Purpose">
                <select
                  value={passForm.purpose}
                  onChange={(e) => setPassForm({ ...passForm, purpose: e.target.value })}
                >
                  <option value="Weekend Home Visit">Weekend Home Visit</option>
                  <option value="Medical Appointment">Medical Appointment / Clinic</option>
                  <option value="Guardian Local Outing">Guardian Local Outing</option>
                  <option value="Academic Olympiad / Competition">Academic Olympiad / Competition</option>
                </select>
              </Field>

              <Field label="Destination Address">
                <input
                  value={passForm.destination}
                  onChange={(e) => setPassForm({ ...passForm, destination: e.target.value })}
                  placeholder="e.g. Indiranagar, Bengaluru"
                  required
                />
              </Field>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
                <Field label="Out Time">
                  <input
                    type="datetime-local"
                    value={passForm.out_time}
                    onChange={(e) => setPassForm({ ...passForm, out_time: e.target.value })}
                    required
                  />
                </Field>
                <Field label="Expected Return Time">
                  <input
                    type="datetime-local"
                    value={passForm.expected_in_time}
                    onChange={(e) => setPassForm({ ...passForm, expected_in_time: e.target.value })}
                    required
                  />
                </Field>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
                <Field label="Escort / Guardian Name">
                  <input
                    value={passForm.escort_name}
                    onChange={(e) => setPassForm({ ...passForm, escort_name: e.target.value })}
                    placeholder="e.g. Parent Name"
                  />
                </Field>
                <Field label="Escort Contact Phone">
                  <input
                    value={passForm.escort_phone}
                    onChange={(e) => setPassForm({ ...passForm, escort_phone: e.target.value })}
                    placeholder="+91 98765 43210"
                  />
                </Field>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                <button type="button" className="btn ghost" onClick={() => setShowPassModal(false)}>
                  Cancel
                </button>
                <button className="btn primary">
                  <span>Issue Gate Pass</span>
                </button>
              </div>
            </ValidatedForm>
          </div>
        </div>
      )}
    </div>
  );
}

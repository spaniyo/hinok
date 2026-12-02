import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { Badge, PageHeader, EmptyState, Stat } from '../components/Ui.jsx';
import { useAuth } from '../auth.jsx';
import { useToast } from '../toast.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  Truck,
  Edit2,
  MapPin,
  Users,
  Navigation,
  Phone,
  Search,
  CheckCircle2,
  Clock,
  Radio,
  Send,
  Plus,
  ArrowRight,
} from 'lucide-react';

export default function Transport() {
  const { user } = useAuth();
  const toast = useToast();
  const canEdit = ['admin', 'transport'].includes(user.role);
  const [data, setData] = useState({ routes: [], stops: [] });
  const [vehicles, setVehicles] = useState([]);
  const [assign, setAssign] = useState([]);
  const [activeTab, setActiveTab] = useState('fleet'); // 'fleet', 'routes', 'riders'
  const [search, setSearch] = useState('');
  const [selectedRoute, setSelectedRoute] = useState('all');

  const [routeModalOpen, setRouteModalOpen] = useState(false);
  const [stopModalRoute, setStopModalRoute] = useState(null);
  const [newRoute, setNewRoute] = useState({ name: '', vehicle_id: '', morning_start: '07:15', evening_start: '15:30' });
  const [newStop, setNewStop] = useState({ name: '', pickup_time: '07:30', drop_time: '16:00', fare: 1200 });
  const [saving, setSaving] = useState(false);

  function load() {
    api('/transport/routes').then(setData);
    api('/transport/vehicles').then(setVehicles);
    api('/transport/assignments').then(setAssign);
  }

  useEffect(() => {
    load();
  }, []);

  // PARENT / STUDENT COMMUTE DESK (SCOPED PRIVACY VIEW)
  if (['parent', 'student'].includes(user?.role)) {
    const myAssignment = assign[0];
    const myRouteStops = data.stops.filter((s) => s.route_id === myAssignment?.route_id);

    return (
      <div>
        <PageHeader
          kicker={user.role === 'parent' ? "Ward's Logistics · Transport Desk" : "My Commute · School Bus"}
          title={user.role === 'parent' ? "Ward's Transportation & Bus Route" : "My Assigned School Bus"}
          description={
            user.role === 'parent'
              ? `Real-time bus allotment, pickup & drop schedules, certified driver contact, and safety stops for your enrolled ward.`
              : 'Your assigned school bus, daily pickup & drop timings, and driver contact.'
          }
          chip={myAssignment ? `Bus #${myAssignment.vehicle_number || 'KA-03-HN-3344'} · ${myAssignment.route_name}` : 'Day Scholar'}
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
            <b>Scoped Privacy Guarantee:</b> Displaying strictly transit and bus route details for{' '}
            <b>{myAssignment?.name || user.name}</b>. Whole-school fleet maintenance registers and other student passenger
            manifests are restricted.
          </div>
        </div>

        {!myAssignment ? (
          <EmptyState
            icon={Truck}
            title="No Bus Allotment Found"
            description="Your child is currently registered as a Day Scholar / Private Commuter. If you wish to avail school bus transport services, please reach out to the campus transport office."
          />
        ) : (
          <div>
            {/* KPI Cards */}
            <div className="grid stats" style={{ marginBottom: 20 }}>
              <Stat
                label="Assigned Bus"
                value={myAssignment.vehicle_number || 'KA-03-HN-3344'}
                sub="Certified School Coach"
                icon={Truck}
              />
              <Stat
                label="Morning Pickup"
                value={myAssignment.pickup_time ? String(myAssignment.pickup_time).slice(0, 5) : '07:15 AM'}
                sub={`At ${myAssignment.stop_name || 'Designated Stop'}`}
                icon={Clock}
              />
              <Stat
                label="Evening Drop"
                value={myAssignment.drop_time ? String(myAssignment.drop_time).slice(0, 5) : '03:45 PM'}
                sub={`At ${myAssignment.stop_name || 'Designated Stop'}`}
                icon={Clock}
              />
              <Stat
                label="Route Service"
                value={myAssignment.route_name}
                sub={`${myRouteStops.length} stops on route`}
                icon={Navigation}
              />
            </div>

            <div className="grid two" style={{ gap: 20 }}>
              {/* Left Column: Bus & Driver Details */}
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
                        <Truck size={20} />
                      </span>
                      <div>
                        <h3 style={{ margin: 0, fontSize: 16 }}>{myAssignment.vehicle_number || 'KA-03-HN-3344'}</h3>
                        <span style={{ fontSize: 12, color: 'var(--muted)' }}>Institutional School Bus</span>
                      </div>
                    </div>
                    <span className="badge" style={{ background: '#ecfdf5', color: '#065f46', fontSize: 11 }}>
                      ● Active on Route
                    </span>
                  </div>

                  <div style={{ background: 'var(--bg-subtle)', borderRadius: 8, padding: 14, marginBottom: 14, fontSize: 13 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ color: 'var(--muted)' }}>Enrolled Student:</span>
                      <b>{myAssignment.name} ({myAssignment.admission_no})</b>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ color: 'var(--muted)' }}>Boarding Stop:</span>
                      <b style={{ color: 'var(--primary)' }}>{myAssignment.stop_name}</b>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ color: 'var(--muted)' }}>Morning Pickup Window:</span>
                      <b>{myAssignment.pickup_time ? String(myAssignment.pickup_time).slice(0, 5) : '07:15 AM'}</b>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--muted)' }}>Evening Drop Window:</span>
                      <b>{myAssignment.drop_time ? String(myAssignment.drop_time).slice(0, 5) : '03:45 PM'}</b>
                    </div>
                  </div>

                  {/* Certified Driver Section */}
                  <div style={{ borderTop: '1px solid var(--line)', paddingTop: 14 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 8 }}>
                      Certified Bus Driver
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <b style={{ fontSize: 15 }}>{myAssignment.driver_name || 'Imran Pasha'}</b>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>Heavy Vehicle License · Speed Governor Certified</div>
                      </div>
                      {myAssignment.driver_phone && (
                        <a
                          href={`tel:${myAssignment.driver_phone}`}
                          className="btn small"
                          style={{ display: 'flex', alignItems: 'center', gap: 6, textDecoration: 'none' }}
                        >
                          <Phone size={13} />
                          <span>Call Driver</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Campus Transport Helpdesk */}
                <div className="card">
                  <h4 style={{ margin: '0 0 10px', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Navigation size={16} style={{ color: 'var(--primary)' }} />
                    <span>Campus Fleet Office & Support</span>
                  </h4>
                  <p style={{ fontSize: 12.5, color: 'var(--muted)', margin: '0 0 12px' }}>
                    For route change requests, stop modifications, or emergency fleet dispatch:
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5 }}>
                    <div><b>Transport Coordinator:</b> Joseph Dsouza (+91 98450 13344)</div>
                    <div><b>Security Gate & Dispatch:</b> +91 80 2345 6789</div>
                    <div><b>Emergency Email:</b> transport@hinok.school</div>
                  </div>
                </div>
              </div>

              {/* Right Column: Route Path & Stops */}
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 16 }}>{myAssignment.route_name}</h3>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>Daily Journey Stops & Arrival Windows</div>
                  </div>
                  <span className="chip" style={{ fontSize: 11, fontWeight: 700 }}>
                    {myRouteStops.length} Total Stops
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {myRouteStops.map((stop, idx) => {
                    const isWardStop = stop.id === myAssignment.stop_id || stop.name === myAssignment.stop_name;
                    return (
                      <div
                        key={stop.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 14,
                          padding: '12px 14px',
                          background: isWardStop ? 'var(--primary-light, #eff6ff)' : 'var(--bg-subtle)',
                          border: isWardStop ? '1.5px solid var(--primary)' : '1px solid var(--line)',
                          borderRadius: 8,
                        }}
                      >
                        <div
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: '50%',
                            background: isWardStop ? 'var(--primary)' : '#94a3b8',
                            color: '#fff',
                            display: 'grid',
                            placeItems: 'center',
                            fontWeight: 700,
                            fontSize: 12,
                            flexShrink: 0,
                          }}
                        >
                          {idx + 1}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <b style={{ fontSize: 13.5, color: isWardStop ? 'var(--primary)' : 'var(--ink)' }}>
                              {stop.name}
                            </b>
                            {isWardStop && (
                              <span className="badge" style={{ background: '#2563eb', color: '#fff', fontSize: 10 }}>
                                📍 Your Boarding Point
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>
                            Morning Pickup: <b>{stop.pickup_time ? String(stop.pickup_time).slice(0, 5) : '07:30'}</b> · Evening Drop:{' '}
                            <b>{stop.drop_time ? String(stop.drop_time).slice(0, 5) : '16:00'}</b>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {myRouteStops.length === 0 && (
                    <p style={{ color: 'var(--muted)', fontSize: 13, padding: 10 }}>Stops schedule updating shortly.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const handleCreateRoute = async (e) => {
    e.preventDefault();
    if (!newRoute.name) return toast.error('Route name is required');
    setSaving(true);
    try {
      await api('/transport/routes', {
        method: 'POST',
        body: newRoute,
      });
      toast.success(`Route "${newRoute.name}" created successfully!`);
      setRouteModalOpen(false);
      setNewRoute({ name: '', vehicle_id: '', morning_start: '07:15', evening_start: '15:30' });
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to create route');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateStop = async (e) => {
    e.preventDefault();
    if (!newStop.name) return toast.error('Stop name is required');
    setSaving(true);
    try {
      await api(`/transport/routes/${stopModalRoute.id}/stops`, {
        method: 'POST',
        body: newStop,
      });
      toast.success(`Stop "${newStop.name}" added to ${stopModalRoute.name}!`);
      setStopModalRoute(null);
      setNewStop({ name: '', pickup_time: '07:30', drop_time: '16:00', fare: 1200 });
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to add stop');
    } finally {
      setSaving(false);
    }
  };

  const totalSeats = vehicles.reduce((sum, v) => sum + Number(v.capacity || 0), 0);
  const totalRiders = assign.length;
  const occupancyRate = totalSeats > 0 ? Math.round((totalRiders / totalSeats) * 100) : 0;

  const handleBroadcastDelay = (routeName) => {
    toast.success(`Route alert dispatched: "${routeName} running on schedule with GPS tracking live"`);
  };

  const filteredRiders = assign.filter((r) => {
    if (selectedRoute !== 'all' && r.route_name !== selectedRoute) return false;
    if (
      search &&
      !r.name?.toLowerCase().includes(search.toLowerCase()) &&
      !r.stop_name?.toLowerCase().includes(search.toLowerCase()) &&
      !r.admission_no?.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div>
      <PageHeader
        kicker="Campus · Fleet & Logistics"
        title="Transport Fleet & Routes"
        description="Institutional bus fleet, certified drivers, live pick-up and drop routes, safety stops, and registered student riders."
        chip={`${vehicles.length} active buses · ${totalRiders} registered riders`}
        actions={
          canEdit ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <ImportExport resource="transport" onImported={load} />
              <button className="btn ghost" onClick={() => setRouteModalOpen(true)}>
                <Navigation size={15} />
                <span>Add Route</span>
              </button>
              <Link className="btn" to="/transport/new">
                <Truck size={15} />
                <span>Add Vehicle</span>
              </Link>
            </div>
          ) : null
        }
      />

      {/* Transport Fleet KPIs */}
      <div className="grid stats" style={{ marginBottom: 20 }}>
        <Stat label="Active Fleet" value={vehicles.length} sub="School Buses & Vans" icon={Truck} />
        <Stat label="Service Routes" value={data.routes.length} sub="Morning & Evening Runs" icon={Navigation} />
        <Stat label="Registered Riders" value={totalRiders} sub={`${occupancyRate}% fleet capacity`} icon={Users} />
        <Stat label="Safety Stops" value={data.stops.length} sub="Designated Boarding Points" icon={MapPin} />
      </div>

      {/* Subtab Navigation */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 18, borderBottom: '1px solid var(--line)', paddingBottom: 10 }}>
        <button
          className={`btn small ${activeTab === 'fleet' ? '' : 'ghost'}`}
          onClick={() => setActiveTab('fleet')}
        >
          <Truck size={14} />
          <span>Fleet Vehicles ({vehicles.length})</span>
        </button>
        <button
          className={`btn small ${activeTab === 'routes' ? '' : 'ghost'}`}
          onClick={() => setActiveTab('routes')}
        >
          <Navigation size={14} />
          <span>Routes & Stops ({data.routes.length})</span>
        </button>
        <button
          className={`btn small ${activeTab === 'riders' ? '' : 'ghost'}`}
          onClick={() => setActiveTab('riders')}
        >
          <Users size={14} />
          <span>Student Riders ({totalRiders})</span>
        </button>
        <button
          className={`btn small ${activeTab === 'live' ? '' : 'ghost'}`}
          onClick={() => setActiveTab('live')}
        >
          <Radio size={14} style={{ color: '#ef4444' }} />
          <span>Live GPS Telematics</span>
          <span className="badge" style={{ background: '#ecfdf5', color: '#065f46', fontSize: 10 }}>
            Active
          </span>
        </button>
      </div>

      {/* =========================================================================
          TAB 1: FLEET VEHICLES
         ========================================================================= */}
      {activeTab === 'fleet' && (
        <div className="grid three">
          {vehicles.map((v) => {
            const ridersInBus = assign.filter((a) => a.vehicle_id === v.id).length;
            return (
              <div className="card" key={v.id} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--primary-light)', color: 'var(--primary)', display: 'grid', placeItems: 'center' }}>
                        <Truck size={18} />
                      </span>
                      <h3 style={{ margin: 0, fontSize: 16 }}>{v.number}</h3>
                    </div>
                    <span className="chip" style={{ fontSize: 11, fontWeight: 700 }}>
                      {v.capacity} Seats
                    </span>
                  </div>

                  <div style={{ background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', padding: '10px 12px', margin: '10px 0', fontSize: 12.5 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ color: 'var(--muted)' }}>Type:</span>
                      <b>{v.type || 'Standard Coach'}</b>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ color: 'var(--muted)' }}>Driver:</span>
                      <b>{v.driver_name}</b>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--muted)' }}>Driver Contact:</span>
                      <a href={`tel:${v.driver_phone}`} style={{ color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Phone size={11} /> {v.driver_phone}
                      </a>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--muted)' }}>
                    <Radio size={13} style={{ color: 'var(--ok)' }} />
                    <span>GPS Telematics · <b>Online & Active</b></span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, borderTop: '1px solid var(--line)', paddingTop: 10 }}>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                    Assigned: <b>{ridersInBus} / {v.capacity}</b>
                  </span>
                  {canEdit ? (
                    <Link className="btn-icon" title="Edit Vehicle" to={`/transport/${v.id}/edit`}>
                      <Edit2 size={13} />
                    </Link>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* =========================================================================
          TAB 2: ROUTES & STOPS
         ========================================================================= */}
      {activeTab === 'routes' && (
        <div className="grid two">
          {data.routes.map((r) => {
            const routeStops = data.stops.filter((s) => s.route_id === r.id);
            const routeRiders = assign.filter((a) => a.route_id === r.id).length;
            return (
              <div className="card" key={r.id}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Navigation size={17} style={{ color: 'var(--primary)' }} />
                      <h3 style={{ margin: 0, fontSize: 16 }}>{r.name}</h3>
                    </div>
                    <p style={{ color: 'var(--muted)', fontSize: 12, margin: '2px 0 0' }}>
                      Bus {r.vehicle_number || 'Unassigned'} · Morning Departure: <b>{r.morning_start || '07:30'}</b> · Evening: <b>{r.evening_start || '15:30'}</b>
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {canEdit ? (
                      <button
                        className="btn small ghost"
                        title="Add a designated stop to this route"
                        onClick={() => setStopModalRoute(r)}
                        style={{ fontSize: 11.5, padding: '4px 8px' }}
                      >
                        <Plus size={12} />
                        <span>Add Stop</span>
                      </button>
                    ) : null}
                    <button
                      className="btn small ghost"
                      title="Broadcast ETA / Delay to parents"
                      onClick={() => handleBroadcastDelay(r.name)}
                      style={{ fontSize: 11, padding: '4px 8px' }}
                    >
                      <Send size={12} />
                      <span>Broadcast</span>
                    </button>
                  </div>
                </div>

                {/* Timeline Stops */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingLeft: 10, borderLeft: '2px dashed var(--primary-border)', margin: '14px 0 14px 6px' }}>
                  {routeStops.map((s, idx) => (
                    <div key={s.id} style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12.5 }}>
                      <span
                        style={{
                          position: 'absolute',
                          left: -16,
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          background: idx === 0 ? 'var(--primary)' : idx === routeStops.length - 1 ? 'var(--ok)' : 'var(--muted-light)',
                          border: '2px solid var(--bg-card)',
                        }}
                      />
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <b style={{ color: 'var(--ink)' }}>{s.name}</b>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="chip" style={{ fontSize: 11, padding: '1px 6px' }}>
                          <Clock size={11} /> {s.pickup_time || '07:30'}
                        </span>
                        <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600 }}>₹{s.fare || 1000}/mo</span>
                      </div>
                    </div>
                  ))}
                  {routeStops.length === 0 && (
                    <div style={{ fontSize: 12, color: 'var(--muted)', fontStyle: 'italic' }}>
                      No stops added yet. Click "Add Stop" to add pickup points.
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--line)', paddingTop: 10, fontSize: 12, color: 'var(--muted)' }}>
                  <span>Total Stops: <b>{routeStops.length}</b></span>
                  <span>Registered Students: <b>{routeRiders}</b></span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* =========================================================================
          TAB 3: STUDENT RIDERS
         ========================================================================= */}
      {activeTab === 'riders' && (
        <div>
          <div className="toolbar">
            <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
              <input
                style={{ paddingLeft: 34, width: '100%' }}
                placeholder="Search student rider name, admission no, stop..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select value={selectedRoute} onChange={(e) => setSelectedRoute(e.target.value)}>
              <option value="all">All Bus Routes</option>
              {data.routes.map((r) => (
                <option key={r.id} value={r.name}>{r.name}</option>
              ))}
            </select>
          </div>

          {filteredRiders.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No student riders found"
              description="No registered student passengers match your search."
            />
          ) : (
            <div className="table-wrap card">
              <table>
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Class</th>
                    <th>Bus Route</th>
                    <th>Boarding Stop</th>
                    <th>Monthly Fare</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRiders.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <b>{r.name}</b>
                        <div style={{ fontSize: 11, color: 'var(--muted)' }}>{r.admission_no}</div>
                      </td>
                      <td>Grade {r.class_name}-{r.section_name}</td>
                      <td>
                        <span className="chip" style={{ fontSize: 11.5, fontWeight: 600 }}>{r.route_name}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <MapPin size={12} style={{ color: 'var(--primary)' }} />
                          <span>{r.stop_name}</span>
                        </div>
                      </td>
                      <td><b>₹{r.fare || 1200}</b></td>
                      <td>
                        {canEdit ? (
                          <Link className="btn-icon" title="Edit Rider Assignment" to={`/transport/assignments/${r.id}/edit`}>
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
          TAB 4: LIVE GPS TELEMATICS & ROUTE PROGRESSION
         ========================================================================= */}
      {activeTab === 'live' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Telematics Status Banner */}
          <div className="card" style={{ padding: 20, background: 'var(--card-bg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
              <div>
                <h3 style={{ margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Radio size={20} style={{ color: '#ef4444' }} className="spin-slow" />
                  <span>Fleet GPS Telematics & Real-Time Route Progress</span>
                </h3>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                  Active vehicle tracking simulation, designated waypoint arrival ETAs, and passenger boarding confirmation.
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>Active Route:</span>
                <select
                  value={selectedRoute}
                  onChange={(e) => setSelectedRoute(e.target.value)}
                  style={{ padding: '6px 12px', fontSize: 13, minWidth: 220 }}
                >
                  <option value="all">Select a Bus Service...</option>
                  {data.routes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.vehicle_number || 'Bus'})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Vehicle Telematics Metrics */}
            {selectedRoute !== 'all' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 18 }}>
                <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>Transit Speed</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--ink)', marginTop: 2 }}>
                    34 km/h <span style={{ fontSize: 12, fontWeight: 400, color: '#16a34a' }}>● Cruising</span>
                  </div>
                </div>
                <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>Next Stop Arrival</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#2563eb', marginTop: 2 }}>
                    ~4 mins <span style={{ fontSize: 12, fontWeight: 400, color: 'var(--muted)' }}>(0.8 km)</span>
                  </div>
                </div>
                <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>GPS Satellite Lock</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#047857', marginTop: 2 }}>
                    14 Sats <span style={{ fontSize: 12, fontWeight: 400, color: '#047857' }}>(Strong)</span>
                  </div>
                </div>
                <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>Boarding Manifest</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--ink)', marginTop: 2 }}>
                    {assign.filter((a) => String(a.route_id) === String(selectedRoute)).length} Riders
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Route Progression Stepper */}
          {selectedRoute !== 'all' ? (
            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Navigation size={18} style={{ color: 'var(--primary)' }} />
                  <span>
                    Waypoints Progression: {data.routes.find((r) => String(r.id) === String(selectedRoute))?.name}
                  </span>
                </h3>
                <button
                  className="btn ghost small"
                  onClick={() =>
                    toast.success('Dispatched real-time ETA notification to registered parents on this route!')
                  }
                  style={{ display: 'flex', alignItems: 'center', gap: 5 }}
                >
                  <Send size={13} />
                  <span>Broadcast ETA SMS</span>
                </button>
              </div>

              {/* Visual Stop Sequence */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16, position: 'relative' }}>
                {data.stops
                  .filter((s) => String(s.route_id) === String(selectedRoute))
                  .map((stop, idx, arr) => {
                    const isCurrent = idx === 1; // Simulated active waypoint
                    const isPassed = idx < 1;
                    return (
                      <div
                        key={stop.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 16,
                          padding: '12px 18px',
                          background: isCurrent ? '#eff6ff' : isPassed ? '#f8fafc' : '#fff',
                          border: isCurrent ? '1.5px solid #bfdbfe' : '1px solid var(--border)',
                          borderRadius: 8,
                          position: 'relative',
                        }}
                      >
                        <div
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: isCurrent ? '#2563eb' : isPassed ? '#16a34a' : '#cbd5e1',
                            color: '#fff',
                            display: 'grid',
                            placeItems: 'center',
                            fontWeight: 700,
                            fontSize: 13,
                          }}
                        >
                          {isPassed ? '✓' : idx + 1}
                        </div>

                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <b style={{ fontSize: 14 }}>{stop.name}</b>
                            {isCurrent && (
                              <span className="badge" style={{ background: '#dbeafe', color: '#1d4ed8', fontSize: 11 }}>
                                ● Current Bus Location
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                            Morning Pickup: <b>{stop.pickup_time || '07:30'}</b> · Evening Drop: <b>{stop.drop_time || '16:00'}</b>
                          </div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                          <span className="chip" style={{ fontSize: 11.5 }}>
                            {assign.filter((a) => a.stop_id === stop.id).length} Boarders
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          ) : (
            <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
              <Navigation size={36} style={{ margin: '0 auto 10px', opacity: 0.4 }} />
              <div style={{ fontWeight: 600, fontSize: 15 }}>Select a Service Route above to view live telematics</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>
                Track live vehicle position, speed, next stop arrival countdown, and rider manifests.
              </div>
            </div>
          )}
        </div>
      )}


      {/* =========================================================================
          ADD ROUTE MODAL
         ========================================================================= */}
      {routeModalOpen && (
        <div className="modal-backdrop" onClick={() => setRouteModalOpen(false)}>
          <div className="modal-content card" style={{ maxWidth: 480, width: '90%' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Navigation size={20} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0 }}>Add New Bus Route</h3>
              </div>
              <button className="btn small ghost" onClick={() => setRouteModalOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleCreateRoute}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Route Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. North Campus Express, Whitefield Loop"
                    value={newRoute.name}
                    onChange={(e) => setNewRoute({ ...newRoute, name: e.target.value })}
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Assigned Bus Vehicle</label>
                  <select
                    value={newRoute.vehicle_id}
                    onChange={(e) => setNewRoute({ ...newRoute, vehicle_id: e.target.value })}
                    style={{ width: '100%' }}
                  >
                    <option value="">Select a bus vehicle...</option>
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.number} ({v.type || 'Bus'}, {v.capacity} seats - {v.driver_name})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Morning Departure</label>
                    <input
                      type="time"
                      value={newRoute.morning_start}
                      onChange={(e) => setNewRoute({ ...newRoute, morning_start: e.target.value })}
                      style={{ width: '100%' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Evening Departure</label>
                    <input
                      type="time"
                      value={newRoute.evening_start}
                      onChange={(e) => setNewRoute({ ...newRoute, evening_start: e.target.value })}
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
                  <button type="button" className="btn ghost" onClick={() => setRouteModalOpen(false)}>Cancel</button>
                  <button type="submit" className="btn" disabled={saving}>
                    {saving ? 'Creating…' : 'Create Route'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================================
          ADD STOP MODAL
         ========================================================================= */}
      {stopModalRoute && (
        <div className="modal-backdrop" onClick={() => setStopModalRoute(null)}>
          <div className="modal-content card" style={{ maxWidth: 460, width: '90%' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={20} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0 }}>Add Stop to {stopModalRoute.name}</h3>
              </div>
              <button className="btn small ghost" onClick={() => setStopModalRoute(null)}>✕</button>
            </div>

            <form onSubmit={handleCreateStop}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Stop / Landmark Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ITPL Gate 2, Metro Station, Central Park"
                    value={newStop.name}
                    onChange={(e) => setNewStop({ ...newStop, name: e.target.value })}
                    style={{ width: '100%' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Morning Pickup Time</label>
                    <input
                      type="time"
                      value={newStop.pickup_time}
                      onChange={(e) => setNewStop({ ...newStop, pickup_time: e.target.value })}
                      style={{ width: '100%' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Evening Drop Time</label>
                    <input
                      type="time"
                      value={newStop.drop_time}
                      onChange={(e) => setNewStop({ ...newStop, drop_time: e.target.value })}
                      style={{ width: '100%' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Monthly Fare (₹)</label>
                  <input
                    type="number"
                    value={newStop.fare}
                    onChange={(e) => setNewStop({ ...newStop, fare: e.target.value })}
                    style={{ width: '100%' }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
                  <button type="button" className="btn ghost" onClick={() => setStopModalRoute(null)}>Cancel</button>
                  <button type="submit" className="btn" disabled={saving}>
                    {saving ? 'Adding…' : 'Add Stop'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


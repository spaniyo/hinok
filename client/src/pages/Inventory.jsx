import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { Badge, PageHeader, EmptyState, Stat } from '../components/Ui.jsx';
import { useAuth } from '../auth.jsx';
import { useToast } from '../toast.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  Package,
  PackagePlus,
  Edit2,
  AlertTriangle,
  CheckCircle2,
  Search,
  Layers,
  MapPin,
  ShoppingCart,
  Boxes,
} from 'lucide-react';

export default function Inventory() {
  const { user } = useAuth();
  const toast = useToast();
  const canImport = ['admin', 'accountant', 'teacher'].includes(user.role);
  const canEdit = user.role === 'admin';
  const [rows, setRows] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'alerts', 'locations'
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  function load() {
    api('/campus/inventory').then(setRows).catch(console.error);
  }

  useEffect(() => {
    load();
  }, []);

  const totalItems = rows.length;
  const totalUnits = rows.reduce((sum, r) => sum + Number(r.quantity || 0), 0);
  const lowStockRows = rows.filter((r) => r.quantity <= r.reorder_level);
  const locations = Array.from(new Set(rows.map((r) => r.location || 'Central Depot')));
  const categories = Array.from(new Set(rows.map((r) => r.category).filter(Boolean)));

  const handleSimulateRestock = (item) => {
    toast.success(`Purchase Requisition P.O. generated for 50 ${item.unit} of "${item.name}"`);
  };

  const filtered = rows.filter((r) => {
    if (activeTab === 'alerts' && r.quantity > r.reorder_level) return false;
    if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
    if (
      search &&
      !r.name?.toLowerCase().includes(search.toLowerCase()) &&
      !r.category?.toLowerCase().includes(search.toLowerCase()) &&
      !r.location?.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div>
      <PageHeader
        kicker="Campus · Stores & Assets"
        title="Inventory & Asset Management"
        description="Science laboratories, sports equipment, ICT hardware, and stationery stock with reorder threshold alerts."
        chip={`${totalItems} asset items · ${lowStockRows.length} reorder alerts`}
        actions={
          canImport ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <ImportExport resource="inventory" onImported={load} />
              {canEdit ? (
                <Link className="btn" to="/inventory/new">
                  <PackagePlus size={15} />
                  <span>Add Item</span>
                </Link>
              ) : null}
            </div>
          ) : null
        }
      />

      {/* Inventory KPIs */}
      <div className="grid stats" style={{ marginBottom: 20 }}>
        <Stat label="Total Asset Items" value={totalItems} sub="Unique Store Stock Items" icon={Package} />
        <Stat label="Total Stock Units" value={totalUnits} sub="Physical Quantity in Depot" icon={Boxes} />
        <Stat
          label="Low Stock Alerts"
          value={lowStockRows.length}
          sub={lowStockRows.length > 0 ? "Requires purchase reorder" : "All stocks adequate"}
          icon={AlertTriangle}
        />
        <Stat label="Store Locations" value={locations.length} sub="Labs, Depots & Sports" icon={MapPin} />
      </div>

      {/* Subtab Navigation */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 18, borderBottom: '1px solid var(--line)', paddingBottom: 10 }}>
        <button
          className={`btn small ${activeTab === 'all' ? '' : 'ghost'}`}
          onClick={() => setActiveTab('all')}
        >
          <Package size={14} />
          <span>All Stock Items ({totalItems})</span>
        </button>
        <button
          className={`btn small ${activeTab === 'alerts' ? '' : 'ghost'}`}
          style={lowStockRows.length > 0 && activeTab !== 'alerts' ? { color: 'var(--danger)', borderColor: 'var(--danger-border)' } : {}}
          onClick={() => setActiveTab('alerts')}
        >
          <AlertTriangle size={14} />
          <span>Low Stock & Reorders ({lowStockRows.length})</span>
        </button>
        <button
          className={`btn small ${activeTab === 'locations' ? '' : 'ghost'}`}
          onClick={() => setActiveTab('locations')}
        >
          <MapPin size={14} />
          <span>Store Locations ({locations.length})</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="toolbar">
        <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
          <input
            style={{ paddingLeft: 34, width: '100%' }}
            placeholder="Search item name, category, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="all">All Store Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No inventory records found"
          description={search || categoryFilter !== 'all' ? 'No stock records match the active filter.' : 'Stock items and laboratory supplies will appear here.'}
        />
      ) : activeTab === 'locations' ? (
        <div className="grid two">
          {locations.map((loc) => {
            const locItems = rows.filter((r) => (r.location || 'Central Depot') === loc);
            const locUnits = locItems.reduce((sum, r) => sum + Number(r.quantity || 0), 0);
            return (
              <div className="card" key={loc}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <MapPin size={18} style={{ color: 'var(--primary)' }} />
                    <h3 style={{ margin: 0, fontSize: 16 }}>{loc}</h3>
                  </div>
                  <span className="chip" style={{ fontSize: 11 }}>{locItems.length} items</span>
                </div>

                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Category</th>
                        <th>Available Quantity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {locItems.map((item) => (
                        <tr key={item.id}>
                          <td><b>{item.name}</b></td>
                          <td>{item.category}</td>
                          <td><b>{item.quantity} {item.unit}</b></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid record-grid">
          {filtered.map((r) => {
            const lowStock = r.quantity <= r.reorder_level;
            return (
              <article
                className="card record-card inventory-card"
                key={r.id}
                style={lowStock ? { borderLeft: '3px solid var(--danger)' } : {}}
              >
                <div className="record-card-header">
                  <div>
                    <h3 style={{ fontSize: 16 }}>{r.name}</h3>
                    <p className="record-card-subtitle">{r.category}</p>
                  </div>
                  <Badge tone={lowStock ? 'overdue' : 'ok'}>
                    {lowStock ? '⚠ Low Stock' : 'In Stock'}
                  </Badge>
                </div>

                <dl className="record-meta">
                  <div><dt>Current Stock</dt><dd><b>{r.quantity} {r.unit}</b></dd></div>
                  <div><dt>Store Location</dt><dd>{r.location || 'Central Depot'}</dd></div>
                  <div><dt>Reorder Threshold</dt><dd>{r.reorder_level} {r.unit}</dd></div>
                  <div><dt>Status</dt><dd>{lowStock ? 'Reorder Urgent' : 'Adequate'}</dd></div>
                </dl>

                <div className="record-actions" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  {lowStock ? (
                    <button
                      type="button"
                      className="btn small ghost"
                      style={{ fontSize: 11.5, borderColor: 'var(--danger-border)', color: 'var(--danger)' }}
                      onClick={() => handleSimulateRestock(r)}
                    >
                      <ShoppingCart size={12} />
                      <span>Reorder</span>
                    </button>
                  ) : <span />}

                  {canEdit ? (
                    <Link className="btn-icon" title="Edit Inventory Item" to={`/inventory/${r.id}/edit`}>
                      <Edit2 size={14} />
                    </Link>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}


import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { PageHeader, EmptyState } from '../components/Ui.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  ShieldAlert,
  Edit2,
  Calendar,
  AlertTriangle,
} from 'lucide-react';

export default function Discipline() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  useEffect(() => { api('/campus/incidents').then(setRows); }, []);

  return (
    <div>
      <PageHeader
        kicker="Community · Behaviour & Conduct"
        title="Discipline & Behaviour Log"
        description="Formal incident logs, counsel records, and remedial actions visible to administration and parents."
        chip={`${rows.length} records`}
        actions={
          ['admin', 'teacher'].includes(user.role) ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ImportExport resource="discipline" onImported={() => window.location.reload()} />
              <Link className="btn" to="/discipline/new">
                <ShieldAlert size={15} />
                <span>Log incident</span>
              </Link>
            </div>
          ) : null
        }
      />

      {rows.length === 0 ? (
        <EmptyState
          icon={ShieldAlert}
          title="No disciplinary incidents logged"
          description="The student conduct register has zero active incidents."
        />
      ) : (
        <div className="grid record-grid">
          {rows.map((r) => (
            <article className="card record-card incident-card" key={r.id}>
              <div className="record-card-header">
                <div>
                  <h3 style={{ fontSize: 16 }}>{r.name}</h3>
                  <p className="record-card-subtitle">{r.type}</p>
                </div>
                <time style={{ fontSize: 12, color: 'var(--muted)' }}>{r.occurred_at}</time>
              </div>

              <dl className="record-meta">
                <div><dt>Remedial Action</dt><dd>{r.action}</dd></div>
                <div><dt>Severity</dt><dd>Standard</dd></div>
              </dl>

              {r.description ? <p className="record-card-body">{r.description}</p> : null}

              {['admin', 'teacher'].includes(user.role) ? (
                <div className="record-actions" style={{ justifyContent: 'flex-end' }}>
                  <Link className="btn-icon" title="Edit Incident Record" to={`/discipline/${r.id}/edit`}>
                    <Edit2 size={15} />
                  </Link>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

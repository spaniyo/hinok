import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { PageHeader, EmptyState } from '../components/Ui.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  Award,
  Printer,
  Edit2,
  FileCheck,
  Calendar,
} from 'lucide-react';

export default function Certificates() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  useEffect(() => { api('/campus/certificates').then(setRows); }, []);

  return (
    <div>
      <PageHeader
        kicker="Community · Institutional Records"
        title="Student Certificates"
        description="Official institutional certificates — Bonafide, Transfer Certificate (TC), Character, and Study credentials."
        chip={`${rows.length} certificates issued`}
        actions={
          user.role === 'admin' ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ImportExport resource="certificates" onImported={() => window.location.reload()} />
              <Link className="btn" to="/certificates/new">
                <Award size={15} />
                <span>Issue Certificate</span>
              </Link>
            </div>
          ) : null
        }
      />

      {rows.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No certificates issued"
          description="There are no formal certificates issued yet."
          action={
            user.role === 'admin' ? (
              <Link className="btn small" to="/certificates/new">
                <Award size={14} />
                <span>Issue certificate</span>
              </Link>
            ) : null
          }
        />
      ) : (
        <div className="grid record-grid">
          {rows.map((r) => (
            <article className="card record-card certificate-card" key={r.id}>
              <div className="record-card-header">
                <div>
                  <h3 style={{ fontSize: 16 }}>{r.name}</h3>
                  <p className="record-card-subtitle">{r.type}</p>
                </div>
                <span className="chip" style={{ fontSize: 11 }}>#{r.serial_no}</span>
              </div>

              <dl className="record-meta">
                <div><dt>Issued Date</dt><dd>{r.issued_on}</dd></div>
                <div><dt>Format</dt><dd>CBSE Template</dd></div>
              </dl>

              <div className="record-actions" style={{ justifyContent: 'flex-end', gap: 6 }}>
                {user.role === 'admin' ? (
                  <Link className="btn-icon" title="Edit Certificate Details" to={`/certificates/${r.id}/edit`}>
                    <Edit2 size={15} />
                  </Link>
                ) : null}
                <Link className="btn-icon" title="Print Certificate" to={`/certificates/${r.id}/print`}>
                  <Printer size={15} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

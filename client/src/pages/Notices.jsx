import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { Badge, PageHeader, EmptyState } from '../components/Ui.jsx';
import { useAuth } from '../auth.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  Bell,
  Plus,
  Edit2,
  Pin,
  Users,
  Calendar,
} from 'lucide-react';

export default function Notices() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  useEffect(() => { api('/comms/notices').then(setRows); }, []);

  return (
    <div>
      <PageHeader
        kicker="Community · Circulars"
        title="School Notices & Announcements"
        description="Official school broadcasts, executive circulars, and announcements for staff, students, and families."
        chip={`${rows.length} notices`}
        actions={
          ['admin', 'teacher'].includes(user.role) ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ImportExport resource="notices" onImported={() => window.location.reload()} />
              <Link className="btn" to="/notices/new">
                <Plus size={15} />
                <span>Publish notice</span>
              </Link>
            </div>
          ) : null
        }
      />

      {rows.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notices published"
          description="There are no active school notices or circulars."
        />
      ) : (
        <div className="grid record-grid content-grid">
          {rows.map((n) => (
            <article className="card record-card content-card notice-card" key={n.id}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                {n.pinned ? (
                  <span className="badge paid" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Pin size={11} />
                    <span>Pinned</span>
                  </span>
                ) : null}
                <Badge tone="admitted">{n.audience}</Badge>
              </div>

              <h3 style={{ fontSize: 17, marginBottom: 8 }}>{n.title}</h3>
              <p className="record-card-body" style={{ margin: '0 0 12px' }}>{n.body}</p>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--muted)', marginTop: 'auto' }}>
                <span>By <b>{n.author}</b> · {n.created_at}</span>
              </div>

              {['admin', 'teacher'].includes(user.role) ? (
                <div className="record-actions" style={{ justifyContent: 'flex-end' }}>
                  <Link className="btn-icon" title="Edit Circular Notice" to={`/notices/${n.id}/edit`}>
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

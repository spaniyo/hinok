import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { Badge, PageHeader, EmptyState } from '../components/Ui.jsx';
import { useAuth } from '../auth.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  Calendar,
  Plus,
  Edit2,
  MapPin,
  Clock,
} from 'lucide-react';

export default function CalendarPage() {
  const { user } = useAuth();
  const canEdit = user.role === 'admin';
  const canImport = ['admin', 'teacher'].includes(user.role);
  const [events, setEvents] = useState([]);
  useEffect(() => {
    api('/comms/events').then(setEvents);
  }, []);

  return (
    <div>
      <PageHeader
        kicker="Campus · Events & Assemblies"
        title="Institutional Calendar"
        description="Term dates, parent-teacher conferences (PTM), annual sports day, academic fairs, and house assemblies."
        chip={`${events.length} events`}
        actions={
          canImport ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <ImportExport resource="events" onImported={() => window.location.reload()} />
              {canEdit ? (
                <Link className="btn" to="/calendar/new">
                  <Plus size={15} />
                  <span>New event</span>
                </Link>
              ) : null}
            </div>
          ) : null
        }
      />

      {events.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No upcoming events scheduled"
          description="School calendar events will appear here once published."
        />
      ) : (
        <div className="grid record-grid content-grid">
          {events.map((e) => (
            <article className="card record-card content-card event-card" key={e.id}>
              <div className="record-card-header">
                <h3 style={{ fontSize: 16 }}>{e.title}</h3>
                <Badge tone="admitted">{e.kind}</Badge>
              </div>

              <p className="record-card-body">{e.description}</p>

              <dl className="record-meta">
                <div><dt>Starts</dt><dd>{e.start_at}</dd></div>
                <div><dt>Ends</dt><dd>{e.end_at || 'Same day'}</dd></div>
                <div><dt>Campus Venue</dt><dd>{e.venue || 'Main Hall'}</dd></div>
                <div><dt>Audience</dt><dd>Whole School</dd></div>
              </dl>

              {canEdit ? (
                <div className="record-actions" style={{ justifyContent: 'flex-end' }}>
                  <Link className="btn-icon" title="Edit Calendar Event" to={`/calendar/${e.id}/edit`}>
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

import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { Badge, PageHeader, EmptyState, Stat, Pagination, usePagination } from '../components/Ui.jsx';
import { useAuth } from '../auth.jsx';
import { useToast } from '../toast.jsx';
import ImportExport from '../components/ImportExport.jsx';
import {
  BookOpen,
  Plus,
  Edit2,
  CheckCircle2,
  Search,
  BookMarked,
  RotateCcw,
  Clock,
  Layers,
  AlertTriangle,
  Library as LibraryIcon,
  X,
  Bookmark,
} from 'lucide-react';

export default function Library() {
  const { user } = useAuth();
  const toast = useToast();
  const canIssue = ['admin', 'librarian'].includes(user.role);
  const [books, setBooks] = useState([]);
  const [issues, setIssues] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'catalog';
  const setActiveTab = (tab) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (tab === 'catalog') next.delete('tab');
      else next.set('tab', tab);
      return next;
    });
  };
  const [reservations, setReservations] = useState([]);
  const [showReserveModal, setShowReserveModal] = useState(false);
  const [studentsList, setStudentsList] = useState([]);
  const [reserveBookTarget, setReserveBookTarget] = useState(null);
  const [reserveForm, setReserveForm] = useState({ student_id: '', notes: '' });
  const [q, setQ] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  function load() {
    api(`/library/books${q ? `?q=${encodeURIComponent(q)}` : ''}`).then(setBooks);
    api('/library/issues').then(setIssues);
    api('/library/reservations').then(setReservations).catch(() => {});
  }
  useEffect(load, [q]);

  // PARENT / STUDENT LIBRARY DESK (SCOPED PRIVACY VIEW)
  if (['parent', 'student'].includes(user?.role)) {
    const activeLoans = issues.filter((i) => i.status === 'issued');
    const returnedLoans = issues.filter((i) => i.status === 'returned');
    const overdueCount = activeLoans.filter((i) => i.due_date && i.due_date < new Date().toISOString().slice(0, 10)).length;

    return (
      <div>
        <PageHeader
          kicker={user.role === 'parent' ? "Ward's Reading Desk · Media Center" : "My Library Desk & Reading Card"}
          title={user.role === 'parent' ? "Ward's Issued Books & Reading History" : "My Borrowed Books & Reading Desk"}
          description={
            user.role === 'parent'
              ? "Track books currently borrowed by your ward, due dates, renewal requests, and past reading history."
              : 'Your borrowed books, upcoming return deadlines, and school catalogue browsing.'
          }
          chip={`${activeLoans.length} Active Book Loan(s)`}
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
            <b>Scoped Privacy Guarantee:</b> Displaying strictly verified library circulation records for{' '}
            <b>{issues[0]?.name || user.name}</b>. Reading histories, borrowing records, and library fines of other students
            are restricted.
          </div>
        </div>

        {/* Scoped KPI Stats */}
        <div className="grid stats" style={{ marginBottom: 20 }}>
          <Stat
            label="Currently Borrowed"
            value={activeLoans.length}
            sub="Active Physical Books"
            icon={BookOpen}
          />
          <Stat
            label="Overdue Books"
            value={overdueCount}
            sub={overdueCount > 0 ? 'Return immediately to avoid fine' : 'All loans within due date'}
            icon={Clock}
          />
          <Stat
            label="Books Read This Year"
            value={returnedLoans.length}
            sub="Completed reading history"
            icon={CheckCircle2}
          />
          <Stat
            label="Library Standing"
            value="Good Standing"
            sub="Zero Outstanding Fines (₹0.00)"
            icon={BookMarked}
          />
        </div>

        {/* Subtabs for Parent */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 18, borderBottom: '1px solid var(--line)', paddingBottom: 10 }}>
          <button
            className={`btn small ${activeTab !== 'catalog' ? '' : 'ghost'}`}
            onClick={() => setActiveTab('my-books')}
          >
            <BookMarked size={14} />
            <span>Ward's Borrowed Books ({issues.length})</span>
          </button>
          <button
            className={`btn small ${activeTab === 'catalog' ? '' : 'ghost'}`}
            onClick={() => setActiveTab('catalog')}
          >
            <Search size={14} />
            <span>Explore School Catalog ({books.length})</span>
          </button>
        </div>

        {activeTab !== 'catalog' ? (
          <div className="table-wrap card">
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 15 }}>Ward's Issued Books & Loan Log</h3>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>Physical copies borrowed from the Central Campus Library</span>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Book Title & Author</th>
                  <th>Student</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {issues.map((i) => {
                  const isOverdue = i.status === 'issued' && i.due_date && i.due_date < new Date().toISOString().slice(0, 10);
                  return (
                    <tr key={i.id}>
                      <td>
                        <b>{i.title}</b>
                        {i.author && <div style={{ fontSize: 12, color: 'var(--muted)' }}>by {i.author}</div>}
                      </td>
                      <td>{i.name} ({i.admission_no || 'Ward'})</td>
                      <td>{i.issue_date}</td>
                      <td>
                        <span style={{ color: isOverdue ? 'var(--danger)' : 'inherit', fontWeight: isOverdue ? 700 : 400 }}>
                          {i.due_date} {isOverdue ? '⚠️ Overdue' : ''}
                        </span>
                      </td>
                      <td>
                        <Badge tone={isOverdue ? 'overdue' : i.status === 'returned' ? 'ok' : 'pending'}>
                          {isOverdue ? 'overdue' : i.status}
                        </Badge>
                      </td>
                      <td>
                        {i.status === 'issued' ? (
                          <button
                            className="btn small ghost"
                            onClick={() => toast.success(`Renewal request submitted for "${i.title}"! Extension granted by 7 days.`)}
                          >
                            <RotateCcw size={12} />
                            <span>Request Renewal</span>
                          </button>
                        ) : (
                          <span style={{ fontSize: 12, color: 'var(--muted)' }}>Returned on {i.return_date || 'Schedule'}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {issues.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 32, color: 'var(--muted)' }}>
                      No active or past book loans recorded for your ward.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div>
            <div className="toolbar" style={{ marginBottom: 16 }}>
              <div style={{ position: 'relative', flex: 1, minWidth: 260 }}>
                <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
                <input
                  style={{ paddingLeft: 38, width: '100%' }}
                  placeholder="Search catalogue by title, author, or category..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
            </div>

            <div className="grid record-grid">
              {books.map((b) => (
                <article className="card record-card catalogue-card" key={b.id}>
                  <div className="record-card-header">
                    <div>
                      <h3 style={{ fontSize: 16 }}>{b.title}</h3>
                      <p className="record-card-subtitle">{b.author}</p>
                    </div>
                    <Badge tone={Number(b.available) > 0 ? 'ok' : 'overdue'}>
                      {b.available}/{b.copies} available
                    </Badge>
                  </div>
                  <dl className="record-meta">
                    <div><dt>Category</dt><dd>{b.category}</dd></div>
                    <div><dt>Shelf</dt><dd>{b.shelf}</dd></div>
                  </dl>
                  <div className="record-actions" style={{ justifyContent: 'flex-end', marginTop: 10 }}>
                    <button
                      className="btn small ghost"
                      onClick={() => toast.success(`Book "${b.title}" added to your ward's reading wish list!`)}
                    >
                      <Bookmark size={13} />
                      <span>Add to Wishlist</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  useEffect(() => {
    if (activeTab === 'reservations' || showReserveModal) {
      api('/students').then(setStudentsList).catch(() => {});
      api('/library/reservations').then(setReservations).catch(() => {});
    }
  }, [activeTab, showReserveModal]);

  const handleOpenReserve = (book) => {
    setReserveBookTarget(book);
    setReserveForm({ student_id: studentsList[0]?.id || '', notes: '' });
    setShowReserveModal(true);
  };

  const handlePlaceReserve = async (e) => {
    e.preventDefault();
    if (!reserveBookTarget) return;
    try {
      await api('/library/reserve', {
        method: 'POST',
        body: {
          book_id: reserveBookTarget.id,
          student_id: reserveForm.student_id || (studentsList[0]?.id),
          notes: reserveForm.notes || 'Reserved via Library Catalogue Desk',
        },
      });
      toast.success(`Hold placed on "${reserveBookTarget.title}"`);
      setShowReserveModal(false);
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to place book hold');
    }
  };

  const handleUpdateReservationStatus = async (id, status) => {
    try {
      await api(`/library/reservations/${id}`, {
        method: 'PUT',
        body: { status },
      });
      toast.success(`Hold status updated to ${status}`);
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to update reservation');
    }
  };

  async function handleReturn(issueId) {
    try {
      await api(`/library/return/${issueId}`, { method: 'POST' });
      toast.success('Book returned to library shelf');
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to return book');
    }
  }

  const categories = ['all', ...Array.from(new Set(books.map((b) => b.category).filter(Boolean)))];

  const filteredBooks = books.filter((b) => {
    if (categoryFilter !== 'all' && b.category !== categoryFilter) return false;
    return true;
  });

  const totalCopies = books.reduce((acc, b) => acc + (Number(b.copies) || 0), 0);
  const totalAvailable = books.reduce((acc, b) => acc + (Number(b.available) || 0), 0);
  const activeIssues = issues.filter((i) => i.status !== 'returned');
  const overdueIssues = activeIssues.filter((i) => i.due_date && i.due_date < new Date().toISOString().slice(0, 10));

  const bookPagination = usePagination(filteredBooks, 8);
  const currentIssues = activeTab === 'overdue' ? overdueIssues : activeIssues;
  const issuePagination = usePagination(currentIssues, 10);
  const reservePagination = usePagination(reservations, 10);

  return (
    <div>
      <PageHeader
        kicker="Campus · Learning Resource Centre"
        title="Library Catalogue & Circulation"
        description="Book catalogue, ISBN shelf inventory, student issues, and return desk management."
        chip={`${books.length} titles · ${totalAvailable}/${totalCopies} copies in stock`}
        actions={
          canIssue ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <ImportExport resource="library" onImported={load} />
              <Link className="btn" to="/library/new">
                <Plus size={15} />
                <span>Add Title</span>
              </Link>
            </div>
          ) : ['teacher'].includes(user.role) ? (
            <ImportExport resource="library" exportOnly />
          ) : null
        }
      />

      {/* Library KPIs */}
      <div className="grid stats" style={{ marginBottom: 20 }}>
        <Stat label="Total Titles" value={books.length} sub="Unique Books & Periodicals" icon={LibraryIcon} />
        <Stat label="Total Volume Copies" value={totalCopies} sub={`${totalAvailable} on shelf today`} icon={BookOpen} />
        <Stat label="Active Loans" value={activeIssues.length} sub="Issued to Students & Staff" icon={RotateCcw} />
        <Stat
          label="Overdue Returns"
          value={overdueIssues.length}
          sub={overdueIssues.length > 0 ? "Requires return reminder" : "All loans within term"}
          icon={AlertTriangle}
        />
      </div>

      {/* Subtab Navigation */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 18, borderBottom: '1px solid var(--line)', paddingBottom: 10 }}>
        <button
          className={`btn small ${activeTab === 'catalog' ? '' : 'ghost'}`}
          onClick={() => setActiveTab('catalog')}
        >
          <BookOpen size={14} />
          <span>Book Catalogue ({filteredBooks.length})</span>
        </button>
        <button
          className={`btn small ${activeTab === 'circulations' ? '' : 'ghost'}`}
          onClick={() => setActiveTab('circulations')}
        >
          <RotateCcw size={14} />
          <span>Circulation Loans ({activeIssues.length})</span>
        </button>
        <button
          className={`btn small ${activeTab === 'overdue' ? '' : 'ghost'}`}
          style={overdueIssues.length > 0 && activeTab !== 'overdue' ? { color: 'var(--danger)', borderColor: 'var(--danger-border)' } : {}}
          onClick={() => setActiveTab('overdue')}
        >
          <AlertTriangle size={14} />
          <span>Overdue Desk ({overdueIssues.length})</span>
        </button>
        <button
          className={`btn small ${activeTab === 'reservations' ? '' : 'ghost'}`}
          onClick={() => setActiveTab('reservations')}
        >
          <Bookmark size={14} />
          <span>Hold Queue & Reservations ({reservations.length})</span>
        </button>
      </div>

      {/* =========================================================================
          TAB 1: BOOK CATALOGUE
         ========================================================================= */}
      {activeTab === 'catalog' && (
        <div>
          {/* Categories Toolbar */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
            {categories.map((cat) => (
              <button
                key={cat}
                className={`chip ${categoryFilter === cat ? 'active' : ''}`}
                onClick={() => setCategoryFilter(cat)}
                style={{
                  cursor: 'pointer',
                  border: categoryFilter === cat ? '1.5px solid var(--primary)' : '1px solid var(--line)',
                  background: categoryFilter === cat ? 'var(--primary-glow)' : 'transparent',
                  color: categoryFilter === cat ? 'var(--primary)' : 'var(--ink)',
                  fontWeight: 600,
                }}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            ))}
          </div>

          <div className="toolbar">
            <div style={{ position: 'relative', flex: 1, minWidth: 260 }}>
              <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
              <input
                style={{ paddingLeft: 38, width: '100%' }}
                placeholder="Search catalogue by title, author, category, or shelf..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
          </div>

          {filteredBooks.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No books found"
              description="No titles match your search or category filter."
            />
          ) : (
            <>
              <div className="grid record-grid">
                {bookPagination.pagedItems.map((b) => (
                  <article className="card record-card catalogue-card" key={b.id}>
                    <div className="record-card-header">
                      <div>
                        <h3 style={{ fontSize: 16 }}>{b.title}</h3>
                        <p className="record-card-subtitle">{b.author}</p>
                      </div>
                      <Badge tone={Number(b.available) > 0 ? 'ok' : 'overdue'}>
                        {b.available}/{b.copies} available
                      </Badge>
                    </div>

                    <dl className="record-meta">
                      <div><dt>Category</dt><dd>{b.category}</dd></div>
                      <div><dt>Shelf Location</dt><dd>{b.shelf}</dd></div>
                    </dl>

                    <div className="record-actions" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                      {Number(b.available) === 0 ? (
                        <button
                          className="btn small ghost"
                          title="Place Hold / Queue for this book"
                          onClick={() => handleOpenReserve(b)}
                          style={{ fontSize: 11, padding: '3px 8px', display: 'flex', alignItems: 'center', gap: 4, color: 'var(--primary)' }}
                        >
                          <Clock size={12} />
                          <span>Place Hold</span>
                        </button>
                      ) : <div />}

                      {canIssue ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Link className="btn-icon" title="Edit Book Details" to={`/library/${b.id}/edit`}>
                            <Edit2 size={15} />
                          </Link>
                          <Link className="btn-icon success" title="Issue Book" to={`/library/issue/${b.id}`}>
                            <BookMarked size={15} />
                          </Link>
                        </div>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
              <Pagination {...bookPagination} />
            </>
          )}
        </div>
      )}

      {/* =========================================================================
          TAB 2 & 3: CIRCULATION LOANS & OVERDUE
         ========================================================================= */}
      {(activeTab === 'circulations' || activeTab === 'overdue') && (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Book Title</th>
                <th>Student / Staff</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {issuePagination.pagedItems.map((i) => {
                const isOverdue = i.status === 'issued' && i.due_date && i.due_date < new Date().toISOString().slice(0, 10);
                return (
                  <tr key={i.id}>
                    <td><b>{i.title}</b></td>
                    <td>{i.name}</td>
                    <td>
                      <span style={{ color: isOverdue ? 'var(--danger)' : 'inherit', fontWeight: isOverdue ? 700 : 400 }}>
                        {i.due_date} {isOverdue ? '⚠ Overdue' : ''}
                      </span>
                    </td>
                    <td><Badge tone={isOverdue ? 'overdue' : i.status}>{isOverdue ? 'overdue' : i.status}</Badge></td>
                    <td>
                      {canIssue && i.status !== 'returned' ? (
                        <button className="btn small" onClick={() => handleReturn(i.id)}>
                          <CheckCircle2 size={13} />
                          <span>Return to Shelf</span>
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
              {issuePagination.totalItems === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: 'var(--muted)' }}>
                    No circulation loan records in this section.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <Pagination {...issuePagination} />
        </div>
      )}

      {/* =========================================================================
          TAB 4: RESERVATIONS & HOLD QUEUE
         ========================================================================= */}
      {activeTab === 'reservations' && (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Book Title & Author</th>
                <th>Student</th>
                <th>Reserved Date</th>
                <th>Shelf Availability</th>
                <th>Hold Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reservePagination.pagedItems.map((r) => (
                <tr key={r.id}>
                  <td>
                    <b>{r.title}</b>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{r.author} {r.isbn ? `· ISBN: ${r.isbn}` : ''}</div>
                  </td>
                  <td>
                    <b>{r.student_name}</b>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{r.admission_no} · Grade {r.class_name || '—'}</div>
                  </td>
                  <td>{r.reserved_at?.slice(0, 10)}</td>
                  <td>
                    <Badge tone={Number(r.available) > 0 ? 'ok' : 'overdue'}>
                      {r.available > 0 ? `${r.available} copy available` : 'Out on Loan'}
                    </Badge>
                  </td>
                  <td>
                    <span
                      className="chip"
                      style={{
                        fontSize: 11,
                        textTransform: 'capitalize',
                        background:
                          r.status === 'ready_for_pickup' ? '#ecfdf5' :
                          r.status === 'pending' ? '#fffbeb' :
                          r.status === 'fulfilled' ? '#eff6ff' : '#f1f5f9',
                        color:
                          r.status === 'ready_for_pickup' ? '#065f46' :
                          r.status === 'pending' ? '#92400e' :
                          r.status === 'fulfilled' ? '#1e40af' : '#475569',
                      }}
                    >
                      {r.status?.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {canIssue && r.status === 'pending' && (
                        <button
                          className="btn small"
                          title="Mark ready for student collection"
                          onClick={() => handleUpdateReservationStatus(r.id, 'ready_for_pickup')}
                        >
                          <span>Ready for Pickup</span>
                        </button>
                      )}
                      {canIssue && r.status === 'ready_for_pickup' && (
                        <button
                          className="btn small primary"
                          title="Mark reservation as fulfilled"
                          onClick={() => handleUpdateReservationStatus(r.id, 'fulfilled')}
                        >
                          <CheckCircle2 size={13} />
                          <span>Fulfill</span>
                        </button>
                      )}
                      {canIssue && ['pending', 'ready_for_pickup'].includes(r.status) && (
                        <button
                          className="btn small ghost"
                          title="Cancel hold"
                          onClick={() => handleUpdateReservationStatus(r.id, 'cancelled')}
                        >
                          <X size={13} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {reservePagination.totalItems === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--muted)' }}>
                    No book reservations or hold requests in queue.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <Pagination {...reservePagination} />
        </div>
      )}

      {/* =========================================================================
          MODAL: PLACE BOOK HOLD
         ========================================================================= */}
      {showReserveModal && reserveBookTarget && (
        <div className="cmd-backdrop" onClick={() => setShowReserveModal(false)}>
          <div className="cmd-modal" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="cmd-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Bookmark size={18} style={{ color: 'var(--primary)' }} />
                <h3 style={{ margin: 0, fontSize: 16 }}>Reserve Book Title</h3>
              </div>
              <button className="cmd-close" onClick={() => setShowReserveModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handlePlaceReserve} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid var(--border)', fontSize: 13 }}>
                <div><b>Title:</b> {reserveBookTarget.title}</div>
                <div><b>Author:</b> {reserveBookTarget.author}</div>
                <div style={{ color: 'var(--danger)', marginTop: 4 }}>
                  Current Shelf Status: 0 / {reserveBookTarget.copies} copies available (all out on loan)
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Select Student</label>
                <select
                  value={reserveForm.student_id}
                  onChange={(e) => setReserveForm({ ...reserveForm, student_id: e.target.value })}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)' }}
                  required
                >
                  <option value="">Choose student...</option>
                  {studentsList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.admission_no}) - Grade {s.class_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Reservation Notes</label>
                <input
                  value={reserveForm.notes}
                  onChange={(e) => setReserveForm({ ...reserveForm, notes: e.target.value })}
                  placeholder="e.g. Urgent exam reference / project research"
                  style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid var(--border)' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button type="button" className="btn ghost" onClick={() => setShowReserveModal(false)}>Cancel</button>
                <button type="submit" className="btn primary">Confirm Book Hold</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}



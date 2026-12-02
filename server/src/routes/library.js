import { query, withTransaction, queryWithConn } from '../db.js';
import { allow, studentScope } from '../middleware/auth.js';
import { HttpError, validatedRouter } from '../validation.js';

const router = validatedRouter('library');

router.get('/stats', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const books = await query('SELECT COUNT(*) as titles, COALESCE(SUM(copies),0) as copies, COALESCE(SUM(available),0) as available FROM books WHERE tenant_id = ?', [tenantId]);
  const issues = await query('SELECT COUNT(*) as active FROM book_issues WHERE tenant_id = ? AND status = "issued"', [tenantId]);
  const overdue = await query('SELECT COUNT(*) as overdue FROM book_issues WHERE tenant_id = ? AND status = "issued" AND due_date < CURDATE()', [tenantId]);
  res.json({
    titles: Number(books[0]?.titles || 0),
    copies: Number(books[0]?.copies || 0),
    available: Number(books[0]?.available || 0),
    active_loans: Number(issues[0]?.active || 0),
    overdue: Number(overdue[0]?.overdue || 0),
  });
});

router.get('/books', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { q } = req.query;
  const rows = q
    ? await query(
        'SELECT * FROM books WHERE tenant_id = ? AND (title LIKE ? OR author LIKE ? OR category LIKE ?) ORDER BY title',
        [tenantId, `%${q}%`, `%${q}%`, `%${q}%`]
      )
    : await query('SELECT * FROM books WHERE tenant_id = ? ORDER BY title', [tenantId]);
  res.json(rows);
});

router.get('/books/:id', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const row = (await query('SELECT * FROM books WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]))[0];
  if (!row) return res.status(404).json({ error: 'Book not found' });
  res.json(row);
});

router.put('/books/:id', allow('admin', 'librarian'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  await query(
    'UPDATE books SET title=?, author=?, isbn=?, category=?, copies=?, available=?, shelf=? WHERE id=? AND tenant_id=?',
    [b.title, b.author, b.isbn, b.category, b.copies, b.available, b.shelf, req.params.id, tenantId]
  );
  res.json({ ok: true });
});

router.post('/books', allow('admin', 'librarian'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  const r = await query(
    'INSERT INTO books (tenant_id, title, author, isbn, category, copies, available, shelf) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [tenantId, b.title, b.author, b.isbn, b.category, b.copies, b.available ?? b.copies, b.shelf]
  );
  res.status(201).json({ id: r.insertId });
});

router.get('/issues', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const extra = Array.isArray(scope)
    ? `AND bi.student_id IN (${scope.join(',') || 0})`
    : scope
      ? `AND bi.student_id = ${Number(scope)}`
      : '';
  const rows = await query(
    `SELECT bi.*, b.title, b.author, u.name, s.admission_no
     FROM book_issues bi
     JOIN books b ON b.id = bi.book_id
     JOIN students s ON s.id = bi.student_id
     JOIN users u ON u.id = s.user_id
     WHERE bi.tenant_id = ? ${extra}
     ORDER BY bi.issue_date DESC`,
    [tenantId]
  );
  res.json(rows);
});

router.post('/issue', allow('admin', 'librarian'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { book_id, student_id, due_date } = req.body || {};

  try {
    await withTransaction(async (conn) => {
      const book = (await queryWithConn(conn, 'SELECT * FROM books WHERE id = ? AND tenant_id = ?', [book_id, tenantId]))[0];
      if (!book) throw new HttpError(400, 'Related record is invalid', { book_id: 'Select an existing book' });
      if (book.available < 1) throw new HttpError(409, 'Book not available', { book_id: 'No copies are currently available' });

      await queryWithConn(
        conn,
        `INSERT INTO book_issues (tenant_id, book_id, student_id, issue_date, due_date, status) VALUES (?, ?, ?, CURDATE(), ?, 'issued')`,
        [tenantId, book_id, student_id, due_date]
      );
      await queryWithConn(conn, 'UPDATE books SET available = available - 1 WHERE id = ? AND tenant_id = ?', [book_id, tenantId]);
    });
    res.json({ ok: true });
  } catch (err) {
    if (err instanceof HttpError) throw err;
    res.status(500).json({ error: err.message || 'Failed to issue book' });
  }
});

router.post('/return/:id', allow('admin', 'librarian'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  try {
    await withTransaction(async (conn) => {
      const issue = (await queryWithConn(conn, 'SELECT * FROM book_issues WHERE id = ? AND tenant_id = ?', [req.params.id, tenantId]))[0];
      if (!issue) throw new HttpError(404, 'Issue not found');
      if (issue.status === 'returned') throw new HttpError(409, 'Book already returned', { id: 'This issue is already closed' });

      await queryWithConn(
        conn,
        `UPDATE book_issues SET status = 'returned', return_date = CURDATE() WHERE id = ? AND tenant_id = ?`,
        [req.params.id, tenantId]
      );
      await queryWithConn(conn, 'UPDATE books SET available = available + 1 WHERE id = ? AND tenant_id = ?', [issue.book_id, tenantId]);
    });
    res.json({ ok: true });
  } catch (err) {
    if (err instanceof HttpError) throw err;
    res.status(500).json({ error: err.message || 'Failed to return book' });
  }
});


// ==========================================
// LIBRARY BOOK RESERVATIONS & HOLDS QUEUE
// ==========================================

router.get('/reservations', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const scope = await studentScope(req.user);
  const extra = Array.isArray(scope)
    ? `AND br.student_id IN (${scope.join(',') || 0})`
    : scope
      ? `AND br.student_id = ${Number(scope)}`
      : '';

  const rows = await query(
    `SELECT br.*, b.title, b.author, b.isbn, b.available, u.name as student_name, s.admission_no, c.name as class_name
     FROM book_reservations br
     JOIN books b ON b.id = br.book_id
     JOIN students s ON s.id = br.student_id
     JOIN users u ON u.id = s.user_id
     LEFT JOIN classes c ON c.id = s.class_id
     WHERE br.tenant_id = ? ${extra}
     ORDER BY br.reserved_at DESC`,
    [tenantId]
  );
  res.json(rows);
});

router.post('/reserve', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { book_id, student_id, notes } = req.body || {};
  const scope = await studentScope(req.user);
  let effectiveStudentId = student_id;
  if (req.user.role === 'student') {
    effectiveStudentId = Array.isArray(scope) ? scope[0] : scope;
    if (!effectiveStudentId) return res.status(403).json({ error: 'No active student record found' });
  } else if (req.user.role === 'parent') {
    const allowed = Array.isArray(scope) ? scope.map(Number) : [Number(scope)];
    effectiveStudentId = student_id || allowed[0];
    if (!allowed.includes(Number(effectiveStudentId))) {
      return res.status(403).json({ error: 'Access denied: You can only place holds for your own child' });
    }
  }

  if (!book_id || !effectiveStudentId) {
    return res.status(400).json({ error: 'book_id and student_id are required' });
  }

  // Check if student already has a pending or ready reservation for this book
  const existing = await query(
    'SELECT id FROM book_reservations WHERE tenant_id = ? AND book_id = ? AND student_id = ? AND status IN ("pending", "ready_for_pickup")',
    [tenantId, book_id, effectiveStudentId]
  );
  if (existing.length > 0) {
    return res.status(409).json({ error: 'You already have an active reservation for this book title' });
  }

  const r = await query(
    `INSERT INTO book_reservations (tenant_id, book_id, student_id, status, notes, reserved_at)
     VALUES (?, ?, ?, 'pending', ?, NOW())`,
    [tenantId, book_id, effectiveStudentId, notes || 'Requested from Online Library Catalogue']
  );

  res.status(201).json({ ok: true, id: r.insertId, message: 'Book hold placed successfully' });
});

router.put('/reservations/:id', allow('admin', 'librarian'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { status } = req.body || {};
  if (!['ready_for_pickup', 'fulfilled', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid reservation status' });
  }

  const fulfilledClause = status === 'fulfilled' ? ', fulfilled_at = NOW()' : '';
  await query(
    `UPDATE book_reservations SET status = ? ${fulfilledClause} WHERE id = ? AND tenant_id = ?`,
    [status, req.params.id, tenantId]
  );
  res.json({ ok: true, message: `Reservation marked as ${status}` });
});

export default router;

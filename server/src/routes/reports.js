import { Router } from 'express';
import { query } from '../db.js';
import { allow } from '../middleware/auth.js';

const router = Router();

router.get('/', allow('admin', 'teacher', 'accountant'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const attendanceByClass = await query(
    `SELECT c.name AS class_name,
            ROUND(SUM(a.status IN ('present','late')) / COUNT(*) * 100, 1) AS pct,
            COUNT(*) AS n
     FROM attendance a
     JOIN students s ON s.id = a.student_id
     JOIN classes c ON c.id = s.class_id
     WHERE a.tenant_id = ?
     GROUP BY c.id ORDER BY c.sort_order`,
    [tenantId]
  );
  const feeDefaulters = await query(
    `SELECT u.name, s.admission_no, c.name AS class_name, SUM(fi.amount) AS due
     FROM fee_invoices fi
     JOIN students s ON s.id = fi.student_id
     JOIN users u ON u.id = s.user_id
     LEFT JOIN classes c ON c.id = s.class_id
     WHERE fi.tenant_id = ? AND fi.status IN ('pending','overdue')
     GROUP BY s.id ORDER BY due DESC LIMIT 20`,
    [tenantId]
  );
  const examAverages = await query(
    `SELECT sub.name AS subject_name, ROUND(AVG(m.marks_obtained / m.max_marks * 100), 1) AS pct
     FROM marks m JOIN subjects sub ON sub.id = m.subject_id
     WHERE m.tenant_id = ?
     GROUP BY sub.id ORDER BY pct DESC`,
    [tenantId]
  );
  const gender = await query(
    `SELECT gender, COUNT(*) AS n FROM students WHERE tenant_id = ? AND status = 'active' GROUP BY gender`,
    [tenantId]
  );
  const library = await query(
    `SELECT status, COUNT(*) AS n FROM book_issues WHERE tenant_id = ? GROUP BY status`,
    [tenantId]
  );
  res.json({ attendanceByClass, feeDefaulters, examAverages, gender, library });
});


router.get('/audit-logs', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const { entity, action, limit = 100, offset = 0 } = req.query;
  const clauses = ['tenant_id = ?'];
  const params = [tenantId];

  if (entity) {
    clauses.push('entity = ?');
    params.push(entity);
  }
  if (action) {
    clauses.push('action = ?');
    params.push(action);
  }

  const logs = await query(
    `SELECT * FROM audit_logs
     WHERE ${clauses.join(' AND ')}
     ORDER BY created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, Number(limit) || 100, Number(offset) || 0]
  );

  const total = (
    await query(`SELECT COUNT(*) as cnt FROM audit_logs WHERE ${clauses.join(' AND ')}`, params)
  )[0]?.cnt || 0;

  res.json({ logs, total });
});

export default router;

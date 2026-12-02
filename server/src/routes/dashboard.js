import { Router } from 'express';
import { query } from '../db.js';
import { studentScope } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const tenantId = req.tenantId || 1;
    const scope = await studentScope(req.user);
    const studentFilter = Array.isArray(scope)
      ? `AND s.id IN (${scope.join(',') || 0})`
      : scope
        ? `AND s.id = ${Number(scope)}`
        : '';

    const studentCount = (
      await query(
        `SELECT COUNT(*) AS n FROM students s WHERE s.tenant_id = ? AND s.status = 'active' ${studentFilter}`,
        [tenantId]
      )
    )[0]?.n || 0;

    const staffCount = (
      await query("SELECT COUNT(*) AS n FROM staff WHERE tenant_id = ? AND status = 'active'", [tenantId])
    )[0]?.n || 0;

    const enquiryCount = (
      await query("SELECT COUNT(*) AS n FROM admission_enquiries WHERE tenant_id = ? AND status IN ('new','contacted','scheduled')", [tenantId])
    )[0]?.n || 0;

    const overdueFees = (
      await query(
        `SELECT COALESCE(SUM(amount),0) AS n FROM fee_invoices fi
         JOIN students s ON s.id = fi.student_id
         WHERE fi.tenant_id = ? AND fi.status IN ('pending','overdue') ${studentFilter}`,
        [tenantId]
      )
    )[0]?.n || 0;

    const today = new Date().toISOString().slice(0, 10);
    const presentToday = (
      await query(
        `SELECT COUNT(*) AS n FROM attendance a JOIN students s ON s.id = a.student_id
         WHERE a.tenant_id = ? AND a.attend_date = ? AND a.status = 'present' ${studentFilter}`,
        [tenantId, today]
      )
    )[0]?.n || 0;

    const markedToday = (
      await query(
        `SELECT COUNT(*) AS n FROM attendance a JOIN students s ON s.id = a.student_id
         WHERE a.tenant_id = ? AND a.attend_date = ? ${studentFilter}`,
        [tenantId, today]
      )
    )[0]?.n || 0;

    const libraryDue = (
      await query(
        `SELECT COUNT(*) AS n FROM book_issues bi JOIN students s ON s.id = bi.student_id
         WHERE bi.tenant_id = ? AND bi.status IN ('issued','overdue') ${studentFilter}`,
        [tenantId]
      )
    )[0]?.n || 0;

    const notices = (await query(
      'SELECT * FROM notices WHERE tenant_id = ? ORDER BY pinned DESC, created_at DESC LIMIT 5',
      [tenantId]
    )) || [];

    const events = (await query(
      'SELECT * FROM events WHERE tenant_id = ? AND start_at >= NOW() - INTERVAL 1 DAY ORDER BY start_at LIMIT 5',
      [tenantId]
    )) || [];

    const rawTrend = await query(
      `SELECT a.attend_date AS d,
              ROUND(SUM(a.status IN ('present','late')) / COUNT(*) * 100, 1) AS pct
       FROM attendance a JOIN students s ON s.id = a.student_id
       WHERE a.tenant_id = ? ${studentFilter}
       GROUP BY a.attend_date ORDER BY a.attend_date DESC LIMIT 12`,
      [tenantId]
    );

    const attendanceTrend = (rawTrend || []).map((r) => ({
      d: r.d instanceof Date ? r.d.toISOString().slice(0, 10) : String(r.d || ''),
      pct: Number(r.pct) || 0,
    }));

    const classStrength = (await query(
      `SELECT c.name AS class_name, sec.name AS section_name, COUNT(s.id) AS n
       FROM students s
       JOIN classes c ON c.id = s.class_id
       JOIN sections sec ON sec.id = s.section_id
       WHERE s.tenant_id = ? AND s.status = 'active' ${studentFilter}
       GROUP BY c.id, sec.id, c.name, sec.name, c.sort_order
       ORDER BY c.sort_order, sec.name`,
      [tenantId]
    )) || [];

    const feeSplit = (await query(
      `SELECT fi.status, COUNT(*) AS n, SUM(fi.amount) AS amount
       FROM fee_invoices fi JOIN students s ON s.id = fi.student_id
       WHERE fi.tenant_id = ? ${studentFilter}
       GROUP BY fi.status`,
      [tenantId]
    )) || [];

    const recentAdmissions = (await query(
      'SELECT * FROM admission_enquiries WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 6',
      [tenantId]
    )) || [];

    // Role-specific tailored data
    let teacherHomerooms = [];
    let todayTeachingSlots = [];
    let teacherAssignments = [];

    if (req.user.role === 'teacher') {
      const st = (await query('SELECT * FROM staff WHERE user_id = ? AND tenant_id = ?', [req.user.id, tenantId]))[0];
      if (st) {
        teacherHomerooms = await query(`
          SELECT sec.id, sec.name as section_name, c.name as class_name,
            (SELECT COUNT(*) FROM students s WHERE s.section_id = sec.id AND s.status = 'active') as student_count,
            (SELECT COUNT(*) FROM attendance a JOIN students s ON s.id = a.student_id WHERE s.section_id = sec.id AND a.attend_date = ? AND a.status = 'present') as present_today,
            (SELECT COUNT(*) FROM attendance a JOIN students s ON s.id = a.student_id WHERE s.section_id = sec.id AND a.attend_date = ?) as marked_today
          FROM sections sec
          JOIN classes c ON c.id = sec.class_id
          WHERE sec.class_teacher_id = ? AND sec.tenant_id = ?
        `, [today, today, st.id, tenantId]);

        const dt = new Date();
        let dayOfWeek = dt.getDay();
        if (dayOfWeek === 0) dayOfWeek = 7;

        todayTeachingSlots = await query(`
          SELECT t.*, p.name as period_name, p.start_time, p.end_time,
                 c.name as class_name, sec.name as section_name, sub.name as subject_name
          FROM timetable t
          JOIN periods p ON p.id = t.period_id
          JOIN classes c ON c.id = t.class_id
          JOIN sections sec ON sec.id = t.section_id
          JOIN subjects sub ON sub.id = t.subject_id
          WHERE t.teacher_id = ? AND t.day_of_week = ? AND t.tenant_id = ?
          ORDER BY p.sort_order
        `, [st.id, dayOfWeek, tenantId]);

        teacherAssignments = await query(`
          SELECT a.*, sub.name as subject_name, c.name as class_name, sec.name as section_name,
            (SELECT COUNT(*) FROM assignment_submissions subm WHERE subm.assignment_id = a.id) as submissions_count
          FROM assignments a
          JOIN subjects sub ON sub.id = a.subject_id
          JOIN classes c ON c.id = a.class_id
          LEFT JOIN sections sec ON sec.id = a.section_id
          WHERE a.teacher_id = ? AND a.tenant_id = ?
          ORDER BY a.due_date DESC LIMIT 5
        `, [st.id, tenantId]);
      }
    }

    let studentWards = [];
    if (['student', 'parent'].includes(req.user.role)) {
      const studentIds = Array.isArray(scope) ? scope : [scope].filter(Boolean);
      if (studentIds.length > 0) {
        const studentsList = await query(`
          SELECT s.*, u.name, u.email, c.name as class_name, sec.name as section_name
          FROM students s
          JOIN users u ON u.id = s.user_id
          LEFT JOIN classes c ON c.id = s.class_id
          LEFT JOIN sections sec ON sec.id = s.section_id
          WHERE s.id IN (?) AND s.tenant_id = ?
        `, [studentIds, tenantId]);

        const dt = new Date();
        let dayOfWeek = dt.getDay();
        if (dayOfWeek === 0) dayOfWeek = 7;

        for (const st of studentsList) {
          const todaySchedule = await query(`
            SELECT t.*, p.name as period_name, p.start_time, p.end_time,
                   sub.name as subject_name, u.name as teacher_name
            FROM timetable t
            JOIN periods p ON p.id = t.period_id
            JOIN subjects sub ON sub.id = t.subject_id
            LEFT JOIN staff staff ON staff.id = t.teacher_id
            LEFT JOIN users u ON u.id = staff.user_id
            WHERE t.class_id = ? AND (t.section_id = ? OR t.section_id IS NULL)
              AND t.day_of_week = ? AND t.tenant_id = ?
            ORDER BY p.sort_order
          `, [st.class_id, st.section_id, dayOfWeek, tenantId]);

          const pendingHomework = await query(`
            SELECT a.*, sub.name as subject_name, u.name as teacher_name,
                   (SELECT subm.status FROM assignment_submissions subm WHERE subm.assignment_id = a.id AND subm.student_id = ?) as my_status
            FROM assignments a
            JOIN subjects sub ON sub.id = a.subject_id
            LEFT JOIN staff staff ON staff.id = a.teacher_id
            LEFT JOIN users u ON u.id = staff.user_id
            WHERE a.class_id = ? AND (a.section_id = ? OR a.section_id IS NULL)
              AND a.tenant_id = ?
            ORDER BY a.due_date DESC LIMIT 6
          `, [st.id, st.class_id, st.section_id, tenantId]);

          const recentMarks = await query(`
            SELECT m.*, e.name as exam_name, sub.name as subject_name
            FROM marks m
            JOIN exams e ON e.id = m.exam_id
            JOIN subjects sub ON sub.id = m.subject_id
            WHERE m.student_id = ? AND m.tenant_id = ?
            ORDER BY e.start_date DESC LIMIT 6
          `, [st.id, tenantId]);

          const studentInvoices = await query(`
            SELECT fi.*, fh.name as head
            FROM fee_invoices fi
            JOIN fee_heads fh ON fh.id = fi.fee_head_id
            WHERE fi.student_id = ? AND fi.tenant_id = ?
            ORDER BY fi.due_date DESC
          `, [st.id, tenantId]);

          studentWards.push({
            student: st,
            todaySchedule,
            pendingHomework,
            recentMarks,
            invoices: studentInvoices,
          });
        }
      }
    }

    res.json({
      stats: {
        students: Number(studentCount),
        staff: Number(staffCount),
        enquiries: Number(enquiryCount),
        overdueFees: Number(overdueFees),
        presentToday: Number(presentToday),
        markedToday: Number(markedToday),
        libraryDue: Number(libraryDue),
        attendancePct: markedToday ? Math.round((presentToday / markedToday) * 100) : null,
      },
      notices,
      events: events.map(e => ({
        ...e,
        start_at: e.start_at instanceof Date ? e.start_at.toISOString().slice(0, 10) : String(e.start_at || ''),
      })),
      attendanceTrend: attendanceTrend.reverse(),
      classStrength,
      feeSplit,
      recentAdmissions,
      teacher: req.user.role === 'teacher' ? {
        homerooms: teacherHomerooms,
        todaySlots: todayTeachingSlots,
        assignments: teacherAssignments,
      } : null,
      portal: ['student', 'parent'].includes(req.user.role) ? {
        wards: studentWards,
      } : null,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: error.message || 'Failed to load dashboard' });
  }
});

export default router;

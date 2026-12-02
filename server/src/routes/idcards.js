import { Router } from 'express';
import { query } from '../db.js';
import { allow } from '../middleware/auth.js';

const router = Router();

// GET /api/idcards/students - Fetch student cards by class or section
router.get('/students', allow('admin', 'teacher', 'accountant'), async (req, res, next) => {
  try {
    const tenantId = req.tenantId || 1;
    const { class_id, section_id } = req.query;

    const clauses = ['s.tenant_id = ?', "s.status = 'active'"];
    const params = [tenantId];

    if (class_id) {
      clauses.push('s.class_id = ?');
      params.push(class_id);
    }
    if (section_id) {
      clauses.push('s.section_id = ?');
      params.push(section_id);
    }

    const rows = await query(`
      SELECT 
        s.id, s.admission_no, s.roll_no, s.blood_group,
        s.address, s.dob, s.gender, s.admission_date as joined_on,
        u.name, u.email, u.phone,
        c.name as class_name, sec.name as section_name,
        g.name as guardian_name, g.phone as guardian_phone,
        sch.name as school_name, sch.phone as school_phone, sch.address as school_address,
        sch.city as school_city, sch.logo_url
      FROM students s
      JOIN users u ON u.id = s.user_id
      LEFT JOIN classes c ON c.id = s.class_id
      LEFT JOIN sections sec ON sec.id = s.section_id
      LEFT JOIN (
        SELECT g1.student_id, g1.name, g1.phone 
        FROM guardians g1
        INNER JOIN (
          SELECT student_id, MIN(id) as min_id FROM guardians GROUP BY student_id
        ) g2 ON g1.id = g2.min_id
      ) g ON g.student_id = s.id
      LEFT JOIN school_settings sch ON sch.tenant_id = s.tenant_id
      WHERE ${clauses.join(' AND ')}
      ORDER BY c.sort_order, sec.name, s.roll_no ASC
    `, params);

    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/idcards/staff - Fetch staff cards
router.get('/staff', allow('admin', 'teacher', 'accountant'), async (req, res, next) => {
  try {
    const tenantId = req.tenantId || 1;
    const rows = await query(`
      SELECT 
        st.id, st.employee_id, st.department, st.designation, st.joining_date,
        u.name, u.email, u.phone,
        sch.name as school_name, sch.phone as school_phone, sch.address as school_address,
        sch.city as school_city, sch.logo_url
      FROM staff st
      JOIN users u ON u.id = st.user_id
      LEFT JOIN school_settings sch ON sch.tenant_id = st.tenant_id
      WHERE st.tenant_id = ? AND st.status = 'active'
      ORDER BY st.department, u.name ASC
    `, [tenantId]);

    res.json(rows);
  } catch (err) {
    next(err);
  }
});

export default router;

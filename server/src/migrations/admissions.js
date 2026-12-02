import { query } from '../db.js';

export async function runAdmissionsMigration() {
  try {
    // 1. Extend students table with admission fields
    const studentCols = [
      'ALTER TABLE students ADD COLUMN previous_school VARCHAR(200) NULL',
      'ALTER TABLE students ADD COLUMN previous_class VARCHAR(50) NULL',
      'ALTER TABLE students ADD COLUMN tc_number VARCHAR(80) NULL',
      'ALTER TABLE students ADD COLUMN tc_date DATE NULL',
      'ALTER TABLE students ADD COLUMN father_name VARCHAR(120) NULL',
      'ALTER TABLE students ADD COLUMN father_phone VARCHAR(30) NULL',
      'ALTER TABLE students ADD COLUMN father_email VARCHAR(120) NULL',
      'ALTER TABLE students ADD COLUMN father_occupation VARCHAR(100) NULL',
      'ALTER TABLE students ADD COLUMN mother_name VARCHAR(120) NULL',
      'ALTER TABLE students ADD COLUMN mother_phone VARCHAR(30) NULL',
      'ALTER TABLE students ADD COLUMN mother_email VARCHAR(120) NULL',
      'ALTER TABLE students ADD COLUMN mother_occupation VARCHAR(100) NULL',
      'ALTER TABLE students ADD COLUMN documents_submitted TEXT NULL',
      'ALTER TABLE students ADD COLUMN admission_enquiry_id INT NULL',
    ];

    for (const sql of studentCols) {
      try {
        await query(sql);
      } catch (e) {
        // column already exists, safe to ignore
      }
    }

    // 2. Extend admission_enquiries table
    const enquiryCols = [
      'ALTER TABLE admission_enquiries ADD COLUMN enquiry_no VARCHAR(40) NULL',
      'ALTER TABLE admission_enquiries ADD COLUMN previous_school VARCHAR(200) NULL',
      'ALTER TABLE admission_enquiries ADD COLUMN documents_status TEXT NULL',
      'ALTER TABLE admission_enquiries ADD COLUMN student_id INT NULL',
    ];

    for (const sql of enquiryCols) {
      try {
        await query(sql);
      } catch (e) {
        // column already exists, safe to ignore
      }
    }

    // 3. Backfill enquiry_no for existing enquiries if null
    const unnumbered = await query('SELECT id FROM admission_enquiries WHERE enquiry_no IS NULL');
    for (const enq of unnumbered) {
      const formatted = `ENQ-2026-${String(enq.id).padStart(4, '0')}`;
      await query('UPDATE admission_enquiries SET enquiry_no = ? WHERE id = ?', [formatted, enq.id]);
    }

    console.log('✅ Admissions & Student Onboarding Migration completed successfully.');
  } catch (err) {
    console.error('Admissions migration error:', err);
  }
}

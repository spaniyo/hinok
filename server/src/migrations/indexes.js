import { query } from '../db.js';

export async function runIndexesMigration() {
  const indexDefs = [
    // Students indexes
    { table: 'students', name: 'idx_students_tenant_class', cols: '(tenant_id, class_id)' },
    { table: 'students', name: 'idx_students_tenant_status', cols: '(tenant_id, status)' },
    { table: 'students', name: 'idx_students_tenant_user', cols: '(tenant_id, user_id)' },

    // Attendance indexes
    { table: 'attendance', name: 'idx_att_tenant_date_student', cols: '(tenant_id, attend_date, student_id)' },
    { table: 'staff_attendance', name: 'idx_satt_tenant_date_staff', cols: '(tenant_id, attend_date, staff_id)' },

    // Timetable indexes
    { table: 'timetable_slots', name: 'idx_tt_tenant_day_section', cols: '(tenant_id, day_of_week, section_id)' },

    // Exams & Marks indexes
    { table: 'exams', name: 'idx_exams_tenant_class', cols: '(tenant_id, class_id)' },
    { table: 'marks', name: 'idx_marks_tenant_exam_student', cols: '(tenant_id, exam_id, student_id)' },

    // Homework indexes
    { table: 'homework', name: 'idx_hw_tenant_class_section', cols: '(tenant_id, class_id, section_id)' },
    { table: 'homework_submissions', name: 'idx_hws_tenant_hw_student', cols: '(tenant_id, homework_id, student_id)' },

    // Fees & Invoices indexes
    { table: 'fee_invoices', name: 'idx_fi_tenant_student_status', cols: '(tenant_id, student_id, status)' },
    { table: 'fee_structures', name: 'idx_fs_tenant_class_head', cols: '(tenant_id, class_id, fee_head_id)' },
    { table: 'payments', name: 'idx_pay_tenant_invoice', cols: '(tenant_id, fee_invoice_id)' },

    // Library & Transport indexes
    { table: 'books', name: 'idx_books_tenant_status', cols: '(tenant_id, status)' },
    { table: 'book_issues', name: 'idx_bi_tenant_student_status', cols: '(tenant_id, student_id, status)' },
    { table: 'transport_routes', name: 'idx_tr_tenant_vehicle', cols: '(tenant_id, vehicle_id)' },
    { table: 'transport_assignments', name: 'idx_ta_tenant_student', cols: '(tenant_id, student_id)' },

    // Notices, Events, Messages & Discipline
    { table: 'notices', name: 'idx_notices_tenant_pinned_created', cols: '(tenant_id, pinned, created_at)' },
    { table: 'events', name: 'idx_events_tenant_start', cols: '(tenant_id, start_at)' },
    { table: 'discipline_incidents', name: 'idx_disc_tenant_student', cols: '(tenant_id, student_id)' },
    { table: 'leave_applications', name: 'idx_leaves_tenant_user_status', cols: '(tenant_id, user_id, status)' },
    { table: 'certificates', name: 'idx_cert_tenant_student', cols: '(tenant_id, student_id)' },
  ];

  let createdCount = 0;
  for (const idx of indexDefs) {
    try {
      await query(`ALTER TABLE ${idx.table} ADD INDEX ${idx.name} ${idx.cols}`);
      createdCount++;
    } catch (err) {
      // Index likely already exists, ignore
    }
  }

  if (createdCount > 0) {
    console.log(`✅ Created ${createdCount} composite performance indexes.`);
  }
}

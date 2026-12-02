import { query } from '../db.js';

export const SYSTEM_MODULES = [
  { key: 'academics', label: 'Academics (Classes & Subjects)', description: 'Class sections, subject allotments, promotions, academic terms' },
  { key: 'students', label: 'Students Directory & Profiles', description: 'Student rosters, profiles, emergency contacts, documents' },
  { key: 'staff', label: 'Faculty & Staff Roster', description: 'Teacher profiles, designations, employee records' },
  { key: 'admissions', label: 'Admissions CRM', description: 'Candidate enquiries, applications, admission workflow' },
  { key: 'attendance', label: 'Attendance Management', description: 'Student daily roll call, staff attendance register, biometric sync' },
  { key: 'timetable', label: 'Class Timetable & Routines', description: 'Weekly schedules, period allocations, teacher substitutions' },
  { key: 'exams', label: 'Examinations & Grading', description: 'Exam schedules, mark entry, report cards, admit cards' },
  { key: 'homework', label: 'Homework & Assignments', description: 'Homework tasks, assignments, student submissions' },
  { key: 'fees', label: 'Fees & Invoicing', description: 'Fee structures, invoices, payment collection, receipts, concessions' },
  { key: 'payroll', label: 'Staff Payroll', description: 'Salary calculations, deductions, monthly payslips' },
  { key: 'library', label: 'Library & Media Centre', description: 'Book catalog, borrowings, issue/returns, reservations' },
  { key: 'transport', label: 'Transportation & Fleet', description: 'Vehicles, routes, bus stops, driver details' },
  { key: 'hostel', label: 'Hostel & Boarding', description: 'Rooms, beds, student allocations, gate passes' },
  { key: 'visitors', label: 'Visitor Gate Desk', description: 'Campus visitor check-in, badges, check-out' },
  { key: 'notices', label: 'Notice Board & Broadcasts', description: 'Campus circulars, announcements, alerts' },
  { key: 'discipline', label: 'Disciplinary Incident Log', description: 'Behavior incidents, action logs, parent warnings' },
  { key: 'certificates', label: 'Certificates & TC Studio', description: 'Transfer certificates, bonafide certificates' },
  { key: 'reports', label: 'Reports & Analytics', description: 'Whole-school reports, academic trends, collection analytics' },
  { key: 'settings', label: 'School Settings & Identity', description: 'School profile, branding, academic year, security configuration' },
];

export const SYSTEM_ROLES = [
  { key: 'admin', label: 'School Admin / Principal', description: 'Full administrative control across all institutional operations' },
  { key: 'teacher', label: 'Teaching Faculty', description: 'Classroom teachers, homeroom educators, and subject instructors' },
  { key: 'accountant', label: 'Accountant / Bursar', description: 'Fee management, payment collection, expense vouchers, and payroll' },
  { key: 'librarian', label: 'Librarian / Media Specialist', description: 'Book repository, borrowings, cataloging, and media inventory' },
  { key: 'transport', label: 'Transport In-charge', description: 'Fleet maintenance, bus routes, pickup stops, and vehicle tracking' },
  { key: 'student', label: 'Student', description: 'Enrolled pupils viewing daily timetable, homework, and assessment marks' },
  { key: 'parent', label: 'Parent / Guardian', description: 'Guardians monitoring child progress, fees, and attendance' },
];

export const DEFAULT_ROLE_PERMISSIONS = {
  admin: {
    academics: { read: 1, write: 1 },
    students: { read: 1, write: 1 },
    staff: { read: 1, write: 1 },
    admissions: { read: 1, write: 1 },
    attendance: { read: 1, write: 1 },
    timetable: { read: 1, write: 1 },
    exams: { read: 1, write: 1 },
    homework: { read: 1, write: 1 },
    fees: { read: 1, write: 1 },
    payroll: { read: 1, write: 1 },
    library: { read: 1, write: 1 },
    transport: { read: 1, write: 1 },
    hostel: { read: 1, write: 1 },
    visitors: { read: 1, write: 1 },
    notices: { read: 1, write: 1 },
    discipline: { read: 1, write: 1 },
    certificates: { read: 1, write: 1 },
    reports: { read: 1, write: 1 },
    settings: { read: 1, write: 1 },
  },
  teacher: {
    academics: { read: 1, write: 0 },
    students: { read: 1, write: 0 },
    staff: { read: 1, write: 0 },
    admissions: { read: 1, write: 0 },
    attendance: { read: 1, write: 1 },
    timetable: { read: 1, write: 0 },
    exams: { read: 1, write: 1 },
    homework: { read: 1, write: 1 },
    fees: { read: 0, write: 0 },
    payroll: { read: 0, write: 0 },
    library: { read: 1, write: 0 },
    transport: { read: 1, write: 0 },
    hostel: { read: 1, write: 0 },
    visitors: { read: 1, write: 0 },
    notices: { read: 1, write: 1 },
    discipline: { read: 1, write: 1 },
    certificates: { read: 1, write: 0 },
    reports: { read: 1, write: 0 },
    settings: { read: 0, write: 0 },
  },
  accountant: {
    academics: { read: 1, write: 0 },
    students: { read: 1, write: 0 },
    staff: { read: 1, write: 0 },
    admissions: { read: 1, write: 1 },
    attendance: { read: 1, write: 0 },
    timetable: { read: 0, write: 0 },
    exams: { read: 0, write: 0 },
    homework: { read: 0, write: 0 },
    fees: { read: 1, write: 1 },
    payroll: { read: 1, write: 1 },
    library: { read: 0, write: 0 },
    transport: { read: 1, write: 0 },
    hostel: { read: 0, write: 0 },
    visitors: { read: 1, write: 1 },
    notices: { read: 1, write: 0 },
    discipline: { read: 0, write: 0 },
    certificates: { read: 0, write: 0 },
    reports: { read: 1, write: 1 },
    settings: { read: 0, write: 0 },
  },
  librarian: {
    academics: { read: 1, write: 0 },
    students: { read: 1, write: 0 },
    staff: { read: 1, write: 0 },
    admissions: { read: 0, write: 0 },
    attendance: { read: 0, write: 0 },
    timetable: { read: 0, write: 0 },
    exams: { read: 0, write: 0 },
    homework: { read: 0, write: 0 },
    fees: { read: 0, write: 0 },
    payroll: { read: 0, write: 0 },
    library: { read: 1, write: 1 },
    transport: { read: 0, write: 0 },
    hostel: { read: 0, write: 0 },
    visitors: { read: 0, write: 0 },
    notices: { read: 1, write: 0 },
    discipline: { read: 0, write: 0 },
    certificates: { read: 0, write: 0 },
    reports: { read: 0, write: 0 },
    settings: { read: 0, write: 0 },
  },
  transport: {
    academics: { read: 0, write: 0 },
    students: { read: 1, write: 0 },
    staff: { read: 0, write: 0 },
    admissions: { read: 0, write: 0 },
    attendance: { read: 0, write: 0 },
    timetable: { read: 0, write: 0 },
    exams: { read: 0, write: 0 },
    homework: { read: 0, write: 0 },
    fees: { read: 0, write: 0 },
    payroll: { read: 0, write: 0 },
    library: { read: 0, write: 0 },
    transport: { read: 1, write: 1 },
    hostel: { read: 0, write: 0 },
    visitors: { read: 1, write: 1 },
    notices: { read: 1, write: 0 },
    discipline: { read: 0, write: 0 },
    certificates: { read: 0, write: 0 },
    reports: { read: 0, write: 0 },
    settings: { read: 0, write: 0 },
  },
  student: {
    academics: { read: 1, write: 0 },
    students: { read: 1, write: 0 },
    staff: { read: 0, write: 0 },
    admissions: { read: 0, write: 0 },
    attendance: { read: 1, write: 0 },
    timetable: { read: 1, write: 0 },
    exams: { read: 1, write: 0 },
    homework: { read: 1, write: 1 },
    fees: { read: 1, write: 0 },
    payroll: { read: 0, write: 0 },
    library: { read: 1, write: 0 },
    transport: { read: 1, write: 0 },
    hostel: { read: 1, write: 0 },
    visitors: { read: 0, write: 0 },
    notices: { read: 1, write: 0 },
    discipline: { read: 0, write: 0 },
    certificates: { read: 0, write: 0 },
    reports: { read: 0, write: 0 },
    settings: { read: 0, write: 0 },
  },
  parent: {
    academics: { read: 1, write: 0 },
    students: { read: 1, write: 0 },
    staff: { read: 0, write: 0 },
    admissions: { read: 0, write: 0 },
    attendance: { read: 1, write: 0 },
    timetable: { read: 1, write: 0 },
    exams: { read: 1, write: 0 },
    homework: { read: 1, write: 0 },
    fees: { read: 1, write: 0 },
    payroll: { read: 0, write: 0 },
    library: { read: 1, write: 0 },
    transport: { read: 1, write: 0 },
    hostel: { read: 1, write: 0 },
    visitors: { read: 0, write: 0 },
    notices: { read: 1, write: 0 },
    discipline: { read: 0, write: 0 },
    certificates: { read: 0, write: 0 },
    reports: { read: 0, write: 0 },
    settings: { read: 0, write: 0 },
  },
};

export async function runPermissionsMigration() {
  await query(`
    CREATE TABLE IF NOT EXISTS role_permissions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      role VARCHAR(30) NOT NULL,
      module VARCHAR(50) NOT NULL,
      action ENUM('read', 'write') NOT NULL,
      allowed TINYINT(1) DEFAULT 0,
      school_id INT NOT NULL DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_role_module_action_school (role, module, action, school_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS user_permissions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      module VARCHAR(50) NOT NULL,
      action ENUM('read', 'write') NOT NULL,
      allowed TINYINT(1) DEFAULT 0,
      denied TINYINT(1) DEFAULT 0,
      school_id INT NOT NULL DEFAULT 1,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_user_module_action_school (user_id, module, action, school_id),
      INDEX idx_up_user (user_id, school_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // Seed default role permissions for tenant 1 if less than 30 records
  const [cntRow] = await query('SELECT COUNT(*) as cnt FROM role_permissions WHERE school_id = 1');
  if (Number(cntRow?.cnt || 0) < 30) {
    console.log('Seeding baseline institutional role permissions for school_id=1...');
    for (const [role, modules] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
      for (const [mod, acts] of Object.entries(modules)) {
        await query(
          `INSERT INTO role_permissions (role, module, action, allowed, school_id)
           VALUES (?, ?, 'read', ?, 1)
           ON DUPLICATE KEY UPDATE allowed = VALUES(allowed)`,
          [role, mod, acts.read ? 1 : 0]
        );
        await query(
          `INSERT INTO role_permissions (role, module, action, allowed, school_id)
           VALUES (?, ?, 'write', ?, 1)
           ON DUPLICATE KEY UPDATE allowed = VALUES(allowed)`,
          [role, mod, acts.write ? 1 : 0]
        );
      }
    }
  }

  console.log('Role & User Permissions migration executed successfully.');
}

import bcrypt from 'bcryptjs';
import { query } from '../db.js';

export async function runSaasMigration() {
  try {
    // 1. Create tenants table
    await query(`
      CREATE TABLE IF NOT EXISTS tenants (
        id INT AUTO_INCREMENT PRIMARY KEY,
        slug VARCHAR(60) UNIQUE NOT NULL,
        name VARCHAR(150) NOT NULL,
        domain VARCHAR(120) UNIQUE NULL,
        plan ENUM('starter', 'growth', 'enterprise') NOT NULL DEFAULT 'starter',
        status ENUM('active', 'trial', 'suspended') NOT NULL DEFAULT 'active',
        student_limit INT NOT NULL DEFAULT 500,
        contact_email VARCHAR(120) NULL,
        phone VARCHAR(40) NULL,
        logo_url LONGTEXT NULL,
        currency VARCHAR(10) NOT NULL DEFAULT 'INR',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);

    // 2. Ensure Default Tenant 1 (Hinok International Academy) exists
    const existingDefault = (await query('SELECT id FROM tenants WHERE id = 1'))[0];
    if (!existingDefault) {
      await query(`
        INSERT INTO tenants (id, slug, name, domain, plan, status, student_limit, contact_email, phone)
        VALUES (1, 'hinok-academy', 'Hinok International Academy', 'hinok.school', 'enterprise', 'active', 2500, 'principal@hinok.school', '+91 80 2987 6543')
      `);
    }

    // 3. Ensure Demo Tenant 2 (Delhi Public Global School) exists for multi-tenant showcase
    const existingDemo = (await query('SELECT id FROM tenants WHERE slug = "dps-global"'))[0];
    if (!existingDemo) {
      await query(`
        INSERT INTO tenants (id, slug, name, domain, plan, status, student_limit, contact_email, phone)
        VALUES (2, 'dps-global', 'Delhi Public Global School', 'dps.hinok.school', 'growth', 'active', 1000, 'admin@dpsglobal.edu', '+91 11 4567 8900')
      `);
    }

    // 4. Add tenant_id column with default 1 to all core relational tables
    const tables = [
      'users',
      'students',
      'staff',
      'parents',
      'classes',
      'sections',
      'subjects',
      'class_subjects',
      'attendance',
      'staff_attendance',
      'timetable_slots',
      'timetable',
      'periods',
      'guardians',
      'exams',
      'exam_schedules',
      'marks',
      'assignments',
      'assignment_submissions',
      'fee_heads',
      'fee_structures',
      'fee_invoices',
      'payments',
      'fee_payments',
      'vehicles',
      'routes',
      'route_stops',
      'student_transport',
      'hostels',
      'hostel_rooms',
      'hostel_allocations',
      'inventory_items',
      'books',
      'book_issues',
      'notices',
      'events',
      'messages',
      'incidents',
      'leaves',
      'certificates',
      'school_settings',
      'academic_years',
      'admission_enquiries'
    ];

    for (const tbl of tables) {
      try {
        await query(`ALTER TABLE ${tbl} ADD COLUMN tenant_id INT NOT NULL DEFAULT 1`);
      } catch (err) {
        // Column may already exist, ignore duplicate column error
      }
      try {
        await query(`CREATE INDEX idx_${tbl}_tenant ON ${tbl} (tenant_id)`);
      } catch (err) {
        // Index may already exist, ignore
      }
    }

    // Also add is_super_admin to users table
    try {
      await query(`ALTER TABLE users ADD COLUMN is_super_admin BOOLEAN DEFAULT FALSE`);
    } catch (err) {}

    // Ensure admin@hinok.school is a regular School Admin (NOT super admin)
    try {
      await query(`UPDATE users SET is_super_admin = FALSE WHERE email = 'admin@hinok.school'`);
    } catch (err) {}

    // Create a separate dedicated Super Admin user (superadmin@hinok.cloud)
    try {
      const existing = (await query('SELECT id FROM users WHERE email = ?', ['superadmin@hinok.cloud']))[0];
      if (!existing) {
        const hash = await bcrypt.hash('hinok123', 10);
        await query(`
          INSERT INTO users (tenant_id, email, password_hash, name, role, is_super_admin, status)
          VALUES (1, 'superadmin@hinok.cloud', ?, 'Platform Owner', 'admin', TRUE, 'active')
        `, [hash]);
        console.log('✅ Created Super Admin user: superadmin@hinok.cloud / hinok123');
      }
    } catch (err) {
      console.error('Super Admin user creation note:', err.message);
    }

    console.log('✅ SaaS Multi-Tenant Migration completed successfully.');
  } catch (err) {
    console.error('❌ SaaS Migration error:', err);
  }
}

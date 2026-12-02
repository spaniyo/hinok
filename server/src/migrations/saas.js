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

    // 1b. Ensure subscription_plans and announcements tables exist
    await query(`
      CREATE TABLE IF NOT EXISTS subscription_plans (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(60) NOT NULL UNIQUE,
        name VARCHAR(120) NOT NULL,
        description TEXT NULL,
        price_monthly DECIMAL(10,2) NOT NULL DEFAULT 4999.00,
        price_annual DECIMAL(10,2) NOT NULL DEFAULT 49990.00,
        student_limit INT NOT NULL DEFAULT 500,
        staff_limit INT NOT NULL DEFAULT 50,
        features LONGTEXT NULL,
        modules LONGTEXT NULL,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        is_popular TINYINT(1) NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    const planCount = (await query('SELECT COUNT(*) as cnt FROM subscription_plans'))[0]?.cnt || 0;
    if (Number(planCount) === 0) {
      await query(`
        INSERT INTO subscription_plans (code, name, description, price_monthly, price_annual, student_limit, staff_limit, is_active, is_popular)
        VALUES
        ('starter', 'Starter Plan', 'Core SIS for single-campus schools', 4999.00, 49990.00, 500, 50, 1, 0),
        ('growth', 'Growth Plan', 'Full ERP + Fee Forecasting & Transport', 12999.00, 129990.00, 1500, 150, 1, 1),
        ('enterprise', 'Enterprise Plan', 'Multi-campus SaaS with unlimited modules', 29999.00, 299990.00, 10000, 1000, 1, 0)
      `);
    }

    await query(`
      CREATE TABLE IF NOT EXISTS announcements (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        target_audience VARCHAR(100) NOT NULL,
        priority ENUM('low','medium','high','urgent') DEFAULT 'medium',
        created_by INT NOT NULL,
        school_id INT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_announcements_created_by (created_by)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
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

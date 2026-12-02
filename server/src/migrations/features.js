import { query } from '../db.js';

export async function runFeaturesMigration() {
  try {
    // 1. Visitors Table
    await query(`
      CREATE TABLE IF NOT EXISTS visitors (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NOT NULL DEFAULT 1,
        name VARCHAR(120) NOT NULL,
        phone VARCHAR(30) NOT NULL,
        email VARCHAR(120) NULL,
        id_proof_type VARCHAR(50) NULL DEFAULT 'National ID',
        id_proof_number VARCHAR(80) NULL,
        visiting_person_type ENUM('staff', 'student', 'admin', 'other') NOT NULL DEFAULT 'staff',
        visiting_person_id INT NULL,
        visiting_person_name VARCHAR(120) NOT NULL,
        purpose VARCHAR(255) NOT NULL,
        vehicle_number VARCHAR(40) NULL,
        badge_number VARCHAR(40) NOT NULL,
        check_in DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        check_out DATETIME NULL,
        status ENUM('checked_in', 'checked_out') NOT NULL DEFAULT 'checked_in',
        photo_url LONGTEXT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_visitor_tenant_status (tenant_id, status)
      ) ENGINE=InnoDB;
    `);

    // 2. Payroll Runs Table
    await query(`
      CREATE TABLE IF NOT EXISTS payroll_runs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NOT NULL DEFAULT 1,
        month VARCHAR(10) NOT NULL,
        title VARCHAR(120) NOT NULL,
        total_staff INT NOT NULL DEFAULT 0,
        gross_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        deductions_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        net_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
        status ENUM('draft', 'processed', 'paid') NOT NULL DEFAULT 'processed',
        processed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        processed_by INT NULL,
        INDEX idx_payroll_tenant_month (tenant_id, month)
      ) ENGINE=InnoDB;
    `);

    // 3. Payroll Items Table
    await query(`
      CREATE TABLE IF NOT EXISTS payroll_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        tenant_id INT NOT NULL DEFAULT 1,
        run_id INT NOT NULL,
        staff_id INT NOT NULL,
        basic_salary DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        allowances DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        deductions DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        net_salary DECIMAL(10,2) NOT NULL DEFAULT 0.00,
        leave_days INT NOT NULL DEFAULT 0,
        unpaid_leave_days INT NOT NULL DEFAULT 0,
        payment_method ENUM('bank_transfer', 'cheque', 'cash', 'upi') NOT NULL DEFAULT 'bank_transfer',
        status ENUM('pending', 'paid') NOT NULL DEFAULT 'paid',
        paid_on DATE NULL,
        notes VARCHAR(255) NULL,
        INDEX idx_payroll_item_tenant (tenant_id, run_id, staff_id)
      ) ENGINE=InnoDB;
    `);

    // 4. Seed initial demo visitors if empty
    const existingVisitors = (await query('SELECT COUNT(*) as cnt FROM visitors WHERE tenant_id = 1'))[0]?.cnt;
    if (existingVisitors === 0) {
      await query(`
        INSERT INTO visitors (tenant_id, name, phone, email, id_proof_type, id_proof_number, visiting_person_type, visiting_person_name, purpose, vehicle_number, badge_number, check_in, status)
        VALUES 
        (1, 'Vikram Malhotra', '+91 98451 22334', 'vikram.m@gmail.com', 'Aadhaar Card', '4589-2231-9081', 'admin', 'Dr. Meera Nambiar', 'New Admission Inquiry for Grade 6', 'KA-03-MB-4512', 'V-2026-0801', NOW() - INTERVAL 45 MINUTE, 'checked_in'),
        (1, 'Sunita Deshmukh', '+91 97412 88990', 'sunita.d@yahoo.com', 'Driving License', 'DL-04-2018-0912', 'staff', 'Ravi Menon (Mathematics)', 'Discuss Math Olympiad Coaching', 'KA-04-E-1120', 'V-2026-0802', NOW() - INTERVAL 20 MINUTE, 'checked_in'),
        (1, 'Karan Singhania', '+91 96321 44556', 'karan@singhaniatech.in', 'PAN Card', 'AAAPS1234F', 'staff', 'Anita Kulkarni (Accounts)', 'Annual Lab Equipment Vendor Meeting', NULL, 'V-2026-0799', NOW() - INTERVAL 3 HOUR, 'checked_out')
      `);
    }

    // 5. Seed initial payroll run if empty
    const existingRuns = (await query('SELECT COUNT(*) as cnt FROM payroll_runs WHERE tenant_id = 1'))[0]?.cnt;
    if (existingRuns === 0) {
      const staffMembers = await query('SELECT s.id, s.salary, u.name FROM staff s JOIN users u ON u.id = s.user_id WHERE s.tenant_id = 1');
      if (staffMembers.length > 0) {
        let gross = 0;
        let deductions = 0;
        let net = 0;

        const items = staffMembers.map(st => {
          const basic = Number(st.salary) || 50000;
          const allowance = Math.round(basic * 0.20); // 20% HRA / allowance
          const deduction = Math.round(basic * 0.12); // 12% PF / tax
          const netPay = basic + allowance - deduction;
          gross += (basic + allowance);
          deductions += deduction;
          net += netPay;
          return { staff_id: st.id, basic, allowance, deduction, netPay };
        });

        const runRes = await query(`
          INSERT INTO payroll_runs (tenant_id, month, title, total_staff, gross_amount, deductions_amount, net_amount, status, processed_at)
          VALUES (1, '2026-07', 'July 2026 Monthly Payroll', ?, ?, ?, ?, 'paid', NOW() - INTERVAL 25 DAY)
        `, [items.length, gross, deductions, net]);

        const runId = runRes.insertId;
        for (const item of items) {
          await query(`
            INSERT INTO payroll_items (tenant_id, run_id, staff_id, basic_salary, allowances, deductions, net_salary, leave_days, unpaid_leave_days, payment_method, status, paid_on)
            VALUES (1, ?, ?, ?, ?, ?, ?, 1, 0, 'bank_transfer', 'paid', CURDATE() - INTERVAL 25 DAY)
          `, [runId, item.staff_id, item.basic, item.allowance, item.deduction, item.netPay]);
        }
      }
    }

  } catch (err) {
    console.error('Feature migration error:', err);
  }
}

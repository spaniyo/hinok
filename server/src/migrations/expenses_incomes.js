import { query } from '../db.js';

export async function migrateExpensesAndIncomes() {
  await query(`
    CREATE TABLE IF NOT EXISTS expense_heads (
      id INT AUTO_INCREMENT PRIMARY KEY,
      tenant_id INT NOT NULL DEFAULT 1,
      name VARCHAR(100) NOT NULL,
      description TEXT NULL,
      school_id INT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_expense_heads_tenant (tenant_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS expenses (
      id INT AUTO_INCREMENT PRIMARY KEY,
      tenant_id INT NOT NULL DEFAULT 1,
      expense_head_id INT NULL,
      name VARCHAR(255) NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      date DATE NOT NULL,
      invoice_number VARCHAR(100) NULL,
      file_path VARCHAR(255) NULL,
      description TEXT NULL,
      school_id INT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_expenses_tenant (tenant_id),
      INDEX idx_expenses_head (expense_head_id),
      CONSTRAINT fk_expenses_head FOREIGN KEY (expense_head_id) REFERENCES expense_heads (id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS income_heads (
      id INT AUTO_INCREMENT PRIMARY KEY,
      tenant_id INT NOT NULL DEFAULT 1,
      name VARCHAR(100) NOT NULL,
      description TEXT NULL,
      school_id INT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_income_heads_tenant (tenant_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS incomes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      tenant_id INT NOT NULL DEFAULT 1,
      income_head_id INT NULL,
      name VARCHAR(255) NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      date DATE NOT NULL,
      description TEXT NULL,
      school_id INT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_incomes_tenant (tenant_id),
      INDEX idx_incomes_head (income_head_id),
      CONSTRAINT fk_incomes_head FOREIGN KEY (income_head_id) REFERENCES income_heads (id) ON DELETE SET NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  const ensureTenantCol = async (tableName) => {
    const cols = await query(`SHOW COLUMNS FROM \`${tableName}\` LIKE 'tenant_id'`);
    if (cols.length === 0) {
      await query(`ALTER TABLE \`${tableName}\` ADD COLUMN tenant_id INT NOT NULL DEFAULT 1 AFTER id`);
      await query(`CREATE INDEX \`idx_${tableName}_tenant\` ON \`${tableName}\` (tenant_id)`);
    }
  };

  await ensureTenantCol('expense_heads');
  await ensureTenantCol('expenses');
  await ensureTenantCol('income_heads');
  await ensureTenantCol('incomes');

  // Seed default expense heads if empty
  const exHeads = await query('SELECT COUNT(*) as cnt FROM expense_heads WHERE tenant_id = 1');
  if (Number(exHeads[0]?.cnt || 0) === 0) {
    const defaultExpenseHeads = [
      ['Electricity & Water Utilities', 'Campus municipal utility bills and generator fuel'],
      ['Campus Repairs & Sanitation', 'Structural repairs, painting, cleaning and hygiene supplies'],
      ['Science Labs & Robotics', 'Laboratory reagents, glass apparatus, and STEM kits'],
      ['Sports & Athletic Consumables', 'Tournament balls, athletic gear, and field marking'],
      ['Library Print & Digital Journals', 'Annual journal subscriptions and physical book acquisitions'],
      ['IT & Software Subscriptions', 'Campus Wi-Fi bandwidth, server hosting, and software licences'],
      ['Staff Professional Development', 'Faculty workshops, CBSE pedagogy training, and guest seminars']
    ];
    for (const [name, desc] of defaultExpenseHeads) {
      await query('INSERT INTO expense_heads (tenant_id, name, description) VALUES (1, ?, ?)', [name, desc]);
    }
  }

  // Seed default income heads if empty
  const inHeads = await query('SELECT COUNT(*) as cnt FROM income_heads WHERE tenant_id = 1');
  if (Number(inHeads[0]?.cnt || 0) === 0) {
    const defaultIncomeHeads = [
      ['Auditorium & Ground Rentals', 'Revenue from weekend community events and league match ground rentals'],
      ['Alumni Trust & Philanthropic Grants', 'Donations for campus infrastructure development'],
      ['Cafeteria & Canteen Royalty', 'Monthly lease revenue from campus catering franchisee'],
      ['School Store & Merchandise', 'Direct sales of institutional crest uniforms, ties, and stationery'],
      ['Government & CSR Sponsorships', 'Corporate social responsibility grants for educational development']
    ];
    for (const [name, desc] of defaultIncomeHeads) {
      await query('INSERT INTO income_heads (tenant_id, name, description) VALUES (1, ?, ?)', [name, desc]);
    }
  }

  // Seed sample expense entries if none exist
  const exCount = await query('SELECT COUNT(*) as cnt FROM expenses WHERE tenant_id = 1');
  if (Number(exCount[0]?.cnt || 0) === 0) {
    const head = (await query('SELECT id FROM expense_heads WHERE tenant_id = 1 LIMIT 1'))[0];
    if (head) {
      await query(`
        INSERT INTO expenses (tenant_id, expense_head_id, name, amount, date, invoice_number, description)
        VALUES
        (1, ?, 'Campus Electricity Grid Bill - Sep 2026', 42500.00, '2026-09-28', 'INV-BESCOM-9821', 'Monthly grid consumption and sub-station transformer maintenance'),
        (1, ?, 'Chemistry Lab Consumables & Reagents', 18450.00, '2026-10-05', 'VOUCH-LAB-3401', 'Acquisition of titrating chemicals, litmus rolls, and borosilicate test tubes')
      `, [head.id, head.id]);
    }
  }

  // Seed sample income entries if none exist
  const inCount = await query('SELECT COUNT(*) as cnt FROM incomes WHERE tenant_id = 1');
  if (Number(inCount[0]?.cnt || 0) === 0) {
    const inHead = (await query('SELECT id FROM income_heads WHERE tenant_id = 1 LIMIT 1'))[0];
    if (inHead) {
      await query(`
        INSERT INTO incomes (tenant_id, income_head_id, name, amount, date, description)
        VALUES
        (1, ?, 'Weekend State Badminton Tournament Ground Booking', 35000.00, '2026-10-12', 'Facility rental of indoor sports pavilion for weekend matches'),
        (1, ?, 'Cafeteria Franchise Q3 Royalty Payment', 25000.00, '2026-10-01', 'Quarterly contractual concession fee received from campus dining partner')
      `, [inHead.id, inHead.id]);
    }
  }
}

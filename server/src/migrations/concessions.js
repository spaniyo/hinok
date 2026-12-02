import { query } from '../db.js';

export async function runConcessionsMigration() {
  await query(`
    CREATE TABLE IF NOT EXISTS fee_concessions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      tenant_id INT NOT NULL DEFAULT 1,
      student_id INT NOT NULL,
      fee_head_id INT NULL,
      name VARCHAR(100) NOT NULL,
      type ENUM('percentage', 'fixed') NOT NULL DEFAULT 'percentage',
      value DECIMAL(10, 2) NOT NULL,
      reason TEXT,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_fc_tenant (tenant_id),
      INDEX idx_fc_student (tenant_id, student_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  console.log('Fee concessions migration executed successfully.');
}

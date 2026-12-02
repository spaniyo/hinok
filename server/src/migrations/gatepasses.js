import { query } from '../db.js';

export async function runGatePassesMigration() {
  await query(`
    CREATE TABLE IF NOT EXISTS hostel_gate_passes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      tenant_id INT NOT NULL DEFAULT 1,
      student_id INT NOT NULL,
      pass_no VARCHAR(50) NOT NULL,
      purpose VARCHAR(100) NOT NULL,
      destination VARCHAR(255) NOT NULL,
      out_time DATETIME NOT NULL,
      expected_in_time DATETIME NOT NULL,
      actual_in_time DATETIME NULL,
      escort_name VARCHAR(100) NULL,
      escort_phone VARCHAR(50) NULL,
      status ENUM('pending', 'approved', 'checked_out', 'returned', 'cancelled') NOT NULL DEFAULT 'approved',
      approved_by INT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_hgp_tenant (tenant_id),
      INDEX idx_hgp_student (tenant_id, student_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  console.log('Hostel gate passes migration executed successfully.');
}

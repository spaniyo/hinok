import { query } from '../db.js';

export async function runPromotionsMigration() {
  await query(`
    CREATE TABLE IF NOT EXISTS student_promotions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      tenant_id INT NOT NULL DEFAULT 1,
      student_id INT NOT NULL,
      from_academic_year_id INT,
      to_academic_year_id INT,
      from_class_id INT,
      from_section_id INT,
      to_class_id INT,
      to_section_id INT,
      previous_roll_no VARCHAR(50),
      new_roll_no VARCHAR(50),
      action ENUM('promoted', 'detained', 'graduated', 'transferred') NOT NULL DEFAULT 'promoted',
      promoted_by INT,
      promoted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      notes TEXT,
      INDEX idx_prom_tenant (tenant_id),
      INDEX idx_prom_student (student_id),
      INDEX idx_prom_to_year (tenant_id, to_academic_year_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  console.log('Promotions migration executed successfully.');
}

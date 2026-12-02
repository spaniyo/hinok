import { query } from '../db.js';

export async function runSubstitutionsMigration() {
  await query(`
    CREATE TABLE IF NOT EXISTS teacher_substitutions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      tenant_id INT NOT NULL DEFAULT 1,
      date DATE NOT NULL,
      period_id INT NOT NULL,
      original_teacher_id INT NOT NULL,
      substitute_teacher_id INT NOT NULL,
      class_id INT NOT NULL,
      section_id INT NOT NULL,
      subject_id INT NOT NULL,
      assigned_by INT,
      assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      status ENUM('assigned', 'completed', 'cancelled') NOT NULL DEFAULT 'assigned',
      notes TEXT,
      INDEX idx_sub_tenant_date (tenant_id, date),
      INDEX idx_sub_orig_teacher (tenant_id, original_teacher_id),
      INDEX idx_sub_sub_teacher (tenant_id, substitute_teacher_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  console.log('Substitutions migration executed successfully.');
}

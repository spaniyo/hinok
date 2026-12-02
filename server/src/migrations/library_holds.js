import { query } from '../db.js';

export async function migrateLibraryHolds() {
  await query(`
    CREATE TABLE IF NOT EXISTS book_reservations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      tenant_id INT NOT NULL DEFAULT 1,
      book_id INT NOT NULL,
      student_id INT NOT NULL,
      status ENUM('pending', 'ready_for_pickup', 'fulfilled', 'cancelled') NOT NULL DEFAULT 'pending',
      reserved_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      fulfilled_at DATETIME NULL,
      notes VARCHAR(255) NULL,
      INDEX idx_res_tenant (tenant_id),
      INDEX idx_res_book (book_id),
      INDEX idx_res_student (student_id),
      INDEX idx_res_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

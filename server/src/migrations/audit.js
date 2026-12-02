import { query } from '../db.js';

export async function runAuditMigration() {
  await query(`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      tenant_id INT NOT NULL DEFAULT 1,
      user_id INT NULL,
      user_name VARCHAR(100) NULL,
      user_role VARCHAR(50) NULL,
      action VARCHAR(50) NOT NULL,
      entity VARCHAR(50) NOT NULL,
      entity_id INT NULL,
      details JSON NULL,
      ip_address VARCHAR(45) NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_al_tenant (tenant_id),
      INDEX idx_al_entity (tenant_id, entity, entity_id),
      INDEX idx_al_user (tenant_id, user_id),
      INDEX idx_al_created (tenant_id, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  console.log('Audit logs migration executed successfully.');
}

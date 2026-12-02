import { query } from './db.js';

export async function logAudit(req, { action, entity, entity_id, details }) {
  try {
    const tenantId = req.tenantId || req.user?.tenant_id || 1;
    const userId = req.user?.id || null;
    const userName = req.user?.name || 'System';
    const userRole = req.user?.role || 'system';
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1';

    await query(
      `INSERT INTO audit_logs (tenant_id, user_id, user_name, user_role, action, entity, entity_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        tenantId,
        userId,
        userName,
        userRole,
        action,
        entity,
        entity_id || null,
        details ? JSON.stringify(details) : null,
        String(ip).slice(0, 45),
      ]
    );
  } catch (err) {
    console.error('Audit log failed:', err.message);
  }
}

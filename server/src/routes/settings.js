import { query } from '../db.js';
import { allow } from '../middleware/auth.js';
import { validatedRouter } from '../validation.js';

const router = validatedRouter('settings');

router.get('/', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const school = (await query(
    `SELECT s.*, y.name AS year_name FROM school_settings s
     LEFT JOIN academic_years y ON y.id = s.academic_year_id
     WHERE s.tenant_id = ? LIMIT 1`,
    [tenantId]
  ))[0];
  const years = await query('SELECT * FROM academic_years WHERE tenant_id = ? ORDER BY start_date DESC', [tenantId]);
  res.json({ school, years });
});

router.get('/school', async (req, res) => {
  const tenantId = req.tenantId || 1;
  const school = (await query(
    `SELECT s.*, y.name AS year_name FROM school_settings s
     LEFT JOIN academic_years y ON y.id = s.academic_year_id
     WHERE s.tenant_id = ? LIMIT 1`,
    [tenantId]
  ))[0];
  const years = await query('SELECT * FROM academic_years WHERE tenant_id = ? ORDER BY start_date DESC', [tenantId]);
  res.json({ school, years });
});

router.put('/school', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || 1;
  const b = req.body || {};
  await query(
    `UPDATE school_settings SET name=?, motto=?, address=?, city=?, phone=?, email=?, affiliation=?, principal=?, logo_url=?, theme_color=? WHERE tenant_id=?`,
    [b.name, b.motto, b.address, b.city, b.phone, b.email, b.affiliation, b.principal, b.logo_url || null, b.theme_color || '#2563eb', tenantId]
  );
  if (b.name || b.logo_url !== undefined || b.theme_color) {
    await query(
      `UPDATE tenants SET name = COALESCE(?, name), logo_url = ?, theme_color = COALESCE(?, theme_color) WHERE id = ?`,
      [b.name, b.logo_url || null, b.theme_color || '#2563eb', tenantId]
    );
  }
  res.json({ ok: true });
});

export default router;

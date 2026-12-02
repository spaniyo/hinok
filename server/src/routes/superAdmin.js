import bcrypt from 'bcryptjs';
import { query } from '../db.js';
import { requireSuperAdmin } from '../middleware/auth.js';
import { clearTenantCache } from '../middleware/tenant.js';
import { validatedRouter } from '../validation.js';

const router = validatedRouter('superAdmin');

async function getPricingMap() {
  try {
    const plans = await query('SELECT code, price_monthly FROM subscription_plans WHERE is_active = 1');
    const map = {};
    for (const p of plans) {
      map[p.code] = Number(p.price_monthly) || 4999;
    }
    return map;
  } catch {
    return { starter: 4999, growth: 12999, enterprise: 29999 };
  }
}

// Protect all Super Admin endpoints — only is_super_admin users
router.use(requireSuperAdmin);

// 1. Platform-wide Aggregate SaaS Metrics
router.get('/metrics', async (req, res) => {
  const tenants = await query('SELECT * FROM tenants');
  const pricingMap = await getPricingMap();
  const totalSchools = tenants.length;
  const activeSchools = tenants.filter((t) => t.status === 'active').length;
  const trialSchools = tenants.filter((t) => t.status === 'trial').length;
  const suspendedSchools = tenants.filter((t) => t.status === 'suspended').length;

  const totalStudents = Number((await query('SELECT COUNT(*) as count FROM students'))[0]?.count || 0);
  const totalStaff = Number((await query('SELECT COUNT(*) as count FROM staff'))[0]?.count || 0);

  // Compute MRR from active subscription plans
  const mrr = tenants.reduce((acc, t) => {
    if (t.status === 'active' || t.status === 'trial') {
      return acc + (pricingMap[t.plan] || 4999);
    }
    return acc;
  }, 0);

  // Compute dynamic plan distribution
  const planDistribution = {};
  for (const t of tenants) {
    planDistribution[t.plan] = (planDistribution[t.plan] || 0) + 1;
  }

  res.json({
    total_schools: totalSchools,
    active_schools: activeSchools,
    trial_schools: trialSchools,
    suspended_schools: suspendedSchools,
    total_students: totalStudents,
    total_staff: totalStaff,
    monthly_recurring_revenue: mrr,
    annual_recurring_revenue: mrr * 12,
    plan_distribution: planDistribution,
  });
});

// 2. List All Onboarded School Tenants
router.get('/tenants', async (req, res) => {
  const tenants = await query(`
    SELECT t.*,
      (SELECT COUNT(*) FROM students s WHERE s.tenant_id = t.id) as student_count,
      (SELECT COUNT(*) FROM staff st WHERE st.tenant_id = t.id) as staff_count,
      (SELECT u.email FROM users u WHERE u.tenant_id = t.id AND u.role = 'admin' LIMIT 1) as admin_email
    FROM tenants t
    ORDER BY t.id ASC
  `);

  const pricingMap = await getPricingMap();

  res.json(tenants.map((t) => {
    let parsedModules = null;
    try {
      parsedModules = typeof t.modules === 'string' ? JSON.parse(t.modules) : t.modules;
    } catch {}
    return {
      ...t,
      modules: parsedModules,
      monthly_price: pricingMap[t.plan] || 4999,
    };
  }));
});

// 3. Get Single Tenant Detail
router.get('/tenants/:id', async (req, res) => {
  const tenant = (await query('SELECT * FROM tenants WHERE id = ?', [req.params.id]))[0];
  if (!tenant) return res.status(404).json({ error: 'School tenant not found' });

  const studentCount = Number((await query('SELECT COUNT(*) as count FROM students WHERE tenant_id = ?', [tenant.id]))[0]?.count || 0);
  const staffCount = Number((await query('SELECT COUNT(*) as count FROM staff WHERE tenant_id = ?', [tenant.id]))[0]?.count || 0);
  const adminUser = (await query('SELECT id, name, email, role FROM users WHERE tenant_id = ? AND role = "admin" LIMIT 1', [tenant.id]))[0];

  let parsedModules = null;
  try {
    parsedModules = typeof tenant.modules === 'string' ? JSON.parse(tenant.modules) : tenant.modules;
  } catch {}

  const pricingMap = await getPricingMap();

  res.json({
    ...tenant,
    modules: parsedModules,
    student_count: studentCount,
    staff_count: staffCount,
    admin: adminUser,
    monthly_price: pricingMap[tenant.plan] || 4999,
  });
});

// 4. 1-Click Automated School Provisioning Engine
router.post('/tenants', async (req, res) => {
  const {
    name,
    slug,
    domain,
    plan = 'starter',
    student_limit = 500,
    contact_email,
    phone,
    admin_name,
    admin_email,
    admin_password,
    board = 'CBSE',
    theme_color = '#2563eb',
    logo_url = null,
  } = req.body || {};

  if (!name || !slug) {
    return res.status(400).json({ error: 'School name and unique subdomain slug are required' });
  }

  // Clean slug
  const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/^-+|-+$/g, '');

  // Check uniqueness
  const existing = (await query('SELECT id FROM tenants WHERE slug = ?', [cleanSlug]))[0];
  if (existing) {
    return res.status(400).json({ error: `The subdomain slug "${cleanSlug}" is already taken by another school.` });
  }

  const defaultModules = JSON.stringify({
    academics: true,
    attendance: true,
    timetable: true,
    exams: true,
    homework: true,
    fees: true,
    admissions: true,
    staff: true,
    library: plan !== 'starter',
    transport: plan !== 'starter',
    hostel: plan === 'enterprise',
    payroll: plan !== 'starter',
    inventory: plan === 'enterprise',
    visitors: true,
    discipline: true,
    certificates: true,
  });

  try {
    // A. Insert into tenants
    const result = await query(`
      INSERT INTO tenants (slug, name, domain, plan, status, student_limit, contact_email, phone, modules, theme_color, logo_url)
      VALUES (?, ?, ?, ?, 'active', ?, ?, ?, ?, ?, ?)
    `, [cleanSlug, name, domain || null, plan, student_limit, contact_email || admin_email, phone || null, defaultModules, theme_color, logo_url || null]);

    const newTenantId = result.insertId;

    // B. Seed Default Academic Year
    const yearRes = await query(`
      INSERT INTO academic_years (tenant_id, name, start_date, end_date, is_current)
      VALUES (?, '2026-27', '2026-06-01', '2027-04-30', 1)
    `, [newTenantId]);
    const yearId = yearRes.insertId;

    // C. Seed School Settings
    await query(`
      INSERT INTO school_settings (tenant_id, name, motto, address, city, phone, email, affiliation, principal, academic_year_id, theme_color, logo_url)
      VALUES (?, ?, 'Excellence in Education', 'Main Campus', 'Bengaluru', ?, ?, ?, 'Principal Office', ?, ?, ?)
    `, [newTenantId, name, phone || '+91 80 1234 5678', contact_email || admin_email, board, yearId, theme_color, logo_url || null]);

    // D. Provision School Root Admin User
    const finalAdminEmail = admin_email || `admin@${cleanSlug}.hinok.school`;
    const finalPassword = admin_password || 'hinok123';
    const passwordHash = await bcrypt.hash(finalPassword, 10);

    await query(`
      INSERT INTO users (tenant_id, email, password_hash, name, role)
      VALUES (?, ?, ?, ?, 'admin')
    `, [newTenantId, finalAdminEmail, passwordHash, admin_name || `${name} Admin`]);

    // E. Seed Default Grade Classes (Grade 1 to 10) and Sections (A, B)
    const grades = [
      { name: 'I', order: 1 },
      { name: 'II', order: 2 },
      { name: 'III', order: 3 },
      { name: 'IV', order: 4 },
      { name: 'V', order: 5 },
      { name: 'VI', order: 6 },
      { name: 'VII', order: 7 },
      { name: 'VIII', order: 8 },
      { name: 'IX', order: 9 },
      { name: 'X', order: 10 },
    ];

    for (const g of grades) {
      const clsRes = await query(`
        INSERT INTO classes (tenant_id, name, numeric_value, sort_order)
        VALUES (?, ?, ?, ?)
      `, [newTenantId, g.name, g.order, g.order]);

      const classId = clsRes.insertId;
      await query(`
        INSERT INTO sections (tenant_id, class_id, name, capacity)
        VALUES (?, ?, 'A', 40), (?, ?, 'B', 40)
      `, [newTenantId, classId, newTenantId, classId]);
    }

    // F. Seed Standard Fee Heads
    const feeHeads = [
      { name: 'Tuition Fee (Quarterly)', code: 'TUI', type: 'recurring' },
      { name: 'Admission & Registration Fee', code: 'ADM', type: 'one_time' },
      { name: 'Computer Lab & Tech Fee', code: 'LAB', type: 'annual' },
      { name: 'School Bus Transport Fee', code: 'TRN', type: 'recurring' },
    ];

    for (const fh of feeHeads) {
      await query(`
        INSERT INTO fee_heads (tenant_id, name, code, description)
        VALUES (?, ?, ?, ?)
      `, [newTenantId, fh.name, fh.code, fh.name]);
    }

    // G. Audit Log
    try {
      await query(`
        INSERT INTO audit_logs (tenant_id, user_id, user_name, user_role, action, entity, entity_id, details)
        VALUES (?, ?, 'Super Admin', 'super_admin', 'PROVISION_TENANT', 'tenant', ?, ?)
      `, [newTenantId, req.user?.id || 1, newTenantId, JSON.stringify({ name, slug: cleanSlug, plan, board })]);
    } catch {}

    // Clear cache
    clearTenantCache();

    res.status(201).json({
      ok: true,
      message: `School tenant "${name}" provisioned successfully!`,
      tenant_id: newTenantId,
      slug: cleanSlug,
      subdomain_url: `http://${cleanSlug}.hinok.school:5173`,
      admin_credentials: {
        email: finalAdminEmail,
        password: finalPassword,
        name: admin_name || `${name} Admin`,
      },
    });
  } catch (err) {
    console.error('School provisioning error:', err);
    res.status(500).json({ error: err.message || 'Failed to provision school' });
  }
});

// 5. Update Subscription Plan, Seat Limits & Status
router.put('/tenants/:id', async (req, res) => {
  const { name, domain, plan, status, student_limit, contact_email, phone, theme_color, logo_url } = req.body || {};
  const tenantId = req.params.id;

  await query(`
    UPDATE tenants
    SET name = COALESCE(?, name),
        domain = COALESCE(?, domain),
        plan = COALESCE(?, plan),
        status = COALESCE(?, status),
        student_limit = COALESCE(?, student_limit),
        contact_email = COALESCE(?, contact_email),
        phone = COALESCE(?, phone),
        theme_color = COALESCE(?, theme_color),
        logo_url = COALESCE(?, logo_url)
    WHERE id = ?
  `, [name, domain, plan, status, student_limit, contact_email, phone, theme_color, logo_url, tenantId]);

  if (name || theme_color || logo_url !== undefined) {
    await query(`
      UPDATE school_settings
      SET name = COALESCE(?, name),
          theme_color = COALESCE(?, theme_color),
          logo_url = COALESCE(?, logo_url)
      WHERE tenant_id = ?
    `, [name, theme_color, logo_url, tenantId]);
  }

  clearTenantCache(tenantId);
  res.json({ ok: true, message: 'School details & branding updated successfully' });
});

// 6. Suspend / Activate Tenant
router.delete('/tenants/:id', async (req, res) => {
  const tenantId = req.params.id;
  if (Number(tenantId) === 1) {
    return res.status(400).json({ error: 'Cannot delete the primary tenant' });
  }
  await query('UPDATE tenants SET status = "suspended" WHERE id = ?', [tenantId]);
  clearTenantCache(tenantId);
  res.json({ ok: true, message: 'School tenant suspended successfully' });
});

// 7. Update Module Licensing per Tenant
router.put('/tenants/:id/modules', async (req, res) => {
  const { modules } = req.body || {};
  const jsonStr = typeof modules === 'string' ? modules : JSON.stringify(modules || {});
  await query('UPDATE tenants SET modules = ? WHERE id = ?', [jsonStr, req.params.id]);
  clearTenantCache(req.params.id);
  res.json({ ok: true, message: 'Module permissions updated successfully' });
});

// 8. Global Cross-Tenant User Directory
router.get('/users', async (req, res) => {
  const { q, role, tenant_id } = req.query;
  let sql = `
    SELECT u.id, u.name, u.email, u.role, u.phone, u.status, u.is_super_admin, u.tenant_id, u.created_at,
           t.name as tenant_name, t.slug as tenant_slug
    FROM users u
    LEFT JOIN tenants t ON t.id = u.tenant_id
    WHERE 1=1
  `;
  const params = [];
  if (role && role !== 'all') {
    sql += ' AND u.role = ?';
    params.push(role);
  }
  if (tenant_id && tenant_id !== 'all') {
    sql += ' AND u.tenant_id = ?';
    params.push(tenant_id);
  }
  if (q && q.trim()) {
    sql += ' AND (u.name LIKE ? OR u.email LIKE ? OR t.name LIKE ?)';
    const term = `%${q.trim()}%`;
    params.push(term, term, term);
  }
  sql += ' ORDER BY u.id DESC LIMIT 200';
  const rows = await query(sql, params);
  res.json(rows);
});

// 9. Reset User Password (Super Admin Override)
router.post('/users/:id/reset-password', async (req, res) => {
  const { new_password = 'hinok123' } = req.body || {};
  const hash = await bcrypt.hash(new_password, 10);
  await query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, req.params.id]);
  res.json({ ok: true, message: `Password reset to "${new_password}"` });
});

// 10. Platform Audit Logs
router.get('/audit-logs', async (req, res) => {
  try {
    const logs = await query(`
      SELECT a.*, t.name as tenant_name
      FROM audit_logs a
      LEFT JOIN tenants t ON t.id = a.tenant_id
      ORDER BY a.id DESC LIMIT 100
    `);
    res.json(logs);
  } catch (err) {
    res.json([]);
  }
});

// 11. Broadcast Announcements (System-Wide)
router.get('/broadcasts', async (req, res) => {
  try {
    const rows = await query('SELECT * FROM announcements ORDER BY id DESC LIMIT 50');
    res.json(rows);
  } catch (err) {
    res.json([]);
  }
});

router.post('/broadcasts', async (req, res) => {
  const { title, message, priority = 'normal', target_audience = 'all' } = req.body || {};
  if (!title || !message) {
    return res.status(400).json({ error: 'Title and message are required' });
  }
  try {
    await query(`
      INSERT INTO announcements (title, message, priority, target_audience, created_by, school_id)
      VALUES (?, ?, ?, ?, ?, 1)
    `, [title, message, priority, target_audience, req.user?.id || 1]);
    res.status(201).json({ ok: true, message: 'Broadcast published to all schools' });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to post broadcast' });
  }
});

router.delete('/broadcasts/:id', async (req, res) => {
  try {
    await query('DELETE FROM announcements WHERE id = ?', [req.params.id]);
    res.json({ ok: true, message: 'Broadcast deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 12. SaaS Subscription Invoices
router.get('/billing/invoices', async (req, res) => {
  try {
    const tenants = await query('SELECT * FROM tenants ORDER BY id ASC');
    const pricingMap = await getPricingMap();
    const invoices = (Array.isArray(tenants) ? tenants : []).map((t) => {
      const amount = pricingMap[t.plan] || 4999;
      return {
        id: `INV-2026-${1000 + t.id}`,
        tenant_id: t.id,
        school_name: t.name,
        plan: t.plan || 'starter',
        amount,
        tax: Math.round(amount * 0.18),
        total: Math.round(amount * 1.18),
        status: t.status === 'suspended' ? 'overdue' : 'paid',
        billing_date: '2026-10-01',
        due_date: '2026-10-15',
        payment_method: t.plan === 'enterprise' ? 'Wire Transfer' : 'Auto-Debit (Card)',
      };
    });
    res.json(invoices);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to generate billing invoices' });
  }
});

// 13. Subscription Plans Management (CRUD)
router.get('/plans', async (req, res) => {
  try {
    const plans = await query(`
      SELECT p.*,
        (SELECT COUNT(*) FROM tenants t WHERE t.plan = p.code) as subscriber_count
      FROM subscription_plans p
      ORDER BY p.price_monthly ASC
    `);

    res.json(plans.map((p) => {
      let features = [];
      let modules = {};
      try {
        features = typeof p.features === 'string' ? JSON.parse(p.features) : (p.features || []);
      } catch {}
      try {
        modules = typeof p.modules === 'string' ? JSON.parse(p.modules) : (p.modules || {});
      } catch {}
      return {
        ...p,
        price_monthly: Number(p.price_monthly),
        price_annual: Number(p.price_annual),
        features,
        modules,
        is_popular: Boolean(p.is_popular),
        is_active: Boolean(p.is_active),
      };
    }));
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to fetch subscription plans' });
  }
});

router.post('/plans', async (req, res) => {
  const {
    name,
    code,
    description,
    price_monthly = 4999,
    price_annual = 49990,
    student_limit = 500,
    staff_limit = 50,
    features = [],
    modules = {},
    is_popular = 0,
    is_active = 1,
  } = req.body || {};

  if (!name) {
    return res.status(400).json({ error: 'Plan name is required' });
  }

  const cleanCode = (code || name).toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');

  const existing = (await query('SELECT id FROM subscription_plans WHERE code = ?', [cleanCode]))[0];
  if (existing) {
    return res.status(400).json({ error: `A subscription plan with code "${cleanCode}" already exists.` });
  }

  const featuresJson = JSON.stringify(Array.isArray(features) ? features : [features].filter(Boolean));
  const modulesJson = JSON.stringify(typeof modules === 'object' && modules !== null ? modules : {});

  try {
    const result = await query(`
      INSERT INTO subscription_plans (code, name, description, price_monthly, price_annual, student_limit, staff_limit, features, modules, is_popular, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [cleanCode, name, description || '', price_monthly, price_annual, student_limit, staff_limit, featuresJson, modulesJson, is_popular ? 1 : 0, is_active ? 1 : 0]);

    res.status(201).json({
      ok: true,
      message: `Subscription plan "${name}" created successfully!`,
      id: result.insertId,
      code: cleanCode,
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to create subscription plan' });
  }
});

router.put('/plans/:id', async (req, res) => {
  const {
    name,
    description,
    price_monthly,
    price_annual,
    student_limit,
    staff_limit,
    features,
    modules,
    is_popular,
    is_active,
  } = req.body || {};

  const planId = req.params.id;
  const existing = (await query('SELECT * FROM subscription_plans WHERE id = ?', [planId]))[0];
  if (!existing) {
    return res.status(404).json({ error: 'Subscription plan not found' });
  }

  const featuresJson = features !== undefined
    ? JSON.stringify(Array.isArray(features) ? features : [features].filter(Boolean))
    : existing.features;

  const modulesJson = modules !== undefined
    ? JSON.stringify(typeof modules === 'object' && modules !== null ? modules : {})
    : existing.modules;

  try {
    await query(`
      UPDATE subscription_plans
      SET name = COALESCE(?, name),
          description = COALESCE(?, description),
          price_monthly = COALESCE(?, price_monthly),
          price_annual = COALESCE(?, price_annual),
          student_limit = COALESCE(?, student_limit),
          staff_limit = COALESCE(?, staff_limit),
          features = ?,
          modules = ?,
          is_popular = COALESCE(?, is_popular),
          is_active = COALESCE(?, is_active)
      WHERE id = ?
    `, [name, description, price_monthly, price_annual, student_limit, staff_limit, featuresJson, modulesJson, is_popular !== undefined ? (is_popular ? 1 : 0) : null, is_active !== undefined ? (is_active ? 1 : 0) : null, planId]);

    res.json({ ok: true, message: `Subscription plan updated successfully!` });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to update subscription plan' });
  }
});

router.delete('/plans/:id', async (req, res) => {
  const planId = req.params.id;
  const plan = (await query('SELECT * FROM subscription_plans WHERE id = ?', [planId]))[0];
  if (!plan) return res.status(404).json({ error: 'Plan not found' });

  // Safety check: cannot delete if active schools exist on this plan
  const subscriberCount = (await query('SELECT COUNT(*) as count FROM tenants WHERE plan = ?', [plan.code]))[0].count;
  if (subscriberCount > 0) {
    return res.status(400).json({
      error: `Cannot delete plan "${plan.name}" because ${subscriberCount} school(s) are currently on this plan. You can deactivate it instead.`
    });
  }

  await query('DELETE FROM subscription_plans WHERE id = ?', [planId]);
  res.json({ ok: true, message: `Subscription plan "${plan.name}" deleted successfully` });
});

// 14. System Health Diagnostics
router.get('/system-health', async (req, res) => {
  try {
    const [dbRes] = await query('SELECT 1 as ping');
    const totalTenants = (await query('SELECT COUNT(*) as count FROM tenants'))[0].count;
    const totalUsers = (await query('SELECT COUNT(*) as count FROM users'))[0].count;
    const memory = process.memoryUsage();

    res.json({
      database: dbRes?.ping === 1 ? 'healthy' : 'degraded',
      server_uptime_seconds: Math.round(process.uptime()),
      node_version: process.version,
      memory_rss_mb: Math.round(memory.rss / (1024 * 1024)),
      memory_heap_used_mb: Math.round(memory.heapUsed / (1024 * 1024)),
      total_tenants: totalTenants,
      total_users: totalUsers,
      cache_status: 'operational',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

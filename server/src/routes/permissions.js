import { query } from '../db.js';
import { allow, getUserEffectivePermissions } from '../middleware/auth.js';
import { validatedRouter } from '../validation.js';
import { SYSTEM_MODULES, SYSTEM_ROLES, DEFAULT_ROLE_PERMISSIONS } from '../migrations/permissions.js';

const router = validatedRouter('permissions');

// 1. GET /api/permissions/matrix - Get full role permissions matrix for current school
router.get('/matrix', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || req.user.tenant_id || 1;
  const rows = await query('SELECT role, module, action, allowed FROM role_permissions WHERE school_id = ?', [tenantId]);

  // Build matrix object: matrix[role][module][action] = boolean
  const matrix = {};
  for (const r of SYSTEM_ROLES) {
    matrix[r.key] = {};
    for (const m of SYSTEM_MODULES) {
      const defRead = DEFAULT_ROLE_PERMISSIONS[r.key]?.[m.key]?.read ?? 0;
      const defWrite = DEFAULT_ROLE_PERMISSIONS[r.key]?.[m.key]?.write ?? 0;
      matrix[r.key][m.key] = {
        read: Boolean(defRead),
        write: Boolean(defWrite),
      };
    }
  }

  // Overlay database records
  for (const row of rows) {
    if (!matrix[row.role]) matrix[row.role] = {};
    if (!matrix[row.role][row.module]) {
      matrix[row.role][row.module] = { read: false, write: false };
    }
    matrix[row.role][row.module][row.action] = Boolean(row.allowed);
  }

  res.json({
    modules: SYSTEM_MODULES,
    roles: SYSTEM_ROLES,
    matrix,
  });
});

// 2. PUT /api/permissions/matrix/:role - Update permissions for a specific role
router.put('/matrix/:role', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || req.user.tenant_id || 1;
  const targetRole = req.params.role;
  const permissions = req.body.permissions || {};

  for (const [mod, acts] of Object.entries(permissions)) {
    if (acts.read !== undefined) {
      await query(
        `INSERT INTO role_permissions (role, module, action, allowed, school_id)
         VALUES (?, ?, 'read', ?, ?)
         ON DUPLICATE KEY UPDATE allowed = VALUES(allowed)`,
        [targetRole, mod, acts.read ? 1 : 0, tenantId]
      );
    }
    if (acts.write !== undefined) {
      await query(
        `INSERT INTO role_permissions (role, module, action, allowed, school_id)
         VALUES (?, ?, 'write', ?, ?)
         ON DUPLICATE KEY UPDATE allowed = VALUES(allowed)`,
        [targetRole, mod, acts.write ? 1 : 0, tenantId]
      );
    }
  }

  res.json({ ok: true, message: `Permissions for role "${targetRole}" updated successfully.` });
});

// 3. POST /api/permissions/matrix/reset - Reset role matrix to institutional defaults
router.post('/matrix/reset', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || req.user.tenant_id || 1;
  const targetRole = req.body.role; // optional, resets all if omitted

  if (targetRole) {
    const roleDefaults = DEFAULT_ROLE_PERMISSIONS[targetRole] || {};
    for (const [mod, acts] of Object.entries(roleDefaults)) {
      await query(
        `INSERT INTO role_permissions (role, module, action, allowed, school_id)
         VALUES (?, ?, 'read', ?, ?)
         ON DUPLICATE KEY UPDATE allowed = VALUES(allowed)`,
        [targetRole, mod, acts.read ? 1 : 0, tenantId]
      );
      await query(
        `INSERT INTO role_permissions (role, module, action, allowed, school_id)
         VALUES (?, ?, 'write', ?, ?)
         ON DUPLICATE KEY UPDATE allowed = VALUES(allowed)`,
        [targetRole, mod, acts.write ? 1 : 0, tenantId]
      );
    }
  } else {
    for (const [r, modules] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
      for (const [mod, acts] of Object.entries(modules)) {
        await query(
          `INSERT INTO role_permissions (role, module, action, allowed, school_id)
           VALUES (?, ?, 'read', ?, ?)
           ON DUPLICATE KEY UPDATE allowed = VALUES(allowed)`,
          [r, mod, acts.read ? 1 : 0, tenantId]
        );
        await query(
          `INSERT INTO role_permissions (role, module, action, allowed, school_id)
           VALUES (?, ?, 'write', ?, ?)
           ON DUPLICATE KEY UPDATE allowed = VALUES(allowed)`,
          [r, mod, acts.write ? 1 : 0, tenantId]
        );
      }
    }
  }

  res.json({ ok: true, message: 'Role permissions reset to institutional defaults.' });
});

// 4. GET /api/permissions/users - List users with override indicators
router.get('/users', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || req.user.tenant_id || 1;
  const users = await query(
    `SELECT u.id, u.name, u.email, u.role, u.phone,
            (SELECT COUNT(*) FROM user_permissions up WHERE up.user_id = u.id AND up.school_id = ?) as override_count
     FROM users u
     WHERE u.tenant_id = ?
     ORDER BY u.role, u.name`,
    [tenantId, tenantId]
  );
  res.json({ users });
});

// 5. GET /api/permissions/users/:userId - Get specific user's permission configuration
router.get('/users/:userId', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || req.user.tenant_id || 1;
  const userId = Number(req.params.userId);

  const [targetUser] = await query('SELECT id, name, email, role FROM users WHERE id = ? AND tenant_id = ?', [userId, tenantId]);
  if (!targetUser) return res.status(404).json({ error: 'User not found' });

  // Get baseline role permissions
  const roleRows = await query('SELECT module, action, allowed FROM role_permissions WHERE role = ? AND school_id = ?', [targetUser.role, tenantId]);
  const rolePerms = {};
  for (const m of SYSTEM_MODULES) {
    const defRead = DEFAULT_ROLE_PERMISSIONS[targetUser.role]?.[m.key]?.read ?? 0;
    const defWrite = DEFAULT_ROLE_PERMISSIONS[targetUser.role]?.[m.key]?.write ?? 0;
    rolePerms[m.key] = { read: Boolean(defRead), write: Boolean(defWrite) };
  }
  for (const rr of roleRows) {
    if (!rolePerms[rr.module]) rolePerms[rr.module] = { read: false, write: false };
    rolePerms[rr.module][rr.action] = Boolean(rr.allowed);
  }

  // Get user overrides
  const userRows = await query('SELECT module, action, allowed, denied FROM user_permissions WHERE user_id = ? AND school_id = ?', [userId, tenantId]);
  const overrides = {};
  for (const m of SYSTEM_MODULES) {
    overrides[m.key] = { read: 'inherit', write: 'inherit' };
  }
  for (const ur of userRows) {
    if (!overrides[ur.module]) overrides[ur.module] = { read: 'inherit', write: 'inherit' };
    if (ur.denied) {
      overrides[ur.module][ur.action] = 'deny';
    } else if (ur.allowed) {
      overrides[ur.module][ur.action] = 'allow';
    }
  }

  // Calculate effective permissions
  const effective = {};
  for (const m of SYSTEM_MODULES) {
    const rRead = rolePerms[m.key]?.read ?? false;
    const rWrite = rolePerms[m.key]?.write ?? false;
    const oRead = overrides[m.key]?.read;
    const oWrite = overrides[m.key]?.write;

    effective[m.key] = {
      read: targetUser.role === 'admin' ? true : (oRead === 'allow' ? true : (oRead === 'deny' ? false : rRead)),
      write: targetUser.role === 'admin' ? true : (oWrite === 'allow' ? true : (oWrite === 'deny' ? false : rWrite)),
    };
  }

  res.json({
    user: targetUser,
    modules: SYSTEM_MODULES,
    rolePermissions: rolePerms,
    overrides,
    effective,
  });
});

// 6. PUT /api/permissions/users/:userId - Save user permission overrides
router.put('/users/:userId', allow('admin'), async (req, res) => {
  const tenantId = req.tenantId || req.user.tenant_id || 1;
  const userId = Number(req.params.userId);
  const overrides = req.body.overrides || {};

  const [targetUser] = await query('SELECT id, name, email, role FROM users WHERE id = ? AND tenant_id = ?', [userId, tenantId]);
  if (!targetUser) return res.status(404).json({ error: 'User not found' });

  for (const [mod, acts] of Object.entries(overrides)) {
    for (const action of ['read', 'write']) {
      const state = acts[action]; // 'allow', 'deny', 'inherit'
      if (!state || state === 'inherit') {
        await query(
          'DELETE FROM user_permissions WHERE user_id = ? AND module = ? AND action = ? AND school_id = ?',
          [userId, mod, action, tenantId]
        );
      } else if (state === 'allow') {
        await query(
          `INSERT INTO user_permissions (user_id, module, action, allowed, denied, school_id)
           VALUES (?, ?, ?, 1, 0, ?)
           ON DUPLICATE KEY UPDATE allowed = 1, denied = 0`,
          [userId, mod, action, tenantId]
        );
      } else if (state === 'deny') {
        await query(
          `INSERT INTO user_permissions (user_id, module, action, allowed, denied, school_id)
           VALUES (?, ?, ?, 0, 1, ?)
           ON DUPLICATE KEY UPDATE allowed = 0, denied = 1`,
          [userId, mod, action, tenantId]
        );
      }
    }
  }

  res.json({ ok: true, message: `Permission overrides for ${targetUser.name} saved successfully.` });
});

// 7. GET /api/permissions/me - Effective permissions for currently logged-in user
router.get('/me', async (req, res) => {
  const tenantId = req.tenantId || req.user.tenant_id || 1;
  const perms = await getUserEffectivePermissions(req.user.id, req.user.role, tenantId);
  res.json({
    role: req.user.role,
    is_super_admin: Boolean(req.user.is_super_admin),
    permissions: perms,
  });
});

export default router;

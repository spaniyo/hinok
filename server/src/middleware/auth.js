import jwt from 'jsonwebtoken';
import { query } from '../db.js';

const secret = process.env.JWT_SECRET || 'hinok-dev-secret-change-me';
if (process.env.NODE_ENV === 'production' && secret === 'hinok-dev-secret-change-me') {
  console.warn('[SECURITY WARNING] Running in production with default JWT_SECRET! Set JWT_SECRET in server/.env immediately.');
}

export function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
      tenant_id: user.tenant_id,
      is_super_admin: !!user.is_super_admin,
    },
    secret,
    { expiresIn: '12h' }
  );
}

export async function auth(req, res, next) {
  if (req.originalUrl?.startsWith('/api/fees/webhook')) {
    req.user = { id: null, role: 'system', name: 'Payment Gateway Webhook', tenant_id: req.tenantId || 1 };
    return next();
  }
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Sign in required' });
  try {
    req.user = jwt.verify(token, secret);

    // Multi-tenant isolation:
    // Non-super-admins are strictly pinned to their assigned tenant.
    // We override req.tenantId with their authentic tenant_id, preventing stale client headers from throwing 403 errors
    // while guaranteeing that users can NEVER query or mutate data belonging to other tenants.
    if (!req.user.is_super_admin) {
      req.tenantId = Number(req.user.tenant_id || 1);
    } else {
      // Super Admin can switch tenants via header or query
      const requestedTenant = req.headers['x-tenant-id'] || req.query.tenant || req.query.tenant_id;
      if (requestedTenant) {
        req.tenantId = Number(requestedTenant);
      }
    }
    next();
  } catch {
    return res.status(401).json({ error: 'Session expired' });
  }
}

export function allow(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Sign in required' });
    if (req.user.is_super_admin) return next();
    if (req.user.role === 'admin' || roles.includes(req.user.role)) return next();
    return res.status(403).json({ error: 'Not allowed for this role' });
  };
}

export function requireSuperAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Sign in required' });
  if (!req.user.is_super_admin) {
    return res.status(403).json({ error: 'Super Admin privileges required. This area is restricted to platform owners only.' });
  }
  next();
}

export async function studentScope(user) {
  if (!user) return null;
  if (user.role === 'student') {
    const tenantId = user.tenant_id || 1;
    const rows = await query('SELECT id FROM students WHERE user_id = ? AND tenant_id = ?', [user.id, tenantId]);
    return rows.map((r) => r.id);
  }
  if (user.role === 'parent') {
    const tenantId = user.tenant_id || 1;
    const rows = await query(
      'SELECT student_id AS id FROM guardians WHERE user_id = ? AND tenant_id = ?',
      [user.id, tenantId]
    );
    return rows.map((r) => r.id);
  }
  return null;
}

import { DEFAULT_ROLE_PERMISSIONS, SYSTEM_MODULES } from '../migrations/permissions.js';

export async function getUserPermissions(userId) {
  const u = (await query('SELECT permissions, role FROM users WHERE id=?', [userId]))[0];
  if (!u) return {};
  let perms = u.permissions;
  if (typeof perms === 'string') {
    try { perms = JSON.parse(perms); } catch { perms = {}; }
  }
  return perms || {};
}

export async function checkUserEffectivePermission(userId, role, module, action = 'read', tenantId = 1) {
  if (!role) return false;
  if (role === 'admin') return true;

  // 1. Check user_permissions table for explicit override
  if (userId) {
    const [userOverride] = await query(
      'SELECT allowed, denied FROM user_permissions WHERE user_id = ? AND module = ? AND action = ? AND school_id = ? LIMIT 1',
      [userId, module, action, tenantId]
    );
    if (userOverride) {
      if (userOverride.denied) return false;
      if (userOverride.allowed) return true;
    }
  }

  // 2. Check role_permissions table
  const [rolePerm] = await query(
    'SELECT allowed FROM role_permissions WHERE role = ? AND module = ? AND action = ? AND school_id = ? LIMIT 1',
    [role, module, action, tenantId]
  );
  if (rolePerm) {
    return Boolean(rolePerm.allowed);
  }

  // 3. Fall back to institutional defaults
  const def = DEFAULT_ROLE_PERMISSIONS[role]?.[module]?.[action];
  if (def !== undefined) return Boolean(def);

  return false;
}

export async function getUserEffectivePermissions(userId, role, tenantId = 1) {
  if (role === 'admin') {
    const full = {};
    for (const m of SYSTEM_MODULES) {
      full[m.key] = { read: true, write: true };
    }
    return full;
  }

  // 1. Baseline from role_permissions
  const roleRows = await query(
    'SELECT module, action, allowed FROM role_permissions WHERE role = ? AND school_id = ?',
    [role, tenantId]
  );
  const perms = {};
  for (const m of SYSTEM_MODULES) {
    const defRead = DEFAULT_ROLE_PERMISSIONS[role]?.[m.key]?.read ?? 0;
    const defWrite = DEFAULT_ROLE_PERMISSIONS[role]?.[m.key]?.write ?? 0;
    perms[m.key] = { read: Boolean(defRead), write: Boolean(defWrite) };
  }
  for (const rr of roleRows) {
    if (!perms[rr.module]) perms[rr.module] = { read: false, write: false };
    perms[rr.module][rr.action] = Boolean(rr.allowed);
  }

  // 2. Overlay user_permissions overrides
  if (userId) {
    const userRows = await query(
      'SELECT module, action, allowed, denied FROM user_permissions WHERE user_id = ? AND school_id = ?',
      [userId, tenantId]
    );
    for (const ur of userRows) {
      if (!perms[ur.module]) perms[ur.module] = { read: false, write: false };
      if (ur.denied) {
        perms[ur.module][ur.action] = false;
      } else if (ur.allowed) {
        perms[ur.module][ur.action] = true;
      }
    }
  }

  return perms;
}

export function requirePermission(module, action = 'read') {
  return async (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Authentication required' });
    if (req.user.is_super_admin || req.user.role === 'admin') return next();

    const tenantId = req.tenantId || req.user.tenant_id || 1;
    const allowed = await checkUserEffectivePermission(req.user.id, req.user.role, module, action, tenantId);
    if (allowed) return next();

    return res.status(403).json({
      error: `Access forbidden: Insufficient permissions for ${module}:${action}`
    });
  };
}

export async function hasPermission(user, permissionKey, action = 'read') {
  if (!user) return false;
  if (user.role === 'admin') return true;

  // If permissionKey is a standard module
  const tenantId = user.tenant_id || 1;
  const isModule = SYSTEM_MODULES.some((m) => m.key === permissionKey);
  if (isModule) {
    return checkUserEffectivePermission(user.id, user.role, permissionKey, action, tenantId);
  }

  const perms = await getUserPermissions(user.id);
  if (perms[permissionKey] !== undefined) {
    return Boolean(perms[permissionKey]);
  }
  // Default role mappings
  if (user.role === 'teacher') {
    if (['can_view_all_timetables', 'can_manage_discipline'].includes(permissionKey)) return true;
  }
  return false;
}

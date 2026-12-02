import jwt from 'jsonwebtoken';
import { query } from '../db.js';

const secret = process.env.JWT_SECRET || 'hinok-dev-secret-change-me';

// In-memory tenant cache to keep database requests sub-millisecond
const tenantCache = new Map();
const CACHE_TTL_MS = 60 * 1000;

export async function resolveTenant(req, res, next) {
  try {
    const headerId = req.headers['x-tenant-id'];
    const headerSlug = req.headers['x-tenant-slug'];
    const queryTenant = req.query.tenant || req.query.tenant_id;
    const hostname = req.hostname || '';

    let tenantIdentifier = headerId || headerSlug || queryTenant;

    // If a signed user token is present, non-super-admins are locked to their authentic tenant
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      try {
        const token = req.headers.authorization.slice(7);
        const decoded = jwt.verify(token, secret);
        if (decoded && !decoded.is_super_admin && decoded.tenant_id) {
          tenantIdentifier = decoded.tenant_id;
        }
      } catch {
        // invalid / expired token falls back to headers or default
      }
    }

    // Subdomain resolution (e.g. 'dps.hinok.school' -> 'dps')
    if (!tenantIdentifier && hostname && !hostname.startsWith('localhost') && !hostname.startsWith('127.0.0.1')) {
      const parts = hostname.split('.');
      if (parts.length > 2) {
        tenantIdentifier = parts[0];
      }
    }

    // Default fallback to primary tenant
    if (!tenantIdentifier) {
      tenantIdentifier = 1;
    }

    const cacheKey = String(tenantIdentifier).toLowerCase();
    const cached = tenantCache.get(cacheKey);
    const now = Date.now();

    if (cached && (now - cached.timestamp < CACHE_TTL_MS)) {
      req.tenant = cached.data;
      req.tenantId = cached.data.id;
      return checkTenantStatus(req, res, next);
    }

    let tenant;
    if (!isNaN(Number(tenantIdentifier))) {
      tenant = (await query('SELECT * FROM tenants WHERE id = ?', [Number(tenantIdentifier)]))[0];
    } else {
      tenant = (await query('SELECT * FROM tenants WHERE slug = ? OR domain = ?', [tenantIdentifier, tenantIdentifier]))[0];
    }

    if (!tenant) {
      // Fallback to default tenant if not found
      tenant = (await query('SELECT * FROM tenants WHERE id = 1'))[0];
    }

    if (tenant) {
      tenantCache.set(cacheKey, { data: tenant, timestamp: now });
      req.tenant = tenant;
      req.tenantId = tenant.id;
    }

    return checkTenantStatus(req, res, next);
  } catch (err) {
    console.error('Tenant resolver error:', err);
    req.tenant = { id: 1, slug: 'hinok-academy', name: 'Hinok International Academy' };
    req.tenantId = 1;
    next();
  }
}

function checkTenantStatus(req, res, next) {
  if (req.tenant && req.tenant.status === 'suspended' && !req.path.startsWith('/auth') && !req.path.startsWith('/super-admin')) {
    return res.status(403).json({
      error: 'School account suspended',
      message: 'This school subscription is currently suspended. Please contact your Hinok administrator.',
    });
  }
  next();
}

export function clearTenantCache(tenantIdOrSlug) {
  if (tenantIdOrSlug) {
    tenantCache.delete(String(tenantIdOrSlug).toLowerCase());
  } else {
    tenantCache.clear();
  }
}

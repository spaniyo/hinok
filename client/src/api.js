const TOKEN_KEY = 'hinok_token';
const TENANT_KEY = 'hinok_active_tenant_id';
const TENANT_SLUG_KEY = 'hinok_active_tenant_slug';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getActiveTenantId() {
  return localStorage.getItem(TENANT_KEY) || '1';
}

export function getActiveTenantSlug() {
  return localStorage.getItem(TENANT_SLUG_KEY) || 'hinok-academy';
}

export function setActiveTenant(id, slug) {
  if (id) {
    localStorage.setItem(TENANT_KEY, String(id));
    if (slug) localStorage.setItem(TENANT_SLUG_KEY, String(slug));
  } else {
    localStorage.removeItem(TENANT_KEY);
    localStorage.removeItem(TENANT_SLUG_KEY);
  }
  window.dispatchEvent(new CustomEvent('tenant-switched', { detail: { id, slug } }));
}

const API_BASE = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace(/\/$/, '') : '/api';

export async function api(path, { method = 'GET', body } = {}) {
  const serializedBody =
    body !== undefined && body !== null
      ? typeof body === 'string'
        ? body
        : JSON.stringify(body)
      : undefined;

  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE}${cleanPath}`;

  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: getToken() ? `Bearer ${getToken()}` : '',
      'X-Tenant-ID': getActiveTenantId(),
      'X-Tenant-Slug': getActiveTenantSlug(),
    },
    body: serializedBody,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || 'Request failed');
    error.status = res.status;
    error.fields = data.fields || {};
    error.rows = data.rows || [];
    throw error;
  }
  return data;
}

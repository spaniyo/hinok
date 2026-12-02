import http from 'http';

function request(path, options = {}) {
  return new Promise((resolve) => {
    const data = options.body ? JSON.stringify(options.body) : null;
    const req = http.request({
      hostname: 'localhost',
      port: 4000,
      path,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
        ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      }
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(body) });
        } catch {
          resolve({ status: res.statusCode, body });
        }
      });
    });
    req.on('error', (err) => resolve({ error: err.message }));
    if (data) req.write(data);
    req.end();
  });
}

async function login(email, password) {
  const res = await request('/api/auth/login', {
    method: 'POST',
    body: { email, password }
  });
  return res.body?.token;
}

async function testRoleEndpoints() {
  const roles = [
    {
      role: 'Super Admin',
      email: 'admin@hinok.cloud',
      endpoints: [
        '/api/super-admin/metrics',
        '/api/super-admin/tenants',
        '/api/super-admin/plans',
        '/api/super-admin/billing/invoices',
        '/api/super-admin/users',
        '/api/super-admin/audit-logs',
        '/api/super-admin/broadcasts',
        '/api/super-admin/system-health',
      ],
    },
    {
      role: 'School Admin',
      email: 'admin@hinok.school',
      endpoints: [
        '/api/dashboard',
        '/api/students',
        '/api/staff',
        '/api/admissions',
        '/api/attendance?date=2026-08-21',
        '/api/fees/invoices',
        '/api/library/books',
        '/api/transport/vehicles',
      ],
    },
    {
      role: 'Teacher',
      email: 'teacher@hinok.school',
      endpoints: [
        '/api/dashboard',
        '/api/attendance?date=2026-08-21',
        '/api/timetable',
        '/api/homework',
        '/api/students',
      ],
    },
    {
      role: 'Accountant',
      email: 'accounts@hinok.school',
      endpoints: [
        '/api/dashboard',
        '/api/fees/invoices',
        '/api/fees/defaulters',
        '/api/fees/expenses',
        '/api/fees/expense-heads',
        '/api/fees/concessions',
        '/api/payroll/runs',
      ],
    },
    {
      role: 'Librarian',
      email: 'library@hinok.school',
      endpoints: [
        '/api/dashboard',
        '/api/library/books',
        '/api/library/issues',
        '/api/library/reservations',
      ],
    },
    {
      role: 'Transport',
      email: 'transport@hinok.school',
      endpoints: [
        '/api/dashboard',
        '/api/transport/vehicles',
        '/api/transport/routes',
        '/api/transport/assignments',
      ],
    },
    {
      role: 'Student',
      email: 'student@hinok.school',
      endpoints: [
        '/api/dashboard',
        '/api/timetable',
        '/api/homework',
        '/api/library/books',
      ],
    },
    {
      role: 'Parent',
      email: 'parent@hinok.school',
      endpoints: [
        '/api/dashboard',
        '/api/fees/invoices',
        '/api/attendance?date=2026-08-21',
      ],
    },
  ];

  console.log('Testing actual functional endpoints for each role:\n');
  let passCount = 0;
  let totalCount = 0;

  for (const r of roles) {
    console.log(`--- Role: ${r.role} (${r.email}) ---`);
    const token = await login(r.email, 'hinok123');
    if (!token) {
      console.log(`  ✗ Login failed for ${r.email}`);
      continue;
    }
    for (const ep of r.endpoints) {
      totalCount++;
      const res = await request(ep, { token });
      const ok = res.status >= 200 && res.status < 400;
      if (ok) passCount++;
      const dataPreview = Array.isArray(res.body)
        ? `Array(${res.body.length})`
        : typeof res.body === 'object' && res.body !== null
        ? `Object(${Object.keys(res.body).length} keys)`
        : String(res.body).slice(0, 30);
      console.log(`  ${ok ? '✓' : '✗'} HTTP ${res.status}  ${ep} -> ${dataPreview}`);
    }
    console.log('');
  }

  console.log(`Result: ${passCount}/${totalCount} endpoints passed!`);
}

testRoleEndpoints().catch(console.error);

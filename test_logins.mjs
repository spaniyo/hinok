import http from 'http';

function testLogin(email, password) {
  return new Promise((resolve) => {
    const data = JSON.stringify({ email, password });
    const req = http.request({
      hostname: 'localhost',
      port: 4000,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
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
    req.write(data);
    req.end();
  });
}

async function main() {
  const accounts = [
    { role: 'Super Admin (cloud)', email: 'admin@hinok.cloud', pass: 'SuperAdmin@123' },
    { role: 'Super Admin (email)', email: 'superadmin@hinok.cloud', pass: 'hinok123' },
    { role: 'School Admin', email: 'admin@hinok.school', pass: 'Admin@123' },
    { role: 'School Admin', email: 'admin@hinok.school', pass: 'hinok123' },
    { role: 'Teacher', email: 'teacher@hinok.school', pass: 'Teacher@123' },
    { role: 'Teacher', email: 'teacher@hinok.school', pass: 'hinok123' },
    { role: 'Accountant', email: 'accounts@hinok.school', pass: 'Accountant@123' },
    { role: 'Accountant', email: 'accounts@hinok.school', pass: 'hinok123' },
    { role: 'Librarian', email: 'library@hinok.school', pass: 'Librarian@123' },
    { role: 'Librarian', email: 'library@hinok.school', pass: 'hinok123' },
    { role: 'Transport', email: 'transport@hinok.school', pass: 'Transport@123' },
    { role: 'Transport', email: 'transport@hinok.school', pass: 'hinok123' },
    { role: 'Student', email: 'student@hinok.school', pass: 'Student@123' },
    { role: 'Student', email: 'student@hinok.school', pass: 'hinok123' },
    { role: 'Parent', email: 'parent@hinok.school', pass: 'Parent@123' },
    { role: 'Parent', email: 'parent@hinok.school', pass: 'hinok123' },
  ];

  console.log('Testing authentication for all roles and credential styles:');
  let passCount = 0;
  for (const acc of accounts) {
    const res = await testLogin(acc.email, acc.pass);
    const ok = res.status === 200 && res.body?.token;
    if (ok) passCount++;
    console.log(
      acc.role.padEnd(22),
      acc.email.padEnd(26),
      acc.pass.padEnd(16),
      'HTTP', res.status,
      ok ? '✓ PASS (Role: ' + res.body.user.role + ', Super: ' + !!res.body.user.is_super_admin + ')' : '✗ FAIL: ' + JSON.stringify(res.body)
    );
  }

  console.log(`\nResult: ${passCount}/${accounts.length} passed.`);
}

main().catch(console.error);

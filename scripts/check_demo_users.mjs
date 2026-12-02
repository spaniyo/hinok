import { query } from '../server/src/db.js';

async function checkUsers() {
  const emails = [
    'admin@hinok.school',
    'teacher@hinok.school',
    'accountant@hinok.school',
    'accounts@hinok.school',
    'librarian@hinok.school',
    'library@hinok.school',
    'transport@hinok.school',
    'student@hinok.school',
    'parent@hinok.school',
  ];
  for (const email of emails) {
    const res = await query('SELECT id, name, email, role, status FROM users WHERE email = ?', [email]);
    console.log(email, res[0] || 'NOT FOUND');
  }
  process.exit(0);
}

checkUsers().catch(console.error);

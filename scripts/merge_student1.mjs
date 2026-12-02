import { query } from '../server/src/db.js';

async function run() {
  await query(`
    UPDATE students SET
      class_id = 13,
      section_id = 5,
      roll_no = 1,
      gender = 'female',
      dob = '2011-01-25',
      address = '36 Maple Lane, Whitefield',
      city = 'Bengaluru',
      state = 'Karnataka',
      pincode = '560066',
      father_name = 'Nikhil Nair',
      mother_name = 'Radhika Nair'
    WHERE id = 1
  `);

  const invs = await query('SELECT id FROM fee_invoices WHERE student_id = 25');
  if (invs.length > 0) {
    const invIds = invs.map(i => i.id);
    await query('DELETE FROM fee_payments WHERE invoice_id IN (?)', [invIds]);
  }

  await query('DELETE FROM attendance WHERE student_id = 25');
  await query('DELETE FROM fee_invoices WHERE student_id = 25');
  await query('DELETE FROM guardians WHERE student_id = 25');
  await query('DELETE FROM students WHERE id = 25');
  await query('DELETE FROM users WHERE id IN (33, 197)');

  console.log('Successfully updated student 1 to Grade X Section A and removed duplicate student 25');
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});

import { query } from './src/db.js';

async function seedAllTimetables() {
  const sections = await query('SELECT * FROM sections');
  const periods = await query("SELECT * FROM periods WHERE name LIKE 'Period%' ORDER BY sort_order");
  const subjects = await query('SELECT * FROM subjects');
  const staff = await query('SELECT id FROM staff');

  console.log(`Found ${sections.length} sections, ${periods.length} teaching periods, ${subjects.length} subjects.`);

  let totalInserted = 0;
  for (const s of sections) {
    const existing = await query('SELECT COUNT(*) as count FROM timetable WHERE class_id = ? AND section_id = ?', [s.class_id, s.id]);
    if (existing[0].count === 0) {
      let subIdx = (s.id * 3) % subjects.length;
      for (let day = 1; day <= 5; day++) {
        for (let p = 0; p < periods.length; p++) {
          const sub = subjects[(subIdx + day + p) % subjects.length];
          const teacher = staff.length ? staff[(subIdx + p) % staff.length] : null;
          const roomNo = `Room ${100 + ((s.id * 5 + p) % 30) + 1}`;
          await query(
            'INSERT INTO timetable (class_id, section_id, day_of_week, period_id, subject_id, teacher_id, room) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [s.class_id, s.id, day, periods[p].id, sub.id, teacher ? teacher.id : null, roomNo]
          );
          totalInserted++;
        }
      }
      console.log(`Seeded section ${s.name} for class ${s.class_id}`);
    }
  }
  console.log(`Finished. Total slots inserted: ${totalInserted}`);
  process.exit(0);
}

seedAllTimetables().catch((e) => {
  console.error(e);
  process.exit(1);
});

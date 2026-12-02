import { query } from '../server/src/db.js';

async function run() {
  await query('DELETE FROM assignments WHERE class_id = 1 AND title LIKE ?', ['%Geometry Proofs%']);

  const math = (await query('SELECT id FROM subjects WHERE name = ? AND tenant_id = 1', ['Mathematics']))[0]?.id || 1;
  const sci = (await query('SELECT id FROM subjects WHERE name = ? AND tenant_id = 1', ['Science']))[0]?.id || 7;
  const eng = (await query('SELECT id FROM subjects WHERE name = ? AND tenant_id = 1', ['English']))[0]?.id || 4;

  // Grade X (class_id = 13, section_id = 5)
  await query(`
    INSERT INTO assignments (tenant_id, class_id, section_id, subject_id, teacher_id, title, description, due_date)
    VALUES
      (1, 13, 5, ?, 2, 'Quadratic Equations & Polynomials', 'Solve Exercise 4.2 questions 1 to 10 in homework notebook. Show full derivation.', CURDATE() + INTERVAL 3 DAY),
      (1, 13, 5, ?, 3, 'Light Reflection & Refraction Ray Diagrams', 'Draw spherical mirror ray diagrams for concave and convex mirrors with focal lengths.', CURDATE() + INTERVAL 5 DAY),
      (1, 13, 5, ?, 4, 'Critical Appreciation: Two Stories about Flying', 'Write a 250-word analytical essay discussing the thematic symbolism of the young seagull.', CURDATE() + INTERVAL 2 DAY)
  `, [math, sci, eng]);

  console.log('Cleaned dummy homework and created realistic Grade X assignments.');
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});

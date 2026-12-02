import { query } from '../db.js';

export async function migrateHomeworkSubmissions() {
  const ensureCol = async (colName, colDef) => {
    const cols = await query(`SHOW COLUMNS FROM assignment_submissions LIKE '${colName}'`);
    if (cols.length === 0) {
      await query(`ALTER TABLE assignment_submissions ADD COLUMN ${colDef}`);
    }
  };

  await ensureCol('attachment_url', 'attachment_url VARCHAR(500) NULL AFTER remarks');
  await ensureCol('submission_text', 'submission_text TEXT NULL AFTER attachment_url');
}

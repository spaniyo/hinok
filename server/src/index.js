import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { dbConfig, pool, query } from './db.js';
import { seedIfEmpty } from './seed.js';
import { auth } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';
import studentRoutes from './routes/students.js';
import staffRoutes from './routes/staff.js';
import academicRoutes from './routes/academics.js';
import admissionRoutes from './routes/admissions.js';
import attendanceRoutes from './routes/attendance.js';
import timetableRoutes from './routes/timetable.js';
import examRoutes from './routes/exams.js';
import homeworkRoutes from './routes/homework.js';
import feeRoutes from './routes/fees.js';
import libraryRoutes from './routes/library.js';
import transportRoutes from './routes/transport.js';
import hostelRoutes from './routes/hostel.js';
import commsRoutes from './routes/comms.js';
import campusRoutes from './routes/campus.js';
import reportRoutes from './routes/reports.js';
import settingsRoutes from './routes/settings.js';
import permissionRoutes from './routes/permissions.js';
import ioRoutes from './routes/io.js';
import visitorsRoutes from './routes/visitors.js';
import payrollRoutes from './routes/payroll.js';
import idCardsRoutes from './routes/idcards.js';
import swaggerUi from 'swagger-ui-express';
import { openApiSpec } from './openapi.js';
import { errorResponse } from './validation.js';

import superAdminRoutes from './routes/superAdmin.js';
import { resolveTenant } from './middleware/tenant.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

const app = express();
app.set('trust proxy', 1);

// Security Headers via Helmet
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS Configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(s => s.trim())
  : null;

app.use(cors({
  origin: allowedOrigins || true,
  credentials: true,
}));

app.use(express.json({ limit: '2mb' }));
app.use(resolveTenant);

// Rate Limiters
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'production' ? 150 : 5000,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts from this IP, please try again in 15 minutes' },
  skip: () => process.env.NODE_ENV !== 'production',
});

const publicAdmissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: { error: 'Too many admission submissions from this IP, please try again later' },
});

// Swagger OpenAPI 3.0 API Explorer
app.get('/api/openapi.json', (_req, res) => res.json(openApiSpec));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec, {
  customSiteTitle: 'Hinok School OS · API Explorer',
  customCss: `
    .swagger-ui .topbar { display: none }
    .swagger-ui .info { margin: 24px 0 }
    .swagger-ui .info .title { font-size: 28px; color: #1e3a8a; }
  `,
}));

app.get('/api/health', (_req, res) => res.json({ ok: true, name: 'Hinok', tenant: _req.tenant?.name || 'Default' }));
app.get('/favicon.ico', (_req, res) => res.status(204).end());

app.get('/api/public/info', async (req, res) => {
  try {
    const tenantId = req.tenantId || 1;
    const school = (await query(
      `SELECT s.name, s.motto, s.city, s.affiliation, s.logo_url, s.theme_color, y.name AS year_name 
       FROM school_settings s
       LEFT JOIN academic_years y ON y.id = s.academic_year_id 
       WHERE s.tenant_id = ? LIMIT 1`,
      [tenantId]
    ))[0];
    res.json({
      product: 'Hinok School OS',
      edition: 'Cloud Multi-Tenant SaaS',
      tenant: req.tenant || { id: 1, name: 'Hinok International Academy', slug: 'hinok-academy' },
      school: school || {
        name: req.tenant?.name || 'Hinok International Academy',
        motto: 'Rooted learning. Quiet excellence.',
        city: 'Bengaluru',
        affiliation: 'CBSE',
        year_name: '2026-27',
        theme_color: req.tenant?.theme_color || '#2563eb',
      },
    });
  } catch (e) {
    res.json({
      product: 'Hinok School OS',
      edition: 'Cloud Multi-Tenant SaaS',
      tenant: req.tenant || { id: 1, name: 'Hinok International Academy', slug: 'hinok-academy' },
      school: {
        name: req.tenant?.name || 'Hinok International Academy',
        motto: 'Rooted learning. Quiet excellence.',
        city: 'Bengaluru',
        affiliation: 'CBSE',
        year_name: '2026-27',
        theme_color: req.tenant?.theme_color || '#2563eb',
      },
    });
  }
});

app.post('/api/public/admissions', publicAdmissionLimiter, async (req, res) => {
  try {
    const tenantId = req.tenantId || 1;
    const b = req.body || {};
    if (!b.child_name || !b.parent_name || !b.phone) {
      return res.status(400).json({ error: 'Child name, parent name, and phone are required' });
    }
    const countRes = await query('SELECT COUNT(*) as cnt FROM admission_enquiries WHERE tenant_id = ?', [tenantId]);
    const enquiryNo = `ENQ-2026-${String(Number(countRes[0]?.cnt || 0) + 1).padStart(4, '0')}`;

    const r = await query(
      `INSERT INTO admission_enquiries (tenant_id, enquiry_no, child_name, dob, gender, applying_class, parent_name, phone, email, status, source, notes, previous_school)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?, ?)`,
      [
        tenantId,
        enquiryNo,
        b.child_name,
        b.dob || null,
        b.gender || 'other',
        b.applying_class || 'Grade 1',
        b.parent_name,
        b.phone,
        b.email || null,
        b.source || 'Online Portal',
        b.notes || 'Submitted via public admissions form',
        b.previous_school || null,
      ]
    );

    res.status(201).json({
      ok: true,
      id: r.insertId,
      enquiry_no: enquiryNo,
      message: 'Admission enquiry submitted successfully. Our admissions desk will contact you shortly.',
    });
  } catch (err) {
    console.error('Public admission submission error:', err);
    res.status(500).json({ error: 'Failed to record admission enquiry' });
  }
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/super-admin', auth, superAdminRoutes);
app.use('/api/dashboard', auth, dashboardRoutes);
app.use('/api/students', auth, studentRoutes);
app.use('/api/staff', auth, staffRoutes);
app.use('/api/academics', auth, academicRoutes);
app.use('/api/admissions', auth, admissionRoutes);
app.use('/api/attendance', auth, attendanceRoutes);
app.use('/api/timetable', auth, timetableRoutes);
app.use('/api/exams', auth, examRoutes);
app.use('/api/homework', auth, homeworkRoutes);
app.use('/api/fees', auth, feeRoutes);
app.use('/api/library', auth, libraryRoutes);
app.use('/api/transport', auth, transportRoutes);
app.use('/api/hostel', auth, hostelRoutes);
app.use('/api/comms', auth, commsRoutes);
app.use('/api/notices', auth, commsRoutes);
app.use('/api/campus', auth, campusRoutes);
app.use('/api/visitors', auth, visitorsRoutes);
app.use('/api/payroll', auth, payrollRoutes);
app.use('/api/idcards', auth, idCardsRoutes);
app.use('/api/reports', auth, reportRoutes);
app.use('/api/settings', auth, settingsRoutes);
app.use('/api/permissions', auth, permissionRoutes);
app.use('/api/io', auth, ioRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

// Serve built Vite React frontend in production / single-server deployment
const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(path.join(clientDistPath, 'index.html'))) {
  app.use(express.static(clientDistPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  const response = errorResponse(err);
  res.status(response.status).json(response.body);
});

import { runIndexesMigration } from './migrations/indexes.js';
import { runSaasMigration } from './migrations/saas.js';
import { runFeaturesMigration } from './migrations/features.js';
import { runAdmissionsMigration } from './migrations/admissions.js';
import { runPromotionsMigration } from './migrations/promotions.js';
import { runSubstitutionsMigration } from './migrations/substitutions.js';
import { runConcessionsMigration } from './migrations/concessions.js';
import { runAuditMigration } from './migrations/audit.js';
import { runGatePassesMigration } from './migrations/gatepasses.js';
import { migrateExpensesAndIncomes } from './migrations/expenses_incomes.js';
import { migrateLibraryHolds } from './migrations/library_holds.js';
import { migrateHomeworkSubmissions } from './migrations/homework_submissions.js';
import { runPermissionsMigration } from './migrations/permissions.js';

async function initDatabase() {
  try {
    const conn = await mysql.createConnection({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password,
      multipleStatements: true,
    });
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await conn.end();
  } catch (err) {
    // Shared hosting (e.g. Hostinger) pre-creates the database and denies global CREATE DATABASE
    console.warn(`[DB Init] Skipping CREATE DATABASE (${err.code || err.message}); connecting directly to "${dbConfig.database}"`);
  }

  const tables = await query("SHOW TABLES LIKE 'school_settings'");
  if (!tables.length) {
    const schema = fs.readFileSync(path.join(__dirname, '../sql/schema.sql'), 'utf8');
    await pool.query(schema);
  }
  const seeded = await seedIfEmpty();
  if (seeded) console.log('Hinok demo data loaded. Password for all accounts: hinok123');

  await runSaasMigration();
  await runIndexesMigration();
  await runFeaturesMigration();
  await runAdmissionsMigration();
  await runPromotionsMigration();
  await runSubstitutionsMigration();
  await runConcessionsMigration();
  await runAuditMigration();
  await runGatePassesMigration();
  await migrateExpensesAndIncomes();
  await migrateLibraryHolds();
  await migrateHomeworkSubmissions();
  await runPermissionsMigration();
}

process.on('unhandledRejection', (err) => console.error('[UNHANDLED REJECTION]', err));
process.on('uncaughtException', (err) => console.error('[UNCAUGHT EXCEPTION]', err));

const port = Number(process.env.PORT || 4000);

initDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`Hinok API ready on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error('Could not start Hinok. Check MySQL credentials in server/.env');
    console.error(err.message);
    process.exit(1);
  });

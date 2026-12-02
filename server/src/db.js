import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '../.env') });

function resolveDbConfig() {
  const urlStr = process.env.DATABASE_URL;
  let parsed = null;
  if (urlStr) {
    try {
      const u = new URL(urlStr);
      parsed = {
        host: u.hostname,
        port: u.port ? Number(u.port) : 3306,
        user: decodeURIComponent(u.username),
        password: decodeURIComponent(u.password),
        database: u.pathname.replace(/^\//, ''),
      };
    } catch {
      parsed = null;
    }
  }

  let host = process.env.DB_HOST || parsed?.host || '127.0.0.1';
  if (process.env.NODE_ENV === 'production' && host === 'localhost') {
    host = '127.0.0.1';
  }

  return {
    host,
    port: Number(process.env.DB_PORT || parsed?.port || 3306),
    user: process.env.DB_USER || parsed?.user || 'root',
    password: process.env.DB_PASSWORD ?? parsed?.password ?? 'hinok',
    database: process.env.DB_NAME || parsed?.database || 'hinok',
    multipleStatements: true,
    dateStrings: true,
  };
}

export const dbConfig = resolveDbConfig();

export const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: 10,
});

export async function query(sql, params = []) {
  const [rows] = await pool.query(sql, params);
  return rows;
}

export async function queryWithConn(conn, sql, params = []) {
  const [rows] = await conn.query(sql, params);
  return rows;
}

export async function withTransaction(callback) {
  const conn = await pool.getConnection();
  await conn.beginTransaction();
  try {
    const result = await callback(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

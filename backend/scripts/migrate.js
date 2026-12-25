import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import { pool } from '../src/config/database.js';

const schemaPath = path.resolve(process.cwd(), 'database/schema.sql');
const statements = fs.readFileSync(schemaPath, 'utf8')
  .split(/;\s*(?:\r?\n|$)/)
  .map((statement) => statement.trim())
  .filter(Boolean);

try {
  const bootstrap = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || ''
  });
  await bootstrap.query('CREATE DATABASE IF NOT EXISTS averith_hospital');
  await bootstrap.query('USE averith_hospital');
  const [appointmentTables] = await bootstrap.query(
    "SELECT COUNT(*) AS count FROM information_schema.columns WHERE table_schema = 'averith_hospital' AND table_name = 'appointments' AND column_name = 'patient_name'"
  );
  if (appointmentTables[0].count) {
    await bootstrap.query('RENAME TABLE appointments TO legacy_appointments');
  }
  await bootstrap.end();

  for (const statement of statements) {
    await pool.query(statement);
  }
  console.log('Database migration completed.');
} catch (error) {
  console.error(`Migration failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}

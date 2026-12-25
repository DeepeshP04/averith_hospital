import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { pool } from '../src/config/database.js';

const [name, email, password] = process.argv.slice(2);
if (!name || !email || !password || password.length < 12) {
  console.error('Usage: npm run create-admin -- "Admin Name" admin@example.com "strong-password"');
  process.exit(1);
}

try {
  const hash = await bcrypt.hash(password, 12);
  await pool.execute(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    [name, email.toLowerCase().trim(), hash, 'admin']
  );
  console.log(`Admin account created for ${email}`);
} catch (error) {
  if (error.code === 'ER_DUP_ENTRY') {
    console.error('A user with that email already exists.');
  } else {
    console.error(error.message);
  }
  process.exitCode = 1;
} finally {
  await pool.end();
}

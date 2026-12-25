import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../config/database.js';

function createToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role, name: user.name, email: user.email },
    process.env.JWT_SECRET || 'development-only-secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

export async function login(req, res, next) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  try {
    const [rows] = await pool.execute(
      'SELECT id, name, email, password_hash, role, active FROM users WHERE email = ? LIMIT 1',
      [email.toLowerCase().trim()]
    );
    const user = rows[0];
    if (!user || !user.active || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    return res.json({
      success: true,
      token: createToken(user),
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    return next(error);
  }
}

export async function registerPatient(req, res, next) {
  const { name, email, phone, password, age, gender } = req.body;
  if (!name || !email || !phone || !password || password.length < 8) {
    return res.status(400).json({
      success: false,
      message: 'Name, email, phone, and an 8-character password are required.'
    });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const passwordHash = await bcrypt.hash(password, 12);
    const [userResult] = await connection.execute(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name.trim(), email.toLowerCase().trim(), passwordHash, 'patient']
    );
    await connection.execute(
      'INSERT INTO patients (user_id, name, email, phone, age, gender) VALUES (?, ?, ?, ?, ?, ?)',
      [userResult.insertId, name.trim(), email.toLowerCase().trim(), phone.trim(), age || null, gender || null]
    );
    await connection.commit();

    const user = { id: userResult.insertId, name: name.trim(), email: email.toLowerCase().trim(), role: 'patient' };
    return res.status(201).json({ success: true, token: createToken(user), user });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Email or phone is already registered.' });
    }
    return next(error);
  } finally {
    connection.release();
  }
}

export async function me(req, res, next) {
  try {
    const [rows] = await pool.execute(
      'SELECT id, name, email, role, active FROM users WHERE id = ? LIMIT 1',
      [req.user.sub]
    );
    if (!rows[0] || !rows[0].active) {
      return res.status(401).json({ success: false, message: 'Account is unavailable.' });
    }
    return res.json({ success: true, user: rows[0] });
  } catch (error) {
    return next(error);
  }
}

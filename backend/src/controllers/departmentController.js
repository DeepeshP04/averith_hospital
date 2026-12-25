import { pool } from '../config/database.js';

export async function listDepartments(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, description, active FROM departments ORDER BY name'
    );
    return res.json({ success: true, data: rows });
  } catch (error) { return next(error); }
}

export async function createDepartment(req, res, next) {
  if (!req.body.name) return res.status(400).json({ success: false, message: 'Department name is required.' });
  try {
    const [result] = await pool.execute(
      'INSERT INTO departments (name, description) VALUES (?, ?)',
      [req.body.name.trim(), req.body.description || null]
    );
    return res.status(201).json({ success: true, id: result.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'Department already exists.' });
    return next(error);
  }
}

export async function updateDepartment(req, res, next) {
  try {
    await pool.execute(
      'UPDATE departments SET name = ?, description = ?, active = ? WHERE id = ?',
      [req.body.name, req.body.description || null, req.body.active !== false, req.params.id]
    );
    return res.json({ success: true });
  } catch (error) { return next(error); }
}

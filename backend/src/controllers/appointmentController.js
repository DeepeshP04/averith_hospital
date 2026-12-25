import { pool } from '../config/database.js';

export async function createAppointment(req, res, next) {
  const { name, phone, email, department, doctor, date, time, message } = req.body;

  if (!name || !phone || !department || !date || !time || !message) {
    return res.status(400).json({ success: false, message: 'Missing required appointment fields.' });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO appointments
       (patient_name, phone, email, department, doctor, preferred_date, preferred_time, medical_concern)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, phone, email || null, department, doctor || null, date, time, message]
    );
    return res.status(201).json({ success: true, id: result.insertId });
  } catch (error) {
    return next(error);
  }
}

export async function listAppointments(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM appointments ORDER BY created_at DESC LIMIT 100'
    );
    return res.json({ success: true, data: rows });
  } catch (error) {
    return next(error);
  }
}

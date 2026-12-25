import { pool } from '../config/database.js';

export async function listPatients(req, res, next) {
  const { search, page = 1, limit = 20 } = req.query;
  const pageSize = Math.min(Math.max(Number(limit), 1), 100);
  const offset = (Math.max(Number(page), 1) - 1) * pageSize;
  const values = [];
  let where = '';
  if (search) {
    where = 'WHERE name LIKE ? OR phone LIKE ? OR email LIKE ?';
    values.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  try {
    const [rows] = await pool.execute(
      `SELECT id, name, email, phone, age, gender, active, created_at
       FROM patients ${where} ORDER BY name LIMIT ? OFFSET ?`,
      [...values, pageSize, offset]
    );
    const [countRows] = await pool.execute(`SELECT COUNT(*) AS total FROM patients ${where}`, values);
    return res.json({ success: true, data: rows, pagination: { page: Number(page), limit: pageSize, total: countRows[0].total } });
  } catch (error) { return next(error); }
}

export async function getPatient(req, res, next) {
  try {
    const [patients] = await pool.execute('SELECT * FROM patients WHERE id = ? LIMIT 1', [req.params.id]);
    if (!patients[0]) return res.status(404).json({ success: false, message: 'Patient not found.' });
    const [appointments] = await pool.execute(
      `SELECT a.*, d.name AS doctor_name, d.specialization
       FROM appointments a JOIN doctors d ON d.id = a.doctor_id
       WHERE a.patient_id = ? ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
      [req.params.id]
    );
    return res.json({ success: true, data: { ...patients[0], appointments } });
  } catch (error) { return next(error); }
}

export async function updatePatient(req, res, next) {
  const fields = ['name','email','phone','age','gender','active'];
  const present = fields.filter((field) => Object.prototype.hasOwnProperty.call(req.body, field));
  if (!present.length) return res.status(400).json({ success: false, message: 'No fields to update.' });
  try {
    await pool.execute(
      `UPDATE patients SET ${present.map((field) => `${field} = ?`).join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [...present.map((field) => req.body[field]), req.params.id]
    );
    return res.json({ success: true });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'Email or phone is already in use.' });
    return next(error);
  }
}

import { pool } from '../config/database.js';

async function ensureDoctorAccess(req, res) {
  if (req.user.role !== 'doctor') return true;
  const [rows] = await pool.execute(
    'SELECT id FROM doctors WHERE id = ? AND user_id = ? LIMIT 1',
    [req.params.id, req.user.sub]
  );
  if (!rows[0]) {
    res.status(403).json({ success: false, message: 'You can only manage your own doctor profile.' });
    return false;
  }
  return true;
}

export async function listDoctors(req, res, next) {
  const { specialization, department, search, page = 1, limit = 20 } = req.query;
  const offset = (Math.max(Number(page), 1) - 1) * Math.min(Math.max(Number(limit), 1), 100);
  const values = [];
  const filters = ['d.active = 1'];
  if (specialization) { filters.push('d.specialization = ?'); values.push(specialization); }
  if (department) { filters.push('dep.name = ?'); values.push(department); }
  if (search) { filters.push('(d.name LIKE ? OR d.specialization LIKE ?)'); values.push(`%${search}%`, `%${search}%`); }

  try {
    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    const [rows] = await pool.execute(
      `SELECT d.id, d.name, d.qualification, d.experience, d.specialization,
              d.consultation_fee, d.profile_image, d.bio, d.appointment_duration,
              dep.id AS department_id, dep.name AS department
       FROM doctors d
       LEFT JOIN departments dep ON dep.id = d.department_id
       ${where}
       ORDER BY d.name LIMIT ? OFFSET ?`,
      [...values, Math.min(Math.max(Number(limit), 1), 100), offset]
    );
    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total FROM doctors d
       LEFT JOIN departments dep ON dep.id = d.department_id ${where}`,
      values
    );
    return res.json({ success: true, data: rows, pagination: { page: Number(page), total: countRows[0].total } });
  } catch (error) {
    return next(error);
  }
}

export async function getDoctor(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT d.*, dep.name AS department
       FROM doctors d LEFT JOIN departments dep ON dep.id = d.department_id
       WHERE d.id = ? AND d.active = 1 LIMIT 1`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ success: false, message: 'Doctor not found.' });
    const [availability] = await pool.execute(
      'SELECT * FROM doctor_availability WHERE doctor_id = ? AND active = 1 ORDER BY day_of_week',
      [req.params.id]
    );
    return res.json({ success: true, data: { ...rows[0], availability } });
  } catch (error) {
    return next(error);
  }
}

export async function createDoctor(req, res, next) {
  const { name, department_id, qualification, experience, specialization, consultation_fee, profile_image, bio, appointment_duration, email, password } = req.body;
  if (!name) return res.status(400).json({ success: false, message: 'Doctor name is required.' });
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    let userId = null;
    if (email && password) {
      const bcrypt = (await import('bcryptjs')).default;
      const hash = await bcrypt.hash(password, 12);
      const [userResult] = await connection.execute(
        'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
        [name, email.toLowerCase().trim(), hash, 'doctor']
      );
      userId = userResult.insertId;
    }
    const [result] = await connection.execute(
      `INSERT INTO doctors
       (user_id, department_id, name, qualification, experience, specialization, consultation_fee, profile_image, bio, appointment_duration)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, department_id || null, name, qualification || null, experience || null, specialization || null, consultation_fee || 0, profile_image || null, bio || null, appointment_duration || 30]
    );
    await connection.commit();
    return res.status(201).json({ success: true, id: result.insertId });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'Email or doctor account already exists.' });
    return next(error);
  } finally {
    connection.release();
  }
}

export async function updateDoctor(req, res, next) {
  if (!(await ensureDoctorAccess(req, res))) return;
  const fields = ['department_id','name','qualification','experience','specialization','consultation_fee','profile_image','bio','appointment_duration','active'];
  const present = fields.filter((field) => Object.prototype.hasOwnProperty.call(req.body, field));
  if (!present.length) return res.status(400).json({ success: false, message: 'No fields to update.' });
  try {
    await pool.execute(
      `UPDATE doctors SET ${present.map((field) => `${field} = ?`).join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [...present.map((field) => req.body[field]), req.params.id]
    );
    return res.json({ success: true });
  } catch (error) {
    return next(error);
  }
}

export async function setAvailability(req, res, next) {
  if (!(await ensureDoctorAccess(req, res))) return;
  const { day_of_week, start_time, end_time, break_start, break_end } = req.body;
  if (day_of_week == null || !start_time || !end_time) {
    return res.status(400).json({ success: false, message: 'Day, start time, and end time are required.' });
  }
  try {
    await pool.execute(
      `INSERT INTO doctor_availability
       (doctor_id, day_of_week, start_time, end_time, break_start, break_end)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.params.id, day_of_week, start_time, end_time, break_start || null, break_end || null]
    );
    return res.status(201).json({ success: true });
  } catch (error) {
    return next(error);
  }
}

export async function blockSlot(req, res, next) {
  if (!(await ensureDoctorAccess(req, res))) return;
  const { blocked_date, start_time, end_time, reason } = req.body;
  if (!blocked_date) return res.status(400).json({ success: false, message: 'A blocked date is required.' });
  try {
    await pool.execute(
      'INSERT INTO doctor_blocked_slots (doctor_id, blocked_date, start_time, end_time, reason) VALUES (?, ?, ?, ?, ?)',
      [req.params.id, blocked_date, start_time || null, end_time || null, reason || null]
    );
    return res.status(201).json({ success: true });
  } catch (error) { return next(error); }
}

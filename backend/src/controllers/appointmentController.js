import crypto from 'crypto';
import { pool } from '../config/database.js';

function addMinutes(time, minutes) {
  const [hours, mins] = time.slice(0, 5).split(':').map(Number);
  const total = hours * 60 + mins + minutes;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export async function getAvailableSlots(req, res, next) {
  const { doctorId, date } = req.query;
  if (!doctorId || !date) return res.status(400).json({ success: false, message: 'doctorId and date are required.' });
  try {
    const [doctors] = await pool.execute('SELECT id, appointment_duration FROM doctors WHERE id = ? AND active = 1 LIMIT 1', [doctorId]);
    if (!doctors[0]) return res.status(404).json({ success: false, message: 'Doctor not found.' });
    const day = new Date(`${date}T12:00:00`).getDay();
    const [availability] = await pool.execute(
      'SELECT start_time, end_time, break_start, break_end FROM doctor_availability WHERE doctor_id = ? AND day_of_week = ? AND active = 1',
      [doctorId, day]
    );
    if (!availability.length) return res.json({ success: true, data: [] });
    const [blocked] = await pool.execute(
      'SELECT start_time, end_time FROM doctor_blocked_slots WHERE doctor_id = ? AND blocked_date = ?',
      [doctorId, date]
    );
    const [booked] = await pool.execute(
      `SELECT appointment_time FROM appointments
       WHERE doctor_id = ? AND appointment_date = ? AND status IN ('pending','confirmed','reschedule_requested')`,
      [doctorId, date]
    );
    const bookedSlots = new Set(booked.map((row) => row.appointment_time.slice(0, 5)));
    const slots = new Set();
    const duration = doctors[0].appointment_duration;
    for (const schedule of availability) {
      let cursor = schedule.start_time.slice(0, 5);
      while (addMinutes(cursor, duration) <= schedule.end_time.slice(0, 5)) {
        const slotEnd = addMinutes(cursor, duration);
        const inBreak = schedule.break_start && cursor >= schedule.break_start.slice(0, 5) && cursor < schedule.break_end.slice(0, 5);
        const isBlocked = blocked.some((item) => !item.start_time || (cursor >= item.start_time.slice(0, 5) && cursor < item.end_time.slice(0, 5)));
        if (!bookedSlots.has(cursor) && !inBreak && !isBlocked) slots.add(cursor);
        cursor = slotEnd;
      }
    }
    return res.json({ success: true, data: [...slots].sort() });
  } catch (error) { return next(error); }
}

export async function createAppointment(req, res, next) {
  const { doctor_id, date, time, name, email, phone, age, gender, reason } = req.body;
  if (!doctor_id || !date || !time || !name || !phone) {
    return res.status(400).json({ success: false, message: 'Doctor, date, time, name, and phone are required.' });
  }
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [doctors] = await connection.execute('SELECT id, active FROM doctors WHERE id = ? LIMIT 1', [doctor_id]);
    if (!doctors[0]?.active) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Doctor is unavailable.' });
    }
    let patientId;
    const [patients] = await connection.execute('SELECT id FROM patients WHERE phone = ? LIMIT 1', [phone.trim()]);
    if (patients[0]) {
      patientId = patients[0].id;
      await connection.execute(
        'UPDATE patients SET name = ?, email = COALESCE(?, email), age = COALESCE(?, age), gender = COALESCE(?, gender) WHERE id = ?',
        [name.trim(), email || null, age || null, gender || null, patientId]
      );
    } else {
      const [patientResult] = await connection.execute(
        'INSERT INTO patients (name, email, phone, age, gender) VALUES (?, ?, ?, ?, ?)',
        [name.trim(), email || null, phone.trim(), age || null, gender || null]
      );
      patientId = patientResult.insertId;
    }
    const uuid = crypto.randomUUID();
    let result;
    try {
      [result] = await connection.execute(
        `INSERT INTO appointments
         (appointment_uuid, patient_id, doctor_id, appointment_date, appointment_time, reason_for_visit, status, created_by)
         VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`,
        [uuid, patientId, doctor_id, date, `${time}:00`, reason || null, req.user?.sub || null]
      );
    } catch (error) {
      await connection.rollback();
      if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'This appointment slot has already been booked.' });
      throw error;
    }
    await connection.execute(
      'INSERT INTO appointment_status_history (appointment_id, old_status, new_status, changed_by, note) VALUES (?, NULL, ?, ?, ?)',
      [result.insertId, 'pending', req.user?.sub || null, 'Appointment booked']
    );
    await connection.commit();
    return res.status(201).json({ success: true, data: { appointment_id: result.insertId, appointment_uuid: uuid, status: 'pending' } });
  } catch (error) {
    await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }
}

export async function listAppointments(req, res, next) {
  const { status, date, doctor_id, search, page = 1, limit = 20 } = req.query;
  const pageNumber = Math.max(Number(page), 1);
  const pageSize = Math.min(Math.max(Number(limit), 1), 100);
  const offset = (pageNumber - 1) * pageSize;
  const filters = [];
  const values = [];
  if (status) { filters.push('a.status = ?'); values.push(status); }
  if (date) { filters.push('a.appointment_date = ?'); values.push(date); }
  if (doctor_id) { filters.push('a.doctor_id = ?'); values.push(doctor_id); }
  if (search) {
    filters.push('(p.name LIKE ? OR p.phone LIKE ? OR p.email LIKE ? OR a.appointment_uuid LIKE ?)');
    values.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (req.user.role === 'doctor') {
    filters.push('d.user_id = ?');
    values.push(req.user.sub);
  }
  try {
    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    const [rows] = await pool.execute(
      `SELECT a.*, p.name AS patient_name, p.email AS patient_email, p.phone AS patient_phone,
              p.age AS patient_age, p.gender AS patient_gender,
              d.name AS doctor_name, d.specialization, dep.name AS department
       FROM appointments a
       JOIN patients p ON p.id = a.patient_id
       JOIN doctors d ON d.id = a.doctor_id
       LEFT JOIN departments dep ON dep.id = d.department_id
       ${where}
       ORDER BY a.appointment_date DESC, a.appointment_time DESC LIMIT ? OFFSET ?`,
      [...values, pageSize, offset]
    );
    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total FROM appointments a JOIN patients p ON p.id = a.patient_id
       JOIN doctors d ON d.id = a.doctor_id ${where}`,
      values
    );
    return res.json({ success: true, data: rows, pagination: { page: pageNumber, limit: pageSize, total: countRows[0].total } });
  } catch (error) { return next(error); }
}

export async function getAppointment(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT a.*, p.name AS patient_name, p.email AS patient_email, p.phone AS patient_phone,
              p.age AS patient_age, p.gender AS patient_gender, d.name AS doctor_name, d.specialization
       FROM appointments a JOIN patients p ON p.id = a.patient_id JOIN doctors d ON d.id = a.doctor_id
       WHERE a.id = ? OR a.appointment_uuid = ? LIMIT 1`,
      [req.params.id, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ success: false, message: 'Appointment not found.' });
    const appointment = rows[0];
    if (req.user?.role === 'doctor') {
      const [owned] = await pool.execute('SELECT id FROM doctors WHERE id = ? AND user_id = ?', [appointment.doctor_id, req.user.sub]);
      if (!owned[0]) return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    const [history] = await pool.execute('SELECT * FROM appointment_status_history WHERE appointment_id = ? ORDER BY created_at', [appointment.id]);
    return res.json({ success: true, data: { ...appointment, history } });
  } catch (error) { return next(error); }
}

export async function lookupAppointment(req, res, next) {
  req.params.id = req.params.reference;
  return getAppointment(req, res, next);
}

const transitions = {
  pending: ['confirmed', 'rejected', 'reschedule_requested', 'cancelled'],
  confirmed: ['reschedule_requested', 'cancelled', 'completed'],
  rejected: ['pending'],
  reschedule_requested: ['confirmed', 'cancelled'],
  cancelled: [],
  completed: []
};

export async function updateAppointment(req, res, next) {
  const { status, date, time, internal_notes, consultation_notes, note } = req.body;
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute(
      'SELECT a.*, d.user_id AS doctor_user_id FROM appointments a JOIN doctors d ON d.id = a.doctor_id WHERE a.id = ? LIMIT 1',
      [req.params.id]
    );
    if (!rows[0]) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Appointment not found.' });
    }
    const appointment = rows[0];
    if (req.user.role === 'doctor' && appointment.doctor_user_id !== req.user.sub) {
      await connection.rollback();
      return res.status(403).json({ success: false, message: 'You can only manage your own appointments.' });
    }
    if (req.user.role === 'patient') {
      const [owned] = await connection.execute(
        'SELECT id FROM patients WHERE id = ? AND user_id = ?',
        [appointment.patient_id, req.user.sub]
      );
      if (!owned[0]) {
        await connection.rollback();
        return res.status(403).json({ success: false, message: 'You can only manage your own appointments.' });
      }
      if (status && status !== 'cancelled') {
        await connection.rollback();
        return res.status(403).json({ success: false, message: 'Patients may only cancel appointments.' });
      }
    }
    if (status && !transitions[appointment.status]?.includes(status)) {
      await connection.rollback();
      return res.status(409).json({ success: false, message: `Cannot change status from ${appointment.status} to ${status}.` });
    }
    const nextStatus = status || appointment.status;
    const nextDate = date || appointment.appointment_date;
    const nextTime = time ? `${time}:00` : appointment.appointment_time;
    await connection.execute(
      `UPDATE appointments SET status = ?, appointment_date = ?, appointment_time = ?,
       internal_notes = COALESCE(?, internal_notes), consultation_notes = COALESCE(?, consultation_notes),
       updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [nextStatus, nextDate, nextTime, internal_notes ?? null, consultation_notes ?? null, req.params.id]
    );
    if (status) {
      await connection.execute(
        'INSERT INTO appointment_status_history (appointment_id, old_status, new_status, changed_by, note) VALUES (?, ?, ?, ?, ?)',
        [req.params.id, appointment.status, nextStatus, req.user.sub, note || null]
      );
    }
    await connection.commit();
    return res.json({ success: true, data: { status: nextStatus, date: nextDate, time: nextTime } });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'The rescheduled slot is unavailable.' });
    return next(error);
  } finally {
    connection.release();
  }
}

export async function dashboardStats(req, res, next) {
  try {
    const [stats] = await pool.query(`
      SELECT COUNT(*) AS total_appointments,
             SUM(appointment_date = CURRENT_DATE) AS today_appointments,
             SUM(status = 'pending') AS pending_appointments,
             SUM(status = 'confirmed') AS confirmed_appointments,
             SUM(status = 'completed') AS completed_appointments,
             SUM(status = 'cancelled') AS cancelled_appointments
      FROM appointments
    `);
    const [patients] = await pool.query('SELECT COUNT(*) AS total_patients FROM patients');
    const [doctors] = await pool.query('SELECT COUNT(*) AS active_doctors FROM doctors WHERE active = 1');
    return res.json({
      success: true,
      data: { ...stats[0], total_patients: patients[0].total_patients, active_doctors: doctors[0].active_doctors }
    });
  } catch (error) { return next(error); }
}

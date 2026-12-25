import crypto from 'crypto';
import { pool } from '../config/database.js';
import { generateAgentReply } from '../services/aiProvider.js';

const states = new Set([
  'idle', 'department', 'doctor', 'date', 'time',
  'name', 'email', 'phone', 'reason', 'confirm'
]);

function signConversation(state, context) {
  const payload = Buffer.from(JSON.stringify({ state, context })).toString('base64url');
  const signature = crypto
    .createHmac('sha256', process.env.JWT_SECRET || 'development-only-secret')
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

function verifyConversation(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, signature] = token.split('.');
  const expected = crypto
    .createHmac('sha256', process.env.JWT_SECRET || 'development-only-secret')
    .update(payload)
    .digest('base64url');
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)
  ) return null;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

function normalizeDate(text) {
  const value = String(text || '').trim().toLowerCase();
  const date = new Date();
  if (value.includes('tomorrow')) date.setDate(date.getDate() + 1);
  else if (value.includes('today')) {
    return date.toISOString().slice(0, 10);
  } else {
    const exact = value.match(/\b\d{4}-\d{2}-\d{2}\b/);
    if (exact) return exact[0];
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);
  }
  return date.toISOString().slice(0, 10);
}

async function listDoctors(specialization) {
  if (specialization) {
    const [rows] = await pool.execute(
      `SELECT d.id, d.name, d.qualification, d.experience, d.specialization,
              d.consultation_fee, d.profile_image, d.bio, d.appointment_duration,
              dep.name AS department
       FROM doctors d LEFT JOIN departments dep ON dep.id = d.department_id
       WHERE d.active = 1 AND (d.specialization LIKE ? OR dep.name LIKE ?)
       ORDER BY d.name`,
      [`%${specialization}%`, `%${specialization}%`]
    );
    return rows;
  }
  const [rows] = await pool.execute(
    `SELECT d.id, d.name, d.qualification, d.experience, d.specialization,
            d.consultation_fee, d.profile_image, d.bio, d.appointment_duration,
            dep.name AS department
     FROM doctors d LEFT JOIN departments dep ON dep.id = d.department_id
     WHERE d.active = 1 ORDER BY d.name`
  );
  return rows;
}

async function getSlots(doctorId, date) {
  const [doctors] = await pool.execute(
    'SELECT id, appointment_duration FROM doctors WHERE id = ? AND active = 1 LIMIT 1',
    [doctorId]
  );
  if (!doctors[0]) return [];

  const day = new Date(`${date}T12:00:00`).getDay();
  const [availability] = await pool.execute(
    'SELECT start_time, end_time, break_start, break_end FROM doctor_availability WHERE doctor_id = ? AND day_of_week = ? AND active = 1',
    [doctorId, day]
  );
  if (!availability.length) return [];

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
  const duration = doctors[0].appointment_duration;
  const slots = new Set();

  function addMinutes(time, minutes) {
    const [hour, minute] = time.slice(0, 5).split(':').map(Number);
    const total = hour * 60 + minute + minutes;
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }

  for (const schedule of availability) {
    let cursor = schedule.start_time.slice(0, 5);
    while (addMinutes(cursor, duration) <= schedule.end_time.slice(0, 5)) {
      const inBreak = schedule.break_start &&
        cursor >= schedule.break_start.slice(0, 5) &&
        cursor < schedule.break_end.slice(0, 5);
      const isBlocked = blocked.some((item) =>
        !item.start_time ||
        (cursor >= item.start_time.slice(0, 5) && cursor < item.end_time.slice(0, 5))
      );
      if (!bookedSlots.has(cursor) && !inBreak && !isBlocked) slots.add(cursor);
      cursor = addMinutes(cursor, duration);
    }
  }
  return [...slots].sort();
}

async function createAppointment(payload) {
  const availableSlots = await getSlots(payload.doctorId, payload.date);
  if (!availableSlots.includes(payload.time)) {
    throw Object.assign(new Error('This appointment slot is no longer available.'), { status: 409 });
  }
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [doctorRows] = await connection.execute(
      'SELECT id, active FROM doctors WHERE id = ? LIMIT 1',
      [payload.doctorId]
    );
    if (!doctorRows[0]?.active) throw Object.assign(new Error('Doctor is unavailable.'), { status: 404 });

    let patientId;
    const [patients] = await connection.execute(
      'SELECT id FROM patients WHERE phone = ? LIMIT 1',
      [payload.phone]
    );
    if (patients[0]) {
      patientId = patients[0].id;
      await connection.execute(
        'UPDATE patients SET name = ?, email = COALESCE(?, email), age = COALESCE(?, age), gender = COALESCE(?, gender) WHERE id = ?',
        [payload.name, payload.email, null, null, patientId]
      );
    } else {
      const [patientResult] = await connection.execute(
        'INSERT INTO patients (name, email, phone, age, gender) VALUES (?, ?, ?, ?, ?)',
        [payload.name, payload.email, payload.phone, null, null]
      );
      patientId = patientResult.insertId;
    }

    const uuid = crypto.randomUUID();
    const [result] = await connection.execute(
      `INSERT INTO appointments
       (appointment_uuid, patient_id, doctor_id, appointment_date, appointment_time, reason_for_visit, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [uuid, patientId, payload.doctorId, payload.date, `${payload.time}:00`, payload.reason]
    );
    await connection.execute(
      'INSERT INTO appointment_status_history (appointment_id, old_status, new_status, note) VALUES (?, NULL, ?, ?)',
      [result.insertId, 'pending', 'Appointment created through AI assistant']
    );
    await connection.commit();
    return { appointmentId: result.insertId, appointmentUuid: uuid, status: 'pending' };
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') {
      throw Object.assign(new Error('This appointment slot has already been booked.'), { status: 409 });
    }
    throw error;
  } finally {
    connection.release();
  }
}

export async function chatWithAgent(req, res, next) {
  const message = String(req.body.message || '').trim();
  const signed = verifyConversation(req.body.conversationToken);
  let state = signed ? signed.state : (states.has(req.body.state) ? req.body.state : 'idle');
  let context = signed
    ? signed.context
    : (req.body.context && typeof req.body.context === 'object' ? req.body.context : {});

  if (!message) return res.status(400).json({ success: false, message: 'A message is required.' });

  try {
    let fallbackMessage = '';
    let options = [];
    const normalized = message.toLowerCase();

    if (state === 'idle') {
      if (normalized.includes('book') || normalized.includes('appointment')) {
        const doctors = await listDoctors();
        context.specializations = [...new Set(doctors.map((doctor) => doctor.specialization).filter(Boolean))];
        state = 'department';
        fallbackMessage = 'Great. Which department or speciality do you need?';
        options = context.specializations.slice(0, 6);
      } else if (normalized.includes('doctor') || normalized.includes('find')) {
        const doctors = await listDoctors();
        fallbackMessage = doctors.length
          ? `Available doctors:\n${doctors.slice(0, 6).map((doctor, index) => `${index + 1}. ${doctor.name} — ${doctor.specialization || 'Specialist'}, ₹${Number(doctor.consultation_fee || 0)}`).join('\n')}`
          : 'No doctors are currently available.';
      } else {
        fallbackMessage = 'I can help with “Book an appointment” or “Find a doctor”.';
        options = ['Book an appointment', 'Find a doctor'];
      }
    } else if (state === 'department') {
      const matches = await listDoctors(message);
      if (!matches.length) {
        fallbackMessage = 'I did not find a doctor for that speciality. Please choose one of the department options.';
        options = context.specializations?.slice(0, 6) || [];
      } else if (matches.length === 1) {
        context.selectedDoctor = matches[0];
        state = 'date';
        fallbackMessage = `I found ${matches[0].name}. What date would you prefer? You can say “tomorrow” or use YYYY-MM-DD.`;
      } else {
        context.candidates = matches.slice(0, 6);
        state = 'doctor';
        fallbackMessage = 'Which doctor would you prefer?';
        options = context.candidates.map((doctor) => doctor.name);
      }
    } else if (state === 'doctor') {
      const candidates = context.candidates || [];
      const number = Number(message);
      const match = candidates.find((doctor) =>
        normalized.includes(doctor.name.toLowerCase()) ||
        (Number.isInteger(number) && candidates[number - 1]?.id === doctor.id)
      );
      if (!match) {
        fallbackMessage = 'Please select one of the doctor names shown.';
        options = candidates.map((doctor) => doctor.name);
      } else {
        context.selectedDoctor = match;
        state = 'date';
        fallbackMessage = `What date would you prefer for ${match.name}? You can say “tomorrow” or use YYYY-MM-DD.`;
      }
    } else if (state === 'date') {
      const date = normalizeDate(message);
      if (date < new Date().toISOString().slice(0, 10)) {
        fallbackMessage = 'Please choose today or a future date.';
      } else {
        const slots = await getSlots(context.selectedDoctor.id, date);
        context.date = date;
        context.availableSlots = slots;
        if (!slots.length) {
          fallbackMessage = `No available slots for ${context.selectedDoctor.name} on ${date}. Please choose another date.`;
        } else {
          state = 'time';
          fallbackMessage = `Available times for ${context.selectedDoctor.name} on ${date}:`;
          options = slots;
        }
      }
    } else if (state === 'time') {
      if (!(context.availableSlots || []).includes(message)) {
        fallbackMessage = 'Please choose one of the available time options.';
        options = context.availableSlots || [];
      } else {
        context.time = message;
        state = 'name';
        fallbackMessage = 'What is the patient’s full name?';
      }
    } else if (state === 'name') {
      context.name = message;
      state = 'email';
      fallbackMessage = 'What email address should receive booking details?';
    } else if (state === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(message)) {
        fallbackMessage = 'Please enter a valid email address.';
      } else {
        context.email = message;
        state = 'phone';
        fallbackMessage = 'What is the patient’s phone number?';
      }
    } else if (state === 'phone') {
      if (message.replace(/\D/g, '').length < 10) {
        fallbackMessage = 'Please enter a phone number with at least 10 digits.';
      } else {
        context.phone = message;
        state = 'reason';
        fallbackMessage = 'Please briefly describe the reason for consultation.';
      }
    } else if (state === 'reason') {
      context.reason = message;
      state = 'confirm';
      fallbackMessage = `Please confirm:\nDoctor: ${context.selectedDoctor.name}\nDate: ${context.date}\nTime: ${context.time}\nPatient: ${context.name}\nEmail: ${context.email}\nPhone: ${context.phone}\nReason: ${context.reason}`;
      options = ['Confirm booking', 'Cancel'];
    } else if (state === 'confirm') {
      if (normalized.includes('cancel')) {
        state = 'idle';
        context = {};
        fallbackMessage = 'Booking cancelled. Would you like to start again?';
        options = ['Book an appointment', 'Find a doctor'];
      } else if (!normalized.includes('confirm')) {
        fallbackMessage = 'Choose “Confirm booking” or “Cancel”.';
        options = ['Confirm booking', 'Cancel'];
      } else {
        const booking = await createAppointment({
          doctorId: context.selectedDoctor.id,
          date: context.date,
          time: context.time,
          name: context.name,
          email: context.email,
          phone: context.phone,
          reason: context.reason
        });
        state = 'idle';
        context = {};
        fallbackMessage = `Booking created successfully.\nAppointment ID: ${booking.appointmentUuid}\nStatus: Pending`;
        options = ['Book another appointment', 'Find a doctor'];
      }
    }

    const reply = await generateAgentReply({ message, state, context, fallbackMessage });
    const conversationToken = signConversation(state, context);
    return res.json({ success: true, data: { reply, options, state, context, conversationToken } });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ success: false, message: error.message });
    return next(error);
  }
}

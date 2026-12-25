import crypto from 'crypto';
import { pool } from '../config/database.js';
import { generateAgentTurn } from '../services/aiProvider.js';

const states = new Set([
  'idle', 'department', 'doctor', 'date', 'time',
  'name', 'email', 'phone', 'reason', 'confirm',
  'cancel_reference', 'cancel_phone', 'cancel_confirm'
]);

function signConversation(sessionUuid) {
  const payload = Buffer.from(JSON.stringify({ sessionUuid })).toString('base64url');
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
  if (signatureBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(parsed.sessionUuid)
      ? parsed.sessionUuid
      : null;
  } catch {
    return null;
  }
}

async function loadConversation(token) {
  const sessionUuid = verifyConversation(token);
  if (!sessionUuid) return null;
  const [rows] = await pool.execute(
    'SELECT session_uuid, state, context_json, messages_json FROM agent_conversations WHERE session_uuid = ? AND expires_at > NOW() LIMIT 1',
    [sessionUuid]
  );
  if (!rows[0]) return null;
  return {
    sessionUuid: rows[0].session_uuid,
    state: states.has(rows[0].state) ? rows[0].state : 'idle',
    context: rows[0].context_json || {},
    history: Array.isArray(rows[0].messages_json) ? rows[0].messages_json : []
  };
}

async function saveConversation(sessionUuid, state, context, history) {
  if (!sessionUuid) sessionUuid = crypto.randomUUID();
  await pool.execute('DELETE FROM agent_conversations WHERE expires_at <= NOW()');
  await pool.execute(
    `INSERT INTO agent_conversations (session_uuid, state, context_json, messages_json, expires_at)
     VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 30 MINUTE))
     ON DUPLICATE KEY UPDATE state = VALUES(state), context_json = VALUES(context_json),
       messages_json = VALUES(messages_json), expires_at = VALUES(expires_at)`,
    [sessionUuid, state, JSON.stringify(context), JSON.stringify(history.slice(-16))]
  );
  return signConversation(sessionUuid);
}

function normalizeDate(text) {
  const value = String(text || '').trim().toLowerCase();
  const date = new Date();
  if (value.includes('tomorrow')) date.setDate(date.getDate() + 1);
  else if (value.includes('today')) return date.toISOString().slice(0, 10);
  else {
    const exact = value.match(/\b\d{4}-\d{2}-\d{2}\b/);
    if (exact) return exact[0];
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);
  }
  return date.toISOString().slice(0, 10);
}

async function listDoctors(specialization) {
  const [rows] = await pool.execute(
    `SELECT d.id, d.name, d.qualification, d.experience, d.specialization,
            d.consultation_fee, d.profile_image, d.bio, d.appointment_duration,
            dep.name AS department
     FROM doctors d LEFT JOIN departments dep ON dep.id = d.department_id
     WHERE d.active = 1
       AND (? = '' OR d.specialization LIKE ? OR dep.name LIKE ?)
     ORDER BY d.name`,
    [specialization || '', `%${specialization || ''}%`, `%${specialization || ''}%`]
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
        'UPDATE patients SET name = ?, email = COALESCE(?, email) WHERE id = ?',
        [payload.name, payload.email, patientId]
      );
    } else {
      const [patientResult] = await connection.execute(
        'INSERT INTO patients (name, email, phone) VALUES (?, ?, ?)',
        [payload.name, payload.email, payload.phone]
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

async function cancelAppointment(reference, phone) {
  if (!reference || !phone) throw new Error('Appointment reference and phone number are required.');
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.execute(
      `SELECT a.id, a.status FROM appointments a
       JOIN patients p ON p.id = a.patient_id
       WHERE a.appointment_uuid = ? AND p.phone = ?
       LIMIT 1`,
      [reference.trim(), phone.trim()]
    );
    if (!rows[0]) {
      await connection.rollback();
      return { success: false, message: 'Appointment not found for that reference and phone number.' };
    }
    if (!['pending', 'confirmed', 'reschedule_requested'].includes(rows[0].status)) {
      await connection.rollback();
      return { success: false, message: 'This appointment can no longer be cancelled.' };
    }
    await connection.execute(
      'UPDATE appointments SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      ['cancelled', rows[0].id]
    );
    await connection.execute(
      'INSERT INTO appointment_status_history (appointment_id, old_status, new_status, note) VALUES (?, ?, ?, ?)',
      [rows[0].id, rows[0].status, 'cancelled', 'Appointment cancelled through AI assistant']
    );
    await connection.commit();
    return { success: true, message: 'Appointment cancelled successfully.', status: 'cancelled' };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

function getHospitalInformation(topic) {
  const normalized = String(topic || '').toLowerCase();
  const information = {
    address: 'Averith Hospital is in Agra, Uttar Pradesh, India.',
    phone: '+91 98765 43210',
    emergency: '+91 98765 43211',
    email: 'info@averithhospital.com',
    hours: 'General opening hours are Monday to Saturday, 9 AM to 8 PM. Department, ward, and ICU visiting hours may vary.',
    visiting: 'General visiting hours may vary by department. Please call reception for the latest ward and ICU guidelines.',
    insurance: 'Insurance acceptance depends on the policy and insurer. The billing team can assist with coverage and required documentation.',
    booking: 'Appointments can be booked through this assistant, the appointment form, reception by phone, or at the hospital.',
    emergencyCare: 'Emergency support is available 24/7. For urgent medical care, call the emergency helpline +91 98765 43211.',
    facilities: [
      'Modern operation theatres',
      'ICU and critical care with continuous monitoring',
      'Advanced diagnostics',
      'Cardiac care',
      'Joint replacement',
      'Minimally invasive surgery',
      'Women’s healthcare',
      'Emergency and critical care'
    ],
    faqs: [
      { question: 'How can I book an appointment?', answer: 'Use this assistant, the appointment form, call reception, or visit the hospital.' },
      { question: 'What are the hospital’s visiting hours?', answer: 'General visiting hours may vary by department. Please call reception for the latest ICU and ward guidelines.' },
      { question: 'Do you accept health insurance?', answer: 'Insurance acceptance depends on the policy and insurer. Our billing team can assist with coverage and documentation.' },
      { question: 'How can I consult a specific doctor?', answer: 'Select a doctor through this assistant or appointment form. Consultations are subject to availability.' },
      { question: 'Is emergency care available?', answer: 'Emergency support is available 24/7. Call +91 98765 43211 for urgent assistance.' },
      { question: 'Where is the hospital located?', answer: 'Averith Hospital is in Agra, Uttar Pradesh, India.' }
    ],
    reviews: {
      status: 'illustrative',
      notice: 'The testimonials currently published on the site are illustrative and should not be presented as verified patient reviews.',
      examples: [
        'The doctors listened carefully and explained each treatment step.',
        'Clean facilities and supportive, coordinated care.',
        'The emergency team responded quickly and kept the family informed.'
      ]
    }
  };

  if (normalized.includes('facilit') || normalized.includes('infrastructure') || normalized.includes('icu') || normalized.includes('theatre')) {
    return { topic: 'facilities', address: information.address, facilities: information.facilities };
  }
  if (normalized.includes('faq') || normalized.includes('frequent') || normalized.includes('question')) {
    return { topic: 'faqs', faqs: information.faqs };
  }
  if (normalized.includes('review') || normalized.includes('testimonial') || normalized.includes('rating') || normalized.includes('patient experience')) {
    return { topic: 'reviews', ...information.reviews };
  }
  if (normalized.includes('emergency') || normalized.includes('urgent')) {
    return { topic: 'emergency', emergencyCare: information.emergencyCare, phone: information.emergency };
  }
  if (normalized.includes('address') || normalized.includes('location') || normalized.includes('where') || normalized.includes('direction')) {
    return { topic: 'contact', address: information.address, phone: information.phone, email: information.email };
  }
  if (normalized.includes('phone') || normalized.includes('call') || normalized.includes('contact') || normalized.includes('email')) {
    return { topic: 'contact', phone: information.phone, emergency: information.emergency, email: information.email };
  }
  if (normalized.includes('visiting') || normalized.includes('visit') || normalized.includes('hour') || normalized.includes('timing') || normalized.includes('open')) {
    return { topic: 'hours', hours: information.hours, visiting: information.visiting };
  }
  if (normalized.includes('insurance') || normalized.includes('coverage') || normalized.includes('policy')) {
    return { topic: 'insurance', insurance: information.insurance };
  }
  if (normalized.includes('book') || normalized.includes('appointment')) {
    return { topic: 'booking', booking: information.booking };
  }
  return {
    topic: 'overview',
    address: information.address,
    phone: information.phone,
    emergency: information.emergency,
    email: information.email,
    hours: information.hours,
    facilities: information.facilities,
    faqs: information.faqs,
    booking: information.booking
  };
}

async function runDeterministicFallback(message, state, context) {
  const normalized = message.toLowerCase();
  let fallbackMessage = '';
  let options = [];

  if (state === 'cancel_reference') {
    if (message.replace(/[\s-]/g, '').length < 8) {
      fallbackMessage = 'Please enter the appointment reference ID shown in your booking confirmation.';
    } else {
      context.cancelReference = message.slice(0, 36);
      state = 'cancel_phone';
      fallbackMessage = 'What phone number was used for this appointment?';
    }
  } else if (state === 'cancel_phone') {
    if (message.replace(/\D/g, '').length < 10) {
      fallbackMessage = 'Please enter a phone number with at least 10 digits.';
    } else {
      context.cancelPhone = message.slice(0, 30);
      state = 'cancel_confirm';
      fallbackMessage = `Please confirm cancellation of appointment ${context.cancelReference}.`;
      options = ['Confirm cancellation', 'Cancel'];
    }
  } else if (state === 'cancel_confirm') {
    if (normalized.includes('cancel') && !normalized.includes('confirm')) {
      state = 'idle';
      context = {};
      fallbackMessage = 'Cancellation cancelled. How else can I help?';
      options = ['Book an appointment', 'Find a doctor'];
    } else if (normalized.includes('confirm')) {
      const result = await cancelAppointment(context.cancelReference, context.cancelPhone);
      state = 'idle';
      context = {};
      fallbackMessage = result.success
        ? `Appointment cancelled successfully.\nStatus: Cancelled`
        : result.message;
      options = ['Book an appointment', 'Find a doctor'];
    } else {
      fallbackMessage = 'Choose “Confirm cancellation” or “Cancel”.';
      options = ['Confirm cancellation', 'Cancel'];
    }
  } else if (state === 'idle') {
    if (normalized.includes('cancel') && normalized.includes('appointment')) {
      state = 'cancel_reference';
      fallbackMessage = 'Please enter the appointment reference ID shown in your booking confirmation.';
    } else if (normalized.includes('book') || normalized.includes('appointment')) {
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
      const information = getHospitalInformation(message);
      if (information.topic === 'facilities') {
        fallbackMessage = `Our facilities include:\n${information.facilities.map((item) => `• ${item}`).join('\n')}`;
      } else if (information.topic === 'faqs') {
        fallbackMessage = information.faqs.map((item) => `Q: ${item.question}\nA: ${item.answer}`).join('\n\n');
      } else if (information.topic === 'reviews') {
        fallbackMessage = `${information.notice}\n\nSample illustrative text:\n${information.examples.map((item) => `• ${item}`).join('\n')}`;
      } else if (information.topic === 'emergency') {
        fallbackMessage = `${information.emergencyCare}\nEmergency phone: ${information.phone}`;
      } else if (information.topic === 'contact') {
        fallbackMessage = `Phone: ${information.phone || '+91 98765 43210'}\nEmergency: ${information.emergency || '+91 98765 43211'}\nEmail: ${information.email || 'info@averithhospital.com'}\nAddress: ${information.address || 'Agra, Uttar Pradesh, India'}`;
      } else if (information.topic === 'hours') {
        fallbackMessage = `${information.hours}\n${information.visiting}`;
      } else if (information.topic === 'insurance') {
        fallbackMessage = information.insurance;
      } else if (information.topic === 'booking') {
        fallbackMessage = information.booking;
      } else {
        fallbackMessage = 'I can help with appointments, cancellations, doctors, facilities, visiting hours, insurance, emergency contact details, FAQs, and published patient reviews.';
      }
      options = ['Book an appointment', 'Cancel appointment', 'Find a doctor'];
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
    context.name = message.slice(0, 150);
    state = 'email';
    fallbackMessage = 'What email address should receive booking details?';
  } else if (state === 'email') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(message) || message.length > 150) {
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
      context.phone = message.slice(0, 30);
      state = 'reason';
      fallbackMessage = 'Please briefly describe the reason for consultation.';
    }
  } else if (state === 'reason') {
    context.reason = message.slice(0, 1000);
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

  return { reply: fallbackMessage, options, state, context };
}

const tools = [
  {
    type: 'function',
    function: {
      name: 'get_hospital_information',
      description: 'Get approved hospital information about facilities, FAQs, reviews, contact details, hours, insurance, emergency care, or booking.',
      parameters: {
        type: 'object',
        properties: {
          topic: {
            type: 'string',
            enum: ['facilities', 'faqs', 'reviews', 'contact', 'hours', 'insurance', 'emergency', 'booking', 'overview']
          }
        },
        required: ['topic'],
        additionalProperties: false
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'search_doctors',
      description: 'Search active doctors and their departments by name or specialization.',
      parameters: {
        type: 'object',
        properties: { query: { type: 'string', description: 'Doctor name or specialization.' } },
        additionalProperties: false
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'get_available_slots',
      description: 'Get verified, currently available appointment slots for an active doctor.',
      parameters: {
        type: 'object',
        properties: {
          doctorId: { type: 'integer', minimum: 1 },
          date: { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' }
        },
        required: ['doctorId', 'date'],
        additionalProperties: false
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'set_booking_field',
      description: 'Store one validated piece of booking data in the secure conversation context.',
      parameters: {
        type: 'object',
        properties: {
          field: { type: 'string', enum: ['doctorId', 'date', 'time', 'name', 'email', 'phone', 'reason'] },
          value: { type: ['string', 'integer'] }
        },
        required: ['field', 'value'],
        additionalProperties: false
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'prepare_booking_confirmation',
      description: 'Validate the complete draft and prepare it for explicit user confirmation.',
      parameters: { type: 'object', properties: {}, additionalProperties: false }
    }
  },
  {
    type: 'function',
    function: {
      name: 'create_confirmed_appointment',
      description: 'Create the appointment only after the user explicitly confirms the draft.',
      parameters: { type: 'object', properties: {}, additionalProperties: false }
    }
  },
  {
    type: 'function',
    function: {
      name: 'lookup_appointment',
      description: 'Look up an appointment using its UUID and matching patient phone number.',
      parameters: {
        type: 'object',
        properties: { reference: { type: 'string' }, phone: { type: 'string' } },
        required: ['reference', 'phone'],
        additionalProperties: false
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'cancel_appointment',
      description: 'Cancel an appointment using its UUID and matching patient phone number.',
      parameters: {
        type: 'object',
        properties: { reference: { type: 'string' }, phone: { type: 'string' } },
        required: ['reference', 'phone'],
        additionalProperties: false
      }
    }
  }
];

export async function chatWithAgent(req, res, next) {
  const message = String(req.body.message || '').trim();
  if (!message) return res.status(400).json({ success: false, message: 'A message is required.' });
  if (message.length > 2000) return res.status(400).json({ success: false, message: 'Message is too long.' });

  try {
    const existing = await loadConversation(req.body.conversationToken);
    let sessionUuid = existing?.sessionUuid || null;
    let state = existing?.state || 'idle';
    let context = existing?.context || {};
    let history = existing?.history || [];

    if (state === 'confirm' && /\bcancel\b/i.test(message)) {
      state = 'idle';
      context = {};
      history = [...history, { role: 'user', content: message.slice(0, 2000) }, { role: 'assistant', content: 'Booking cancelled.' }];
      const conversationToken = await saveConversation(sessionUuid, state, context, history);
      return res.json({
        success: true,
        data: { reply: 'Booking cancelled. Would you like to start again?', options: ['Book an appointment', 'Find a doctor'], state, context, conversationToken }
      });
    }

    if (state === 'confirm' && /\bconfirm\b/i.test(message)) context.confirmed = true;
    if (state === 'cancel_confirm' && /\bconfirm\b/i.test(message)) context.cancelConfirmed = true;
    if (state === 'cancel_confirm' && /\bcancel\b/i.test(message) && !/\bconfirm cancellation\b/i.test(message)) {
      state = 'idle';
      context = {};
      history = [...history, { role: 'user', content: message.slice(0, 2000) }, { role: 'assistant', content: 'Cancellation cancelled.' }];
      const conversationToken = await saveConversation(sessionUuid, state, context, history);
      return res.json({
        success: true,
        data: { reply: 'Cancellation cancelled. How else can I help?', options: ['Book an appointment', 'Find a doctor'], state, context, conversationToken }
      });
    }

    const executeTool = async (name, args) => {
      if (name === 'get_hospital_information') {
        return getHospitalInformation(String(args.topic || 'overview'));
      }
      if (name === 'search_doctors') {
        const doctors = await listDoctors(String(args.query || '').trim());
        return {
          success: true,
          doctors: doctors.slice(0, 10).map((doctor) => ({
            id: doctor.id,
            name: doctor.name,
            specialization: doctor.specialization,
            department: doctor.department,
            fee: Number(doctor.consultation_fee || 0)
          }))
        };
      }
      if (name === 'get_available_slots') {
        const doctorId = Number(args.doctorId);
        const date = String(args.date || '');
        if (!Number.isInteger(doctorId) || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < new Date().toISOString().slice(0, 10)) {
          return { success: false, message: 'A valid active doctor and future date are required.' };
        }
        const slots = await getSlots(doctorId, date);
        return { success: true, slots };
      }
      if (name === 'set_booking_field') {
        const field = String(args.field || '');
        const value = String(args.value ?? '').trim();
        if (field === 'doctorId') {
          const doctorId = Number(value);
          const doctors = await listDoctors();
          const doctor = doctors.find((item) => item.id === doctorId);
          if (!doctor) return { success: false, message: 'The selected doctor is not active.' };
          context.selectedDoctor = doctor;
          delete context.date;
          delete context.time;
          delete context.availableSlots;
          delete context.confirmed;
          state = 'date';
        } else if (field === 'date') {
          if (!context.selectedDoctor) return { success: false, message: 'Select a doctor before choosing a date.' };
          const date = normalizeDate(value);
          if (date < new Date().toISOString().slice(0, 10)) return { success: false, message: 'Please choose today or a future date.' };
          context.date = date;
          context.availableSlots = await getSlots(context.selectedDoctor.id, date);
          delete context.time;
          delete context.confirmed;
          state = 'time';
        } else if (field === 'time') {
          if (!context.availableSlots?.includes(value)) return { success: false, message: 'Please choose a currently available slot.' };
          context.time = value;
          delete context.confirmed;
          state = 'name';
        } else if (field === 'name') {
          if (value.length < 2 || value.length > 150) return { success: false, message: 'Enter a patient name of 2 to 150 characters.' };
          context.name = value;
          state = 'email';
        } else if (field === 'email') {
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || value.length > 150) return { success: false, message: 'Enter a valid email address.' };
          context.email = value;
          state = 'phone';
        } else if (field === 'phone') {
          if (value.replace(/\D/g, '').length < 10 || value.length > 30) return { success: false, message: 'Enter a phone number with at least 10 digits.' };
          context.phone = value;
          state = 'reason';
        } else if (field === 'reason') {
          if (!value || value.length > 1000) return { success: false, message: 'Enter a reason of 1 to 1000 characters.' };
          context.reason = value;
          state = 'confirm';
        } else {
          return { success: false, message: 'Unsupported booking field.' };
        }
        return { success: true, state, context: {
          doctor: context.selectedDoctor || null,
          date: context.date || null,
          time: context.time || null,
          name: context.name || null,
          email: context.email || null,
          phone: context.phone || null,
          reason: context.reason || null,
          availableSlots: context.availableSlots || []
        }};
      }
      if (name === 'prepare_booking_confirmation') {
        if (!context.selectedDoctor || !context.date || !context.time || !context.name ||
            !context.email || !context.phone || !context.reason) {
          return { success: false, message: 'The booking is incomplete.' };
        }
        const slots = await getSlots(context.selectedDoctor.id, context.date);
        if (!slots.includes(context.time)) return { success: false, message: 'The selected slot is no longer available.' };
        context.confirmed = false;
        state = 'confirm';
        return {
          success: true,
          summary: {
            doctor: context.selectedDoctor.name,
            date: context.date,
            time: context.time,
            patient: context.name,
            email: context.email,
            phone: context.phone,
            reason: context.reason
          }
        };
      }
      if (name === 'create_confirmed_appointment') {
        if (state !== 'confirm' || !context.confirmed) {
          return { success: false, message: 'The user must explicitly confirm the booking draft before creation.' };
        }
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
        return { success: true, booking };
      }
      if (name === 'lookup_appointment') {
        const reference = String(args.reference || '').trim();
        const phone = String(args.phone || '').trim();
        if (!reference || !phone) return { success: false, message: 'Appointment reference and phone number are required.' };
        const [rows] = await pool.execute(
          `SELECT a.appointment_uuid, a.appointment_date, a.appointment_time, a.status,
                  d.name AS doctor_name
           FROM appointments a
           JOIN patients p ON p.id = a.patient_id
           JOIN doctors d ON d.id = a.doctor_id
           WHERE a.appointment_uuid = ? AND p.phone = ?
           LIMIT 1`,
          [reference, phone]
        );
        if (!rows[0]) return { success: false, message: 'Appointment not found for that reference and phone number.' };
        return { success: true, appointment: rows[0] };
      }
      if (name === 'cancel_appointment') {
        if (state !== 'cancel_confirm' || !context.cancelConfirmed) {
          context.cancelReference = String(args.reference || '').trim();
          context.cancelPhone = String(args.phone || '').trim();
          if (!context.cancelReference || !context.cancelPhone) {
            return { success: false, message: 'Appointment reference and phone number are required.' };
          }
          context.cancelConfirmed = false;
          state = 'cancel_confirm';
          return { success: true, requiresConfirmation: true, message: 'Please ask the user to confirm the cancellation.' };
        }
        const result = await cancelAppointment(context.cancelReference, context.cancelPhone);
        state = 'idle';
        context = {};
        return result;
      }
      return { success: false, message: 'Unknown tool.' };
    };

    const aiResult = await generateAgentTurn({
      message,
      state,
      context,
      history,
      tools,
      executeTool
    });

    let result;
    if (aiResult?.reply) {
      result = {
        reply: aiResult.reply,
        options: state === 'confirm'
          ? ['Confirm booking', 'Cancel']
          : state === 'cancel_confirm'
            ? ['Confirm cancellation', 'Cancel']
            : [],
        state,
        context
      };
    } else {
      result = await runDeterministicFallback(message, state, context);
    }

    history = [...history, { role: 'user', content: message.slice(0, 2000) }, { role: 'assistant', content: result.reply.slice(0, 4000) }];
    sessionUuid = sessionUuid || crypto.randomUUID();
    const conversationToken = await saveConversation(sessionUuid, result.state, result.context, history);

    return res.json({
      success: true,
      data: {
        reply: result.reply,
        options: result.options,
        state: result.state,
        context: result.context,
        conversationToken
      }
    });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ success: false, message: error.message });
    return next(error);
  }
}

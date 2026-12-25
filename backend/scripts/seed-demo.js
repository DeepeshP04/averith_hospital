import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { pool } from '../src/config/database.js';

const departments = [
  ['Cardiology', 'Diagnosis and treatment of heart and vascular conditions.'],
  ['Orthopedics', 'Care for bones, joints, muscles, and sports injuries.'],
  ['Pediatrics', 'Healthcare for infants, children, and adolescents.'],
  ['Neurology', 'Diagnosis and treatment of brain and nervous system disorders.']
];

const doctors = [
  ['Dr. Ananya Sharma', 'ananya.demo@averithhospital.com', 'Cardiology', 'MBBS, MD (Cardiology)', '14 years experience', 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=700&q=85', 800],
  ['Dr. Vikram Mehta', 'vikram.demo@averithhospital.com', 'Orthopedics', 'MBBS, MS (Orthopedics)', '12 years experience', 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=700&q=85', 700],
  ['Dr. Neha Verma', 'neha.demo@averithhospital.com', 'Pediatrics', 'MBBS, MD (Pediatrics)', '10 years experience', 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=700&q=85', 600],
  ['Dr. Rohit Gupta', 'rohit.demo@averithhospital.com', 'Neurology', 'MBBS, MD (Neurology)', '16 years experience', 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=700&q=85', 900]
];

const patients = [
  ['Aarav Kumar', 'aarav.demo@example.com', '+91 9000000001', 34, 'Male'],
  ['Meera Singh', 'meera.demo@example.com', '+91 9000000002', 29, 'Female'],
  ['Kabir Patel', 'kabir.demo@example.com', '+91 9000000003', 42, 'Male']
];

async function run() {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const adminPasswordHash = await bcrypt.hash('DemoAdmin123!', 12);
    await connection.execute(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ('Demo Administrator', 'admin.demo@averithhospital.com', ?, 'admin')
       ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash), active = 1`,
      [adminPasswordHash]
    );

    for (const [name, description] of departments) {
      await connection.execute(
        'INSERT INTO departments (name, description) VALUES (?, ?) ON DUPLICATE KEY UPDATE description = VALUES(description)',
        [name, description]
      );
    }

    const passwordHash = await bcrypt.hash('DemoDoctor123!', 12);
    const doctorIds = [];

    for (const [name, email, departmentName, qualification, experience, image, fee] of doctors) {
      await connection.execute(
        `INSERT INTO users (name, email, password_hash, role)
         VALUES (?, ?, ?, 'doctor')
         ON DUPLICATE KEY UPDATE name = VALUES(name), active = 1`,
        [name, email, passwordHash]
      );
      const [users] = await connection.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
      const userId = users[0].id;
      const [departmentRows] = await connection.execute('SELECT id FROM departments WHERE name = ? LIMIT 1', [departmentName]);

      await connection.execute(
        `INSERT INTO doctors
         (user_id, department_id, name, qualification, experience, specialization, consultation_fee, profile_image, bio, appointment_duration)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 30)
         ON DUPLICATE KEY UPDATE department_id = VALUES(department_id), name = VALUES(name),
         qualification = VALUES(qualification), experience = VALUES(experience),
         specialization = VALUES(specialization), consultation_fee = VALUES(consultation_fee),
         profile_image = VALUES(profile_image), active = 1`,
        [userId, departmentRows[0].id, name, qualification, experience, departmentName, fee, image,
          `Experienced ${departmentName} specialist providing patient-focused, evidence-based care.`]
      );
      const [doctorRows] = await connection.execute('SELECT id FROM doctors WHERE user_id = ? LIMIT 1', [userId]);
      const doctorId = doctorRows[0].id;
      doctorIds.push(doctorId);

      await connection.execute('DELETE FROM doctor_availability WHERE doctor_id = ?', [doctorId]);
      for (const day of [1, 2, 3, 4, 5, 6]) {
        await connection.execute(
          `INSERT INTO doctor_availability
           (doctor_id, day_of_week, start_time, end_time, break_start, break_end)
           VALUES (?, ?, '09:00:00', '17:00:00', '13:00:00', '14:00:00')`,
          [doctorId, day]
        );
      }
    }

    const patientIds = [];
    for (const [name, email, phone, age, gender] of patients) {
      await connection.execute(
        `INSERT INTO patients (name, email, phone, age, gender)
         VALUES (?, ?, ?, ?, ?)`,
        [name, email, phone, age, gender]
      ).catch(async (error) => {
        if (error.code !== 'ER_DUP_ENTRY') throw error;
        await connection.execute(
          'UPDATE patients SET name = ?, age = ?, gender = ?, active = 1 WHERE phone = ?',
          [name, age, gender, phone]
        );
      });
      const [rows] = await connection.execute('SELECT id FROM patients WHERE phone = ? LIMIT 1', [phone]);
      patientIds.push(rows[0].id);
    }

    const today = new Date();
    const dateOffset = (offset) => {
      const date = new Date(today);
      date.setDate(today.getDate() + offset);
      return date.toISOString().slice(0, 10);
    };

    const appointments = [
      ['11111111-1111-4111-8111-111111111111', patientIds[0], doctorIds[0], dateOffset(1), '10:00:00', 'confirmed', 'Routine cardiac consultation'],
      ['22222222-2222-4222-8222-222222222222', patientIds[1], doctorIds[1], dateOffset(1), '11:30:00', 'pending', 'Knee pain and mobility issue'],
      ['33333333-3333-4333-8333-333333333333', patientIds[2], doctorIds[2], dateOffset(2), '09:30:00', 'completed', 'Pediatric wellness consultation']
    ];

    for (const [uuid, patientId, doctorId, appointmentDate, appointmentTime, status, reason] of appointments) {
      await connection.execute(
        `INSERT INTO appointments
         (appointment_uuid, patient_id, doctor_id, appointment_date, appointment_time, reason_for_visit, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE patient_id = VALUES(patient_id), doctor_id = VALUES(doctor_id),
         appointment_date = VALUES(appointment_date), appointment_time = VALUES(appointment_time),
         reason_for_visit = VALUES(reason_for_visit), status = VALUES(status)`,
        [uuid, patientId, doctorId, appointmentDate, appointmentTime, reason, status]
      );
    }

    await connection.commit();
    console.log('Demo data seeded successfully.');
    console.log('Demo admin: admin.demo@averithhospital.com / DemoAdmin123!');
    console.log('Demo doctor password: DemoDoctor123!');
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

run()
  .catch((error) => {
    console.error(`Demo seed failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => pool.end());

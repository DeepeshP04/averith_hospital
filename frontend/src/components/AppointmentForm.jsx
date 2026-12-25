import { useEffect, useState } from 'react';
import { ArrowRight, CircleCheck } from 'lucide-react';
import { api } from '../api';

export default function AppointmentForm({ compact = false, initialDoctorId = '' }) {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState(initialDoctorId);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    api('/doctors')
      .then((body) => setDoctors(body.data))
      .catch((requestError) => setError(requestError.message));
  }, []);

  useEffect(() => {
    setSlots([]);
    if (!doctorId || !date) return;
    api(`/appointments/slots?doctorId=${doctorId}&date=${date}`)
      .then((body) => setSlots(body.data))
      .catch((requestError) => setError(requestError.message));
  }, [doctorId, date]);

  const submit = async (event) => {
    event.preventDefault();
    if (!event.currentTarget.checkValidity()) {
      event.currentTarget.reportValidity();
      return;
    }
    setStatus('loading');
    setError('');
    const form = event.currentTarget;
    const data = new FormData(form);
    try {
      const body = await api('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          doctor_id: Number(data.get('doctor')),
          date: data.get('date'),
          time: data.get('time'),
          name: data.get('name'),
          email: data.get('email'),
          phone: data.get('phone'),
          age: data.get('age') ? Number(data.get('age')) : null,
          gender: data.get('gender'),
          reason: data.get('message')
        })
      });
      setConfirmation(body.data);
      setStatus('success');
      form.reset();
      setDoctorId('');
      setDate('');
      setSlots([]);
    } catch (requestError) {
      setStatus('');
      setError(requestError.message);
    }
  };

  return (
    <form className={compact ? 'appointment-form compact' : 'appointment-form'} onSubmit={submit}>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="form-grid">
        <label>Patient Name<input name="name" type="text" required /></label>
        <label>Mobile Number<input name="phone" type="tel" pattern="[0-9+\-\s]{10,15}" required /></label>
        <label>Email Address<input name="email" type="email" required /></label>
        <label>Age<input name="age" type="number" min="1" max="120" /></label>
        <label>Gender<select name="gender" defaultValue=""><option value="">Select gender</option><option>Female</option><option>Male</option><option>Other</option></select></label>
        <label>Select Doctor<select name="doctor" value={doctorId} onChange={(event) => setDoctorId(event.target.value)} required>
          <option value="" disabled>Choose doctor</option>
          {doctors.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.name} — {doctor.specialization}</option>)}
        </select></label>
        <label>Preferred Date<input name="date" type="date" min={new Date().toISOString().split('T')[0]} value={date} onChange={(event) => setDate(event.target.value)} required /></label>
        <label>Available Time<select name="time" required defaultValue="" disabled={!slots.length}>
          <option value="" disabled>{slots.length ? 'Select time' : 'Choose doctor and date first'}</option>
          {slots.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
        </select></label>
        <label className="full">Reason for Consultation<textarea name="message" rows="4" required></textarea></label>
      </div>
      <button className="btn btn-primary" type="submit" disabled={status === 'loading'}>
        {status === 'loading' ? 'Booking...' : 'Book Appointment'} <ArrowRight size={17} />
      </button>
      {confirmation && (
        <div className="form-success" role="status">
          <CircleCheck size={18} />
          Appointment booked. ID: {confirmation.appointment_uuid} — Status: Pending
        </div>
      )}
    </form>
  );
}

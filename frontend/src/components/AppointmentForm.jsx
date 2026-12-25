import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import { Activity, Ambulance, ArrowRight, Award, Baby, Bone, Building2, CalendarDays, ChevronDown, ChevronRight, CircleCheck, Clock3, Cross, Dna, Ear, HeartPulse, Mail, MapPin, Menu, Microscope, Phone, ShieldCheck, Stethoscope, Syringe, TestTube2, Users, X } from 'lucide-react';
import { doctors, specialities } from '../data/siteData';

function AppointmentForm({ compact = false }) {
  const [status, setStatus] = useState('');
  const [doctor, setDoctor] = useState('');

  const submit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    setStatus('loading');

    const data = new FormData(form);
    const selectedDoctor = doctors.find((item) => item.id === data.get('doctor'));
    const message = [
      'Hello Averith Hospital,',
      '',
      'I would like to request an appointment.',
      '',
      `Patient Name: ${data.get('name')}`,
      `Mobile Number: ${data.get('phone')}`,
      `Department: ${data.get('department')}`,
      `Preferred Date: ${data.get('date')}`,
      `Preferred Time: ${data.get('time')}`,
      `Medical Concern: ${data.get('message')}`,
      selectedDoctor ? `Preferred Doctor: ${selectedDoctor.name}` : 'Preferred Doctor: Any available doctor',
      data.get('email') ? `Email: ${data.get('email')}` : ''
    ].filter(Boolean).join('\n');

    window.open(
      `https://wa.me/919876543210?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
    setStatus('success');
    form.reset();
    setDoctor('');
  };

  return (
    <form className={compact ? 'appointment-form compact' : 'appointment-form'} onSubmit={submit}>
      <div className="form-grid">
        <label>Patient Name<input name="name" type="text" placeholder="Enter full name" required /></label>
        <label>Mobile Number<input name="phone" type="tel" placeholder="+91 00000 00000" pattern="[0-9+\-\s]{10,15}" required /></label>
        <label>Email Address <small>(Optional)</small><input name="email" type="email" placeholder="name@email.com" /></label>
        <label>Select Department<select name="department" required defaultValue="" onChange={(event) => setDoctor(event.target.value ? doctors.find((item) => item.speciality === event.target.value)?.id || '' : '')}>
          <option value="" disabled>Choose department</option>
          {specialities.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
        </select></label>
        <label>Select Doctor <small>(Optional)</small><select name="doctor" value={doctor} onChange={(event) => setDoctor(event.target.value)}>
          <option value="">Any available doctor</option>
          {doctors.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label>
        <label>Preferred Date<input name="date" type="date" min={new Date().toISOString().split('T')[0]} required /></label>
        <label>Preferred Time<select name="time" required defaultValue="">
          <option value="" disabled>Select time</option><option>Morning</option><option>Afternoon</option><option>Evening</option>
        </select></label>
        <label className="full">Medical Concern<textarea name="message" rows="4" placeholder="Briefly describe symptoms or concern" required></textarea></label>
      </div>
      <button className="btn btn-primary" type="submit" disabled={status === 'loading'}>
        {status === 'loading' ? 'Opening WhatsApp...' : 'Send Appointment Request'} <ArrowRight size={17} />
      </button>
      {status === 'success' && (
        <div className="form-success" role="status">
          <CircleCheck size={18} /> Your request is ready in WhatsApp. Send it to complete your request.
        </div>
      )}
    </form>
  );
}

export default AppointmentForm;

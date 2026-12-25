import { useEffect, useRef, useState } from 'react';
import { Bot, CalendarDays, MessageCircle, Send, X } from 'lucide-react';
import { api } from '../api';

const initialMessage = {
  role: 'agent',
  text: 'Hello! I can help you find a doctor or book an appointment. What would you like to do?',
  options: ['Book an appointment', 'Find a doctor']
};

function readDate(text) {
  const normalized = text.toLowerCase().trim();
  const date = new Date();
  if (normalized.includes('tomorrow')) date.setDate(date.getDate() + 1);
  else if (normalized.includes('today')) {
    // Keep today.
  } else {
    const match = normalized.match(/\b(\d{4}-\d{2}-\d{2})\b/);
    if (match) return match[1];
    const parsed = new Date(normalized);
    if (!Number.isNaNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);
  }
  return date.toISOString().slice(0, 10);
}

export default function AppointmentAgent() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([initialMessage]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('idle');
  const [doctors, setDoctors] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [draft, setDraft] = useState({ date: '', time: '', name: '', email: '', phone: '', age: '', reason: '' });
  const messagesEnd = useRef(null);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const addMessage = (role, text, extra = {}) => {
    setMessages((current) => [...current, { role, text, ...extra }]);
  };

  const loadDoctors = async () => {
    const body = await api('/doctors');
    setDoctors(body.data);
    return body.data;
  };

  const startBooking = async () => {
    setLoading(true);
    try {
      const availableDoctors = await loadDoctors();
      const specializations = [...new Set(availableDoctors.map((doctor) => doctor.specialization).filter(Boolean))];
      setStep('department');
      addMessage(
        'agent',
        'Great. Which department or speciality do you need?',
        { options: specializations.slice(0, 6) }
      );
    } catch (error) {
      addMessage('agent', `I could not load doctors: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const findDoctors = async () => {
    setLoading(true);
    try {
      const availableDoctors = await loadDoctors();
      const lines = availableDoctors.slice(0, 6).map((doctor, index) =>
        `${index + 1}. ${doctor.name} — ${doctor.specialization || 'Specialist'}, ₹${Number(doctor.consultation_fee || 0)}`
      );
      addMessage('agent', lines.length
        ? `Available doctors:\n${lines.join('\n')}`
        : 'No doctors are currently available.');
      setStep('idle');
    } catch (error) {
      addMessage('agent', `I could not load doctors: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const loadSlots = async (doctor, date) => {
    setLoading(true);
    try {
      const body = await api(`/appointments/slots?doctorId=${doctor.id}&date=${date}`);
      setSlots(body.data);
      if (!body.data.length) {
        addMessage('agent', `No available slots for ${doctor.name} on ${date}. Please choose another date.`);
      } else {
        setDraft((current) => ({ ...current, date }));
        setStep('time');
        addMessage('agent', `Available times for ${doctor.name} on ${date}:`, {
          options: body.data.map((slot) => slot)
        });
      }
    } catch (error) {
      addMessage('agent', `I could not check availability: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleOption = (text) => {
    sendMessage(text);
  };

  const sendMessage = async (rawText) => {
    const text = (rawText ?? input).trim();
    if (!text || loading) return;
    setInput('');
    addMessage('user', text);

    const normalized = text.toLowerCase();
    if (step === 'idle') {
      if (normalized.includes('book') || normalized.includes('appointment')) {
        await startBooking();
      } else if (normalized.includes('doctor') || normalized.includes('find')) {
        await findDoctors();
      } else {
        addMessage('agent', 'I can help with “Book an appointment” or “Find a doctor”.');
      }
      return;
    }

    if (step === 'department') {
      const matches = doctors.filter((doctor) => {
        const specialization = `${doctor.specialization || ''} ${doctor.department || ''}`.toLowerCase();
        return specialization.includes(normalized) || normalized.includes(specialization);
      });
      if (!matches.length) {
        addMessage('agent', 'I did not find a doctor for that speciality. Please choose one of the department options.');
        return;
      }
      setCandidates(matches);
      if (matches.length === 1) {
        setSelectedDoctor(matches[0]);
        setStep('date');
        addMessage('agent', `I found ${matches[0].name}. What date would you prefer? You can say “tomorrow” or use YYYY-MM-DD.`);
      } else {
        setStep('doctor');
        addMessage('agent', 'Which doctor would you prefer?', {
          options: matches.slice(0, 6).map((doctor) => doctor.name)
        });
      }
      return;
    }

    if (step === 'doctor') {
      const match = candidates.find((doctor) => {
        const selectedNumber = Number(text);
        return text.toLowerCase().includes(doctor.name.toLowerCase()) ||
          (Number.isInteger(selectedNumber) && candidates[selectedNumber - 1]?.id === doctor.id);
      });
      if (!match) {
        addMessage('agent', 'Please select one of the doctor names shown.');
        return;
      }
      setSelectedDoctor(match);
      setStep('date');
      addMessage('agent', `What date would you prefer for ${match.name}? You can say “tomorrow” or use YYYY-MM-DD.`);
      return;
    }

    if (step === 'date') {
      const date = readDate(text);
      if (date < new Date().toISOString().slice(0, 10)) {
        addMessage('agent', 'Please choose today or a future date.');
        return;
      }
      await loadSlots(selectedDoctor, date);
      return;
    }

    if (step === 'time') {
      if (!slots.includes(text)) {
        addMessage('agent', 'Please choose one of the available time options.');
        return;
      }
      setDraft((current) => ({ ...current, time: text }));
      setStep('name');
      addMessage('agent', 'What is the patient’s full name?');
      return;
    }

    if (step === 'name') {
      setDraft((current) => ({ ...current, name: text }));
      setStep('email');
      addMessage('agent', 'What email address should receive booking details?');
      return;
    }

    if (step === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
        addMessage('agent', 'Please enter a valid email address.');
        return;
      }
      setDraft((current) => ({ ...current, email: text }));
      setStep('phone');
      addMessage('agent', 'What is the patient’s phone number?');
      return;
    }

    if (step === 'phone') {
      if (text.replace(/\D/g, '').length < 10) {
        addMessage('agent', 'Please enter a phone number with at least 10 digits.');
        return;
      }
      setDraft((current) => ({ ...current, phone: text }));
      setStep('reason');
      addMessage('agent', 'Please briefly describe the reason for consultation.');
      return;
    }

    if (step === 'reason') {
      setDraft((current) => ({ ...current, reason: text }));
      setStep('confirm');
      addMessage(
        'agent',
        `Please confirm:\nDoctor: ${selectedDoctor.name}\nDate: ${draft.date}\nTime: ${draft.time}\nPatient: ${draft.name}\nEmail: ${draft.email}\nPhone: ${draft.phone}\nReason: ${text}`,
        { options: ['Confirm booking', 'Cancel'] }
      );
      return;
    }

    if (step === 'confirm') {
      if (normalized.includes('cancel')) {
        setStep('idle');
        setDraft({ date: '', time: '', name: '', email: '', phone: '', age: '', reason: '' });
        addMessage('agent', 'Booking cancelled. Would you like to start again?', { options: ['Book an appointment', 'Find a doctor'] });
        return;
      }
      if (!normalized.includes('confirm')) {
        addMessage('agent', 'Choose “Confirm booking” or “Cancel”.');
        return;
      }
      setLoading(true);
      try {
        const body = await api('/appointments', {
          method: 'POST',
          body: JSON.stringify({
            doctor_id: selectedDoctor.id,
            date: draft.date,
            time: draft.time,
            name: draft.name,
            email: draft.email,
            phone: draft.phone,
            reason: draft.reason
          })
        });
        setStep('idle');
        setDraft({ date: '', time: '', name: '', email: '', phone: '', age: '', reason: '' });
        addMessage(
          'agent',
          `Booking created successfully.\nAppointment ID: ${body.data.appointment_uuid}\nStatus: Pending`,
          { options: ['Book another appointment', 'Find a doctor'] }
        );
      } catch (error) {
        addMessage('agent', `Booking failed: ${error.message}`);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <>
      {!open && (
        <button className="agent-launcher" onClick={() => setOpen(true)} aria-label="Open appointment assistant">
          <MessageCircle size={23} />
          <span>Appointment Assistant</span>
        </button>
      )}
      {open && (
        <section className="agent-panel" aria-label="Hospital appointment assistant">
          <header className="agent-header">
            <div className="agent-title">
              <span><Bot size={20} /></span>
              <div><strong>Averith Assistant</strong><small>Appointment booking</small></div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close appointment assistant"><X size={18} /></button>
          </header>
          <div className="agent-messages">
            {messages.map((message, index) => (
              <div className={`agent-message ${message.role}`} key={`${message.role}-${index}`}>
                {message.role === 'agent' && <span className="agent-avatar"><Bot size={15} /></span>}
                <div>
                  <p>{message.text}</p>
                  {message.options?.length > 0 && (
                    <div className="agent-options">
                      {message.options.map((option) => (
                        <button key={option} onClick={() => handleOption(option)} disabled={loading}>
                          {option.includes(':') ? <CalendarDays size={14} /> : null}
                          {option}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && <div className="agent-message agent"><span className="agent-avatar"><Bot size={15} /></span><div><p>Checking...</p></div></div>}
            <div ref={messagesEnd} />
          </div>
          <form className="agent-composer" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}>
            <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Type your message..." aria-label="Message" />
            <button type="submit" disabled={!input.trim() || loading} aria-label="Send message"><Send size={18} /></button>
          </form>
        </section>
      )}
    </>
  );
}

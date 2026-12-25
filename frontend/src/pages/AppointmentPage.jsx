import { useState } from 'react';
import { Bot, ClipboardList, Phone } from 'lucide-react';
import Layout from '../components/Layout';
import PageHero from '../components/PageHero';
import SectionTitle from '../components/SectionTitle';
import AppointmentForm from '../components/AppointmentForm';
import { phone } from '../data/siteData';
import { useSearchParams } from 'react-router-dom';

function AppointmentPage() {
  const [searchParams] = useSearchParams();
  const initialDoctorId = searchParams.get('doctor') || '';
  const [method, setMethod] = useState('agent');

  const openAssistant = () => {
    setMethod('agent');
    window.dispatchEvent(new Event('appointment-agent:open'));
  };

  const openManualForm = () => {
    setMethod('manual');
    window.dispatchEvent(new Event('appointment-agent:close'));
    setTimeout(() => document.querySelector('.appointment-page-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  return (
    <Layout>
      <PageHero
        eyebrow="Appointments"
        title="Schedule your appointment"
        text="Choose a secure guided booking assistant or complete the hospital form yourself."
      />
      <section className="section appointment-page">
        <div className="container">
          <div className="booking-methods" role="group" aria-label="Choose appointment booking method">
            <button
              type="button"
              className={`booking-method ${method === 'manual' ? 'active' : ''}`}
              onClick={openManualForm}
            >
              <span className="booking-method-icon"><ClipboardList /></span>
              <span>
                <strong>Book manually</strong>
                <small>Fill out the appointment form yourself</small>
              </span>
            </button>
            <button
              type="button"
              className={`booking-method ${method === 'agent' ? 'active' : ''}`}
              onClick={openAssistant}
            >
              <span className="booking-method-icon"><Bot /></span>
              <span>
                <strong>Use AI Assistant</strong>
                <small>Answer guided questions through chat</small>
              </span>
            </button>
          </div>

          {method === 'manual' ? (
            <div className="appointment-page-grid">
              <div>
                <SectionTitle
                  eyebrow="Your Care Starts Here"
                  title="Request an appointment."
                  text="Please provide accurate contact details so our team can reach you."
                />
                <div className="call-card">
                  <Phone />
                  <div>
                    <small>Appointment assistance</small>
                    <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a>
                  </div>
                </div>
              </div>
              <AppointmentForm compact initialDoctorId={initialDoctorId} />
            </div>
          ) : (
            <div className="agent-choice-card">
              <span className="agent-choice-icon"><Bot /></span>
              <div>
                <strong>AI Assistant is ready</strong>
                <p>Use the chat panel to select a doctor, date, time, and complete your booking.</p>
              </div>
              <button type="button" className="btn btn-primary" onClick={openAssistant}>
                Open Assistant
              </button>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}

export default AppointmentPage;

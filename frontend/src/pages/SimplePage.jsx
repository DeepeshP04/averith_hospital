import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import { Activity, Ambulance, ArrowRight, Award, Baby, Bone, Building2, CalendarDays, ChevronDown, ChevronRight, CircleCheck, Clock3, Cross, Dna, Ear, HeartPulse, Mail, MapPin, Menu, Microscope, Phone, ShieldCheck, Stethoscope, Syringe, TestTube2, Users, X } from 'lucide-react';
import Layout from '../components/Layout';
import SectionTitle from '../components/SectionTitle';
import PageHero from '../components/PageHero';
import { specialities } from '../data/siteData';

function SimplePage({ type }) {
  const content = {
    about: ['About Averith', 'Trusted care for every family.', 'Averith Hospital brings together experienced clinicians, modern infrastructure, and patient-first service to support preventive, acute, and ongoing healthcare needs.'],
    specialities: ['Our Specialities', 'Expert teams across key disciplines.', 'Explore specialist-led departments designed around accurate diagnosis, clear communication, and coordinated care.'],
    treatments: ['Treatments & Procedures', 'Modern treatment with a human approach.', 'Our care teams recommend evidence-based procedures only after careful assessment and shared decision-making.'],
    facilities: ['Facilities', 'Safe, modern, and thoughtfully designed.', 'Averith Hospital combines advanced clinical facilities with comfortable patient spaces and efficient support services.'],
    'patient-info': ['Patient Information', 'Everything you need for a smooth visit.', 'Find guidance on appointments, insurance, admissions, visiting hours, documents, and discharge support.'],
    'health-tips': ['Health Library', 'Practical guidance for everyday well-being.', 'Read plain-language articles focused on prevention, healthy habits, symptoms, and preparing for care.'],
    privacy: ['Privacy Policy', 'How information is handled.', 'This website is a demonstration. Placeholder policy text should be replaced with approved information by the hospital administration.'],
    terms: ['Terms & Conditions', 'Website usage information.', 'The content on this demo website is for general information and does not replace professional medical advice.']
  };
  const [eyebrow, title, text] = content[type] || content.about;

  return (
    <Layout>
      <PageHero eyebrow={eyebrow} title={title} text={text} />
      <section className="section">
        <div className="container">
          <SectionTitle eyebrow="Overview" title={title} text={text} />
          {type === 'specialities' && (
            <div className="speciality-grid">
              {specialities.map(({ icon: Icon, name, text: description }) => (
                <div className="speciality-card" key={name}>
                  <span className="speciality-icon"><Icon /></span>
                  <h3>{name}</h3>
                  <p>{description}</p>
                </div>
              ))}
            </div>
          )}
          {type === 'treatments' && (
            <div className="facility-grid">
              {['Heart Care & Cardiac Procedures', 'Joint Replacement', 'Minimally Invasive Surgery', 'Diagnostic Procedures', 'Women’s Healthcare', 'Emergency & Critical Care'].map((name) => (
                <article className="feature-card" key={name}><Syringe /><h3>{name}</h3><p>Personalized clinical evaluation and a clear, specialist-led treatment plan.</p></article>
              ))}
            </div>
          )}
          {type === 'facilities' && (
            <div className="facility-grid">
              {['Modern Operation Theatres', 'ICU & Critical Care', 'Advanced Diagnostic Laboratory', 'Digital Imaging', 'Pharmacy', 'Ambulance Services', '24/7 Emergency', 'Patient Rooms'].map((name) => (
                <article className="feature-card" key={name}><Building2 /><h3>{name}</h3><p>Designed to support safe, efficient, and comfortable care.</p></article>
              ))}
            </div>
          )}
          {(type === 'patient-info' || type === 'privacy' || type === 'terms') && (
            <div className="content-card"><h3>Important information</h3><p>{text}</p><p>For confirmed policies, timings, insurance details, and clinical information, please contact the hospital directly.</p></div>
          )}
          {type === 'health-tips' && (
            <div className="article-grid">
              <div className="article-card"><img src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=700&q=85" alt="" /><div><small>December 8, 2026</small><h3>Simple habits for a healthier heart</h3><p>Small, consistent choices can support long-term heart health.</p></div></div>
              <div className="article-card"><img src="https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=700&q=85" alt="" /><div><small>December 3, 2026</small><h3>When should you seek medical help?</h3><p>Learn to recognize symptoms that need timely evaluation.</p></div></div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}

export default SimplePage;

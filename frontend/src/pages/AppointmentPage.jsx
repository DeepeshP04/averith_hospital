import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import { Activity, Ambulance, ArrowRight, Award, Baby, Bone, Building2, CalendarDays, ChevronDown, ChevronRight, CircleCheck, Clock3, Cross, Dna, Ear, HeartPulse, Mail, MapPin, Menu, Microscope, Phone, ShieldCheck, Stethoscope, Syringe, TestTube2, Users, X } from 'lucide-react';
import Layout from '../components/Layout';
import PageHero from '../components/PageHero';
import SectionTitle from '../components/SectionTitle';
import AppointmentForm from '../components/AppointmentForm';
import { phone } from '../data/siteData';
import { useSearchParams } from 'react-router-dom';

function AppointmentPage() {
  const [searchParams] = useSearchParams();
  const initialDoctorId = searchParams.get('doctor') || '';
  return <Layout><PageHero eyebrow="Appointments" title="Book your visit." text="Choose a department, doctor, and preferred time. Our team will confirm your appointment." /><section className="section appointment-page"><div className="container"><div className="appointment-page-grid"><div><SectionTitle eyebrow="Your Care Starts Here" title="Request an appointment." text="Please provide accurate contact details so our team can reach you."/><div className="call-card"><Phone/><div><small>Appointment assistance</small><a href={`tel:${phone.replace(/\s/g,'')}`}>{phone}</a></div></div></div><AppointmentForm compact initialDoctorId={initialDoctorId} /></div></div></section></Layout>;
}

export default AppointmentPage;

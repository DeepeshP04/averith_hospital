import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import { Activity, Ambulance, ArrowRight, Award, Baby, Bone, Building2, CalendarDays, ChevronDown, ChevronRight, CircleCheck, Clock3, Cross, Dna, Ear, HeartPulse, Mail, MapPin, Menu, Microscope, Phone, ShieldCheck, Stethoscope, Syringe, TestTube2, Users, X } from 'lucide-react';
import Layout from '../components/Layout';
import { doctors } from '../data/siteData';

function DoctorProfile() {
  const { id }=useParams(); const d=doctors.find(x=>x.id===id)||doctors[0];
  return <Layout><section className="section"><div className="container profile-grid"><img src={d.image} alt={d.name}/><div><span className="doctor-speciality">{d.speciality}</span><h1>{d.name}</h1><h3>{d.qualification}</h3><p>{d.experience}</p><div className="timing"><Clock3 size={16}/>{d.timing}</div><p>Dr. {d.name.replace('Dr. ','')} provides evidence-based, patient-focused care with an emphasis on clear diagnosis and shared treatment decisions.</p><Link className="btn btn-primary" to="/appointment">Book Appointment <CalendarDays size={17}/></Link></div></div></section></Layout>;
}

export default DoctorProfile;

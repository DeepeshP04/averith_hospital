import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import { Activity, Ambulance, ArrowRight, Award, Baby, Bone, Building2, CalendarDays, ChevronDown, ChevronRight, CircleCheck, Clock3, Cross, Dna, Ear, HeartPulse, Mail, MapPin, Menu, Microscope, Phone, ShieldCheck, Stethoscope, Syringe, TestTube2, Users, X } from 'lucide-react';
import Layout from '../components/Layout';
import PageHero from '../components/PageHero';
import { doctors } from '../data/siteData';

function DoctorsPage() {
  const [filter,setFilter] = useState('All');
  const filters=['All',...new Set(doctors.map(d => d.speciality))];
  const shown=filter==='All'?doctors:doctors.filter(d=>d.speciality===filter);
  return <Layout><PageHero eyebrow="Our Doctors" title="Meet our medical team." text="Experienced specialists committed to clear communication and compassionate care." /><section className="section"><div className="container"><div className="filter-row">{filters.map(f=><button className={filter===f?'active':''} onClick={()=>setFilter(f)} key={f}>{f}</button>)}</div><div className="doctor-grid">{shown.map(d=><article className="doctor-card" key={d.id}><Link to={`/doctors/${d.id}`}><img src={d.image} alt={`${d.name}, ${d.speciality}`} /></Link><div className="doctor-info"><span className="doctor-speciality">{d.speciality}</span><h3>{d.name}</h3><p>{d.qualification}</p><small>{d.experience}</small><div className="timing"><Clock3 size={15}/>{d.timing}</div><div className="doctor-actions"><Link to={`/doctors/${d.id}`}>View Profile</Link><Link className="btn btn-small" to="/appointment">Book Now</Link></div></div></article>)}</div></div></section></Layout>;
}

export default DoctorsPage;

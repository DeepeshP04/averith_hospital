import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import { Activity, Ambulance, ArrowRight, Award, Baby, Bone, Building2, CalendarDays, ChevronDown, ChevronRight, CircleCheck, Clock3, Cross, Dna, Ear, HeartPulse, Mail, MapPin, Menu, Microscope, Phone, ShieldCheck, Stethoscope, Syringe, TestTube2, Users, X } from 'lucide-react';
import { phone, emergency, email } from '../data/siteData';

function Header() {
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {
    setOpen(false);
    setMoreOpen(false);
  }, [location.pathname, location.hash]);

  const primaryNav = [
    ['Home', '/'],
    ['Specialities', '/specialities'],
    ['Doctors', '/doctors'],
    ['About Us', '/about'],
    ['Facilities', '/facilities'],
    ['Contact Us', '/contact']
  ];
  const moreNav = [
    ['Treatments', '/treatments'],
    ['Patient Information', '/patient-info']
  ];

  return (
    <>
      <div className="topbar">
        <div className="container topbar-inner">
          <div className="topbar-left">
            <a href={`tel:${phone.replace(/\s/g, '')}`}><Phone size={14} /> {phone}</a>
            <a className="emergency-link" href={`tel:${emergency.replace(/\s/g, '')}`}><Ambulance size={15} /> Emergency: {emergency}</a>
            <span className="desktop-only"><Clock3 size={14} /> Mon–Sat: 9 AM–8 PM</span>
            <span className="desktop-only"><MapPin size={14} /> Agra, Uttar Pradesh</span>
          </div>
          <a className="top-email desktop-only" href={`mailto:${email}`}><Mail size={14} /> {email}</a>
        </div>
      </div>
      <header className="navbar">
        <div className="container nav-inner">
          <Link className="brand" to="/" aria-label="Averith Hospital homepage">
            <span className="brand-mark"><Cross size={30} strokeWidth={2.5} /></span>
            <span><strong>Averith</strong><small>MULTI-SPECIALITY HOSPITAL</small></span>
          </Link>
          <nav className={open ? 'nav-links open' : 'nav-links'} aria-label="Primary navigation">
            {primaryNav.map(([label, path]) => (
              <NavLink key={path} to={path} className={({ isActive }) => isActive ? 'active' : ''}>{label}</NavLink>
            ))}
            <div className={`nav-more ${moreOpen ? 'open' : ''}`}>
              <button type="button" onClick={() => setMoreOpen((current) => !current)} aria-expanded={moreOpen}>
                More <ChevronDown size={15} />
              </button>
              <div className="nav-more-menu">
                {moreNav.map(([label, path]) => (
                  <NavLink key={path} to={path} className={({ isActive }) => isActive ? 'active' : ''}>{label}</NavLink>
                ))}
              </div>
            </div>
            <Link className="btn btn-primary mobile-book" to="/appointment" onClick={() => setOpen(false)}>Book an Appointment</Link>
          </nav>
          <Link className="btn btn-primary nav-book" to="/appointment">Book an Appointment</Link>
          <button className="menu-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
    </>
  );
}

export default Header;

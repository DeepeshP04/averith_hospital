import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import { Activity, Ambulance, ArrowRight, Award, Baby, Bone, Building2, CalendarDays, ChevronDown, ChevronRight, CircleCheck, Clock3, Cross, Dna, Ear, HeartPulse, Mail, MapPin, Menu, Microscope, Phone, ShieldCheck, Stethoscope, Syringe, TestTube2, Users, X } from 'lucide-react';
import { phone, emergency, email } from '../data/siteData';

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link className="brand brand-light" to="/">
            <span className="brand-mark"><Cross size={30} /></span>
            <span><strong>Averith</strong><small>MULTI-SPECIALITY HOSPITAL</small></span>
          </Link>
          <p>Compassionate, comprehensive healthcare supported by experienced specialists and modern medical technology.</p>
          <small className="placeholder-note">Hospital information shown is placeholder content.</small>
        </div>
        <div>
          <h3>Quick Links</h3>
          <Link to="/about">About Us</Link><Link to="/doctors">Our Doctors</Link>
          <Link to="/appointment">Book Appointment</Link><Link to="/patient-info">Patient Information</Link><Link to="/contact">Contact Us</Link>
        </div>
        <div>
          <h3>Specialities</h3>
          <Link to="/specialities">Cardiology</Link><Link to="/specialities">Orthopedics</Link>
          <Link to="/specialities">Neurology</Link><Link to="/specialities">Pediatrics</Link><Link to="/specialities">Emergency Care</Link>
        </div>
        <div>
          <h3>Contact</h3>
          <p><MapPin size={16} /> Agra, Uttar Pradesh, India</p>
          <p><Phone size={16} /> <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a></p>
          <p><Mail size={16} /> <a href={`mailto:${email}`}>{email}</a></p>
          <p><Ambulance size={16} /> Emergency: {emergency}</p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Averith Hospital. All rights reserved.</span>
        <div className="socials"><a href="#" aria-label="Facebook">F</a><a href="#" aria-label="Instagram">I</a><a href="#" aria-label="LinkedIn">in</a><a href="#" aria-label="YouTube">YT</a></div>
        <div><Link to="/privacy">Privacy Policy</Link><Link to="/terms">Terms & Conditions</Link></div>
      </div>
    </footer>
  );
}

export default Footer;

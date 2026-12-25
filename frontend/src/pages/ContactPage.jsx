import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import { Activity, Ambulance, ArrowRight, Award, Baby, Bone, Building2, CalendarDays, ChevronDown, ChevronRight, CircleCheck, Clock3, Cross, Dna, Ear, HeartPulse, Mail, MapPin, Menu, Microscope, Phone, ShieldCheck, Stethoscope, Syringe, TestTube2, Users, X } from 'lucide-react';
import Layout from '../components/Layout';
import PageHero from '../components/PageHero';
import SectionTitle from '../components/SectionTitle';
import { phone, emergency, email } from '../data/siteData';

function ContactPage() {
  const [status,setStatus]=useState('');
  const submit=e=>{e.preventDefault();if(!e.currentTarget.checkValidity()){e.currentTarget.reportValidity();return;}setStatus('loading');setTimeout(()=>{setStatus('success');e.currentTarget.reset();},700)};
  return <Layout><PageHero eyebrow="Contact Us" title="Talk to our team." text="Reach us for appointments, services, visiting information, or general enquiries." /><section className="section"><div className="container contact-page-grid"><div className="contact-details"><SectionTitle eyebrow="Get in touch" title="We’re ready to help."/><div className="contact-line"><MapPin/><div><strong>Address</strong><span>Agra, Uttar Pradesh, India</span></div></div><div className="contact-line"><Phone/><div><strong>Phone</strong><a href={`tel:${phone.replace(/\s/g,'')}`}>{phone}</a></div></div><div className="contact-line"><Ambulance/><div><strong>Emergency</strong><a href={`tel:${emergency.replace(/\s/g,'')}`}>{emergency}</a></div></div><div className="contact-line"><Mail/><div><strong>Email</strong><a href={`mailto:${email}`}>{email}</a></div></div></div><form className="contact-form" onSubmit={submit}><h3>Send us a message</h3><div className="form-grid"><label>Name<input required name="name" /></label><label>Email<input required type="email" name="email" /></label><label>Phone<input required type="tel" name="phone" /></label><label>Subject<input required name="subject" /></label><label className="full">Message<textarea required rows="5" name="message" /></label></div><button className="btn btn-primary" disabled={status==='loading'}>{status==='loading'? 'Sending...':'Send Message'}</button>{status==='success'&&<div className="form-success"><CircleCheck size={18}/>Message received. <small>(Frontend demo)</small></div>}</form></div></section></Layout>;
}

export default ContactPage;

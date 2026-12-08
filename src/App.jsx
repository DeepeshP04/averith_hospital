import { useEffect, useState } from 'react';
import { Routes, Route, Link, NavLink, useLocation, useParams } from 'react-router-dom';
import {
  Activity, Ambulance, ArrowRight, Award, Baby, BedDouble, Bone, Building2,
  CalendarDays, ChevronDown, ChevronRight, CircleCheck, Clock3, Cross,
  Dna, Ear, HeartPulse, Languages, Mail,
  MapPin, Menu, Microscope, Phone, ShieldCheck, Stethoscope, Syringe,
  TestTube2, Toilet, UserRound, Users, X
} from 'lucide-react';

const phone = '+91 98765 43210';
const emergency = '+91 98765 43211';
const email = 'info@averithhospital.com';

const specialities = [
  { icon: HeartPulse, name: 'Cardiology', text: 'Advanced diagnosis and compassionate care for heart conditions.' },
  { icon: Bone, name: 'Orthopedics', text: 'Expert care for joints, bones, sports injuries, and mobility.' },
  { icon: Activity, name: 'Neurology', text: 'Specialist evaluation and treatment for brain and nerve disorders.' },
  { icon: Baby, name: 'Pediatrics', text: 'Gentle, family-centered healthcare for infants and children.' },
  { icon: Users, name: 'Gynecology', text: 'Complete women’s health care across every stage of life.' },
  { icon: Stethoscope, name: 'General Medicine', text: 'Comprehensive primary care and long-term health management.' },
  { icon: ShieldCheck, name: 'Dermatology', text: 'Medical and preventive care for skin, hair, and nails.' },
  { icon: Ear, name: 'ENT', text: 'Focused treatment for ear, nose, throat, and sinus conditions.' },
  { icon: Microscope, name: 'Gastroenterology', text: 'Advanced digestive and liver care using modern techniques.' },
  { icon: Dna, name: 'Urology', text: 'Specialized diagnosis and care for urinary tract conditions.' },
  { icon: Ambulance, name: 'Emergency Medicine', text: 'Rapid assessment and 24/7 response for urgent medical needs.' },
  { icon: Cross, name: 'Dental Care', text: 'Preventive, restorative, and surgical dental services.' }
];

const doctors = [
  { id: 'ananya-sharma', name: 'Dr. Ananya Sharma', qualification: 'MBBS, MD (Cardiology)', speciality: 'Cardiology', experience: '14 years experience', timing: 'Mon–Sat · 10 AM–1 PM', image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=700&q=85' },
  { id: 'vikram-mehta', name: 'Dr. Vikram Mehta', qualification: 'MBBS, MS (Orthopedics)', speciality: 'Orthopedics', experience: '12 years experience', timing: 'Tue–Sun · 2 PM–6 PM', image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=700&q=85' },
  { id: 'neha-verma', name: 'Dr. Neha Verma', qualification: 'MBBS, MD (Pediatrics)', speciality: 'Pediatrics', experience: '10 years experience', timing: 'Mon–Sat · 9 AM–12 PM', image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=700&q=85' },
  { id: 'rohit-gupta', name: 'Dr. Rohit Gupta', qualification: 'MBBS, MD (Neurology)', speciality: 'Neurology', experience: '16 years experience', timing: 'Mon–Fri · 3 PM–7 PM', image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=700&q=85' }
];

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 50);
    } else window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}

function Header() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  const nav = [
    ['Home', '/'], ['About Us', '/about'], ['Specialities', '/specialities'],
    ['Doctors', '/doctors'], ['Facilities', '/facilities'], ['Treatments', '/treatments'],
    ['Patient Information', '/patient-info'], ['Contact Us', '/contact']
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
            {nav.map(([label, path]) => (
              <NavLink key={path} to={path} className={({ isActive }) => isActive ? 'active' : ''}>{label}</NavLink>
            ))}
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

function Layout({ children }) {
  return <><ScrollManager /><Header /><main>{children}</main><Footer /><BackToTop /></>;
}

function SectionTitle({ eyebrow, title, text, center = false }) {
  return <div className={`section-title ${center ? 'center' : ''}`}><span>{eyebrow}</span><h2>{title}</h2>{text && <p>{text}</p>}</div>;
}

function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return <button className={`back-to-top ${visible ? 'show' : ''}`} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top">↑</button>;
}

function AppointmentForm({ compact = false }) {
  const [status, setStatus] = useState('');
  const [doctor, setDoctor] = useState('');
  const submit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) { form.reportValidity(); return; }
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

    const whatsappUrl = `https://wa.me/919876543210?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    setStatus('success');
    form.reset();
    setDoctor('');
  };
  return (
    <form className={compact ? 'appointment-form compact' : 'appointment-form'} onSubmit={submit}>
      <div className="form-grid">
        <label>Patient Name<input name="name" type="text" placeholder="Enter full name" required /></label>
        <label>Mobile Number<input name="phone" type="tel" placeholder="+91 00000 00000" pattern="[0-9+\\-\\s]{10,15}" required /></label>
        <label>Email Address <small>(Optional)</small><input name="email" type="email" placeholder="name@email.com" /></label>
        <label>Select Department<select name="department" required defaultValue="" onChange={(e) => setDoctor(e.target.value ? doctors.find(d => d.speciality === e.target.value)?.id || '' : '')}>
          <option value="" disabled>Choose department</option>{specialities.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
        </select></label>
        <label>Select Doctor <small>(Optional)</small><select name="doctor" value={doctor} onChange={e => setDoctor(e.target.value)}>
          <option value="">Any available doctor</option>{doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select></label>
        <label>Preferred Date<input name="date" type="date" min={new Date().toISOString().split('T')[0]} required /></label>
        <label>Preferred Time<select name="time" required defaultValue=""><option value="" disabled>Select time</option><option>Morning</option><option>Afternoon</option><option>Evening</option></select></label>
        <label className="full">Medical Concern<textarea name="message" rows="4" placeholder="Briefly describe symptoms or concern" required></textarea></label>
      </div>
      <button className="btn btn-primary" type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Opening WhatsApp...' : 'Send Appointment Request'} <ArrowRight size={17} /></button>
      {status === 'success' && <div className="form-success" role="status"><CircleCheck size={18} /> Your request is ready in WhatsApp. Send it to complete your request.</div>}
    </form>
  );
}

function Home() {
  const [faq, setFaq] = useState(0);
  const faqs = [
    ['How can I book an appointment?', 'Use the appointment form, call our reception, or visit the hospital. Our team will confirm the most suitable date and doctor.'],
    ['What are the hospital’s visiting hours?', 'General visiting hours may vary by department. Please call reception for the latest ICU and ward guidelines.'],
    ['Do you accept health insurance?', 'Insurance acceptance depends on the policy and insurer. Our billing team can assist with coverage and documentation.'],
    ['How can I consult a specific doctor?', 'Select the doctor in the appointment form or call the relevant department. Consultations are subject to availability.'],
    ['Is emergency care available?', 'Emergency support is available 24/7. Contact the emergency helpline shown on this website for urgent assistance.'],
    ['Where is the hospital located?', 'Averith Hospital is located in Agra, Uttar Pradesh, India. Contact us for directions and landmark details.']
  ];
  return (
    <Layout>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="hero-kicker"><span></span> Trusted healthcare in Agra</span>
            <h1>Your Health,<br /><em>Our Priority.</em></h1>
            <p>Experience compassionate, specialist-led care supported by modern technology and a team committed to every patient.</p>
            <div className="hero-actions">
              <Link className="btn btn-primary" to="/appointment">Book an Appointment <CalendarDays size={17} /></Link>
              <Link className="btn btn-secondary" to="/specialities">Explore Our Specialities</Link>
            </div>
            <div className="trust-row">
              <div><strong>25+</strong><span>Experienced Doctors</span></div>
              <div><strong>12+</strong><span>Medical Departments</span></div>
              <div><strong>24/7</strong><span>Emergency Support</span></div>
            </div>
          </div>
          <div className="hero-visual">
            <img src="https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=1100&q=88" alt="Modern Averith Hospital interior" />
            <div className="hero-badge"><ShieldCheck size={23} /><div><strong>Quality Care</strong><span>Patient-first approach</span></div></div>
          </div>
        </div>
      </section>

      <section className="section about" id="about">
        <div className="container about-grid">
          <div className="about-image">
            <img src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=900&q=85" alt="Bright and modern hospital patient care area" />
            <div className="experience-card"><strong>15+</strong><span>Years of trusted care</span></div>
          </div>
          <div className="about-copy">
            <SectionTitle eyebrow="About Averith" title="Care that puts people at the center." text="Averith Hospital brings together clinical expertise, advanced facilities, and a compassionate team to support better health outcomes for families across Agra." />
            <div className="mission-grid">
              <div><HeartPulse /><h3>Our Mission</h3><p>To deliver accessible, safe, and evidence-based healthcare with dignity and empathy.</p></div>
              <div><Award /><h3>Our Vision</h3><p>To be a trusted healthcare destination recognized for excellence and community well-being.</p></div>
            </div>
            <Link className="text-link" to="/about">Learn more about Averith <ArrowRight size={16} /></Link>
            <div className="stats-grid">
              <div><strong>25+</strong><span>Doctors</span></div><div><strong>12</strong><span>Departments</span></div>
              <div><strong>100+</strong><span>Hospital Beds</span></div><div><strong>50K+</strong><span>Patients Served</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="section specialties" id="specialities">
        <div className="container">
          <SectionTitle eyebrow="Our Specialities" title="Comprehensive care, under one roof." text="From preventive screening to advanced treatment, our multidisciplinary teams work together for you." center />
          <div className="speciality-grid">
            {specialities.map(({ icon: Icon, name, text }) => <Link className="speciality-card" to="/specialities" key={name}><span className="speciality-icon"><Icon /></span><h3>{name}</h3><p>{text}</p><span className="learn">Learn More <ArrowRight size={15} /></span></Link>)}
          </div>
        </div>
      </section>

      <section className="section doctors-section" id="doctors">
        <div className="container">
          <div className="section-heading-row"><SectionTitle eyebrow="Our Medical Team" title="Meet our experienced specialists." /><Link className="text-link" to="/doctors">See All Doctors <ArrowRight size={16} /></Link></div>
          <div className="doctor-grid">
            {doctors.map(d => <article className="doctor-card" key={d.id}>
              <Link to={`/doctors/${d.id}`}><img src={d.image} alt={`${d.name}, ${d.speciality} specialist`} /></Link>
              <div className="doctor-info"><span className="doctor-speciality">{d.speciality}</span><h3>{d.name}</h3><p>{d.qualification}</p><small>{d.experience}</small><div className="timing"><Clock3 size={15} /> {d.timing}</div><div className="doctor-actions"><Link to={`/doctors/${d.id}`}>View Profile</Link><Link className="btn btn-small" to="/appointment">Book Now</Link></div></div>
            </article>)}
          </div>
        </div>
      </section>

      <section className="section treatments" id="treatments">
        <div className="container treatments-grid">
          <div className="treatment-copy"><SectionTitle eyebrow="Treatments & Procedures" title="Expert treatment for every stage of care." text="Our teams combine clinical experience with modern technology to create safer, more personalized treatment plans." /><Link className="btn btn-primary" to="/treatments">View All Treatments <ArrowRight size={17} /></Link></div>
          <div className="treatment-list">
            {[['Heart Care & Cardiac Procedures', HeartPulse], ['Joint Replacement', Bone], ['Minimally Invasive Surgery', Dna], ['Diagnostic Procedures', TestTube2], ['Women’s Healthcare', Users], ['Emergency & Critical Care', Ambulance]].map(([name, Icon]) => <div className="treatment-item" key={name}><Icon /><span>{name}</span><ChevronRight /></div>)}
          </div>
        </div>
      </section>

      <section className="section facilities" id="facilities">
        <div className="container">
          <SectionTitle eyebrow="Facilities & Infrastructure" title="Designed for comfort, safety, and excellent outcomes." center />
          <div className="facility-grid">
            {[['Modern Operation Theatres', 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=700&q=85', 'Advanced surgical suites'], ['ICU & Critical Care', 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=700&q=85', 'Continuous monitoring'], ['Advanced Diagnostics', 'https://images.unsplash.com/photo-1579165466991-467135ad3110?auto=format&fit=crop&w=700&q=85', 'Accurate and timely results']].map(([title, image, text]) =>
              <article className="facility-card" key={title}><img src={image} alt={title} /><div><h3>{title}</h3><p>{text}</p></div></article>)}
          </div>
        </div>
      </section>

      <section className="section why-us">
        <div className="container"><SectionTitle eyebrow="Why Choose Averith" title="Healthcare you can trust." center />
          <div className="why-grid">{[
            [Stethoscope,'Experienced Professionals','Highly qualified specialists work collaboratively.'],[Microscope,'Advanced Technology','Modern diagnostics and treatment systems.'],[ShieldCheck,'Patient-Centric Care','Clear communication and respectful support.'],[Building2,'Modern Infrastructure','Purpose-built spaces for comfort and safety.'],[HeartPulse,'Comprehensive Services','Specialist care across major disciplines.'],[Ambulance,'Emergency Support','Rapid response and 24/7 emergency assistance.']
          ].map(([Icon,title,text]) => <div className="why-card" key={title}><Icon /><h3>{title}</h3><p>{text}</p></div>)}</div>
        </div>
      </section>

      <section className="appointment-section" id="appointment">
        <div className="container appointment-grid">
          <div className="appointment-copy"><span>Book an Appointment</span><h2>Take the first step toward better health.</h2><p>Share your preferred department and schedule. Our team will help confirm your visit.</p><div className="appointment-contact"><Phone /><div><small>Prefer to call?</small><a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a></div></div></div>
          <AppointmentForm />
        </div>
      </section>

      <section className="section testimonials">
        <div className="container"><SectionTitle eyebrow="Patient Experiences" title="Words that inspire us." text="Illustrative testimonial content; replace with real patient feedback and proper consent." center />
          <div className="testimonial-grid">{[
            ['A.', 'The doctors listened carefully and explained every step of the treatment. The team made a difficult time feel manageable.','5'],
            ['R.', 'Clean facilities, supportive staff, and excellent coordination between the specialists. A reassuring experience overall.','5'],
            ['S.', 'The emergency team responded quickly and kept my family informed throughout. We felt cared for from arrival onward.','5']
          ].map(([name,text,rating]) => <article className="testimonial-card" key={name}><div className="stars">★★★★★</div><p>“{text}”</p><div className="patient"><span>{name}</span><div><strong>Patient</strong><small>{rating}.0 rating · Illustrative</small></div></div></article>)}</div>
        </div>
      </section>

      <section className="section articles">
        <div className="container"><div className="section-heading-row"><SectionTitle eyebrow="Health Library" title="Useful health insights." /><Link className="text-link" to="/health-tips">View all articles <ArrowRight size={16} /></Link></div>
          <div className="article-grid">{[
            ['https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=700&q=85','Simple habits for a healthier heart','Small, consistent lifestyle choices can significantly support heart health.','December 8, 2026'],
            ['https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=700&q=85','When should you seek medical help?','Know the warning signs that require timely professional evaluation.','December 3, 2026'],
            ['https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=700&q=85','Preparing for your first specialist visit','Make the most of your appointment by bringing the right information.','November 28, 2026']
          ].map(([image,title,text,date]) => <article className="article-card" key={title}><img src={image} alt="" /><div><small>{date}</small><h3>{title}</h3><p>{text}</p><Link to="/health-tips">Read More <ArrowRight size={15} /></Link></div></article>)}</div>
        </div>
      </section>

      <section className="emergency-banner">
        <div className="container emergency-inner"><div className="emergency-icon"><Ambulance /></div><div><span>Need urgent medical care?</span><h2>24/7 Emergency Support</h2></div><a className="btn btn-white" href={`tel:${emergency.replace(/\s/g, '')}`}><Phone size={17} /> Call Now: {emergency}</a></div>
      </section>

      <section className="section faq-section">
        <div className="container faq-grid"><SectionTitle eyebrow="Frequently Asked Questions" title="Have a question?" text="Find quick answers to commonly asked questions." />
          <div className="accordion">{faqs.map(([question,answer],i) => <div className={`faq-item ${faq === i ? 'open' : ''}`} key={question}><button onClick={() => setFaq(faq === i ? -1 : i)} aria-expanded={faq === i}><span>{question}</span><ChevronDown /></button>{faq === i && <p>{answer}</p>}</div>)}</div>
        </div>
      </section>

      <section className="section contact-preview" id="contact">
        <div className="container contact-grid">
          <div className="contact-details"><SectionTitle eyebrow="Contact Us" title="We’re here to help." /><div className="contact-line"><MapPin /><div><strong>Hospital Address</strong><span>Agra, Uttar Pradesh, India</span></div></div><div className="contact-line"><Phone /><div><strong>Phone</strong><a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a></div></div><div className="contact-line"><Mail /><div><strong>Email</strong><a href={`mailto:${email}`}>{email}</a></div></div><div className="contact-line"><Clock3 /><div><strong>Opening Hours</strong><span>Mon–Sat: 9 AM–8 PM</span></div></div><a className="btn btn-primary" href="https://maps.google.com/?q=Agra,Uttar+Pradesh" target="_blank" rel="noreferrer">Get Directions <MapPin size={17} /></a></div>
          <div className="map-placeholder"><div><MapPin /><strong>Averith Hospital</strong><span>Agra, Uttar Pradesh</span><small>Google Maps embed placeholder</small></div></div>
        </div>
      </section>
    </Layout>
  );
}

function PageHero({ eyebrow, title, text, image }) {
  return <section className="page-hero"><div className="container page-hero-grid"><div><span>{eyebrow}</span><h1>{title}</h1><p>{text}</p></div>{image && <img src={image} alt="" />}</div></section>;
}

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
  const [eyebrow,title,text] = content[type] || content.about;
  return <Layout><PageHero eyebrow={eyebrow} title={title} text={text} /><section className="section"><div className="container"><SectionTitle eyebrow="Overview" title={title} text={text} />
    {type === 'specialities' && <div className="speciality-grid">{specialities.map(({icon:Icon,name,text}) => <div className="speciality-card" key={name}><span className="speciality-icon"><Icon /></span><h3>{name}</h3><p>{text}</p></div>)}</div>}
    {type === 'treatments' && <div className="facility-grid">{['Heart Care & Cardiac Procedures','Joint Replacement','Minimally Invasive Surgery','Diagnostic Procedures','Women’s Healthcare','Emergency & Critical Care'].map((name,i) => <article className="feature-card" key={name}><Syringe /><h3>{name}</h3><p>Personalized clinical evaluation and a clear, specialist-led treatment plan.</p></article>)}</div>}
    {type === 'facilities' && <div className="facility-grid">{['Modern Operation Theatres','ICU & Critical Care','Advanced Diagnostic Laboratory','Digital Imaging','Pharmacy','Ambulance Services','24/7 Emergency','Patient Rooms'].map((name,i) => <article className="feature-card" key={name}><Building2 /><h3>{name}</h3><p>Designed to support safe, efficient, and comfortable care.</p></article>)}</div>}
    {(type === 'patient-info' || type === 'privacy' || type === 'terms') && <div className="content-card"><h3>Important information</h3><p>{text}</p><p>For confirmed policies, timings, insurance details, and clinical information, please contact the hospital directly.</p></div>}
    {type === 'health-tips' && <div className="article-grid"><div className="article-card"><img src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=700&q=85" alt="" /><div><small>December 8, 2026</small><h3>Simple habits for a healthier heart</h3><p>Small, consistent choices can support long-term heart health.</p></div></div><div className="article-card"><img src="https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=700&q=85" alt="" /><div><small>December 3, 2026</small><h3>When should you seek medical help?</h3><p>Learn to recognize symptoms that need timely evaluation.</p></div></div></div>}
  </div></section></Layout>;
}

function DoctorsPage() {
  const [filter,setFilter] = useState('All');
  const filters=['All',...new Set(doctors.map(d => d.speciality))];
  const shown=filter==='All'?doctors:doctors.filter(d=>d.speciality===filter);
  return <Layout><PageHero eyebrow="Our Doctors" title="Meet our medical team." text="Experienced specialists committed to clear communication and compassionate care." /><section className="section"><div className="container"><div className="filter-row">{filters.map(f=><button className={filter===f?'active':''} onClick={()=>setFilter(f)} key={f}>{f}</button>)}</div><div className="doctor-grid">{shown.map(d=><article className="doctor-card" key={d.id}><Link to={`/doctors/${d.id}`}><img src={d.image} alt={`${d.name}, ${d.speciality}`} /></Link><div className="doctor-info"><span className="doctor-speciality">{d.speciality}</span><h3>{d.name}</h3><p>{d.qualification}</p><small>{d.experience}</small><div className="timing"><Clock3 size={15}/>{d.timing}</div><div className="doctor-actions"><Link to={`/doctors/${d.id}`}>View Profile</Link><Link className="btn btn-small" to="/appointment">Book Now</Link></div></div></article>)}</div></div></section></Layout>;
}

function DoctorProfile() {
  const { id }=useParams(); const d=doctors.find(x=>x.id===id)||doctors[0];
  return <Layout><section className="section"><div className="container profile-grid"><img src={d.image} alt={d.name}/><div><span className="doctor-speciality">{d.speciality}</span><h1>{d.name}</h1><h3>{d.qualification}</h3><p>{d.experience}</p><div className="timing"><Clock3 size={16}/>{d.timing}</div><p>Dr. {d.name.replace('Dr. ','')} provides evidence-based, patient-focused care with an emphasis on clear diagnosis and shared treatment decisions.</p><Link className="btn btn-primary" to="/appointment">Book Appointment <CalendarDays size={17}/></Link></div></div></section></Layout>;
}

function AppointmentPage() {
  return <Layout><PageHero eyebrow="Appointments" title="Book your visit." text="Choose a department, doctor, and preferred time. Our team will confirm your appointment." /><section className="section appointment-page"><div className="container"><div className="appointment-page-grid"><div><SectionTitle eyebrow="Your Care Starts Here" title="Request an appointment." text="Please provide accurate contact details so our team can reach you."/><div className="call-card"><Phone/><div><small>Appointment assistance</small><a href={`tel:${phone.replace(/\s/g,'')}`}>{phone}</a></div></div></div><AppointmentForm compact /></div></div></section></Layout>;
}

function ContactPage() {
  const [status,setStatus]=useState('');
  const submit=e=>{e.preventDefault();if(!e.currentTarget.checkValidity()){e.currentTarget.reportValidity();return;}setStatus('loading');setTimeout(()=>{setStatus('success');e.currentTarget.reset();},700)};
  return <Layout><PageHero eyebrow="Contact Us" title="Talk to our team." text="Reach us for appointments, services, visiting information, or general enquiries." /><section className="section"><div className="container contact-page-grid"><div className="contact-details"><SectionTitle eyebrow="Get in touch" title="We’re ready to help."/><div className="contact-line"><MapPin/><div><strong>Address</strong><span>Agra, Uttar Pradesh, India</span></div></div><div className="contact-line"><Phone/><div><strong>Phone</strong><a href={`tel:${phone.replace(/\s/g,'')}`}>{phone}</a></div></div><div className="contact-line"><Ambulance/><div><strong>Emergency</strong><a href={`tel:${emergency.replace(/\s/g,'')}`}>{emergency}</a></div></div><div className="contact-line"><Mail/><div><strong>Email</strong><a href={`mailto:${email}`}>{email}</a></div></div></div><form className="contact-form" onSubmit={submit}><h3>Send us a message</h3><div className="form-grid"><label>Name<input required name="name" /></label><label>Email<input required type="email" name="email" /></label><label>Phone<input required type="tel" name="phone" /></label><label>Subject<input required name="subject" /></label><label className="full">Message<textarea required rows="5" name="message" /></label></div><button className="btn btn-primary" disabled={status==='loading'}>{status==='loading'? 'Sending...':'Send Message'}</button>{status==='success'&&<div className="form-success"><CircleCheck size={18}/>Message received. <small>(Frontend demo)</small></div>}</form></div></section></Layout>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<SimplePage type="about" />} />
      <Route path="/specialities" element={<SimplePage type="specialities" />} />
      <Route path="/doctors" element={<DoctorsPage />} />
      <Route path="/doctors/:id" element={<DoctorProfile />} />
      <Route path="/treatments" element={<SimplePage type="treatments" />} />
      <Route path="/facilities" element={<SimplePage type="facilities" />} />
      <Route path="/patient-info" element={<SimplePage type="patient-info" />} />
      <Route path="/appointment" element={<AppointmentPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/health-tips" element={<SimplePage type="health-tips" />} />
      <Route path="/privacy" element={<SimplePage type="privacy" />} />
      <Route path="/terms" element={<SimplePage type="terms" />} />
    </Routes>
  );
}

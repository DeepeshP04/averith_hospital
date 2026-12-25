import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import { Activity, Ambulance, ArrowRight, Award, Baby, Bone, Building2, CalendarDays, ChevronDown, ChevronRight, CircleCheck, Clock3, Cross, Dna, Ear, HeartPulse, Mail, MapPin, Menu, Microscope, Phone, ShieldCheck, Stethoscope, Syringe, TestTube2, Users, X } from 'lucide-react';
import Layout from '../components/Layout';
import SectionTitle from '../components/SectionTitle';
import AppointmentForm from '../components/AppointmentForm';
import { phone, emergency, email, specialities, doctors } from '../data/siteData';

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
            <h1>Compassionate Care.<br /><em>Advanced Medicine.</em></h1>
            <p>Delivering trusted healthcare through experienced specialists, modern facilities, and patient-first treatment.</p>
            <div className="hero-actions">
              <Link className="btn btn-primary" to="/appointment">Book an Appointment <CalendarDays size={17} /></Link>
              <Link className="btn btn-secondary" to="/specialities">Explore Our Specialities</Link>
            </div>
          </div>
          <div className="hero-visual">
            <img src="https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=1100&q=88" alt="Modern Averith Hospital interior" />
            <div className="hero-badge"><ShieldCheck size={23} /><div><strong>Quality Care</strong><span>Patient-first approach</span></div></div>
          </div>
        </div>
      </section>
      <section className="hospital-info-strip" aria-label="Hospital information">
        <div className="container hospital-info-grid">
          <div><Stethoscope /><span><strong>Specialist care</strong><small>Multiple departments</small></span></div>
          <div><Users /><span><strong>Medical professionals</strong><small>Experienced care teams</small></span></div>
          <div><CalendarDays /><span><strong>Appointment assistance</strong><small>Request a convenient visit</small></span></div>
          <div><Ambulance /><span><strong>Emergency support</strong><small>24/7 assistance</small></span></div>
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
              <div><strong>Specialist-led</strong><span>Care teams</span></div><div><strong>12</strong><span>Departments</span></div>
              <div><strong>Appointment</strong><span>Assistance</span></div><div><strong>Patient-first</strong><span>Approach</span></div>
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

export default Home;

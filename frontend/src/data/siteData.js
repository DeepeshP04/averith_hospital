import { Activity, Ambulance, Baby, Bone, Cross, Dna, Ear, HeartPulse, Microscope, ShieldCheck, Stethoscope, Users } from 'lucide-react';

export const phone = '+91 98765 43210';
export const emergency = '+91 98765 43211';
export const email = 'info@averithhospital.com';

export const specialities = [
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

export const doctors = [
  { id: 'ananya-sharma', name: 'Dr. Ananya Sharma', qualification: 'MBBS, MD (Cardiology)', speciality: 'Cardiology', experience: '14 years experience', timing: 'Mon–Sat · 10 AM–1 PM', image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=700&q=85' },
  { id: 'vikram-mehta', name: 'Dr. Vikram Mehta', qualification: 'MBBS, MS (Orthopedics)', speciality: 'Orthopedics', experience: '12 years experience', timing: 'Tue–Sun · 2 PM–6 PM', image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=700&q=85' },
  { id: 'neha-verma', name: 'Dr. Neha Verma', qualification: 'MBBS, MD (Pediatrics)', speciality: 'Pediatrics', experience: '10 years experience', timing: 'Mon–Sat · 9 AM–12 PM', image: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=700&q=85' },
  { id: 'rohit-gupta', name: 'Dr. Rohit Gupta', qualification: 'MBBS, MD (Neurology)', speciality: 'Neurology', experience: '16 years experience', timing: 'Mon–Fri · 3 PM–7 PM', image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=700&q=85' }
];

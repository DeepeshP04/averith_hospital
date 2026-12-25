import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { api } from '../api';

export default function DoctorProfile() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/doctors/${id}`)
      .then((body) => setDoctor(body.data))
      .catch((requestError) => setError(requestError.message));
  }, [id]);

  if (error) return <Layout><section className="section"><div className="container"><div className="form-error">{error}</div></div></section></Layout>;
  if (!doctor) return <Layout><section className="section"><div className="container">Loading profile...</div></section></Layout>;

  return (
    <Layout>
      <section className="section">
        <div className="container profile-grid">
          {doctor.profile_image
            ? <img src={doctor.profile_image} alt={doctor.name} />
            : <div className="profile-placeholder">{doctor.name.charAt(0)}</div>}
          <div>
            <span className="doctor-speciality">{doctor.specialization || 'Specialist'}</span>
            <h1>{doctor.name}</h1>
            <h3>{doctor.qualification}</h3>
            <p>{doctor.experience}</p>
            <p>{doctor.bio || 'This doctor provides evidence-based, patient-focused care.'}</p>
            <p><strong>Department:</strong> {doctor.department || 'General'}</p>
            <p><strong>Consultation fee:</strong> ₹{Number(doctor.consultation_fee || 0)}</p>
            <Link className="btn btn-primary" to={`/appointment?doctor=${doctor.id}`}>Book Appointment</Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import PageHero from '../components/PageHero';
import { api } from '../api';

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/doctors')
      .then((body) => setDoctors(body.data))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  const filters = ['All', ...new Set(doctors.map((doctor) => doctor.specialization).filter(Boolean))];
  const shown = filter === 'All' ? doctors : doctors.filter((doctor) => doctor.specialization === filter);

  return (
    <Layout>
      <PageHero eyebrow="Our Doctors" title="Meet our medical team." text="Experienced specialists committed to clear communication and compassionate care." />
      <section className="section">
        <div className="container">
          {loading && <p>Loading doctors...</p>}
          {error && <div className="form-error" role="alert">{error}</div>}
          {!loading && !error && (
            <>
              <div className="filter-row">
                {filters.map((item) => (
                  <button className={filter === item ? 'active' : ''} onClick={() => setFilter(item)} key={item}>{item}</button>
                ))}
              </div>
              {shown.length ? (
                <div className="doctor-grid">
                  {shown.map((doctor) => (
                    <article className="doctor-card" key={doctor.id}>
                      <Link to={`/doctors/${doctor.id}`}>
                        {doctor.profile_image
                          ? <img src={doctor.profile_image} alt={doctor.name} />
                          : <div className="doctor-placeholder">{doctor.name.charAt(0)}</div>}
                      </Link>
                      <div className="doctor-info">
                        <span className="doctor-speciality">{doctor.specialization || 'Specialist'}</span>
                        <h3>{doctor.name}</h3>
                        <p>{doctor.qualification || 'Hospital specialist'}</p>
                        <small>{doctor.experience || 'Experience details available on request'}</small>
                        <div className="timing">Consultation fee: ₹{Number(doctor.consultation_fee || 0)}</div>
                        <div className="doctor-actions">
                          <Link to={`/doctors/${doctor.id}`}>View Profile</Link>
                          <Link className="btn btn-small" to={`/appointment?doctor=${doctor.id}`}>Book Now</Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : <div className="empty-state">No doctors are currently available.</div>}
            </>
          )}
        </div>
      </section>
    </Layout>
  );
}

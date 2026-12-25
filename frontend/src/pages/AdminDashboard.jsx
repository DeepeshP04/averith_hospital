import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const load = async () => {
    setError('');
    try {
      const [statsBody, appointmentsBody] = await Promise.all([
        api('/appointments/stats'),
        api(`/appointments?page=1&limit=100${status ? `&status=${status}` : ''}${search ? `&search=${encodeURIComponent(search)}` : ''}`)
      ]);
      setStats(statsBody.data);
      setAppointments(appointmentsBody.data);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  useEffect(() => { load(); }, [status, search]);

  const updateStatus = async (appointmentId, nextStatus) => {
    try {
      await api(`/appointments/${appointmentId}`, { method: 'PATCH', body: JSON.stringify({ status: nextStatus }) });
      await load();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const cards = stats ? [
    ['Total appointments', stats.total_appointments],
    ['Today', stats.today_appointments],
    ['Pending', stats.pending_appointments],
    ['Confirmed', stats.confirmed_appointments],
    ['Completed', stats.completed_appointments],
    ['Cancelled', stats.cancelled_appointments],
    ['Patients', stats.total_patients],
    ['Active doctors', stats.active_doctors]
  ] : [];

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">Averith <small>Admin</small></div>
        <nav><a className="active" href="/admin">Overview</a><a href="/admin#appointments">Appointments</a><a href="/doctors">Doctors</a></nav>
        <button className="dashboard-logout" onClick={() => { logout(); window.location.href = '/'; }}>Logout</button>
      </aside>
      <main className="dashboard-main">
        <header className="dashboard-header"><div><span>Administration</span><h1>Hospital overview</h1></div><strong>{user?.name}</strong></header>
        {error && <div className="form-error" role="alert">{error}</div>}
        <section className="stats-grid-dashboard">
          {cards.map(([label, value]) => <article key={label}><strong>{value ?? 0}</strong><span>{label}</span></article>)}
        </section>
        <section className="dashboard-panel" id="appointments">
          <div className="panel-heading"><h2>Appointments</h2><div className="table-tools">
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search patient or ID" />
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="">All statuses</option><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="rejected">Rejected</option><option value="reschedule_requested">Reschedule requested</option><option value="cancelled">Cancelled</option><option value="completed">Completed</option>
            </select>
          </div></div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Patient</th><th>Doctor</th><th>Date</th><th>Time</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {appointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>{appointment.appointment_uuid.slice(0, 8)}</td><td>{appointment.patient_name}<small>{appointment.patient_phone}</small></td>
                    <td>{appointment.doctor_name}</td><td>{appointment.appointment_date}</td><td>{String(appointment.appointment_time).slice(0, 5)}</td>
                    <td><span className={`status-badge ${appointment.status}`}>{appointment.status}</span></td>
                    <td className="row-actions">
                      {appointment.status === 'pending' && <button onClick={() => updateStatus(appointment.id, 'confirmed')}>Confirm</button>}
                      {['pending','confirmed','reschedule_requested'].includes(appointment.status) && <button className="danger" onClick={() => updateStatus(appointment.id, 'cancelled')}>Cancel</button>}
                      {appointment.status === 'confirmed' && <button onClick={() => updateStatus(appointment.id, 'completed')}>Complete</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!appointments.length && <div className="empty-state">No appointments found.</div>}
          </div>
        </section>
      </main>
    </div>
  );
}

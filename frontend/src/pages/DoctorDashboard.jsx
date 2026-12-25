import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';

export default function DoctorDashboard() {
  const { user, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const body = await api('/appointments?limit=100');
      setAppointments(body.data);
    } catch (requestError) { setError(requestError.message); }
  };

  useEffect(() => { load(); }, []);

  const update = async (id, status) => {
    try {
      await api(`/appointments/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      await load();
    } catch (requestError) { setError(requestError.message); }
  };

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">Averith <small>Doctor</small></div>
        <nav><a className="active" href="/doctor">My appointments</a></nav>
        <button className="dashboard-logout" onClick={() => { logout(); window.location.href = '/'; }}>Logout</button>
      </aside>
      <main className="dashboard-main">
        <header className="dashboard-header"><div><span>Doctor workspace</span><h1>My appointments</h1></div><strong>{user?.name}</strong></header>
        {error && <div className="form-error" role="alert">{error}</div>}
        <section className="dashboard-panel">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Patient</th><th>Date</th><th>Time</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {appointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>{appointment.patient_name}<small>{appointment.patient_phone}</small></td>
                    <td>{appointment.appointment_date}</td><td>{String(appointment.appointment_time).slice(0,5)}</td>
                    <td>{appointment.reason_for_visit || '-'}</td><td><span className={`status-badge ${appointment.status}`}>{appointment.status}</span></td>
                    <td className="row-actions">
                      {appointment.status === 'pending' && <>
                        <button onClick={() => update(appointment.id, 'confirmed')}>Accept</button>
                        <button className="danger" onClick={() => update(appointment.id, 'rejected')}>Reject</button>
                      </>}
                      {appointment.status === 'confirmed' && <button onClick={() => update(appointment.id, 'completed')}>Complete</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!appointments.length && <div className="empty-state">No appointments assigned.</div>}
          </div>
        </section>
      </main>
    </div>
  );
}

import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import SimplePage from './pages/SimplePage';
import DoctorsPage from './pages/DoctorsPage';
import DoctorProfile from './pages/DoctorProfile';
import AppointmentPage from './pages/AppointmentPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import ProtectedRoute from './components/ProtectedRoute';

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
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/doctor" element={<ProtectedRoute roles={['doctor']}><DoctorDashboard /></ProtectedRoute>} />
    </Routes>
  );
}

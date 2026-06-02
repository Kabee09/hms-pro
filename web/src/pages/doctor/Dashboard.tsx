import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { LayoutDashboard, Calendar, Users, Pill } from 'lucide-react';
import DoctorHome from './Home';
import DoctorAppointments from './Appointments';
import DoctorPatients from './Patients';
import DoctorPrescriptions from './Prescriptions';

const navItems = [
  { label: 'Dashboard', path: '/doctor', icon: <LayoutDashboard className="w-5 h-5" /> },
  { label: 'Appointments', path: '/doctor/appointments', icon: <Calendar className="w-5 h-5" /> },
  { label: 'My Patients', path: '/doctor/patients', icon: <Users className="w-5 h-5" /> },
  { label: 'Prescriptions', path: '/doctor/prescriptions', icon: <Pill className="w-5 h-5" /> },
];

export default function DoctorDashboard() {
  return (
    <Layout navItems={navItems} title="Doctor Dashboard" color="green">
      <Routes>
        <Route index element={<DoctorHome />} />
        <Route path="appointments" element={<DoctorAppointments />} />
        <Route path="patients" element={<DoctorPatients />} />
        <Route path="prescriptions" element={<DoctorPrescriptions />} />
        <Route path="*" element={<Navigate to="/doctor" replace />} />
      </Routes>
    </Layout>
  );
}

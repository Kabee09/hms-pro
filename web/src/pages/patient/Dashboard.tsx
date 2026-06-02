import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { LayoutDashboard, Calendar, Pill, CreditCard } from 'lucide-react';
import PatientHome from './Home';
import PatientAppointments from './Appointments';
import PatientPrescriptions from './Prescriptions';
import PatientInvoices from './Invoices';

const navItems = [
  { label: 'Dashboard', path: '/patient', icon: <LayoutDashboard className="w-5 h-5" /> },
  { label: 'Appointments', path: '/patient/appointments', icon: <Calendar className="w-5 h-5" /> },
  { label: 'Prescriptions', path: '/patient/prescriptions', icon: <Pill className="w-5 h-5" /> },
  { label: 'Invoices', path: '/patient/invoices', icon: <CreditCard className="w-5 h-5" /> },
];

export default function PatientDashboard() {
  return (
    <Layout navItems={navItems} title="Patient Portal" color="purple">
      <Routes>
        <Route index element={<PatientHome />} />
        <Route path="appointments" element={<PatientAppointments />} />
        <Route path="prescriptions" element={<PatientPrescriptions />} />
        <Route path="invoices" element={<PatientInvoices />} />
        <Route path="*" element={<Navigate to="/patient" replace />} />
      </Routes>
    </Layout>
  );
}

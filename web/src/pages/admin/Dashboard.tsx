import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { LayoutDashboard, Users, UserCheck, Calendar, Package, CreditCard } from 'lucide-react';
import AdminHome from './Home';
import AdminPatients from './Patients';
import AdminDoctors from './Doctors';
import AdminAppointments from './Appointments';
import AdminInventory from './Inventory';
import AdminBilling from './Billing';

const navItems = [
  { label: 'Dashboard', path: '/admin', icon: <LayoutDashboard className="w-5 h-5" /> },
  { label: 'Patients', path: '/admin/patients', icon: <Users className="w-5 h-5" /> },
  { label: 'Doctors', path: '/admin/doctors', icon: <UserCheck className="w-5 h-5" /> },
  { label: 'Appointments', path: '/admin/appointments', icon: <Calendar className="w-5 h-5" /> },
  { label: 'Inventory', path: '/admin/inventory', icon: <Package className="w-5 h-5" /> },
  { label: 'Billing', path: '/admin/billing', icon: <CreditCard className="w-5 h-5" /> },
];

export default function AdminDashboard() {
  return (
    <Layout navItems={navItems} title="Admin Dashboard" color="blue">
      <Routes>
        <Route index element={<AdminHome />} />
        <Route path="patients" element={<AdminPatients />} />
        <Route path="doctors" element={<AdminDoctors />} />
        <Route path="appointments" element={<AdminAppointments />} />
        <Route path="inventory" element={<AdminInventory />} />
        <Route path="billing" element={<AdminBilling />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </Layout>
  );
}
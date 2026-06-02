import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { CreditCard, Users } from 'lucide-react';
import BillingInvoices from './Invoices';
import BillingPatients from './Patients';

const navItems = [
  { label: 'Invoices', path: '/billing', icon: <CreditCard className="w-5 h-5" /> },
  { label: 'Patients', path: '/billing/patients', icon: <Users className="w-5 h-5" /> },
];

export default function BillingDashboard() {
  return (
    <Layout navItems={navItems} title="Billing" color="red">
      <Routes>
        <Route index element={<BillingInvoices />} />
        <Route path="patients" element={<BillingPatients />} />
        <Route path="*" element={<Navigate to="/billing" replace />} />
      </Routes>
    </Layout>
  );
}

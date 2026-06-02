import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import { Pill, Package } from 'lucide-react';
import PharmacyPrescriptions from './Prescriptions';
import PharmacyInventory from './Inventory';

const navItems = [
  { label: 'Prescriptions', path: '/pharmacy', icon: <Pill className="w-5 h-5" /> },
  { label: 'Inventory', path: '/pharmacy/inventory', icon: <Package className="w-5 h-5" /> },
];

export default function PharmacyDashboard() {
  return (
    <Layout navItems={navItems} title="Pharmacy" color="orange">
      <Routes>
        <Route index element={<PharmacyPrescriptions />} />
        <Route path="inventory" element={<PharmacyInventory />} />
        <Route path="*" element={<Navigate to="/pharmacy" replace />} />
      </Routes>
    </Layout>
  );
}

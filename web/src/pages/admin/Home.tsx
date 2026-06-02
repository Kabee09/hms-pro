import { useEffect, useState } from 'react';
import { Users, UserCheck, Calendar, DollarSign, TrendingUp, Clock } from 'lucide-react';
import api from '../../api/client';

interface Stats {
  totalPatients: number;
  totalDoctors: number;
  totalAppointments: number;
  todayAppointments: number;
  totalRevenue: number;
  pendingInvoices: number;
}

function StatCard({ title, value, icon, color, subtitle }: any) {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
    red: 'bg-red-50 text-red-600',
    indigo: 'bg-indigo-50 text-indigo-600',
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorMap[color]}`}>
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-sm font-medium text-gray-600 mt-1">{title}</p>
      {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
    </div>
  );
}

export default function AdminHome() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats')
      .then(res => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Overview</h2>
        <p className="text-gray-500 text-sm mt-1">Hospital statistics at a glance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="Total Patients" value={stats?.totalPatients ?? 0} icon={<Users className="w-6 h-6" />} color="blue" />
        <StatCard title="Total Doctors" value={stats?.totalDoctors ?? 0} icon={<UserCheck className="w-6 h-6" />} color="green" />
        <StatCard title="Total Appointments" value={stats?.totalAppointments ?? 0} icon={<Calendar className="w-6 h-6" />} color="purple" />
        <StatCard title="Today's Appointments" value={stats?.todayAppointments ?? 0} icon={<Clock className="w-6 h-6" />} color="orange" subtitle="Scheduled for today" />
        <StatCard title="Total Revenue" value={`$${(stats?.totalRevenue ?? 0).toFixed(2)}`} icon={<DollarSign className="w-6 h-6" />} color="green" />
        <StatCard title="Pending Invoices" value={stats?.pendingInvoices ?? 0} icon={<TrendingUp className="w-6 h-6" />} color="red" subtitle="Awaiting payment" />
      </div>
    </div>
  );
}

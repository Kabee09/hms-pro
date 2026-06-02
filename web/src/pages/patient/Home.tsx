import { useEffect, useState } from 'react';
import { Calendar, Pill, CreditCard } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatTime } from '../../utils/dateUtils';

export default function PatientHome() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/patients')
      .then(res => setData(res.data[0]))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div></div>;

  const upcomingApts = data?.appointments?.filter((a: any) => a.status === 'BOOKED') ?? [];
  const activePrescriptions = data?.prescriptions?.filter((p: any) => p.status !== 'FULFILLED') ?? [];
  const pendingInvoices = data?.invoices?.filter((i: any) => i.status !== 'PAID' && i.status !== 'VOID') ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Welcome, {user?.name}</h2>
        <p className="text-gray-500 text-sm mt-1">Your health dashboard</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Upcoming Appointments', value: upcomingApts.length, icon: <Calendar className="w-6 h-6" />, color: 'bg-purple-50 text-purple-600' },
          { label: 'Active Prescriptions', value: activePrescriptions.length, icon: <Pill className="w-6 h-6" />, color: 'bg-blue-50 text-blue-600' },
          { label: 'Pending Invoices', value: pendingInvoices.length, icon: <CreditCard className="w-6 h-6" />, color: 'bg-orange-50 text-orange-600' },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}>{stat.icon}</div>
            <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
            <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {data && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4">My Profile</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div><p className="text-gray-400">Blood Group</p><p className="font-medium text-gray-800">{data.bloodGroup ?? 'N/A'}</p></div>
            <div><p className="text-gray-400">Phone</p><p className="font-medium text-gray-800">{data.phone}</p></div>
            <div><p className="text-gray-400">Email</p><p className="font-medium text-gray-800">{data.email}</p></div>
            <div><p className="text-gray-400">Address</p><p className="font-medium text-gray-800">{data.address ?? 'N/A'}</p></div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800">Upcoming Appointments</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {upcomingApts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No upcoming appointments</div>
          ) : upcomingApts.map((apt: any) => (
            <div key={apt.id} className="px-4 py-3 flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-800">{apt.doctor?.name}</p>
                <p className="text-sm text-gray-500">{apt.doctor?.specialty}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-600">{formatDate(apt.startDateTime)}</p>
                <p className="text-xs text-gray-400">{formatTime(apt.startDateTime)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
import { useEffect, useState } from 'react';
import { Calendar, Users, Pill, Clock } from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatTime } from '../../utils/dateUtils';

export default function DoctorHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    Promise.all([
      api.get('/doctors/stats'),
      api.get('/appointments'),
    ]).then(([statsRes, aptsRes]) => {
      setStats(statsRes.data);
      setAppointments(aptsRes.data.filter((a: any) => a.status === 'BOOKED').slice(0, 5));
    }).catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
    window.addEventListener('refreshData', fetchData);
    return () => window.removeEventListener('refreshData', fetchData);
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Welcome, {user?.name}</h2>
        <p className="text-gray-500 text-sm mt-1">{user?.specialty} — {user?.department}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Today's Appointments", value: stats?.todayAppointments ?? 0, icon: <Clock className="w-6 h-6" />, color: 'bg-green-50 text-green-600' },
          { label: 'Total Appointments', value: stats?.totalAppointments ?? 0, icon: <Calendar className="w-6 h-6" />, color: 'bg-blue-50 text-blue-600' },
          { label: 'Total Patients', value: stats?.totalPatients ?? 0, icon: <Users className="w-6 h-6" />, color: 'bg-purple-50 text-purple-600' },
          { label: 'Pending Prescriptions', value: stats?.pendingPrescriptions ?? 0, icon: <Pill className="w-6 h-6" />, color: 'bg-orange-50 text-orange-600' },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${stat.color}`}>{stat.icon}</div>
            <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
            <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800">Upcoming Appointments</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {appointments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No upcoming appointments</div>
          ) : appointments.map(apt => (
            <div key={apt.id} className="px-4 py-3 flex items-center justify-between hover:bg-gray-50">
              <div>
                <p className="font-medium text-gray-800">{apt.patient?.name}</p>
                <p className="text-sm text-gray-500">{apt.reason ?? 'General consultation'}</p>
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
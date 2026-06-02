import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api from '../../api/client';
import { formatDate, formatTime } from '../../utils/dateUtils';

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchData = () => {
    api.get('/appointments')
      .then(res => setAppointments(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
    window.addEventListener('refreshData', fetchData);
    return () => window.removeEventListener('refreshData', fetchData);
  }, []);

  const statusColors: Record<string, string> = {
    BOOKED: 'bg-blue-50 text-blue-600',
    COMPLETED: 'bg-green-50 text-green-600',
    CANCELLED: 'bg-red-50 text-red-600',
    NO_SHOW: 'bg-yellow-50 text-yellow-600',
  };

  const filtered = appointments.filter(a =>
    a.patient?.name.toLowerCase().includes(search.toLowerCase()) ||
    a.doctor?.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Appointments</h2>
        <p className="text-gray-500 text-sm">{appointments.length} total appointments</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Search by patient or doctor..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Patient</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Doctor</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Time</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(apt => (
                <tr key={apt.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-800">{apt.patient?.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{apt.doctor?.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{formatDate(apt.startDateTime)}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{formatTime(apt.startDateTime)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[apt.status] ?? 'bg-gray-50 text-gray-600'}`}>{apt.status}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{apt.reason ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="text-center py-12 text-gray-500">No appointments found</div>}
        </div>
      </div>
    </div>
  );
}
import { useEffect, useState } from 'react';
import api from '../../api/client';
import { formatDate, formatTime } from '../../utils/dateUtils';

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

  const updateStatus = async (id: number, status: string) => {
    try {
      await api.patch(`/appointments/${id}`, { status });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const statusColors: Record<string, string> = {
    BOOKED: 'bg-blue-50 text-blue-600',
    COMPLETED: 'bg-green-50 text-green-600',
    CANCELLED: 'bg-red-50 text-red-600',
    NO_SHOW: 'bg-yellow-50 text-yellow-600',
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">My Appointments</h2>
        <p className="text-gray-500 text-sm">{appointments.length} total</p>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Patient</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Time</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Reason</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {appointments.map(apt => (
              <tr key={apt.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-800">{apt.patient?.name}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{formatDate(apt.startDateTime)}</td>
                <td className="px-6 py-4 text-sm text-gray-600">{formatTime(apt.startDateTime)}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{apt.reason ?? '-'}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[apt.status]}`}>{apt.status}</span>
                </td>
                <td className="px-6 py-4">
                  {apt.status === 'BOOKED' && (
                    <div className="flex gap-2">
                      <button onClick={() => updateStatus(apt.id, 'COMPLETED')} className="text-xs bg-green-50 text-green-600 px-3 py-1 rounded-lg hover:bg-green-100">Complete</button>
                      <button onClick={() => updateStatus(apt.id, 'NO_SHOW')} className="text-xs bg-yellow-50 text-yellow-600 px-3 py-1 rounded-lg hover:bg-yellow-100">No Show</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {appointments.length === 0 && <div className="text-center py-12 text-gray-500">No appointments</div>}
      </div>
    </div>
  );
}
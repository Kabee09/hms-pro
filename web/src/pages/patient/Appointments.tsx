import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import api from '../../api/client';
import { formatDateTime, formatDate, formatTime } from '../../utils/dateUtils';

export default function PatientAppointments() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ doctorId: 0, startDateTime: '', reason: '' });

  const fetchData = () => {
    Promise.all([api.get('/appointments'), api.get('/doctors')])
      .then(([aptsRes, docsRes]) => {
        setAppointments(aptsRes.data);
        setDoctors(docsRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
    window.addEventListener('refreshData', fetchData);
    return () => window.removeEventListener('refreshData', fetchData);
  }, []);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const start = new Date(form.startDateTime);
      const end = new Date(start.getTime() + 30 * 60000);
      const patientRes = await api.get('/patients');
      const patientId = patientRes.data[0]?.id;
      await api.post('/appointments', {
        patientId,
        doctorId: Number(form.doctorId),
        startDateTime: start.toISOString(),
        endDateTime: end.toISOString(),
        reason: form.reason,
      });
      await fetchData();
      setShowForm(false);
      setForm({ doctorId: 0, startDateTime: '', reason: '' });
    } catch (err) { console.error(err); }
  };

  const statusColors: Record<string, string> = {
    BOOKED: 'bg-blue-50 text-blue-600',
    COMPLETED: 'bg-green-50 text-green-600',
    CANCELLED: 'bg-red-50 text-red-600',
    NO_SHOW: 'bg-yellow-50 text-yellow-600',
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">My Appointments</h2>
          <p className="text-gray-500 text-sm">{appointments.length} total</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 text-sm font-medium">
          <Plus className="w-4 h-4" /> Book Appointment
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Book Appointment</h3>
              <button onClick={() => setShowForm(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <form onSubmit={handleBook} className="space-y-3">
              <select value={form.doctorId} onChange={e => setForm({ ...form, doctorId: Number(e.target.value) })} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" required>
                <option value={0}>Select Doctor</option>
                {doctors.map(d => <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>)}
              </select>
              <input type="datetime-local" value={form.startDateTime} onChange={e => setForm({ ...form, startDateTime: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" required />
              <input type="text" placeholder="Reason for visit" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
              <button type="submit" className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 text-sm font-medium">Book Appointment</button>
            </form>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {appointments.map(apt => (
          <div key={apt.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center justify-between">
            <div>
              <p className="font-semibold text-gray-800">{apt.doctor?.name}</p>
              <p className="text-sm text-gray-500">{apt.doctor?.specialty}</p>
              <p className="text-xs text-gray-400 mt-1">{apt.reason ?? 'General consultation'}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-600">{formatDate(apt.startDateTime)}</p>
              <p className="text-xs text-gray-400">{formatTime(apt.startDateTime)}</p>
              <span className={`mt-1 inline-block px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[apt.status]}`}>{apt.status}</span>
            </div>
          </div>
        ))}
        {appointments.length === 0 && <div className="text-center py-12 text-gray-500">No appointments yet</div>}
      </div>
    </div>
  );
}
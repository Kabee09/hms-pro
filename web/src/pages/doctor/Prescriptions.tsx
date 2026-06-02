import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import api from '../../api/client';

export default function DoctorPrescriptions() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ patientId: 0, items: [{ name: '', dosage: '', frequency: '', duration: '' }], notes: '' });

  useEffect(() => {
    Promise.all([api.get('/prescriptions'), api.get('/patients')])
      .then(([presRes, patRes]) => {
        setPrescriptions(presRes.data);
        setPatients(patRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const addItem = () => setForm({ ...form, items: [...form.items, { name: '', dosage: '', frequency: '', duration: '' }] });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/prescriptions', {
        patientId: Number(form.patientId),
        itemsJson: JSON.stringify(form.items),
        notes: form.notes,
      });
      const res = await api.get('/prescriptions');
      setPrescriptions(res.data);
      setShowForm(false);
    } catch (err) { console.error(err); }
  };

  const statusColors: Record<string, string> = {
    DRAFT: 'bg-gray-50 text-gray-600',
    SIGNED: 'bg-blue-50 text-blue-600',
    SENT: 'bg-purple-50 text-purple-600',
    FULFILLED: 'bg-green-50 text-green-600',
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Prescriptions</h2>
          <p className="text-gray-500 text-sm">{prescriptions.length} total</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm font-medium">
          <Plus className="w-4 h-4" /> New Prescription
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">New Prescription</h3>
              <button onClick={() => setShowForm(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <select value={form.patientId} onChange={e => setForm({...form, patientId: Number(e.target.value)})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" required>
                <option value={0}>Select Patient</option>
                {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              {form.items.map((item, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 p-3 bg-gray-50 rounded-lg">
                  <input type="text" placeholder="Drug name" value={item.name} onChange={e => { const items = [...form.items]; items[i].name = e.target.value; setForm({...form, items}); }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                  <input type="text" placeholder="Dosage" value={item.dosage} onChange={e => { const items = [...form.items]; items[i].dosage = e.target.value; setForm({...form, items}); }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                  <input type="text" placeholder="Frequency" value={item.frequency} onChange={e => { const items = [...form.items]; items[i].frequency = e.target.value; setForm({...form, items}); }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                  <input type="text" placeholder="Duration" value={item.duration} onChange={e => { const items = [...form.items]; items[i].duration = e.target.value; setForm({...form, items}); }} className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                </div>
              ))}
              <button type="button" onClick={addItem} className="text-sm text-green-600 hover:underline">+ Add another drug</button>
              <textarea placeholder="Notes" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" rows={3} />
              <button type="submit" className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 text-sm font-medium">Create Prescription</button>
            </form>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {prescriptions.map(p => (
          <div key={p.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="font-semibold text-gray-800">{p.patient?.name}</p>
                <p className="text-xs text-gray-500">{new Date(p.createdAt).toLocaleDateString()}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[p.status]}`}>{p.status}</span>
            </div>
            <div className="space-y-1">
              {JSON.parse(p.itemsJson).map((item: any, i: number) => (
                <p key={i} className="text-sm text-gray-600">💊 {item.name} — {item.dosage}, {item.frequency} for {item.duration}</p>
              ))}
            </div>
            {p.notes && <p className="text-xs text-gray-400 mt-2">Note: {p.notes}</p>}
          </div>
        ))}
        {prescriptions.length === 0 && <div className="text-center py-12 text-gray-500">No prescriptions yet</div>}
      </div>
    </div>
  );
}

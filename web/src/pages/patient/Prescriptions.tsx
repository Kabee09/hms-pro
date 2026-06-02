import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function PatientPrescriptions() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/prescriptions')
      .then(res => setPrescriptions(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const statusColors: Record<string, string> = {
    DRAFT: 'bg-gray-50 text-gray-600',
    SIGNED: 'bg-blue-50 text-blue-600',
    SENT: 'bg-purple-50 text-purple-600',
    FULFILLED: 'bg-green-50 text-green-600',
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">My Prescriptions</h2>
        <p className="text-gray-500 text-sm">{prescriptions.length} total</p>
      </div>
      <div className="space-y-4">
        {prescriptions.map(p => (
          <div key={p.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="font-semibold text-gray-800">Dr. {p.doctor?.name}</p>
                <p className="text-xs text-gray-500">{new Date(p.createdAt).toLocaleDateString()}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[p.status]}`}>{p.status}</span>
            </div>
            <div className="space-y-2">
              {JSON.parse(p.itemsJson).map((item: any, i: number) => (
                <div key={i} className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                  <span>💊</span>
                  <span><strong>{item.name}</strong> — {item.dosage}, {item.frequency} for {item.duration}</span>
                </div>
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

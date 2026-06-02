import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function PharmacyPrescriptions() {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/prescriptions')
      .then(res => setPrescriptions(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id: number, status: string) => {
    try {
      await api.patch(`/prescriptions/${id}`, { status });
      const res = await api.get('/prescriptions');
      setPrescriptions(res.data);
    } catch (err) { console.error(err); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Prescriptions to Fulfill</h2>
        <p className="text-gray-500 text-sm">{prescriptions.length} pending</p>
      </div>
      <div className="space-y-4">
        {prescriptions.map(p => (
          <div key={p.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="font-semibold text-gray-800">{p.patient?.name}</p>
                <p className="text-sm text-gray-500">Dr. {p.doctor?.name}</p>
                <p className="text-xs text-gray-400">{new Date(p.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-2">
                {p.status === 'SIGNED' && (
                  <button onClick={() => updateStatus(p.id, 'FULFILLED')} className="text-sm bg-orange-50 text-orange-600 px-4 py-2 rounded-lg hover:bg-orange-100 font-medium">
                    Mark Fulfilled
                  </button>
                )}
              </div>
            </div>
            <div className="space-y-1">
              {JSON.parse(p.itemsJson).map((item: any, i: number) => (
                <p key={i} className="text-sm text-gray-600">💊 {item.name} — {item.dosage}, {item.frequency}</p>
              ))}
            </div>
          </div>
        ))}
        {prescriptions.length === 0 && <div className="text-center py-12 text-gray-500">No prescriptions to fulfill</div>}
      </div>
    </div>
  );
}

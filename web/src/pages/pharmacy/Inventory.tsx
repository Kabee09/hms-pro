import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import api from '../../api/client';

export default function PharmacyInventory() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/inventory')
      .then(res => setItems(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Inventory</h2>
        <p className="text-gray-500 text-sm">{items.length} items</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(item => (
          <div key={item.id} className={`bg-white rounded-xl p-5 shadow-sm border ${item.qtyOnHand <= item.reorderLevel ? 'border-red-200' : 'border-gray-100'}`}>
            <div className="flex items-start justify-between mb-2">
              <p className="font-semibold text-gray-800">{item.drugName}</p>
              {item.qtyOnHand <= item.reorderLevel && <AlertTriangle className="w-4 h-4 text-red-500" />}
            </div>
            <p className="text-sm text-gray-500">{item.strength} — {item.form}</p>
            <div className="mt-3 flex justify-between text-sm">
              <span className="text-gray-500">Qty: <strong className="text-gray-800">{item.qtyOnHand}</strong></span>
              <span className="text-gray-500">Expires: <strong className="text-gray-800">{new Date(item.expiry).toLocaleDateString()}</strong></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

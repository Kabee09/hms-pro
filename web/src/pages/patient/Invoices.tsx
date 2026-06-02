import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function PatientInvoices() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/invoices')
      .then(res => setInvoices(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const statusColors: Record<string, string> = {
    DRAFT: 'bg-gray-50 text-gray-600',
    SENT: 'bg-blue-50 text-blue-600',
    PAID: 'bg-green-50 text-green-600',
    VOID: 'bg-red-50 text-red-600',
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">My Invoices</h2>
        <p className="text-gray-500 text-sm">{invoices.length} total</p>
      </div>
      <div className="space-y-4">
        {invoices.map(inv => (
          <div key={inv.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="font-semibold text-gray-800">Invoice #{inv.id}</p>
                <p className="text-xs text-gray-500">{new Date(inv.createdAt).toLocaleDateString()}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[inv.status]}`}>{inv.status}</span>
            </div>
            <div className="space-y-1 mb-3">
              {JSON.parse(inv.itemsJson).map((item: any, i: number) => (
                <div key={i} className="flex justify-between text-sm text-gray-600">
                  <span>{item.description}</span>
                  <span>${item.amount}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-3 flex justify-between">
              <span className="text-sm text-gray-500">Total</span>
              <span className="font-bold text-gray-800">${inv.total.toFixed(2)}</span>
            </div>
          </div>
        ))}
        {invoices.length === 0 && <div className="text-center py-12 text-gray-500">No invoices yet</div>}
      </div>
    </div>
  );
}

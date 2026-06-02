import { useEffect, useState } from 'react';
import { CreditCard, Search } from 'lucide-react';
import api from '../../api/client';

export default function AdminBilling() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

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

  const filtered = invoices.filter(i =>
    i.patient?.name.toLowerCase().includes(search.toLowerCase())
  );

  const updateStatus = async (id: number, status: string) => {
    try {
      await api.patch(`/invoices/${id}`, { status });
      const res = await api.get('/invoices');
      setInvoices(res.data);
    } catch (err) { console.error(err); }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Billing</h2>
        <p className="text-gray-500 text-sm">{invoices.length} total invoices</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Search by patient..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Patient</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Total</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(invoice => (
                <tr key={invoice.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-800">{invoice.patient?.name}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-800">${invoice.total.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[invoice.status]}`}>{invoice.status}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(invoice.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    {invoice.status !== 'PAID' && invoice.status !== 'VOID' && (
                      <button onClick={() => updateStatus(invoice.id, 'PAID')} className="text-xs bg-green-50 text-green-600 px-3 py-1 rounded-lg hover:bg-green-100">
                        Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="text-center py-12 text-gray-500">No invoices found</div>}
        </div>
      </div>
    </div>
  );
}

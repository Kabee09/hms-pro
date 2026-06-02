import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import api from '../../api/client';

export default function BillingInvoices() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ patientId: 0, description: '', amount: 0, tax: 0 });

  useEffect(() => {
    Promise.all([api.get('/invoices'), api.get('/patients')])
      .then(([invRes, patRes]) => { setInvoices(invRes.data); setPatients(patRes.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const subtotal = form.amount;
      const tax = form.tax;
      const total = subtotal + tax;
      await api.post('/invoices', {
        patientId: Number(form.patientId),
        itemsJson: JSON.stringify([{ description: form.description, amount: form.amount }]),
        subtotal, tax, total,
      });
      const res = await api.get('/invoices');
      setInvoices(res.data);
      setShowForm(false);
    } catch (err) { console.error(err); }
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      await api.patch(`/invoices/${id}`, { status });
      const res = await api.get('/invoices');
      setInvoices(res.data);
    } catch (err) { console.error(err); }
  };

  const statusColors: Record<string, string> = {
    DRAFT: 'bg-gray-50 text-gray-600',
    SENT: 'bg-blue-50 text-blue-600',
    PAID: 'bg-green-50 text-green-600',
    VOID: 'bg-red-50 text-red-600',
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Invoices</h2>
          <p className="text-gray-500 text-sm">{invoices.length} total</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 text-sm font-medium">
          <Plus className="w-4 h-4" /> New Invoice
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Create Invoice</h3>
              <button onClick={() => setShowForm(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <select value={form.patientId} onChange={e => setForm({...form, patientId: Number(e.target.value)})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500" required>
                <option value={0}>Select Patient</option>
                {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <input type="text" placeholder="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500" required />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" placeholder="Amount ($)" value={form.amount} onChange={e => setForm({...form, amount: Number(e.target.value)})} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
                <input type="number" placeholder="Tax ($)" value={form.tax} onChange={e => setForm({...form, tax: Number(e.target.value)})} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500" />
              </div>
              <button type="submit" className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 text-sm font-medium">Create Invoice</button>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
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
            {invoices.map(inv => (
              <tr key={inv.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-800">{inv.patient?.name}</td>
                <td className="px-6 py-4 text-sm font-semibold text-gray-800">${inv.total.toFixed(2)}</td>
                <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[inv.status]}`}>{inv.status}</span></td>
                <td className="px-6 py-4 text-sm text-gray-500">{new Date(inv.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    {inv.status === 'DRAFT' && <button onClick={() => updateStatus(inv.id, 'SENT')} className="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded-lg hover:bg-blue-100">Send</button>}
                    {inv.status === 'SENT' && <button onClick={() => updateStatus(inv.id, 'PAID')} className="text-xs bg-green-50 text-green-600 px-3 py-1 rounded-lg hover:bg-green-100">Mark Paid</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {invoices.length === 0 && <div className="text-center py-12 text-gray-500">No invoices yet</div>}
      </div>
    </div>
  );
}

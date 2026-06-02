import { useEffect, useState } from 'react';
import { Package, Search, Plus, X, AlertTriangle } from 'lucide-react';
import api from '../../api/client';

export default function AdminInventory() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ drugName: '', strength: '', form: '', lot: '', expiry: '', qtyOnHand: 0, reorderLevel: 0, unitPrice: 0 });

  useEffect(() => {
    api.get('/inventory')
      .then(res => setItems(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/inventory', form);
      const res = await api.get('/inventory');
      setItems(res.data);
      setShowForm(false);
    } catch (err) { console.error(err); }
  };

  const filtered = items.filter(i => i.drugName.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Inventory</h2>
          <p className="text-gray-500 text-sm">{items.length} items in stock</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium">
          <Plus className="w-4 h-4" /> Add Item
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Add Inventory Item</h3>
              <button onClick={() => setShowForm(false)}><X className="w-5 h-5 text-gray-500" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <input type="text" placeholder="Drug Name" value={form.drugName} onChange={e => setForm({...form, drugName: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Strength" value={form.strength} onChange={e => setForm({...form, strength: e.target.value})} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <input type="text" placeholder="Form (Tablet/etc)" value={form.form} onChange={e => setForm({...form, form: e.target.value})} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <input type="text" placeholder="Lot Number" value={form.lot} onChange={e => setForm({...form, lot: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <input type="date" value={form.expiry} onChange={e => setForm({...form, expiry: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <div className="grid grid-cols-3 gap-3">
                <input type="number" placeholder="Qty" value={form.qtyOnHand} onChange={e => setForm({...form, qtyOnHand: Number(e.target.value)})} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <input type="number" placeholder="Reorder" value={form.reorderLevel} onChange={e => setForm({...form, reorderLevel: Number(e.target.value)})} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                <input type="number" placeholder="Price" value={form.unitPrice} onChange={e => setForm({...form, unitPrice: Number(e.target.value)})} className="px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 text-sm font-medium">Add Item</button>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Search drugs..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Drug</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Strength</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Qty</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Expiry</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Price</th>
                <th className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map(item => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-800">{item.drugName}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{item.strength} — {item.form}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{item.qtyOnHand}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(item.expiry).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">${item.unitPrice}</td>
                  <td className="px-6 py-4">
                    {item.qtyOnHand <= item.reorderLevel ? (
                      <span className="flex items-center gap-1 px-2 py-1 bg-red-50 text-red-600 rounded-full text-xs font-medium">
                        <AlertTriangle className="w-3 h-3" /> Low Stock
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-green-50 text-green-600 rounded-full text-xs font-medium">In Stock</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="text-center py-12 text-gray-500">No items found</div>}
        </div>
      </div>
    </div>
  );
}

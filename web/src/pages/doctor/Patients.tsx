import { useEffect, useState } from 'react';
import api from '../../api/client';

export default function DoctorPatients() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/patients')
      .then(res => setPatients(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div></div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">My Patients</h2>
        <p className="text-gray-500 text-sm">{patients.length} patients</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {patients.map(patient => (
          <div key={patient.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 font-bold">{patient.name[0]}</span>
              </div>
              <div>
                <p className="font-semibold text-gray-800">{patient.name}</p>
                <p className="text-xs text-gray-500">{patient.email}</p>
              </div>
            </div>
            <div className="space-y-1 text-sm text-gray-600">
              <p>📞 {patient.phone}</p>
              <p>🩸 {patient.bloodGroup ?? 'N/A'}</p>
              {patient.allergies && <p>⚠️ {patient.allergies}</p>}
            </div>
          </div>
        ))}
        {patients.length === 0 && <div className="col-span-3 text-center py-12 text-gray-500">No patients yet</div>}
      </div>
    </div>
  );
}

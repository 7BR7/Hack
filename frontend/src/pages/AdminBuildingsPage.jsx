import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useToastStore } from '../store/toastStore';

export default function AdminBuildingsPage() {
  const [buildings, setBuildings] = useState([]);
  const [name, setName] = useState('');
  const [buildingCode, setBuildingCode] = useState('');
  const [numberOfFloors, setNumberOfFloors] = useState(2);
  const { addToast } = useToastStore();

  const load = () => api.get('/buildings').then((r) => setBuildings(r.data.data || []));
  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/buildings', { name, buildingCode, numberOfFloors: Number(numberOfFloors), isDemoData: false });
      addToast('Building created', 'success');
      setName('');
      setBuildingCode('');
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create building', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Buildings & Floors</h2>

      <form onSubmit={handleCreate} className="card-enterprise p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input
          required
          placeholder="Building Name"
          className="input-field"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          required
          placeholder="Code (e.g. IT-BLK)"
          className="input-field"
          value={buildingCode}
          onChange={(e) => setBuildingCode(e.target.value)}
        />
        <input
          type="number"
          min={1}
          max={20}
          className="input-field"
          value={numberOfFloors}
          onChange={(e) => setNumberOfFloors(e.target.value)}
        />
        <button type="submit" className="btn-primary">
          Add Building
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {buildings.map((b) => (
          <div key={b._id} className="card-enterprise p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-slate-900">{b.name}</h3>
              <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded">{b.buildingCode}</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Floors: {b.numberOfFloors}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

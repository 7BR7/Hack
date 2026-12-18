import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useToastStore } from '../store/toastStore';

export default function AdminClassroomsPage() {
  const [classrooms, setClassrooms] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [floors, setFloors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    roomNumber: '',
    building: '',
    floor: '',
    department: '',
    capacity: 60,
  });
  const { addToast } = useToastStore();

  const load = () => api.get('/classrooms?limit=100').then((r) => setClassrooms(r.data.data || []));

  useEffect(() => {
    load();
    api.get('/buildings').then((r) => setBuildings(r.data.data || []));
    api.get('/floors').then((r) => setFloors(r.data.data || []));
    api.get('/departments').then((r) => setDepartments(r.data.data || []));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/classrooms', {
        ...form,
        capacity: Number(form.capacity),
        department: form.department || null,
        isDemoData: false,
      });
      addToast('Classroom registered with QR code', 'success');
      setForm({ ...form, roomNumber: '' });
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to register classroom', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Classroom Management</h2>

      <form onSubmit={handleCreate} className="card-enterprise p-5 grid grid-cols-1 sm:grid-cols-6 gap-3">
        <input
          required
          placeholder="Room No."
          className="input-field"
          value={form.roomNumber}
          onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
        />
        <select
          required
          className="input-field"
          value={form.building}
          onChange={(e) => setForm({ ...form, building: e.target.value })}
        >
          <option value="">Building</option>
          {buildings.map((b) => (
            <option key={b._id} value={b._id}>
              {b.name}
            </option>
          ))}
        </select>
        <select
          required
          className="input-field"
          value={form.floor}
          onChange={(e) => setForm({ ...form, floor: e.target.value })}
        >
          <option value="">Floor</option>
          {floors.map((f) => (
            <option key={f._id} value={f._id}>
              {f.floorName}
            </option>
          ))}
        </select>
        <select
          className="input-field"
          value={form.department}
          onChange={(e) => setForm({ ...form, department: e.target.value })}
        >
          <option value="">Department</option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>
              {d.shortName}
            </option>
          ))}
        </select>
        <input
          type="number"
          min={1}
          className="input-field"
          value={form.capacity}
          onChange={(e) => setForm({ ...form, capacity: e.target.value })}
        />
        <button type="submit" className="btn-primary">
          Register
        </button>
      </form>

      <div className="card-enterprise overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">Room</th>
              <th className="px-4 py-3">Building</th>
              <th className="px-4 py-3">Department</th>
              <th className="px-4 py-3">Capacity</th>
              <th className="px-4 py-3">QR Identifier</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {classrooms.map((c) => (
              <tr key={c._id}>
                <td className="px-4 py-3 font-medium">{c.roomNumber}</td>
                <td className="px-4 py-3">{c.building?.name}</td>
                <td className="px-4 py-3">{c.department?.shortName || 'Shared'}</td>
                <td className="px-4 py-3">{c.capacity}</td>
                <td className="px-4 py-3 font-mono text-xs">{c.qrIdentifier}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

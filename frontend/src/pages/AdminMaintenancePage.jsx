import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useToastStore } from '../store/toastStore';

export default function AdminMaintenancePage() {
  const [issues, setIssues] = useState([]);
  const [staff, setStaff] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState({});
  const { addToast } = useToastStore();

  const load = () => {
    api.get('/maintenance').then((r) => setIssues(r.data.data || []));
    api.get('/users/maintenance-staff').then((r) => setStaff(r.data.data || []));
  };

  useEffect(() => {
    load();
  }, []);

  const handleAssign = async (issueId) => {
    const staffId = selectedStaff[issueId];
    if (!staffId) return;
    try {
      await api.patch(`/maintenance/${issueId}/assign`, { staffId });
      addToast('Staff assigned', 'success');
      load();
    } catch (err) {
      addToast(err.response?.data?.message || 'Assignment failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Maintenance & Work Orders</h2>
      <div className="space-y-3">
        {issues.map((i) => (
          <div key={i._id} className="card-enterprise p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="font-mono text-xs font-semibold text-navy-700">{i.issueId}</span>
              <h3 className="font-medium text-slate-900">{i.description}</h3>
              <p className="text-xs text-slate-500">
                Room {i.classroom?.roomNumber} • {i.category} • {i.priority} • Status: {i.status}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                className="input-field text-xs"
                value={selectedStaff[i._id] || i.assignedStaff?._id || ''}
                onChange={(e) => setSelectedStaff({ ...selectedStaff, [i._id]: e.target.value })}
              >
                <option value="">Assign Staff</option>
                {staff.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <button onClick={() => handleAssign(i._id)} className="btn-primary text-xs">
                Assign
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

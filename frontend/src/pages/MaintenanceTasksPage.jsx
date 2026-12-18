import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useToastStore } from '../store/toastStore';

export default function MaintenanceTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [evidenceFiles, setEvidenceFiles] = useState({});
  const { addToast } = useToastStore();

  const loadTasks = () => {
    api.get('/maintenance').then((r) => setTasks(r.data.data || []));
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const updateTaskStatus = async (id, status) => {
    try {
      const formData = new FormData();
      formData.append('status', status);
      formData.append('note', `Updated to ${status}`);
      const files = evidenceFiles[id] || [];
      for (const f of files) {
        formData.append('evidence', f);
      }
      await api.patch(`/maintenance/${id}/status`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      addToast(`Task updated to ${status}`, 'success');
      loadTasks();
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">Assigned Maintenance Tasks</h2>
      <div className="space-y-4">
        {tasks.length === 0 ? (
          <div className="card-enterprise p-8 text-center text-slate-500">No tasks assigned.</div>
        ) : (
          tasks.map((t) => (
            <div key={t._id} className="card-enterprise p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-semibold text-navy-700">{t.issueId}</span>
                  <h3 className="font-semibold text-slate-900">{t.description}</h3>
                  <p className="text-xs text-slate-500">
                    {t.building?.name} • {t.floor?.floorName} • Room {t.classroom?.roomNumber} • Priority:{' '}
                    {t.priority}
                  </p>
                </div>
                <span className="rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-700">
                  {t.status}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) =>
                    setEvidenceFiles({ ...evidenceFiles, [t._id]: Array.from(e.target.files || []) })
                  }
                  className="text-xs text-slate-600"
                />
                <div className="flex gap-2 ml-auto">
                  <button
                    onClick={() => updateTaskStatus(t._id, 'IN_PROGRESS')}
                    className="btn-secondary text-xs"
                  >
                    In Progress
                  </button>
                  <button
                    onClick={() => updateTaskStatus(t._id, 'RESOLVED')}
                    className="btn-primary text-xs"
                  >
                    Mark Resolved
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function ComplaintsPage() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/maintenance')
      .then((r) => setIssues(r.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">My Maintenance Complaints</h2>
      <div className="space-y-3">
        {loading ? (
          <div className="card-enterprise p-6 text-slate-500">Loading complaints...</div>
        ) : issues.length === 0 ? (
          <div className="card-enterprise p-8 text-center text-slate-500">No complaints submitted yet.</div>
        ) : (
          issues.map((issue) => (
            <div key={issue._id} className="card-enterprise p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-navy-700">{issue.issueId}</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">{issue.category}</span>
                  <span className="rounded bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                    {issue.priority}
                  </span>
                </div>
                <p className="font-medium text-slate-900 mt-1">{issue.description}</p>
                <p className="text-xs text-slate-500 mt-1">
                  Room {issue.classroom?.roomNumber} • {issue.building?.name}
                </p>
              </div>
              <span className="self-start sm:self-center rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-700">
                {issue.status}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

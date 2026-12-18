import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    api.get('/departments').then((r) => setDepartments(r.data.data || []));
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">MIT Departments</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {departments.map((d) => (
          <div key={d._id} className="card-enterprise p-5">
            <div className="flex items-center justify-between">
              <span className="rounded bg-navy-50 px-2.5 py-1 text-xs font-bold text-navy-700">
                {d.shortName}
              </span>
              <span className="text-xs text-slate-500">{d.classroomCount || 0} rooms</span>
            </div>
            <h3 className="font-semibold text-slate-900 mt-3">{d.name}</h3>
            <p className="text-xs text-slate-500 mt-1">{d.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

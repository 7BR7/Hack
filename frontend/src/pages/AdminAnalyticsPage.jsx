import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import api from '../services/api';

const COLORS = ['#1e3666', '#3a5fa3', '#10b981', '#f59e0b', '#ef4444', '#6366f1'];

export default function AdminAnalyticsPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/analytics/admin').then((r) => setData(r.data.data));
  }, []);

  if (!data) {
    return <div className="card-enterprise p-8 text-center text-slate-500">Loading analytics...</div>;
  }

  const { summary, charts } = data;
  const cards = [
    { label: 'Buildings', value: summary.totalBuildings },
    { label: 'Departments', value: summary.totalDepartments },
    { label: 'Floors', value: summary.totalFloors },
    { label: 'Classrooms', value: summary.totalClassrooms },
    { label: 'Free Rooms', value: summary.freeClassrooms },
    { label: 'Maintenance Rooms', value: summary.maintenanceClassrooms },
    { label: 'Total Complaints', value: summary.totalComplaints },
    { label: 'Critical Complaints', value: summary.criticalComplaints },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-slate-900">CampusIQ Analytics</h2>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="card-enterprise p-4">
            <div className="text-2xl font-bold text-navy-800">{c.value}</div>
            <div className="text-xs text-slate-500 mt-1">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-enterprise p-5">
          <h3 className="font-semibold text-slate-900 mb-4">Department-wise Classrooms</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.departmentDistribution}>
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#1e3666" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-enterprise p-5">
          <h3 className="font-semibold text-slate-900 mb-4">Classroom Utilization</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={charts.classroomUtilization} dataKey="value" nameKey="name" outerRadius={85} label>
                  {charts.classroomUtilization.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-enterprise p-5">
          <h3 className="font-semibold text-slate-900 mb-4">Monthly Booking Trends</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts.monthlyBookingTrends}>
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="bookings" stroke="#294885" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-enterprise p-5">
          <h3 className="font-semibold text-slate-900 mb-4">Maintenance Categories</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.maintenanceCategoryDistribution}>
                <XAxis dataKey="category" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#3a5fa3" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

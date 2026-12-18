import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CalendarCheck, DoorOpen, QrCode, Wrench, AlertTriangle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import api from '../services/api';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({ classrooms: 0, bookings: 0, issues: 0 });

  useEffect(() => {
    Promise.all([
      api.get('/classrooms?limit=1').catch(() => ({ data: { pagination: { total: 0 } } })),
      api.get('/bookings').catch(() => ({ data: { data: [] } })),
      api.get('/maintenance').catch(() => ({ data: { data: [] } })),
    ]).then(([cRes, bRes, mRes]) => {
      setStats({
        classrooms: cRes.data?.pagination?.total || 0,
        bookings: bRes.data?.data?.length || 0,
        issues: mRes.data?.data?.length || 0,
      });
    });
  }, []);

  return (
    <div className="space-y-6">
      <div className="card-enterprise p-6 bg-gradient-to-r from-navy-900 to-navy-700 text-white">
        <h2 className="text-xl font-bold">Welcome back, {user?.name}</h2>
        <p className="text-sm text-navy-100 mt-1">
          Role: <span className="capitalize font-medium">{user?.role}</span>
          {user?.department?.name ? ` • ${user.department.name}` : ''}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card-enterprise p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-700">
            <DoorOpen className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{stats.classrooms}</div>
            <div className="text-sm text-slate-500">Active Classrooms</div>
          </div>
        </div>

        <div className="card-enterprise p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700">
            <CalendarCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{stats.bookings}</div>
            <div className="text-sm text-slate-500">Bookings</div>
          </div>
        </div>

        <div className="card-enterprise p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-700">
            <Wrench className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">{stats.issues}</div>
            <div className="text-sm text-slate-500">Maintenance Issues</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link to="/classrooms" className="card-enterprise p-5 hover:border-navy-400 transition">
          <Building2 className="h-6 w-6 text-navy-700 mb-2" />
          <h3 className="font-semibold text-slate-900">Search Classrooms</h3>
          <p className="text-sm text-slate-500 mt-1">Filter by department, capacity, facilities, and time slots.</p>
        </Link>

        <Link to="/qr-scanner" className="card-enterprise p-5 hover:border-navy-400 transition">
          <QrCode className="h-6 w-6 text-navy-700 mb-2" />
          <h3 className="font-semibold text-slate-900">Scan Classroom QR</h3>
          <p className="text-sm text-slate-500 mt-1">Instantly identify a room and report infrastructure issues.</p>
        </Link>

        <Link to="/report-issue" className="card-enterprise p-5 hover:border-navy-400 transition">
          <AlertTriangle className="h-6 w-6 text-navy-700 mb-2" />
          <h3 className="font-semibold text-slate-900">Report Maintenance Issue</h3>
          <p className="text-sm text-slate-500 mt-1">Submit a complaint with photos and track resolution.</p>
        </Link>
      </div>
    </div>
  );
}

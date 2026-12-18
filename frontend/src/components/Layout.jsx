import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Search,
  QrCode,
  AlertTriangle,
  CalendarCheck,
  Building2,
  Layers,
  DoorOpen,
  Users,
  Wrench,
  BarChart3,
  LogOut,
  Menu,
  X,
  Bell,
  GraduationCap,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';
import { connectSocket } from '../services/socket';

const NAV_BY_ROLE = {
  student: [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Classroom Search', to: '/classrooms', icon: Search },
    { label: 'QR Scanner', to: '/qr-scanner', icon: QrCode },
    { label: 'Report Issue', to: '/report-issue', icon: AlertTriangle },
    { label: 'My Complaints', to: '/complaints', icon: Wrench },
    { label: 'My Bookings', to: '/bookings', icon: CalendarCheck },
  ],
  faculty: [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Classroom Search', to: '/classrooms', icon: Search },
    { label: 'New Booking', to: '/bookings/new', icon: CalendarCheck },
    { label: 'My Reservations', to: '/bookings', icon: DoorOpen },
    { label: 'Report Issue', to: '/report-issue', icon: AlertTriangle },
  ],
  maintenance: [
    { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Assigned Tasks', to: '/maintenance/tasks', icon: Wrench },
    { label: 'QR Scanner', to: '/qr-scanner', icon: QrCode },
  ],
  admin: [
    { label: 'Admin Dashboard', to: '/dashboard', icon: LayoutDashboard },
    { label: 'Departments', to: '/admin/departments', icon: GraduationCap },
    { label: 'Buildings & Floors', to: '/admin/buildings', icon: Building2 },
    { label: 'Classrooms', to: '/admin/classrooms', icon: DoorOpen },
    { label: 'Bookings', to: '/bookings', icon: CalendarCheck },
    { label: 'Maintenance', to: '/admin/maintenance', icon: Wrench },
    { label: 'Users & Staff', to: '/admin/users', icon: Users },
    { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
  ],
};

export default function Layout({ children }) {
  const { user, token, logout } = useAuthStore();
  const { toasts, addToast, removeToast } = useToastStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) return;
    const socket = connectSocket(token);
    socket.on('booking:created', () => addToast('New classroom booking created', 'info'));
    socket.on('booking:cancelled', () => addToast('A classroom booking was cancelled', 'info'));
    socket.on('booking:expired', () => addToast('A classroom booking expired and room is now available', 'info'));
    socket.on('maintenance:created', () => addToast('New maintenance issue reported', 'warning'));
    socket.on('maintenance:statusChanged', (d) =>
      addToast(`Maintenance status updated to ${d.status}`, 'success')
    );
    return () => {
      socket.off('booking:created');
      socket.off('booking:cancelled');
      socket.off('booking:expired');
      socket.off('maintenance:created');
      socket.off('maintenance:statusChanged');
    };
  }, [token, addToast]);

  const navItems = NAV_BY_ROLE[user?.role] || NAV_BY_ROLE.student;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-navy-950 text-slate-100 transform transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-navy-800">
          <div>
            <div className="text-lg font-bold tracking-tight text-white">CampusIQ</div>
            <div className="text-[11px] text-navy-300">MIT, Anna University</div>
          </div>
          <button className="lg:hidden text-slate-300" onClick={() => setSidebarOpen(false)}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-navy-700 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-navy-900 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-navy-800 p-4">
          <div className="text-sm font-medium text-white truncate">{user?.name}</div>
          <div className="text-xs text-navy-300 capitalize mb-3">
            {user?.role} {user?.department?.shortName ? `• ${user.department.shortName}` : ''}
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg bg-navy-900 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-navy-800 transition"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 flex items-center justify-between bg-white border-b border-slate-200 px-4 sm:px-6 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-sm sm:text-base font-semibold text-slate-800">
              Madras Institute of Technology — Smart Campus
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center rounded-full bg-navy-50 px-2.5 py-1 text-xs font-medium text-navy-700 capitalize">
              {user?.role}
            </span>
            <Bell className="h-5 w-5 text-slate-500" />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {/* Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            onClick={() => removeToast(t.id)}
            className={`cursor-pointer rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg transition ${
              t.type === 'error'
                ? 'bg-red-600'
                : t.type === 'success'
                ? 'bg-emerald-600'
                : t.type === 'warning'
                ? 'bg-amber-600'
                : 'bg-navy-700'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}

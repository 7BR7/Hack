import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ClassroomSearchPage = lazy(() => import('./pages/ClassroomSearchPage'));
const BookingsPage = lazy(() => import('./pages/BookingsPage'));
const QRScannerPage = lazy(() => import('./pages/QRScannerPage'));
const ReportIssuePage = lazy(() => import('./pages/ReportIssuePage'));
const ComplaintsPage = lazy(() => import('./pages/ComplaintsPage'));
const MaintenanceTasksPage = lazy(() => import('./pages/MaintenanceTasksPage'));
const AdminAnalyticsPage = lazy(() => import('./pages/AdminAnalyticsPage'));
const AdminDepartmentsPage = lazy(() => import('./pages/AdminDepartmentsPage'));
const AdminBuildingsPage = lazy(() => import('./pages/AdminBuildingsPage'));
const AdminClassroomsPage = lazy(() => import('./pages/AdminClassroomsPage'));
const AdminMaintenancePage = lazy(() => import('./pages/AdminMaintenancePage'));
const AdminUsersPage = lazy(() => import('./pages/AdminUsersPage'));

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center text-slate-500">Loading...</div>
);

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Layout>
                  <DashboardPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/classrooms"
            element={
              <ProtectedRoute>
                <Layout>
                  <ClassroomSearchPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <Layout>
                  <BookingsPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/bookings/new"
            element={
              <ProtectedRoute roles={['faculty', 'admin']}>
                <Layout>
                  <ClassroomSearchPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/qr-scanner"
            element={
              <ProtectedRoute>
                <Layout>
                  <QRScannerPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/report-issue"
            element={
              <ProtectedRoute>
                <Layout>
                  <ReportIssuePage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/complaints"
            element={
              <ProtectedRoute>
                <Layout>
                  <ComplaintsPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/maintenance/tasks"
            element={
              <ProtectedRoute roles={['maintenance', 'admin']}>
                <Layout>
                  <MaintenanceTasksPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <ProtectedRoute roles={['admin']}>
                <Layout>
                  <AdminAnalyticsPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/departments"
            element={
              <ProtectedRoute roles={['admin']}>
                <Layout>
                  <AdminDepartmentsPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/buildings"
            element={
              <ProtectedRoute roles={['admin']}>
                <Layout>
                  <AdminBuildingsPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/classrooms"
            element={
              <ProtectedRoute roles={['admin']}>
                <Layout>
                  <AdminClassroomsPage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/maintenance"
            element={
              <ProtectedRoute roles={['admin']}>
                <Layout>
                  <AdminMaintenancePage />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute roles={['admin']}>
                <Layout>
                  <AdminUsersPage />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

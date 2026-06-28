import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layout Templates & Shell Assemblies
import PublicLayout from './layouts/PublicLayout';
import ProtectedRoute from './layouts/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout'; 

// Views (Full Page Contexts)
import LandingPage from './views/LandingPage';
import Login from './views/LoginForm';
import Register from './views/RegisterForm';
import ResourceExplorer from './views/ResourceExplorer';
import TeacherRoster from './views/TeacherRoster';
import Unauthorized from './views/Unauthorized';

// 🚀 Components (Modular Sub-Dashboards)
import StudentDashboard from './components/StudentDashboard';
import TeacherDashboard from './components/TeacherDashboard';

// Dynamic Router Dispatcher Switch
const DashboardDispatcher = () => {
  const currentRole = localStorage.getItem('user_role');
  return currentRole === 'teacher' ? <TeacherDashboard /> : <StudentDashboard />;
};

export const AppRoutes = () => {
  return (
    <Routes>
      {/* 🔓 PUBLIC PAGES */}
      <Route path="/" element={<LandingPage />} />
      <Route element={<PublicLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
      </Route>

      {/* 🔐 PROTECTED APPLICATION DASHBOARDS */}
      <Route element={<ProtectedRoute allowedRoles={['student', 'teacher']} />}>
        <Route element={<DashboardLayout />}>
          
          {/* Main workspace entryway */}
          <Route path="/dashboard" element={<DashboardDispatcher />} />
          
          <Route path="/explore" element={<ResourceExplorer />} />

          {/* Teacher Dedicated Permission Routings */}
          <Route path="/roster" element={<ProtectedRoute allowedRoles={['teacher']} />}>
            <Route index element={<TeacherRoster />} />
          </Route>
        </Route>
      </Route>

      {/* FALLBACK ROOT REDIRECT */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
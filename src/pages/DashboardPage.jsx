// 📁 src/pages/DashboardPage.jsx

import React from 'react';
import { useAuth } from '../context/AuthContext';
import ClientDashboard from '../components/dashboard/ClientDashboard';
import EditorDashboard from '../components/dashboard/EditorDashboard';
import CameramanDashboard from '../components/dashboard/CameramanDashboard'; // 🔥 AGREGADO
import AdminDashboard from '../components/dashboard/AdminDashboard';

const DashboardPage = () => {
  const { currentUser } = useAuth();

  // 🔥 CLIENTE
  if (currentUser?.role === 'cliente') {
    return <ClientDashboard />;
  }

  // 🔥 CAMARÓGRAFO - Dashboard separado
  if (currentUser?.role === 'camarografo') {
    return <CameramanDashboard />;
  }

  // 🔥 EDITOR - Dashboard separado
  if (currentUser?.role === 'editor') {
    return <EditorDashboard />;
  }

  // 🔥 ADMINISTRADOR
  if (currentUser?.role === 'administrador') {
    return <AdminDashboard />;
  }

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Cargando dashboard...</p>
      </div>
    </div>
  );
};

export default DashboardPage;
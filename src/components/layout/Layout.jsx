// 📁 src/components/layout/Layout.jsx

import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Video, Users, UserCog, FileText, LogOut, Calendar, ClipboardList } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Layout = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavigationItems = () => {
    const role = currentUser?.role;

    if (role === 'administrador') {
      return [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/events', icon: Video, label: 'Grabaciones' },
        { path: '/reuniones', icon: ClipboardList, label: 'Reuniones' },
        { path: '/calendar', icon: Calendar, label: 'Calendario' },
        { path: '/users', icon: UserCog, label: 'Usuarios' },
        { path: '/reports', icon: FileText, label: 'Reportes' }
      ];
    }

    if (role === 'editor' || role === 'camarografo') {
      return [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/reuniones', icon: ClipboardList, label: 'Reuniones' },
        { path: '/calendar', icon: Calendar, label: 'Calendario' }
      ];
    }

    if (role === 'cliente') {
      return [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Mis Proyectos' },
        { path: '/reuniones', icon: ClipboardList, label: 'Reuniones' }
      ];
    }

    return [];
  };

  const navigationItems = getNavigationItems();

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Video className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Gestión de Eventos</h1>
                <p className="text-xs text-gray-600">Sistema de Marketing</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{currentUser?.fullName}</p>
                <p className="text-xs text-gray-500 capitalize">{currentUser?.role}</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                <LogOut size={18} />
                Salir
              </button>
            </div>
          </div>

          <nav className="flex gap-1 border-t border-gray-200 mt-4">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className="flex items-center gap-2 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition border-b-2 border-transparent hover:border-blue-600"
                >
                  <Icon size={20} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
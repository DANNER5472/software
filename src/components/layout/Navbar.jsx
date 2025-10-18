// 📁 src/components/layout/Navbar.jsx

import React from 'react';
import { NavLink } from 'react-router-dom';
import { Calendar, Video, Users as UsersIcon, FileText, User, Film, ClipboardList } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { currentUser } = useAuth();

  const navItems = [
    { 
      path: '/dashboard', 
      label: 'Dashboard', 
      icon: Calendar,
      roles: ['administrador', 'editor', 'camarografo', 'cliente']
    },
    { 
      path: '/events', 
      label: 'Eventos', 
      icon: Video,
      roles: ['administrador'] // SOLO ADMIN
    },
    { 
      path: '/meetings', 
      label: 'Reuniones', 
      icon: ClipboardList,
      roles: ['administrador', 'editor', 'camarografo', 'cliente'] // Todos pueden ver
    },
    { 
      path: '/clients', 
      label: 'Clientes', 
      icon: UsersIcon,
      roles: ['administrador'] // SOLO ADMIN
    },
    { 
      path: '/videos', 
      label: 'Videos', 
      icon: Film,
      roles: ['administrador', 'editor', 'camarografo'] // Admin, Editor y Camarógrafo
    },
    { 
      path: '/users', 
      label: 'Usuarios', 
      icon: User,
      roles: ['administrador'] // SOLO ADMIN
    },
    { 
      path: '/reports', 
      label: 'Reportes', 
      icon: FileText,
      roles: ['administrador'] // SOLO ADMIN
    },
  ];

  const visibleItems = navItems.filter(item => 
    item.roles.includes(currentUser?.role)
  );

  return (
    <nav className="bg-white border-b">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex gap-4">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `px-4 py-3 border-b-2 transition flex items-center gap-2 ${
                    isActive
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-gray-800'
                  }`
                }
              >
                <Icon size={18} />
                {item.label}
              </NavLink>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
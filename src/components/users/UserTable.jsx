import React from 'react';
import { Trash2, Edit, User } from 'lucide-react';
import { useUsers } from '../../context/UserContext';

const UserTable = ({ onEdit }) => {
  const { users, deleteUser } = useUsers();

  const getRoleBadge = (role) => {
    const badges = {
      administrador: 'bg-red-100 text-red-800',
      editor: 'bg-blue-100 text-blue-800',
      camarografo: 'bg-green-100 text-green-800',
      cliente: 'bg-yellow-100 text-yellow-800'
    };
    return badges[role] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usuario</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rol</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teléfono</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {users.map(user => (
            <tr key={user.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 text-sm">
                <div className="flex items-center gap-2">
                  <User size={16} className="text-gray-400" />
                  <span className="font-medium text-gray-800">{user.username}</span>
                </div>
              </td>
              <td className="px-6 py-4 text-sm text-gray-600">{user.fullName}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${getRoleBadge(user.role)}`}>
                  {user.role}
                </span>
              </td>
              <td className="px-6 py-4 text-sm text-gray-600">{user.phone || '-'}</td>
              <td className="px-6 py-4 flex gap-2">
                <button
                  onClick={() => onEdit(user)}
                  className="text-blue-600 hover:text-blue-800"
                  title="Editar"
                >
                  <Edit size={18} />
                </button>
                <button
                  onClick={() => {
                    if (window.confirm('¿Seguro que deseas eliminar este usuario?')) {
                      deleteUser(user.id);
                    }
                  }}
                  className="text-red-600 hover:text-red-800"
                  title="Eliminar"
                >
                  <Trash2 size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UserTable;
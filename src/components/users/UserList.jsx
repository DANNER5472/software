import React, { useState } from 'react';
import UserForm from './UserForm';
import UserTable from './UserTable';
import { Plus } from 'lucide-react';

const UserList = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const handleEdit = (user) => {
    setEditingUser(user);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingUser(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Gestión de Usuarios</h2>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <Plus size={18} />
          Nuevo Usuario
        </button>
      </div>

      {showForm && (
        <UserForm 
          user={editingUser} 
          onClose={handleCloseForm} 
        />
      )}

      <UserTable onEdit={handleEdit} />
    </div>
  );
};

export default UserList;
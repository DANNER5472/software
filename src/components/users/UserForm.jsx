import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useUsers } from '../../context/UserContext';

const UserForm = ({ user, onClose }) => {
  const { addUser, updateUser } = useUsers();
  const [formData, setFormData] = useState({
    fullName: '',
    password: '',
    role: 'editor',
    email: '',
    phone: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName,
        password: '',
        role: user.role,
        email: user.email,
        phone: user.phone
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData(prev => {
      const newData = {
        ...prev,
        [name]: value
      };
      
      // Si cambia el nombre, regenerar el email automáticamente
      if (name === 'fullName' && !user) {
        newData.email = generateEmail(value);
      }
      
      return newData;
    });
  };

  const generateUsername = (fullName) => {
    if (fullName) {
      return fullName.toLowerCase().replace(/\s+/g, '.');
    }
    return '';
  };

  const generateEmail = (fullName) => {
    if (fullName) {
      const username = fullName.toLowerCase().replace(/\s+/g, '.');
      return `${username}@marketing.com`;
    }
    return '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const username = generateUsername(formData.fullName);
    
    const userData = {
      ...formData,
      username
    };

    if (user && !formData.password) {
      userData.password = user.password;
    }
    
    if (user) {
      updateUser(user.id, userData);
    } else {
      addUser(userData);
    }
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-bold text-gray-800">
            {user ? 'Editar Usuario' : 'Nuevo Usuario'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6" autoComplete="off">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nombre Completo *
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
                autoComplete="off"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Ej: Danner Jamanca"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rol *
              </label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="administrador">Administrador</option>
                <option value="editor">Editor</option>
                <option value="camarografo">Camarógrafo</option>
                <option value="cliente">Cliente</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contraseña {!user && '*'}
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required={!user}
                autoComplete="new-password"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder={user ? 'Dejar vacío para no cambiar' : 'Mínimo 6 caracteres'}
              />
              {user && (
                <p className="text-xs text-gray-500 mt-1">
                  Dejar vacío si no deseas cambiar la contraseña
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Teléfono
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                autoComplete="off"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="70000000"
              />
            </div>
          </div>

          <div className="mt-4 p-3 bg-blue-50 rounded-lg space-y-2">
            <p className="text-sm text-blue-800">
              <strong>Usuario:</strong>{' '}
              {generateUsername(formData.fullName) || 'Complete el nombre'}
            </p>
            <p className="text-sm text-blue-800">
              <strong>Email:</strong>{' '}
              {formData.email || 'Se generará automáticamente'}
            </p>
          </div>

          <div className="flex gap-4 mt-6">
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
            >
              {user ? 'Actualizar' : 'Crear Usuario'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400 transition"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserForm;
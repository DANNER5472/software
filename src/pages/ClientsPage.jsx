// 📁 src/pages/ClientsPage.jsx

import React, { useMemo } from 'react';
import { Users, Mail, Phone, Building, MapPin } from 'lucide-react';
import { useClients } from '../context/ClientContext';
import { useUsers } from '../context/UserContext';

const ClientsPage = () => {
  const { clients } = useClients();
  const { users } = useUsers();

  // Combinar clientes comerciales y usuarios con rol "cliente"
  const allClients = useMemo(() => {
    const clientList = [];

    // Agregar clientes de la tabla clientes
    clients.forEach(client => {
      clientList.push({
        id: `client-${client.id}`,
        name: client.name,
        email: client.email,
        phone: client.phone,
        company: client.company,
        address: client.address,
        createdAt: client.createdAt,
        type: 'comercial'
      });
    });

    // Agregar usuarios con rol "cliente"
    users.filter(u => u.role === 'cliente').forEach(user => {
      clientList.push({
        id: `user-${user.id}`,
        name: user.fullName,
        email: user.email,
        phone: user.phone,
        company: 'Usuario del sistema',
        address: '',
        createdAt: user.createdAt,
        type: 'usuario'
      });
    });

    return clientList;
  }, [clients, users]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md p-6">
        {/* Aquí puedes agregar filtros o búsqueda si lo necesitas */}
      </div>

      {/* Lista de Clientes */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold">Lista de Clientes</h3>
              <p className="text-green-100 text-sm mt-1">{allClients.length} clientes registrados</p>
            </div>
            <Users size={48} className="text-green-200" />
          </div>
        </div>

        {allClients.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="mx-auto text-gray-300 mb-4" size={80} />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No hay clientes registrados</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
            {allClients.map((client) => (
              <div key={client.id} className="bg-gradient-to-br from-white to-gray-50 border-2 border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all hover:border-green-400">
                <div className="flex items-start justify-between mb-4">
                  <div className="p-3 bg-green-100 rounded-full">
                    <Users className="text-green-600" size={24} />
                  </div>
                  <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                    client.type === 'comercial' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {client.type === 'comercial' ? 'Cliente' : 'Usuario Cliente'}
                  </span>
                </div>

                <h4 className="text-xl font-bold text-gray-900 mb-3">{client.name}</h4>

                <div className="space-y-2">
                  {client.email && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Mail size={16} className="text-gray-400" />
                      <span className="truncate">{client.email}</span>
                    </div>
                  )}

                  {client.phone && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone size={16} className="text-gray-400" />
                      <span>{client.phone}</span>
                    </div>
                  )}

                  {client.company && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Building size={16} className="text-gray-400" />
                      <span className="truncate">{client.company}</span>
                    </div>
                  )}

                  {client.address && (
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <MapPin size={16} className="text-gray-400" />
                      <span className="line-clamp-1">{client.address}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500">
                    Registrado: {new Date(client.createdAt).toLocaleDateString('es-ES')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientsPage;
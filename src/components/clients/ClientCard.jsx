import React from 'react';
import { Users, Mail, Phone, Trash2, Building } from 'lucide-react';
import { useClients } from '../../context/ClientContext';

const ClientCard = ({ client }) => {
  const { deleteClient } = useClients();

  return (
    <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
      <div className="flex justify-between items-start mb-4">
        <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center">
          <Users className="text-blue-600" size={24} />
        </div>
        <button
          onClick={() => deleteClient(client.id)}
          className="text-red-600 hover:text-red-800"
          title="Eliminar"
        >
          <Trash2 size={18} />
        </button>
      </div>
      
      <h3 className="font-semibold text-gray-800 mb-3 text-lg">{client.name}</h3>
      
      <div className="space-y-2 text-sm text-gray-600">
        {client.company && (
          <div className="flex items-center gap-2">
            <Building size={16} />
            <span>{client.company}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Mail size={16} />
          <span>{client.email}</span>
        </div>
        <div className="flex items-center gap-2">
          <Phone size={16} />
          <span>{client.phone}</span>
        </div>
      </div>
    </div>
  );
};

export default ClientCard;
import React from 'react';
import ClientForm from './ClientForm';
import ClientCard from './ClientCard';
import { useClients } from '../../context/ClientContext';

const ClientList = () => {
  const { clients } = useClients();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Gestión de Clientes</h2>

      <ClientForm />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {clients.map(client => (
          <ClientCard key={client.id} client={client} />
        ))}
      </div>
    </div>
  );
};

export default ClientList;
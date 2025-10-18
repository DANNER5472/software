import React from 'react';
import { Trash2, Edit } from 'lucide-react';
import { useEvents } from '../../context/EventContext';

const EventTable = () => {
  const { events, deleteEvent } = useEvents();

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Evento</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {events.map(event => (
            <tr key={event.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 text-sm text-gray-800">{event.title}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{event.date}</td>
              <td className="px-6 py-4 text-sm text-gray-600 capitalize">{event.type}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{event.client}</td>
              <td className="px-6 py-4">
                <span className={`px-2 py-1 rounded-full text-xs ${
                  event.status === 'confirmado' 
                    ? 'bg-green-100 text-green-800' 
                    : event.status === 'cancelado'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {event.status}
                </span>
              </td>
              <td className="px-6 py-4 flex gap-2">
                <button
                  className="text-blue-600 hover:text-blue-800"
                  title="Editar"
                >
                  <Edit size={18} />
                </button>
                <button
                  onClick={() => deleteEvent(event.id)}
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

export default EventTable;
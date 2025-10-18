import React from 'react';
import { useEvents } from '../../context/EventContext';

const StatusChart = () => {
  const { events, getEventsByStatus } = useEvents();

  const confirmados = getEventsByStatus('confirmado').length;
  const pendientes = getEventsByStatus('pendiente').length;
  const cancelados = getEventsByStatus('cancelado').length;

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-4">Estado de Eventos</h3>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Confirmados</span>
          <div className="flex items-center gap-3">
            <div className="w-32 bg-gray-200 rounded-full h-3">
              <div 
                className="bg-green-600 h-3 rounded-full"
                style={{ width: `${(confirmados / events.length) * 100}%` }}
              ></div>
            </div>
            <span className="font-bold text-green-600 w-8">{confirmados}</span>
          </div>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Pendientes</span>
          <div className="flex items-center gap-3">
            <div className="w-32 bg-gray-200 rounded-full h-3">
              <div 
                className="bg-yellow-600 h-3 rounded-full"
                style={{ width: `${(pendientes / events.length) * 100}%` }}
              ></div>
            </div>
            <span className="font-bold text-yellow-600 w-8">{pendientes}</span>
          </div>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-gray-600">Cancelados</span>
          <div className="flex items-center gap-3">
            <div className="w-32 bg-gray-200 rounded-full h-3">
              <div 
                className="bg-red-600 h-3 rounded-full"
                style={{ width: `${(cancelados / events.length) * 100}%` }}
              ></div>
            </div>
            <span className="font-bold text-red-600 w-8">{cancelados}</span>
          </div>
        </div>

        <div className="pt-4 border-t">
          <div className="flex justify-between items-center">
            <span className="text-gray-700 font-medium">Total</span>
            <span className="font-bold text-gray-800">{events.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatusChart;
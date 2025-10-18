import React from 'react';
import { useEvents } from '../../context/EventContext';

const EventStats = () => {
  const { events, getEventsByType } = useEvents();

  const reuniones = getEventsByType('reunion').length;
  const grabaciones = getEventsByType('grabacion').length;

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-4">Eventos por Tipo</h3>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Reuniones</span>
          <div className="flex items-center gap-3">
            <div className="w-32 bg-gray-200 rounded-full h-3">
              <div 
                className="bg-blue-600 h-3 rounded-full"
                style={{ width: `${(reuniones / events.length) * 100}%` }}
              ></div>
            </div>
            <span className="font-bold text-blue-600 w-8">{reuniones}</span>
          </div>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Grabaciones</span>
          <div className="flex items-center gap-3">
            <div className="w-32 bg-gray-200 rounded-full h-3">
              <div 
                className="bg-purple-600 h-3 rounded-full"
                style={{ width: `${(grabaciones / events.length) * 100}%` }}
              ></div>
            </div>
            <span className="font-bold text-purple-600 w-8">{grabaciones}</span>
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

export default EventStats;
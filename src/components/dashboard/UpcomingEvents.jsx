import React from 'react';

const UpcomingEvents = ({ events }) => {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-4">Próximos Eventos</h3>
      <div className="space-y-3">
        {events.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No hay eventos próximos</p>
        ) : (
          events.map(event => (
            <div key={event.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <p className="font-medium text-gray-800">{event.title}</p>
                <p className="text-sm text-gray-600">{event.client} - {event.date}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                event.status === 'confirmado' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-yellow-100 text-yellow-800'
              }`}>
                {event.status}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default UpcomingEvents;
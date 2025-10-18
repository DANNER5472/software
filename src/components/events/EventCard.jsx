import React from 'react';
import { Calendar, MapPin, User } from 'lucide-react';

const EventCard = ({ event }) => {
  return (
    <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-semibold text-gray-800">{event.title}</h3>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
          event.status === 'confirmado' 
            ? 'bg-green-100 text-green-800' 
            : 'bg-yellow-100 text-yellow-800'
        }`}>
          {event.status}
        </span>
      </div>
      
      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <Calendar size={16} />
          <span>{event.date}</span>
        </div>
        <div className="flex items-center gap-2">
          <User size={16} />
          <span>{event.client}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin size={16} />
          <span className="capitalize">{event.type}</span>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
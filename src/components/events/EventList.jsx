import React from 'react';
import EventForm from './EventForm';
import EventTable from './EventTable';

const EventList = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Gestión de Eventos</h2>
      </div>

      <EventForm />
      <EventTable />
    </div>
  );
};

export default EventList;
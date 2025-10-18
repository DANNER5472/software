// 📁 src/context/CalendarContext.jsx

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useEvents } from './EventContext';
import { useAuth } from './AuthContext';

const CalendarContext = createContext();

export const CalendarProvider = ({ children }) => {
  const { events } = useEvents();
  const { currentUser } = useAuth();
  const [calendarEvents, setCalendarEvents] = useState([]);

  useEffect(() => {
    if (!currentUser || !events) return;

    const role = currentUser.role;
    let filteredEvents = [];

    // Separar grabaciones y reuniones
    const grabaciones = events.filter(e => !e.type?.startsWith('reunion_'));
    const reuniones = events.filter(e => e.type?.startsWith('reunion_'));

    if (role === 'administrador') {
      // ===== GRABACIONES =====
      filteredEvents = grabaciones.map(event => ({
        id: event.id,
        title: event.title,
        date: event.date,
        hora: event.hora,
        duracion: event.duracion,
        deliveryDate: event.deliveryDate,
        type: event.type,
        client: event.client,
        cameraman: event.cameraman,
        editor: event.editor,
        location: event.location,
        status: event.status,
        eventType: 'recording',
        assignedTo: event.cameraman
      }));

      // Agregar eventos de ENTREGA
      grabaciones.forEach(event => {
        if (event.deliveryDate && event.editor) {
          filteredEvents.push({
            id: `delivery-${event.id}`,
            title: `${event.title} (Entrega)`,
            date: event.deliveryDate,
            type: event.type,
            client: event.client,
            cameraman: event.cameraman,
            editor: event.editor,
            location: event.location,
            status: event.status,
            eventType: 'delivery',
            assignedTo: event.editor
          });
        }
      });

      // ===== REUNIONES =====
      reuniones.forEach(reunion => {
        filteredEvents.push({
          id: `reunion-${reunion.id}`,
          title: reunion.title,
          date: reunion.date,
          hora: reunion.hora,
          duracion: reunion.duracion,
          type: reunion.type,
          participants: reunion.participants,
          location: reunion.location,
          agenda: reunion.agenda,
          status: reunion.status,
          eventType: 'meeting',
          meetingType: reunion.type
        });
      });

    } else if (role === 'camarografo') {
      // ===== GRABACIONES =====
      filteredEvents = grabaciones
        .filter(event => event.cameraman === currentUser.fullName)
        .map(event => ({
          id: event.id,
          title: event.title,
          date: event.date,
          hora: event.hora,
          duracion: event.duracion,
          type: event.type,
          client: event.client,
          location: event.location,
          status: event.status,
          eventType: 'recording',
          assignedTo: event.cameraman
        }));

      // ===== REUNIONES =====
      reuniones
        .filter(reunion => 
          reunion.type === 'reunion_camarografo' && 
          reunion.participants?.includes(currentUser.fullName)
        )
        .forEach(reunion => {
          filteredEvents.push({
            id: `reunion-${reunion.id}`,
            title: reunion.title,
            date: reunion.date,
            hora: reunion.hora,
            duracion: reunion.duracion,
            type: reunion.type,
            participants: reunion.participants,
            location: reunion.location,
            agenda: reunion.agenda,
            status: reunion.status,
            eventType: 'meeting',
            meetingType: reunion.type
          });
        });

    } else if (role === 'editor') {
      // ===== GRABACIONES =====
      filteredEvents = grabaciones
        .filter(event => event.editor === currentUser.fullName && event.deliveryDate)
        .map(event => ({
          id: `delivery-${event.id}`,
          title: `${event.title} (Entrega)`,
          date: event.deliveryDate,
          type: event.type,
          client: event.client,
          cameraman: event.cameraman,
          location: event.location,
          status: event.status,
          eventType: 'delivery',
          assignedTo: event.editor
        }));

      // ===== REUNIONES =====
      reuniones
        .filter(reunion => 
          reunion.type === 'reunion_editor' && 
          reunion.participants?.includes(currentUser.fullName)
        )
        .forEach(reunion => {
          filteredEvents.push({
            id: `reunion-${reunion.id}`,
            title: reunion.title,
            date: reunion.date,
            hora: reunion.hora,
            duracion: reunion.duracion,
            type: reunion.type,
            participants: reunion.participants,
            location: reunion.location,
            agenda: reunion.agenda,
            status: reunion.status,
            eventType: 'meeting',
            meetingType: reunion.type
          });
        });

    } else if (role === 'cliente') {
      // ===== GRABACIONES =====
      filteredEvents = grabaciones
        .filter(event => event.client === currentUser.fullName)
        .map(event => ({
          id: event.id,
          title: event.title,
          date: event.date,
          hora: event.hora,
          duracion: event.duracion,
          type: event.type,
          client: event.client,
          location: event.location,
          status: event.status,
          eventType: 'recording'
        }));

      // ===== REUNIONES =====
      reuniones
        .filter(reunion => 
          reunion.type === 'reunion_empresa' && 
          reunion.participants?.includes(currentUser.fullName)
        )
        .forEach(reunion => {
          filteredEvents.push({
            id: `reunion-${reunion.id}`,
            title: reunion.title,
            date: reunion.date,
            hora: reunion.hora,
            duracion: reunion.duracion,
            type: reunion.type,
            participants: reunion.participants,
            location: reunion.location,
            agenda: reunion.agenda,
            status: reunion.status,
            eventType: 'meeting',
            meetingType: reunion.type
          });
        });
    }

    setCalendarEvents(filteredEvents);
  }, [events, currentUser]);

  return (
    <CalendarContext.Provider value={{ calendarEvents }}>
      {children}
    </CalendarContext.Provider>
  );
};

export const useCalendar = () => {
  const context = useContext(CalendarContext);
  if (!context) {
    throw new Error('useCalendar debe usarse dentro de CalendarProvider');
  }
  return context;
};
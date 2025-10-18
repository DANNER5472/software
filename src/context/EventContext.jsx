import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSocket } from './SocketContext';

const EventContext = createContext();

export const EventProvider = ({ children }) => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const { socket } = useSocket();

  const fetchEvents = async () => {
    try {
      console.log('🔄 Cargando eventos...');
      
      // ✅ SOLUCIÓN: Cargar grabaciones Y reuniones
      const [eventsResponse, reunionesResponse] = await Promise.all([
        fetch('http://localhost:5001/api/events'),
        fetch('http://localhost:5001/api/reuniones')
      ]);

      const eventsData = eventsResponse.ok ? await eventsResponse.json() : [];
      const reunionesData = reunionesResponse.ok ? await reunionesResponse.json() : [];

      // ✅ Combinar ambos arrays
      const allEvents = [...eventsData, ...reunionesData];
      
      console.log('✅ Eventos cargados:');
      console.log('  - Grabaciones:', eventsData.length);
      console.log('  - Reuniones:', reunionesData.length);
      console.log('  - Total:', allEvents.length);
      
      setEvents(allEvents);
    } catch (error) {
      console.error('❌ Error al cargar eventos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (!socket) return;

    // Evento de grabación creado
    socket.on('event:created', (newEvent) => {
      console.log('🔔 Nueva grabación creada:', newEvent);
      setEvents(prev => [newEvent, ...prev]);
      showNotification('✅ Nueva grabación creada: ' + newEvent.title);
    });

    // Evento de grabación actualizado
    socket.on('event:updated', (updatedEvent) => {
      console.log('🔔 Grabación actualizada:', updatedEvent);
      setEvents(prev => prev.map(e => 
        e.id === updatedEvent.id ? updatedEvent : e
      ));
      showNotification('📝 Grabación actualizada: ' + updatedEvent.title);
    });

    // Evento de grabación eliminado
    socket.on('event:deleted', ({ id }) => {
      console.log('🔔 Grabación eliminada:', id);
      setEvents(prev => prev.filter(e => e.id !== id));
      showNotification('🗑️ Grabación eliminada');
    });

    // ✅ NUEVO: Eventos de reuniones
    socket.on('reunion:created', (newReunion) => {
      console.log('🔔 Nueva reunión creada:', newReunion);
      setEvents(prev => [newReunion, ...prev]);
      showNotification('✅ Nueva reunión creada: ' + newReunion.title);
    });

    socket.on('reunion:updated', (updatedReunion) => {
      console.log('🔔 Reunión actualizada:', updatedReunion);
      setEvents(prev => prev.map(e => 
        e.id === updatedReunion.id ? updatedReunion : e
      ));
      showNotification('📝 Reunión actualizada: ' + updatedReunion.title);
    });

    socket.on('reunion:deleted', ({ id }) => {
      console.log('🔔 Reunión eliminada:', id);
      setEvents(prev => prev.filter(e => e.id !== id));
      showNotification('🗑️ Reunión eliminada');
    });

    // Proyecto actualizado (cuando se sube/elimina video)
    socket.on('project:updated', ({ projectId, status }) => {
      console.log('🔔 Proyecto actualizado:', projectId, status);
      setEvents(prev => prev.map(e => 
        e.id === projectId ? { ...e, status } : e
      ));
    });

    return () => {
      socket.off('event:created');
      socket.off('event:updated');
      socket.off('event:deleted');
      socket.off('reunion:created');
      socket.off('reunion:updated');
      socket.off('reunion:deleted');
      socket.off('project:updated');
    };
  }, [socket]);

  const addEvent = (newEvent) => {
    setEvents(prev => [...prev, newEvent]);
  };

  const updateEvent = async (id, updatedData) => {
    try {
      const response = await fetch(`http://localhost:5001/api/events/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData)
      });

      if (response.ok) {
        setEvents(prev => prev.map(e => e.id === id ? { ...e, ...updatedData } : e));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error al actualizar evento:', error);
      return false;
    }
  };

  const deleteEvent = (id) => {
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  const refreshEvents = () => {
    console.log('🔄 Refrescando todos los eventos...');
    fetchEvents();
  };

  const showNotification = (message) => {
    const notification = document.createElement('div');
    notification.innerHTML = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #3b82f6;
      color: white;
      padding: 16px 24px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 9999;
      font-weight: 600;
      animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease-in';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  };

  return (
    <EventContext.Provider value={{ 
      events, 
      loading,
      addEvent, 
      updateEvent, 
      deleteEvent,
      refreshEvents
    }}>
      {children}
    </EventContext.Provider>
  );
};

export const useEvents = () => {
  const context = useContext(EventContext);
  if (!context) {
    throw new Error('useEvents debe usarse dentro de EventProvider');
  }
  return context;
};
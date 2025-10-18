// 📁 src/components/dashboard/ClientDashboard.jsx - COMPLETO Y ACTUALIZADO

import React from 'react';
import { Calendar, Video, Clock, CheckCircle, AlertCircle, MapPin, Users } from 'lucide-react';
import { useEvents } from '../../context/EventContext';
import { useAuth } from '../../context/AuthContext';

const ClientDashboard = () => {
  const { events } = useEvents();
  const { currentUser } = useAuth();

  const formatTime = (time) => {
    if (!time) return '';
    const timeStr = time.toString();
    const [hours, minutes] = timeStr.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return displayHours + ':' + String(minutes).padStart(2, '0') + ' ' + period;
  };

  // Filtrar eventos del cliente (grabaciones + reuniones donde está en participantes)
  const myEvents = events.filter(event => {
    // Si es reunión, verificar que esté en participantes
    if (event.type?.startsWith('reunion_')) {
      return event.participants && event.participants.includes(currentUser?.fullName);
    }
    // Si es grabación, verificar que sea su evento
    return event.client === currentUser?.fullName;
  });

  // Separar grabaciones y reuniones
  const myProjects = myEvents.filter(e => !e.type?.startsWith('reunion_'));
  const myMeetings = myEvents.filter(e => e.type?.startsWith('reunion_'));

  // Estadísticas
  const completedProjects = myProjects.filter(p => p.status === 'completado').length;
  const inProgressProjects = myProjects.filter(p => p.status === 'en_edicion').length;
  const pendingProjects = myProjects.filter(p => p.status === 'pendiente').length;

  // Próximos eventos
  const upcomingEvents = myEvents
    .filter(e => new Date(e.date) >= new Date(new Date().setHours(0, 0, 0, 0)))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 10);

  const getStatusBadge = (status) => {
    const badges = {
      pendiente: 'bg-yellow-100 text-yellow-800',
      en_edicion: 'bg-blue-100 text-blue-800',
      completado: 'bg-green-100 text-green-800'
    };
    const labels = {
      pendiente: 'Pendiente',
      en_edicion: 'En Edición',
      completado: 'Completado'
    };
    return (
      <span className={'px-3 py-1 rounded-full text-xs font-semibold ' + (badges[status] || 'bg-gray-100 text-gray-800')}>
        {labels[status] || status}
      </span>
    );
  };

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-xl shadow-lg p-6 text-white">
        <h1 className="text-3xl font-bold">Dashboard Cliente</h1>
        <p className="text-green-100 mt-2">Bienvenido, {currentUser?.fullName}</p>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium uppercase">Mis Grabaciones</p>
              <p className="text-4xl font-bold text-gray-900 mt-2">{myProjects.length}</p>
            </div>
            <div className="bg-blue-100 p-4 rounded-full">
              <Video size={32} className="text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium uppercase">Mis Reuniones</p>
              <p className="text-4xl font-bold text-gray-900 mt-2">{myMeetings.length}</p>
            </div>
            <div className="bg-purple-100 p-4 rounded-full">
              <Users size={32} className="text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium uppercase">En Proceso</p>
              <p className="text-4xl font-bold text-gray-900 mt-2">{inProgressProjects}</p>
            </div>
            <div className="bg-yellow-100 p-4 rounded-full">
              <Clock size={32} className="text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium uppercase">Completados</p>
              <p className="text-4xl font-bold text-gray-900 mt-2">{completedProjects}</p>
            </div>
            <div className="bg-green-100 p-4 rounded-full">
              <CheckCircle size={32} className="text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Próximos Eventos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Próximas Grabaciones */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Video size={24} className="text-blue-600" />
            Mis Próximas Grabaciones
          </h3>
          
          {upcomingEvents.filter(e => !e.type?.startsWith('reunion_')).length === 0 ? (
            <p className="text-gray-500 text-center py-8">No hay grabaciones próximas</p>
          ) : (
            <div className="space-y-3">
              {upcomingEvents
                .filter(e => !e.type?.startsWith('reunion_'))
                .slice(0, 5)
                .map((event) => (
                  <div key={event.id} className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900">{event.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          📅 {new Date(event.date).toLocaleDateString('es-ES', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                          {event.hora && ' • ⏰ ' + formatTime(event.hora)}
                        </p>
                        {event.location && (
                          <p className="text-sm text-gray-600 flex items-start gap-1 mt-1">
                            <MapPin size={14} className="mt-0.5 flex-shrink-0" />
                            <span>{event.location}</span>
                          </p>
                        )}
                        {event.cameraman && (
                          <p className="text-sm text-gray-600">
                            📹 Camarógrafo: {event.cameraman}
                          </p>
                        )}
                        {event.editor && (
                          <p className="text-sm text-gray-600">
                            ✂️ Editor: {event.editor}
                          </p>
                        )}
                      </div>
                      {getStatusBadge(event.status)}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Próximas Reuniones */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Users size={24} className="text-purple-600" />
            Mis Próximas Reuniones
          </h3>
          
          {upcomingEvents.filter(e => e.type?.startsWith('reunion_')).length === 0 ? (
            <p className="text-gray-500 text-center py-8">No hay reuniones próximas</p>
          ) : (
            <div className="space-y-3">
              {upcomingEvents
                .filter(e => e.type?.startsWith('reunion_'))
                .slice(0, 5)
                .map((event) => (
                  <div key={event.id} className="border-l-4 border-purple-500 bg-purple-50 p-4 rounded">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900">{event.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          📅 {new Date(event.date).toLocaleDateString('es-ES', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                          {event.hora && ' • ⏰ ' + formatTime(event.hora)}
                        </p>
                        {event.participants && (
                          <p className="text-sm text-gray-600">
                            👥 {event.participants}
                          </p>
                        )}
                        <p className="text-sm text-gray-600">
                          {event.modalidad === 'virtual' ? '💻 Virtual' : '📍 Presencial'}
                          {event.location && ' • ' + event.location}
                        </p>
                        {event.agenda && (
                          <p className="text-sm text-gray-600 mt-1">
                            📋 {event.agenda}
                          </p>
                        )}
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">
                        Reunión
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* Estado de Proyectos */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Calendar size={24} className="text-green-600" />
          Estado de Mis Proyectos
        </h3>
        
        {myProjects.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No tienes proyectos registrados</p>
        ) : (
          <div className="space-y-3">
            {myProjects.map((project) => (
              <div key={project.id} className="border-l-4 border-green-500 bg-green-50 p-4 rounded">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900">{project.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      📅 Grabación: {new Date(project.date).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                      {project.hora && ' • ⏰ ' + formatTime(project.hora)}
                    </p>
                    {project.deliveryDate && (
                      <p className="text-sm text-gray-600">
                        🚀 Entrega estimada: {new Date(project.deliveryDate).toLocaleDateString('es-ES', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </p>
                    )}
                    {project.cameraman && (
                      <p className="text-sm text-gray-600">
                        📹 Camarógrafo: {project.cameraman}
                      </p>
                    )}
                    {project.editor && (
                      <p className="text-sm text-gray-600">
                        ✂️ Editor: {project.editor}
                      </p>
                    )}
                  </div>
                  {getStatusBadge(project.status)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientDashboard;
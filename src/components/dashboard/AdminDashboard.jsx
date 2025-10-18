// 📁 src/components/dashboard/AdminDashboard.jsx - COMPLETO Y ACTUALIZADO

import React from 'react';
import { 
  Calendar, 
  Users, 
  Video, 
  TrendingUp, 
  Clock,
  CheckCircle,
  AlertCircle,
  Edit,
  Camera,
  DollarSign
} from 'lucide-react';
import { useEvents } from '../../context/EventContext';
import { useUsers } from '../../context/UserContext';
import { useVideos } from '../../context/VideoContext';

const AdminDashboard = () => {
  const { events } = useEvents();
  const { users } = useUsers();
  const { videos } = useVideos();

  const formatTime = (time) => {
    if (!time) return '';
    const timeStr = time.toString();
    const [hours, minutes] = timeStr.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return displayHours + ':' + String(minutes).padStart(2, '0') + ' ' + period;
  };

  // Estadísticas
  const totalEvents = events.filter(e => !e.type?.startsWith('reunion_')).length;
  const totalReuniones = events.filter(e => e.type?.startsWith('reunion_')).length;
  const completedEvents = events.filter(e => e.status === 'completado').length;
  const pendingEvents = events.filter(e => e.status === 'pendiente').length;
  const inEditionEvents = events.filter(e => e.status === 'en_edicion').length;

  const totalClients = users.filter(u => u.role === 'cliente').length;
  const totalCameramen = users.filter(u => u.role === 'camarografo').length;
  const totalEditors = users.filter(u => u.role === 'editor').length;

  const totalVideos = videos.length;
  const videosEnviados = videos.filter(v => v.status === 'enviado').length;
  const videosEditados = videos.filter(v => v.status === 'editado').length;

  // Próximos eventos (grabaciones y reuniones)
  const upcomingEvents = events
    .filter(e => new Date(e.date) >= new Date(new Date().setHours(0, 0, 0, 0)))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 10);

  // Eventos recientes
  const recentEvents = events
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl shadow-lg p-6 text-white">
        <h1 className="text-3xl font-bold">Dashboard Administrativo</h1>
        <p className="text-blue-100 mt-2">Vista general del sistema de gestión de eventos</p>
      </div>

      {/* Métricas Principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Grabaciones */}
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium uppercase">Total Grabaciones</p>
              <p className="text-4xl font-bold text-gray-900 mt-2">{totalEvents}</p>
              <p className="text-green-600 text-sm mt-1">
                {completedEvents} completadas
              </p>
            </div>
            <div className="bg-blue-100 p-4 rounded-full">
              <Video size={32} className="text-blue-600" />
            </div>
          </div>
        </div>

        {/* Total Reuniones */}
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium uppercase">Total Reuniones</p>
              <p className="text-4xl font-bold text-gray-900 mt-2">{totalReuniones}</p>
              <p className="text-gray-600 text-sm mt-1">
                Programadas
              </p>
            </div>
            <div className="bg-purple-100 p-4 rounded-full">
              <Users size={32} className="text-purple-600" />
            </div>
          </div>
        </div>

        {/* Pendientes */}
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium uppercase">Pendientes</p>
              <p className="text-4xl font-bold text-gray-900 mt-2">{pendingEvents}</p>
              <p className="text-yellow-600 text-sm mt-1">
                Sin iniciar
              </p>
            </div>
            <div className="bg-yellow-100 p-4 rounded-full">
              <Clock size={32} className="text-yellow-600" />
            </div>
          </div>
        </div>

        {/* En Edición */}
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium uppercase">En Edición</p>
              <p className="text-4xl font-bold text-gray-900 mt-2">{inEditionEvents}</p>
              <p className="text-orange-600 text-sm mt-1">
                Procesando
              </p>
            </div>
            <div className="bg-orange-100 p-4 rounded-full">
              <Edit size={32} className="text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Métricas Secundarias */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Usuarios */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Users size={24} className="text-blue-600" />
            Usuarios del Sistema
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                <span className="text-gray-700">Clientes</span>
              </div>
              <span className="font-bold text-blue-600">{totalClients}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                <span className="text-gray-700">Camarógrafos</span>
              </div>
              <span className="font-bold text-green-600">{totalCameramen}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                <span className="text-gray-700">Editores</span>
              </div>
              <span className="font-bold text-purple-600">{totalEditors}</span>
            </div>
          </div>
        </div>

        {/* Videos */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Camera size={24} className="text-green-600" />
            Material Audiovisual
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-700">Total Videos</span>
              <span className="font-bold text-gray-900">{totalVideos}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <span className="text-gray-700">Enviados</span>
              <span className="font-bold text-blue-600">{videosEnviados}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-gray-700">Editados</span>
              <span className="font-bold text-green-600">{videosEditados}</span>
            </div>
          </div>
        </div>

        {/* Estado General */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp size={24} className="text-purple-600" />
            Estado General
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-green-600" />
                <span className="text-gray-700">Completados</span>
              </div>
              <span className="font-bold text-green-600">{completedEvents}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-yellow-600" />
                <span className="text-gray-700">Pendientes</span>
              </div>
              <span className="font-bold text-yellow-600">{pendingEvents}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <div className="flex items-center gap-2">
                <Edit size={16} className="text-orange-600" />
                <span className="text-gray-700">En Proceso</span>
              </div>
              <span className="font-bold text-orange-600">{inEditionEvents}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Próximos Eventos y Eventos Recientes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Próximos Eventos */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Calendar size={24} className="text-blue-600" />
            Próximos Eventos
          </h3>
          <div className="space-y-3">
            {upcomingEvents.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No hay eventos próximos programados</p>
            ) : (
              upcomingEvents.map((event) => {
                const isReunion = event.type?.startsWith('reunion_');
                return (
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
                        
                        {isReunion ? (
                          <>
                            {event.participants && (
                              <p className="text-sm text-gray-600">
                                👥 {event.participants}
                              </p>
                            )}
                            <p className="text-sm text-gray-600">
                              {event.modalidad === 'virtual' ? '💻 Virtual' : '📍 Presencial'}
                              {event.location && ' • ' + event.location}
                            </p>
                          </>
                        ) : (
                          <>
                            <p className="text-sm text-gray-600">
                              👤 Cliente: {event.client || 'Sin asignar'}
                            </p>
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
                          </>
                        )}
                      </div>
                      <span className={'px-3 py-1 rounded-full text-xs font-semibold ' + 
                        (event.status === 'completado' ? 'bg-green-100 text-green-800' :
                         event.status === 'en_edicion' ? 'bg-blue-100 text-blue-800' :
                         'bg-yellow-100 text-yellow-800')
                      }>
                        {event.status === 'completado' ? 'Completado' :
                         event.status === 'en_edicion' ? 'En Edición' :
                         'Pendiente'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Eventos Recientes */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Clock size={24} className="text-green-600" />
            Actividad Reciente
          </h3>
          <div className="space-y-3">
            {recentEvents.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No hay actividad reciente</p>
            ) : (
              recentEvents.map((event) => {
                const isReunion = event.type?.startsWith('reunion_');
                return (
                  <div key={event.id} className="border-l-4 border-green-500 bg-green-50 p-4 rounded">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900">{event.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          {isReunion ? '📋 Reunión' : '🎬 Grabación'} • {new Date(event.date).toLocaleDateString('es-ES')}
                        </p>
                        {!isReunion && event.client && (
                          <p className="text-sm text-gray-600">
                            👤 {event.client}
                          </p>
                        )}
                        {isReunion && event.participants && (
                          <p className="text-sm text-gray-600">
                            👥 {event.participants}
                          </p>
                        )}
                      </div>
                      <span className={'px-3 py-1 rounded-full text-xs font-semibold ' + 
                        (event.status === 'completado' ? 'bg-green-100 text-green-800' :
                         event.status === 'en_edicion' ? 'bg-blue-100 text-blue-800' :
                         'bg-yellow-100 text-yellow-800')
                      }>
                        {event.status === 'completado' ? 'Completado' :
                         event.status === 'en_edicion' ? 'En Edición' :
                         'Pendiente'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
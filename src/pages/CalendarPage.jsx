// 📁 src/pages/CalendarPage.jsx

import React, { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Clock, Video, User, Users, MapPin } from 'lucide-react';
import { useCalendar } from '../context/CalendarContext';
import { useAuth } from '../context/AuthContext';

const CalendarPage = () => {
  const { calendarEvents } = useCalendar();
  const { currentUser } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
    setSelectedDate(null);
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
    setSelectedDate(null);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(null);
  };

  const formatTime = (time) => {
    if (!time) return '';
    const timeStr = time.toString();
    const [hours, minutes] = timeStr.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return displayHours + ':' + String(minutes).padStart(2, '0') + ' ' + period;
  };

  const getEventsForDate = (day) => {
    if (!day) return [];
    const dateStr = currentDate.getFullYear() + '-' + String(currentDate.getMonth() + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
    return calendarEvents.filter(event => {
      if (!event.date) return false;
      return event.date.split('T')[0] === dateStr;
    });
  };

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const days = [];

  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    days.push(day);
  }

  const today = new Date();
  const isToday = (day) => {
    return day &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear() &&
      day === today.getDate();
  };

  const selectedDayEvents = selectedDate ? getEventsForDate(selectedDate) : [];

  const getEventColor = (event) => {
    if (event.eventType === 'meeting') {
      if (event.meetingType === 'reunion_empresa') {
        return 'bg-purple-100 border-purple-300 text-purple-800';
      } else if (event.meetingType === 'reunion_editor') {
        return 'bg-green-100 border-green-300 text-green-800';
      } else if (event.meetingType === 'reunion_camarografo') {
        return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      }
    } else if (event.eventType === 'recording') {
      return 'bg-blue-100 border-blue-300 text-blue-800';
    } else {
      return 'bg-orange-100 border-orange-300 text-orange-800';
    }
  };

  const getEventIcon = (event) => {
    if (event.eventType === 'meeting') {
      return React.createElement(Users, { size: 16, className: 'text-purple-600' });
    } else if (event.eventType === 'recording') {
      return React.createElement(Video, { size: 16, className: 'text-blue-600' });
    } else {
      return React.createElement(Clock, { size: 16, className: 'text-orange-600' });
    }
  };

  const getEventLabel = (event) => {
    if (event.eventType === 'meeting') {
      if (event.meetingType === 'reunion_empresa') {
        return '🏢 Reunión Empresa';
      } else if (event.meetingType === 'reunion_editor') {
        return '✂️ Reunión Editor';
      } else if (event.meetingType === 'reunion_camarografo') {
        return '📹 Reunión Camarógrafo';
      }
    } else if (currentUser.role === 'administrador') {
      return event.eventType === 'recording' ? '🎬 Grabación' : '📤 Entrega';
    } else if (currentUser.role === 'camarografo') {
      return '🎬 Grabación';
    } else if (currentUser.role === 'editor') {
      return '📤 Entrega';
    }
  };

  const openGoogleMaps = (location) => {
    const url = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(location);
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Mi Calendario</h2>
            <p className="text-gray-600 mt-1">
              {currentUser.role === 'administrador' && 'Todas las grabaciones, entregas y reuniones'}
              {currentUser.role === 'camarografo' && 'Mis grabaciones y reuniones'}
              {currentUser.role === 'editor' && 'Mis entregas y reuniones'}
              {currentUser.role === 'cliente' && 'Mis proyectos y reuniones'}
            </p>
          </div>
          <button
            onClick={goToToday}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
          >
            Hoy
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6">
            <div className="flex items-center justify-between">
              <button
                onClick={previousMonth}
                className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition"
              >
                <ChevronLeft size={24} />
              </button>
              <h3 className="text-2xl font-bold">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h3>
              <button
                onClick={nextMonth}
                className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition"
              >
                <ChevronRight size={24} />
              </button>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-7 gap-2 mb-4">
              {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((day, index) => (
                <div key={index} className="text-center text-sm font-bold text-gray-600 py-2">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {days.map((day, index) => {
                const dayEvents = day ? getEventsForDate(day) : [];
                const hasEvents = dayEvents.length > 0;
                const isSelected = selectedDate === day;
                const hasRecording = dayEvents.some(e => e.eventType === 'recording');
                const hasDelivery = dayEvents.some(e => e.eventType === 'delivery');
                const hasMeetingEmpresa = dayEvents.some(e => e.meetingType === 'reunion_empresa');
                const hasMeetingEditor = dayEvents.some(e => e.meetingType === 'reunion_editor');
                const hasMeetingCamarografo = dayEvents.some(e => e.meetingType === 'reunion_camarografo');

                return (
                  <div
                    key={index}
                    onClick={() => day && setSelectedDate(day)}
                    className={'min-h-[90px] p-2 rounded-lg border-2 transition cursor-pointer relative ' + 
                      (!day ? 'border-transparent' :
                        isSelected ? 'border-purple-500 bg-purple-50 shadow-lg' :
                        isToday(day) ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-300' :
                        hasEvents ? 'border-purple-200 bg-purple-50 hover:border-purple-400 hover:shadow-md' :
                        'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      )
                    }
                  >
                    {day && (
                      <>
                        <div className={'text-sm font-bold mb-1 ' + 
                          (isToday(day) ? 'text-blue-600' :
                            hasEvents ? 'text-purple-700' :
                            'text-gray-700'
                          )
                        }>
                          {day}
                        </div>
                        
                        {hasEvents && (
                          <div className="space-y-1">
                            {hasRecording && (
                              <div className="w-full h-1 bg-blue-500 rounded-full"></div>
                            )}
                            {hasDelivery && (
                              <div className="w-full h-1 bg-orange-500 rounded-full"></div>
                            )}
                            {hasMeetingEmpresa && (
                              <div className="w-full h-1 bg-purple-500 rounded-full"></div>
                            )}
                            {hasMeetingEditor && (
                              <div className="w-full h-1 bg-green-500 rounded-full"></div>
                            )}
                            {hasMeetingCamarografo && (
                              <div className="w-full h-1 bg-yellow-500 rounded-full"></div>
                            )}
                            
                            <div className="space-y-0.5">
                              {hasRecording && (
                                <div className="text-[10px] text-center bg-blue-600 text-white rounded px-1 py-0.5 font-semibold">
                                  GRAB
                                </div>
                              )}
                              {hasDelivery && (
                                <div className="text-[10px] text-center bg-orange-600 text-white rounded px-1 py-0.5 font-semibold">
                                  ENTR
                                </div>
                              )}
                              {hasMeetingEmpresa && (
                                <div className="text-[10px] text-center bg-purple-600 text-white rounded px-1 py-0.5 font-semibold">
                                  EMP
                                </div>
                              )}
                              {hasMeetingEditor && (
                                <div className="text-[10px] text-center bg-green-600 text-white rounded px-1 py-0.5 font-semibold">
                                  EDIT
                                </div>
                              )}
                              {hasMeetingCamarografo && (
                                <div className="text-[10px] text-center bg-yellow-600 text-white rounded px-1 py-0.5 font-semibold">
                                  CAM
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Calendar size={24} />
              {selectedDate ? 'Eventos del ' + selectedDate : 'Próximos Eventos'}
            </h3>
          </div>

          <div className="p-6 max-h-[600px] overflow-y-auto">
            {selectedDate ? (
              selectedDayEvents.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="mx-auto text-gray-300 mb-3" size={64} />
                  <p className="text-gray-600">No hay eventos este día</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedDayEvents.map((event, index) => (
                    <div key={index} className={'border-2 rounded-lg p-4 ' + getEventColor(event)}>
                      <div className="flex items-start gap-3">
                        {getEventIcon(event)}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <span className="text-xs font-bold px-2 py-1 bg-white rounded">
                              {getEventLabel(event)}
                            </span>
                            {event.hora && (
                              <span className="text-xs font-bold px-2 py-1 bg-white rounded flex items-center gap-1">
                                <Clock size={12} />
                                {formatTime(event.hora)}
                              </span>
                            )}
                          </div>
                          <h4 className="font-bold text-lg mb-1">{event.title}</h4>
                          
                          {event.eventType === 'meeting' ? (
                            <>
                              {event.participants && (
                                <p className="text-sm flex items-center gap-1 mb-1">
                                  <Users size={14} />
                                  {event.participants}
                                </p>
                              )}
                              {event.location && (
                                <div className="space-y-2">
                                  <p className="text-sm flex items-start gap-1">
                                    {event.location === 'Zoom' ? <Video size={14} className="mt-0.5" /> : <MapPin size={14} className="mt-0.5" />}
                                    <span className="flex-1">{event.location}</span>
                                  </p>
                                  {event.location !== 'Zoom' && !event.location.includes('http') && (
                                    <button
                                      onClick={() => openGoogleMaps(event.location)}
                                      className="inline-flex items-center gap-1 px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700 transition"
                                    >
                                      <MapPin size={12} />
                                      Ver en Maps
                                    </button>
                                  )}
                                </div>
                              )}
                              {event.agenda && (
                                <p className="text-xs text-gray-600 mt-2 italic">
                                  📋 {event.agenda}
                                </p>
                              )}
                            </>
                          ) : (
                            <>
                              {event.location && (
                                <div className="space-y-2">
                                  <p className="text-sm flex items-start gap-1 mb-2 font-medium text-blue-700">
                                    <MapPin size={14} className="mt-0.5 flex-shrink-0" />
                                    <span className="flex-1">{event.location}</span>
                                  </p>
                                  <button
                                    onClick={() => openGoogleMaps(event.location)}
                                    className="inline-flex items-center gap-1 px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-700 transition"
                                  >
                                    <MapPin size={12} />
                                    Ver en Maps
                                  </button>
                                </div>
                              )}
                              <p className="text-sm flex items-center gap-1">
                                <User size={14} />
                                Cliente: {event.client}
                              </p>
                              {currentUser.role === 'administrador' && (
                                <>
                                  {event.cameraman && (
                                    <p className="text-sm mt-1">📹 Camarógrafo: {event.cameraman}</p>
                                  )}
                                  {event.editor && (
                                    <p className="text-sm">✂️ Editor: {event.editor}</p>
                                  )}
                                </>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : (
              calendarEvents
                .filter(e => new Date(e.date) >= new Date(new Date().setHours(0, 0, 0, 0)))
                .sort((a, b) => new Date(a.date) - new Date(b.date))
                .slice(0, 10)
                .length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="mx-auto text-gray-300 mb-3" size={64} />
                  <p className="text-gray-600">No hay eventos próximos</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {calendarEvents
                    .filter(e => new Date(e.date) >= new Date(new Date().setHours(0, 0, 0, 0)))
                    .sort((a, b) => new Date(a.date) - new Date(b.date))
                    .slice(0, 10)
                    .map((event, index) => (
                      <div key={index} className={'border-2 rounded-lg p-4 ' + getEventColor(event)}>
                        <div className="flex items-start gap-3">
                          {getEventIcon(event)}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                              <span className="text-xs font-bold px-2 py-1 bg-white rounded">
                                {new Date(event.date).toLocaleDateString('es-ES', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric'
                                })}
                              </span>
                              <span className="text-xs font-bold px-2 py-1 bg-white rounded">
                                {getEventLabel(event)}
                              </span>
                              {event.hora && (
                                <span className="text-xs font-bold px-2 py-1 bg-white rounded flex items-center gap-1">
                                  <Clock size={12} />
                                  {formatTime(event.hora)}
                                </span>
                              )}
                            </div>
                            <h4 className="font-bold mb-1">{event.title}</h4>
                            
                            {event.eventType === 'meeting' ? (
                              <>
                                {event.participants && (
                                  <p className="text-sm flex items-center gap-1">
                                    <Users size={14} />
                                    {event.participants}
                                  </p>
                                )}
                              </>
                            ) : (
                              <>
                                {event.location && (
                                  <div className="space-y-1">
                                    <p className="text-xs flex items-start gap-1 text-gray-700">
                                      <MapPin size={12} className="mt-0.5 flex-shrink-0" />
                                      <span className="flex-1">{event.location}</span>
                                    </p>
                                    <button
                                      onClick={() => openGoogleMaps(event.location)}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-600 text-white rounded text-xs hover:bg-green-700 transition"
                                    >
                                      <MapPin size={10} />
                                      Maps
                                    </button>
                                  </div>
                                )}
                                <p className="text-sm flex items-center gap-1">
                                  <User size={14} />
                                  {event.client}
                                </p>
                                {currentUser.role === 'administrador' && (
                                  <>
                                    {event.cameraman && (
                                      <p className="text-xs text-gray-600 mt-1">📹 {event.cameraman}</p>
                                    )}
                                    {event.editor && (
                                      <p className="text-xs text-gray-600">✂️ {event.editor}</p>
                                    )}
                                  </>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="font-bold text-gray-800 mb-3">Leyenda:</h3>
        <div className="flex flex-wrap gap-4">
          {(currentUser.role === 'administrador' || currentUser.role === 'camarografo') && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-700">🎬 Grabación</span>
            </div>
          )}
          {(currentUser.role === 'administrador' || currentUser.role === 'editor') && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-2 bg-orange-500 rounded-full"></div>
              <span className="text-sm text-gray-700">📤 Entrega</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <div className="w-8 h-2 bg-purple-500 rounded-full"></div>
            <span className="text-sm text-gray-700">🏢 Reunión Empresa</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-700">✂️ Reunión Editor</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-2 bg-yellow-500 rounded-full"></div>
            <span className="text-sm text-gray-700">📹 Reunión Camarógrafo</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-50 border-2 border-blue-500 rounded ring-2 ring-blue-300"></div>
            <span className="text-sm text-gray-700">Día de Hoy</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;
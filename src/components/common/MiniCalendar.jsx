// 📁 src/components/common/MiniCalendar.jsx

import React, { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

const MiniCalendar = ({ events, title }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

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
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const hasEventOnDate = (day) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.some(event => event.date.split('T')[0] === dateStr);
  };

  const getEventsForDate = (day) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(event => event.date.split('T')[0] === dateStr);
  };

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const days = [];

  // Días vacíos antes del primer día del mes
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  // Días del mes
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

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Calendar size={20} />
            {title}
          </h3>
          <div className="flex items-center gap-2">
            <button
              onClick={previousMonth}
              className="p-1 hover:bg-white hover:bg-opacity-20 rounded transition"
            >
              <ChevronLeft size={20} />
            </button>
            <span className="font-bold px-2">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </span>
            <button
              onClick={nextMonth}
              className="p-1 hover:bg-white hover:bg-opacity-20 rounded transition"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-7 gap-1 mb-2">
          {['D', 'L', 'M', 'M', 'J', 'V', 'S'].map((day, index) => (
            <div key={index} className="text-center text-xs font-bold text-gray-500 py-1">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((day, index) => {
            const hasEvent = day && hasEventOnDate(day);
            const dayEvents = day ? getEventsForDate(day) : [];
            
            return (
              <div
                key={index}
                className={`
                  aspect-square flex items-center justify-center text-sm rounded-lg relative
                  ${!day ? '' : 
                    isToday(day) ? 'bg-blue-600 text-white font-bold' :
                    hasEvent ? 'bg-purple-100 text-purple-800 font-semibold hover:bg-purple-200 cursor-pointer' :
                    'hover:bg-gray-100 cursor-pointer'
                  }
                `}
                title={dayEvents.length > 0 ? dayEvents.map(e => e.title).join(', ') : ''}
              >
                {day}
                {hasEvent && !isToday(day) && (
                  <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2">
                    <div className="w-1 h-1 bg-purple-600 rounded-full"></div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Lista de eventos del mes */}
        <div className="mt-4 border-t pt-4">
          <h4 className="text-sm font-bold text-gray-700 mb-2">
            Próximos eventos este mes ({events.filter(e => {
              const eventDate = new Date(e.date);
              return eventDate.getMonth() === currentDate.getMonth() &&
                     eventDate.getFullYear() === currentDate.getFullYear();
            }).length})
          </h4>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {events
              .filter(e => {
                const eventDate = new Date(e.date);
                return eventDate.getMonth() === currentDate.getMonth() &&
                       eventDate.getFullYear() === currentDate.getFullYear() &&
                       eventDate >= new Date(today.setHours(0, 0, 0, 0));
              })
              .sort((a, b) => new Date(a.date) - new Date(b.date))
              .slice(0, 5)
              .map((event, index) => (
                <div key={index} className="flex items-start gap-2 p-2 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="text-xs font-bold text-purple-600 min-w-[50px]">
                    {new Date(event.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-800">{event.title}</p>
                    <p className="text-xs text-gray-600">{event.client}</p>
                  </div>
                </div>
              ))}
            {events.filter(e => {
              const eventDate = new Date(e.date);
              return eventDate.getMonth() === currentDate.getMonth() &&
                     eventDate.getFullYear() === currentDate.getFullYear() &&
                     eventDate >= new Date(today.setHours(0, 0, 0, 0));
            }).length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4">No hay eventos próximos este mes</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MiniCalendar;
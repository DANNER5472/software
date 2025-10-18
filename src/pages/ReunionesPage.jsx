import React, { useState, useMemo } from 'react';
import { Calendar, Users, Plus, Pencil, Trash2, X, Search, Filter, ArrowUpDown, Video, MapPin, Clock } from 'lucide-react';
import { useEvents } from '../context/EventContext';
import { useUsers } from '../context/UserContext';

const ReunionesPage = () => {
  const { events, refreshEvents } = useEvents();
  const { users } = useUsers();

  const [showModal, setShowModal] = useState(false);
  const [editingReunion, setEditingReunion] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('todos');
  const [sortBy, setSortBy] = useState('fecha-proxima');
  
  const [formData, setFormData] = useState({
    meetingType: '',
    date: '',
    hora: '09:00',
    duracion: 60,
    modalidad: 'virtual',
    location: 'Zoom - Enlace se enviará por correo',
    participants: '',
    agenda: ''
  });

  const cameramen = users.filter(u => u.role === 'camarografo');
  const editors = users.filter(u => u.role === 'editor');
  const clients = users.filter(u => u.role === 'cliente');

  const reuniones = events.filter(e => e.type?.startsWith('reunion_'));

  const filteredAndSortedReuniones = useMemo(() => {
    let filtered = [...reuniones];

    if (searchTerm) {
      filtered = filtered.filter(reunion => 
        reunion.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (reunion.participants && reunion.participants.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (reunion.location && reunion.location.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (filterType !== 'todos') {
      filtered = filtered.filter(reunion => reunion.type === filterType);
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'fecha-proxima':
          return new Date(a.date) - new Date(b.date);
        case 'fecha-lejana':
          return new Date(b.date) - new Date(a.date);
        case 'recientes':
          return new Date(b.createdAt) - new Date(a.createdAt);
        default:
          return 0;
      }
    });

    return filtered;
  }, [reuniones, searchTerm, filterType, sortBy]);

  const generateTitle = () => {
    if (!formData.meetingType || !formData.date || !formData.participants) {
      return '';
    }

    const typeLabels = {
      'reunion_empresa': 'Reunión con Cliente',
      'reunion_editor': 'Reunión con Editor',
      'reunion_camarografo': 'Reunión con Camarógrafo'
    };

    const dateObj = new Date(formData.date);
    const dateStr = dateObj.toLocaleDateString('es-ES', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric' 
    });

    return `${typeLabels[formData.meetingType]} - ${formData.participants} - ${dateStr}`;
  };

  const handleOpenModal = (reunion = null) => {
    if (reunion) {
      setEditingReunion(reunion);
      const horaFormateada = reunion.hora ? (reunion.hora.toString().length === 8 ? reunion.hora.substring(0, 5) : reunion.hora) : '09:00';
      setFormData({
        meetingType: reunion.type,
        date: reunion.date,
        hora: horaFormateada,
        duracion: reunion.duracion || 60,
        modalidad: reunion.modalidad || 'virtual',
        location: reunion.location || '',
        participants: reunion.participants || '',
        agenda: reunion.agenda || ''
      });
    } else {
      setEditingReunion(null);
      setFormData({
        meetingType: '',
        date: '',
        hora: '09:00',
        duracion: 60,
        modalidad: 'virtual',
        location: 'Zoom - Enlace se enviará por correo',
        participants: '',
        agenda: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingReunion(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const title = generateTitle();
    
    if (!title) {
      alert('Por favor completa los campos requeridos');
      return;
    }

    try {
      console.log('📝 Enviando reunión con título:', title);
      
      const dataToSend = {
        title,
        meetingType: formData.meetingType,
        date: formData.date,
        hora: formData.hora,
        duracion: formData.duracion,
        modalidad: formData.modalidad,
        location: formData.location,
        participants: formData.participants,
        agenda: formData.agenda
      };

      if (editingReunion) {
        const response = await fetch(`http://localhost:5001/api/reuniones/${editingReunion.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dataToSend)
        });

        if (response.ok) {
          console.log('✅ Reunión actualizada');
          await refreshEvents();
          alert('✅ Reunión actualizada exitosamente');
          handleCloseModal();
        } else {
          const errorData = await response.json().catch(() => ({}));
          console.error('❌ Error del servidor:', errorData);
          alert(`❌ Error: ${errorData.error || 'No se pudo actualizar la reunión'}`);
        }
      } else {
        const response = await fetch('http://localhost:5001/api/reuniones', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dataToSend)
        });

        if (response.ok) {
          console.log('✅ Reunión creada');
          await refreshEvents();
          alert('✅ Reunión creada exitosamente');
          handleCloseModal();
        } else {
          const errorData = await response.json().catch(() => ({}));
          console.error('❌ Error del servidor:', errorData);
          alert(`❌ Error: ${errorData.error || 'No se pudo crear la reunión'}`);
        }
      }
    } catch (error) {
      console.error('❌ Error al guardar reunión:', error);
      alert('❌ Error al conectar con el servidor');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar esta reunión?')) {
      return;
    }

    try {
      console.log('🗑️ Eliminando reunión:', id);
      
      const response = await fetch(`http://localhost:5001/api/reuniones/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        console.log('✅ Reunión eliminada');
        await refreshEvents();
        alert('✅ Reunión eliminada exitosamente');
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Error del servidor:', errorData);
        alert(`❌ Error: ${errorData.error || 'No se pudo eliminar la reunión'}`);
      }
    } catch (error) {
      console.error('❌ Error al eliminar:', error);
      alert('❌ Error al conectar con el servidor');
    }
  };

  const getAvailableParticipants = () => {
    switch (formData.meetingType) {
      case 'reunion_empresa':
        return clients;
      case 'reunion_editor':
        return editors;
      case 'reunion_camarografo':
        return cameramen;
      default:
        return [];
    }
  };

  const getMeetingTypeLabel = (type) => {
    const labels = {
      'reunion_empresa': '🏢 Reunión con Empresa',
      'reunion_editor': '✂️ Reunión con Editor',
      'reunion_camarografo': '📹 Reunión con Camarógrafo'
    };
    return labels[type] || type;
  };

  const formatTime = (time) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return displayHours + ':' + String(minutes).padStart(2, '0') + ' ' + period;
  };

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Gestión de Reuniones</h2>
            <p className="text-gray-600 mt-1">Administra reuniones con clientes, editores y camarógrafos</p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium"
          >
            <Plus size={20} />
            Nueva Reunión
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Search size={16} className="inline mr-1" />
              Buscar
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por título, participantes o ubicación..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Filter size={16} className="inline mr-1" />
              Tipo
            </label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="todos">Todos los tipos</option>
              <option value="reunion_empresa">Reunión Empresa</option>
              <option value="reunion_editor">Reunión Editor</option>
              <option value="reunion_camarografo">Reunión Camarógrafo</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-gray-700 flex items-center gap-1">
            <ArrowUpDown size={16} />
            Ordenar por:
          </span>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setSortBy('fecha-proxima')}
              className={'px-3 py-1.5 rounded-lg text-sm font-medium transition ' + 
                (sortBy === 'fecha-proxima'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200')
              }
            >
              📅 Fecha más próxima
            </button>
            <button
              onClick={() => setSortBy('fecha-lejana')}
              className={'px-3 py-1.5 rounded-lg text-sm font-medium transition ' + 
                (sortBy === 'fecha-lejana'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200')
              }
            >
              📅 Fecha más lejana
            </button>
            <button
              onClick={() => setSortBy('recientes')}
              className={'px-3 py-1.5 rounded-lg text-sm font-medium transition ' + 
                (sortBy === 'recientes'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200')
              }
            >
              Más recientes
            </button>
          </div>
        </div>

        <div className="pt-2 border-t">
          <p className="text-sm text-gray-600">
            Mostrando <span className="font-bold text-purple-600">{filteredAndSortedReuniones.length}</span> de {reuniones.length} reuniones
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Título</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha/Hora</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Modalidad</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Participantes</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredAndSortedReuniones.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    <Users className="mx-auto mb-2 text-gray-400" size={48} />
                    <p className="font-medium">No se encontraron reuniones</p>
                    <p className="text-sm">Intenta cambiar los filtros o crea una nueva reunión</p>
                  </td>
                </tr>
              ) : (
                filteredAndSortedReuniones.map((reunion) => (
                  <tr key={reunion.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{reunion.title}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {getMeetingTypeLabel(reunion.type)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="flex items-center gap-1">
                        <Calendar size={14} className="text-blue-500" />
                        {new Date(reunion.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}
                      </div>
                      {reunion.hora && (
                        <div className="flex items-center gap-1 text-gray-600 mt-1">
                          <Clock size={14} className="text-orange-500" />
                          {formatTime(reunion.hora)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {reunion.modalidad === 'virtual' ? (
                        <span className="flex items-center gap-1 text-blue-600">
                          <Video size={14} />
                          Virtual
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-green-600">
                          <MapPin size={14} />
                          Presencial
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs">
                      {reunion.participants || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenModal(reunion)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Editar"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(reunion.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Eliminar"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-screen overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6 rounded-t-xl z-10">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold">
                  {editingReunion ? 'Editar Reunión' : 'Nueva Reunión'}
                </h3>
                <button onClick={handleCloseModal} className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2">
                  <X size={24} />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {generateTitle() && (
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                  <p className="text-sm text-blue-700 font-medium">Título generado automáticamente:</p>
                  <p className="text-lg font-bold text-blue-900 mt-1">{generateTitle()}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de Reunión *
                  </label>
                  <select
                    required
                    value={formData.meetingType}
                    onChange={(e) => {
                      setFormData({ 
                        ...formData, 
                        meetingType: e.target.value,
                        participants: ''
                      });
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Seleccionar tipo</option>
                    <option value="reunion_empresa">🏢 Reunión con Empresa/Cliente</option>
                    <option value="reunion_editor">✂️ Reunión con Editor</option>
                    <option value="reunion_camarografo">📹 Reunión con Camarógrafo</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Fecha *</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Hora *</label>
                  <input
                    type="time"
                    required
                    value={formData.hora}
                    onChange={(e) => setFormData({ ...formData, hora: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Duración (minutos) *
                  </label>
                  <select
                    required
                    value={formData.duracion}
                    onChange={(e) => setFormData({ ...formData, duracion: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="30">30 minutos</option>
                    <option value="60">1 hora</option>
                    <option value="90">1.5 horas</option>
                    <option value="120">2 horas</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Modalidad *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({ 
                          ...formData, 
                          modalidad: 'virtual',
                          location: 'Zoom - Enlace se enviará por correo'
                        });
                      }}
                      className={'px-4 py-3 border-2 rounded-lg transition flex items-center justify-center gap-2 ' + 
                        (formData.modalidad === 'virtual' 
                          ? 'border-blue-500 bg-blue-50 text-blue-700' 
                          : 'border-gray-300 hover:border-blue-300')
                      }
                    >
                      <Video size={20} />
                      Virtual (Zoom)
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({ 
                          ...formData, 
                          modalidad: 'presencial',
                          location: 'Oficina Central - Av. Principal #123, La Paz'
                        });
                      }}
                      className={'px-4 py-3 border-2 rounded-lg transition flex items-center justify-center gap-2 ' + 
                        (formData.modalidad === 'presencial' 
                          ? 'border-green-500 bg-green-50 text-green-700' 
                          : 'border-gray-300 hover:border-green-300')
                      }
                    >
                      <MapPin size={20} />
                      Presencial (Oficina)
                    </button>
                  </div>
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {formData.modalidad === 'virtual' ? '🔗 Enlace de Zoom' : '📍 Ubicación'}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    placeholder={formData.modalidad === 'virtual' 
                      ? 'Ej: https://zoom.us/j/123456789' 
                      : 'Ej: Oficina Central - Av. Principal #123, La Paz'
                    }
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Participantes *
                  </label>
                  <select
                    required
                    disabled={!formData.meetingType}
                    value={formData.participants}
                    onChange={(e) => setFormData({ ...formData, participants: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 disabled:bg-gray-100"
                  >
                    <option value="">
                      {formData.meetingType ? 'Seleccionar participante' : 'Primero selecciona el tipo de reunión'}
                    </option>
                    {getAvailableParticipants().map(user => (
                      <option key={user.id} value={user.fullName}>{user.fullName}</option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Agenda</label>
                  <textarea
                    rows="3"
                    value={formData.agenda}
                    onChange={(e) => setFormData({ ...formData, agenda: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    placeholder="Temas a tratar en la reunión..."
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  {editingReunion ? 'Actualizar' : 'Crear'} Reunión
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReunionesPage;
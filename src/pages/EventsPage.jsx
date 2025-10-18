// 📁 src/pages/EventsPage.jsx

import React, { useState, useMemo, useEffect } from 'react';
import { Calendar, Plus, Pencil, Trash2, X, Search, Filter, ArrowUpDown, Wand2, Clock, MapPin } from 'lucide-react';
import { useEvents } from '../context/EventContext';
import { useUsers } from '../context/UserContext';

const EventsPage = () => {
  const { events, addEvent, updateEvent, deleteEvent } = useEvents();
  const { users } = useUsers();

  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('todos');
  const [filterType, setFilterType] = useState('todos');
  const [sortBy, setSortBy] = useState('grabacion-proxima');
  const [titleManuallyEdited, setTitleManuallyEdited] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    date: '',
    hora: '09:00',
    deliveryDate: '',
    type: '',
    client: '',
    cameraman: '',
    editor: '',
    location: '',
    description: ''
  });

  const cameramen = users.filter(u => u.role === 'camarografo');
  const editors = users.filter(u => u.role === 'editor');
  const clients = users.filter(u => u.role === 'cliente');

  const formatTime = (time) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return displayHours + ':' + String(minutes).padStart(2, '0') + ' ' + period;
  };

  useEffect(() => {
    if (!editingEvent && !titleManuallyEdited && formData.type && formData.client) {
      const typeLabels = {
        'grabacion_restaurante': 'Restaurante',
        'grabacion_empresa': 'Empresa',
        'grabacion_tienda': 'Tienda'
      };
      
      const typeLabel = typeLabels[formData.type] || formData.type;
      const autoTitle = 'Grabación ' + typeLabel + ' - ' + formData.client;
      
      setFormData(prev => ({
        ...prev,
        title: autoTitle
      }));
    }
  }, [formData.type, formData.client, editingEvent, titleManuallyEdited]);

  const filteredAndSortedEvents = useMemo(() => {
    let filtered = events.filter(e => !e.type?.startsWith('reunion_'));

    if (searchTerm) {
      filtered = filtered.filter(event => 
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (event.location && event.location.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (event.cameraman && event.cameraman.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (event.editor && event.editor.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (filterStatus !== 'todos') {
      filtered = filtered.filter(event => event.status === filterStatus);
    }

    if (filterType !== 'todos') {
      filtered = filtered.filter(event => event.type === filterType);
    }

    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'grabacion-proxima':
          return new Date(a.date) - new Date(b.date);
        case 'entrega-proxima':
          if (!a.deliveryDate) return 1;
          if (!b.deliveryDate) return -1;
          return new Date(a.deliveryDate) - new Date(b.deliveryDate);
        case 'recientes':
          return new Date(b.date) - new Date(a.date);
        case 'antiguos':
          return new Date(a.date) - new Date(b.date);
        default:
          return 0;
      }
    });

    return sorted;
  }, [events, searchTerm, filterStatus, filterType, sortBy]);

  const handleOpenModal = (event = null) => {
    if (event) {
      setEditingEvent(event);
      const horaFormateada = event.hora ? (event.hora.toString().length === 8 ? event.hora.substring(0, 5) : event.hora) : '09:00';
      setFormData({
        title: event.title,
        date: event.date,
        hora: horaFormateada,
        deliveryDate: event.deliveryDate || '',
        type: event.type,
        client: event.client,
        cameraman: event.cameraman || '',
        editor: event.editor || '',
        location: event.location || '',
        description: event.description || ''
      });
      setTitleManuallyEdited(true);
    } else {
      setEditingEvent(null);
      setFormData({
        title: '',
        date: '',
        hora: '09:00',
        deliveryDate: '',
        type: '',
        client: '',
        cameraman: '',
        editor: '',
        location: '',
        description: ''
      });
      setTitleManuallyEdited(false);
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingEvent(null);
    setTitleManuallyEdited(false);
  };

  const handleGenerateTitle = () => {
    if (formData.type && formData.client) {
      const typeLabels = {
        'grabacion_restaurante': 'Restaurante',
        'grabacion_empresa': 'Empresa',
        'grabacion_tienda': 'Tienda'
      };
      
      const typeLabel = typeLabels[formData.type] || formData.type;
      const autoTitle = 'Grabación ' + typeLabel + ' - ' + formData.client;
      
      setFormData(prev => ({
        ...prev,
        title: autoTitle
      }));
      setTitleManuallyEdited(false);
    } else {
      alert('Selecciona primero el tipo y el cliente');
    }
  };

  const handleTitleChange = (e) => {
    setFormData({ ...formData, title: e.target.value });
    setTitleManuallyEdited(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingEvent) {
        await updateEvent(editingEvent.id, formData);
        alert('Grabación actualizada exitosamente');
      } else {
        await addEvent(formData);
        alert('Grabación creada exitosamente');
      }
      handleCloseModal();
    } catch (error) {
      console.error('Error al guardar grabación:', error);
      alert('Error al guardar la grabación');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar esta grabación?')) {
      try {
        await deleteEvent(id);
        alert('Grabación eliminada exitosamente');
      } catch (error) {
        console.error('Error al eliminar grabación:', error);
        alert('Error al eliminar la grabación');
      }
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pendiente: 'bg-yellow-100 text-yellow-800',
      completado: 'bg-green-100 text-green-800',
      en_edicion: 'bg-blue-100 text-blue-800'
    };
    const labels = {
      pendiente: 'Pendiente',
      completado: 'Completado',
      en_edicion: 'En Edición'
    };
    return (
      <span className={'px-3 py-1 rounded-full text-xs font-semibold ' + (badges[status] || 'bg-gray-100 text-gray-800')}>
        {labels[status] || status}
      </span>
    );
  };

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Gestión de Grabaciones</h2>
            <p className="text-gray-600 mt-1">Administra proyectos de grabación y edición</p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
          >
            <Plus size={20} />
            Nueva Grabación
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Search size={16} className="inline mr-1" />
              Buscar
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por título, cliente, ubicación..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Filter size={16} className="inline mr-1" />
              Estado
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="todos">Todos</option>
              <option value="pendiente">Pendiente</option>
              <option value="en_edicion">En Edición</option>
              <option value="completado">Completado</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Filter size={16} className="inline mr-1" />
              Tipo
            </label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="todos">Todos</option>
              <option value="grabacion_restaurante">Restaurantes</option>
              <option value="grabacion_empresa">Empresas</option>
              <option value="grabacion_tienda">Tiendas</option>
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
              onClick={() => setSortBy('grabacion-proxima')}
              className={'px-3 py-1.5 rounded-lg text-sm font-medium transition ' + 
                (sortBy === 'grabacion-proxima'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200')
              }
            >
              📹 Grabación más próxima
            </button>
            <button
              onClick={() => setSortBy('entrega-proxima')}
              className={'px-3 py-1.5 rounded-lg text-sm font-medium transition ' + 
                (sortBy === 'entrega-proxima'
                  ? 'bg-orange-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200')
              }
            >
              📤 Entrega más próxima
            </button>
            <button
              onClick={() => setSortBy('recientes')}
              className={'px-3 py-1.5 rounded-lg text-sm font-medium transition ' + 
                (sortBy === 'recientes'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200')
              }
            >
              Más recientes
            </button>
            <button
              onClick={() => setSortBy('antiguos')}
              className={'px-3 py-1.5 rounded-lg text-sm font-medium transition ' + 
                (sortBy === 'antiguos'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200')
              }
            >
              Más antiguos
            </button>
          </div>
        </div>

        <div className="pt-2 border-t">
          <p className="text-sm text-gray-600">
            Mostrando <span className="font-bold text-blue-600">{filteredAndSortedEvents.length}</span> de {events.filter(e => !e.type?.startsWith('reunion_')).length} grabaciones
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Título</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha/Hora</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ubicación</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Camarógrafo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Editor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredAndSortedEvents.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                    <Search className="mx-auto mb-2 text-gray-400" size={48} />
                    <p className="font-medium">No se encontraron grabaciones</p>
                    <p className="text-sm">Intenta cambiar los filtros o la búsqueda</p>
                  </td>
                </tr>
              ) : (
                filteredAndSortedEvents.map((event) => (
                  <tr key={event.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{event.title}</div>
                      <div className="text-sm text-gray-500 capitalize">{event.type?.replace('grabacion_', '')}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="flex items-center gap-1">
                        <Calendar size={14} className="text-blue-500" />
                        {new Date(event.date).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}
                      </div>
                      {event.hora && (
                        <div className="flex items-center gap-1 text-gray-600 mt-1">
                          <Clock size={14} className="text-orange-500" />
                          {formatTime(event.hora)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs">
                      {event.location ? (
                        <div className="flex items-start gap-1">
                          <MapPin size={14} className="text-green-500 flex-shrink-0 mt-0.5" />
                          <span className="line-clamp-2">{event.location}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{event.client}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{event.cameraman || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{event.editor || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(event.status)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenModal(event)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Editar"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(event.id)}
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
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-xl z-10">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold">
                  {editingEvent ? 'Editar Grabación' : 'Nueva Grabación'}
                </h3>
                <button onClick={handleCloseModal} className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2">
                  <X size={24} />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* TÍTULO CON AUTO-GENERACIÓN */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Título de la Grabación *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={handleTitleChange}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Se genera automáticamente al seleccionar tipo y cliente"
                  />
                  <button
                    type="button"
                    onClick={handleGenerateTitle}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition flex items-center gap-2 whitespace-nowrap"
                    title="Regenerar título automático"
                  >
                   
           
                  </button>
                </div>
                {!editingEvent && formData.type && formData.client && (
                  <p >
           
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* TIPO */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tipo *</label>
                  <select
                    required
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Seleccionar tipo</option>
                    <option value="grabacion_restaurante">Restaurante</option>
                    <option value="grabacion_empresa">Empresa</option>
                    <option value="grabacion_tienda">Tienda</option>
                  </select>
                </div>

                {/* CLIENTE */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cliente *</label>
                  <select
                    required
                    value={formData.client}
                    onChange={(e) => setFormData({ ...formData, client: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Seleccionar cliente</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.fullName}>{client.fullName}</option>
                    ))}
                  </select>
                </div>

                {/* FECHA DE GRABACIÓN */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Fecha de Grabación *</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* HORA DE GRABACIÓN */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Hora de Grabación *</label>
                  <input
                    type="time"
                    required
                    value={formData.hora}
                    onChange={(e) => setFormData({ ...formData, hora: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* FECHA DE ENTREGA AL EDITOR */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Fecha de Entrega al Editor *</label>
                  <input
                    type="date"
                    required
                    value={formData.deliveryDate || ''}
                    onChange={(e) => setFormData({ ...formData, deliveryDate: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* ESPACIO VACÍO */}
                <div></div>

                {/* CAMARÓGRAFO */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Camarógrafo</label>
                  <select
                    value={formData.cameraman}
                    onChange={(e) => setFormData({ ...formData, cameraman: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Sin asignar</option>
                    {cameramen.map(cam => (
                      <option key={cam.id} value={cam.fullName}>{cam.fullName}</option>
                    ))}
                  </select>
                </div>

                {/* EDITOR */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Editor</label>
                  <select
                    value={formData.editor}
                    onChange={(e) => setFormData({ ...formData, editor: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Sin asignar</option>
                    {editors.map(ed => (
                      <option key={ed.id} value={ed.fullName}>{ed.fullName}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* UBICACIÓN - SIMPLE Y PRÁCTICO */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <MapPin size={16} className="text-green-600" />
                  Ubicación de la Grabación *
                </label>
                
                <div className="space-y-3">
                  {/* Campo de ubicación editable */}
                  <textarea
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    rows="3"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                    placeholder="Escribe la dirección completa aquí..."
                  />
                  
                  {/* Botón para ayuda con Google Maps */}
                  <button
                    type="button"
                    onClick={() => {
                      const searchTerm = formData.client || 'La Paz Bolivia';
                      window.open('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(searchTerm), '_blank');
                    }}
                    className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2 font-medium"
                  >
                    <MapPin size={20} />
                    Ayuda: Abrir Google Maps
                  </button>
                  
                
                </div>
              </div>

              {/* DESCRIPCIÓN */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Descripción</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Detalles adicionales de la grabación..."
                />
              </div>

              {/* BOTONES */}<div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {editingEvent ? 'Actualizar' : 'Crear'} Grabación
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsPage;
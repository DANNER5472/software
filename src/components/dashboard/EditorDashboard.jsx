// 📁 src/components/dashboard/EditorDashboard.jsx - COMPLETO Y CORREGIDO

import React, { useState, useMemo } from 'react';
import { Video, Download, Trash2, CheckCircle, Clock, Calendar, FileVideo, X, MessageSquare, Search, Filter, Edit } from 'lucide-react';
import { useEvents } from '../../context/EventContext';
import { useVideos } from '../../context/VideoContext';
import { useAuth } from '../../context/AuthContext';

const ViewNotesModal = ({ isOpen, onClose, video }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <MessageSquare size={28} />
                Comentarios del Camarógrafo
              </h3>
              <p className="text-blue-100 text-sm mt-1">Video: {video?.fileName}</p>
            </div>
            <button onClick={onClose} className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition">
              <X size={24} />
            </button>
          </div>
        </div>
        
        <div className="p-6">
          {video?.notes ? (
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
              <p className="text-gray-800 whitespace-pre-wrap">{video.notes}</p>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No hay comentarios para este video</p>
          )}
          
          <div className="flex justify-end mt-6">
            <button
              onClick={onClose}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const EditorDashboard = () => {
  const { events, refreshEvents } = useEvents();
  const { videos, deleteVideo } = useVideos();
  const { currentUser } = useAuth();

  const [showNotesModal, setShowNotesModal] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('todos');
  const [sortBy, setSortBy] = useState('recientes');

  const formatTime = (time) => {
    if (!time) return '';
    const timeStr = time.toString();
    const [hours, minutes] = timeStr.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return displayHours + ':' + String(minutes).padStart(2, '0') + ' ' + period;
  };

  // Filtrar proyectos Y reuniones asignadas al editor actual
  const myProjects = events.filter(event => {
    // Si es una reunión de editor, verificar que esté en participantes
    if (event.type === 'reunion_editor') {
      return event.participants && event.participants.includes(currentUser?.fullName);
    }
    // Si es una grabación, verificar que sea el editor asignado
    return event.editor === currentUser?.fullName;
  });

  // Videos asignados al editor (solo enviados, no editados)
  const myVideos = videos.filter(v => {
    const project = events.find(e => e.id === v.projectId);
    return project && project.editor === currentUser?.fullName && v.status === 'enviado';
  });

  const filteredAndSortedVideos = useMemo(() => {
    let filtered = [...myVideos];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(video =>
        video.fileName.toLowerCase().includes(term) ||
        video.projectName.toLowerCase().includes(term) ||
        video.uploadedBy.toLowerCase().includes(term)
      );
    }

    if (filterStatus !== 'todos') {
      filtered = filtered.filter(video => video.status === filterStatus);
    }

    filtered.sort((a, b) => {
      if (sortBy === 'recientes') {
        return new Date(b.uploadDate) - new Date(a.uploadDate);
      } else if (sortBy === 'antiguos') {
        return new Date(a.uploadDate) - new Date(b.uploadDate);
      } else if (sortBy === 'nombre') {
        return a.fileName.localeCompare(b.fileName);
      }
      return 0;
    });

    return filtered;
  }, [myVideos, searchTerm, filterStatus, sortBy]);

  const handleDownloadVideo = async (video) => {
    try {
      console.log('📥 Descargando video:', video.fileName);
      
      const response = await fetch(`http://localhost:5001/api/videos/download/${video.id}`);
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = video.fileName;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        console.log('✅ Video descargado exitosamente');
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Error del servidor:', errorData);
        alert(`❌ Error: ${errorData.error || 'No se pudo descargar el video'}`);
      }
    } catch (error) {
      console.error('❌ Error al descargar:', error);
      alert('❌ Error al descargar el video. Por favor, intenta de nuevo.');
    }
  };

  const handleDeleteVideo = async (video) => {
    if (!window.confirm(`¿Estás seguro de eliminar el video "${video.fileName}"?`)) {
      return;
    }

    try {
      console.log('🗑️ Eliminando video:', video.id);
      
      const response = await fetch(`http://localhost:5001/api/videos/${video.id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Video eliminado:', data);
        
        // Actualizar estado local
        deleteVideo(video.id);
        await refreshEvents();
        
        alert('✅ Video eliminado correctamente');
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Error del servidor:', errorData);
        alert(`❌ Error: ${errorData.error || 'No se pudo eliminar el video'}`);
      }
    } catch (error) {
      console.error('❌ Error de conexión:', error);
      alert('❌ Error al conectar con el servidor. Por favor, intenta de nuevo.');
    }
  };

  const handleMarkAsEdited = async (video) => {
    if (!window.confirm(`¿Marcar el video "${video.fileName}" como editado?`)) {
      return;
    }

    try {
      console.log('✅ Marcando video como editado:', video.id);
      
      const response = await fetch(`http://localhost:5001/api/videos/${video.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          notes: video.notes || '',
          status: 'editado'
        })
      });

      if (response.ok) {
        console.log('✅ Video marcado como editado');
        await refreshEvents();
        alert('✅ Video marcado como editado correctamente');
      } else {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ Error del servidor:', errorData);
        alert(`❌ Error: ${errorData.error || 'No se pudo actualizar el video'}`);
      }
    } catch (error) {
      console.error('❌ Error al actualizar:', error);
      alert('❌ Error al conectar con el servidor. Por favor, intenta de nuevo.');
    }
  };

  const handleViewNotes = (video) => {
    setSelectedVideo(video);
    setShowNotesModal(true);
  };

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-3xl font-bold text-gray-800">Dashboard Editor</h2>
        <p className="text-gray-600 mt-1">Bienvenido, {currentUser?.fullName}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium uppercase">Proyectos Asignados</p>
              <p className="text-5xl font-bold mt-2">{myProjects.length}</p>
            </div>
            <Calendar size={48} className="text-purple-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium uppercase">Videos por Editar</p>
              <p className="text-5xl font-bold mt-2">{myVideos.length}</p>
              <p className="text-blue-100 text-xs mt-1">Material pendiente</p>
            </div>
            <Video size={48} className="text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium uppercase">Videos Editados</p>
              <p className="text-5xl font-bold mt-2">
                {videos.filter(v => {
                  const project = events.find(e => e.id === v.projectId);
                  return project && project.editor === currentUser?.fullName && v.status === 'editado';
                }).length}
              </p>
              <p className="text-green-100 text-xs mt-1">Completados</p>
            </div>
            <CheckCircle size={48} className="text-green-200" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
        <div className="flex items-center gap-2 text-lg font-bold text-gray-800 mb-4">
          <Filter size={24} />
          Buscar y Filtrar Videos
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar por nombre de archivo, proyecto o camarógrafo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Estado</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="todos">Todos los estados</option>
              <option value="enviado">Pendiente de editar</option>
              <option value="editado">Editados</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Ordenar por</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="recientes">Más recientes</option>
              <option value="antiguos">Más antiguos</option>
              <option value="nombre">Nombre (A-Z)</option>
            </select>
          </div>
        </div>

        <div className="text-sm text-gray-600 border-t pt-3">
          Mostrando <span className="font-bold text-blue-600">{filteredAndSortedVideos.length}</span> de <span className="font-bold">{myVideos.length}</span> videos
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6">
          <h3 className="text-xl font-bold">Videos por Editar</h3>
          <p className="text-purple-100 text-sm mt-1">
            {filteredAndSortedVideos.length === 0 
              ? 'No hay videos que coincidan con los filtros' 
              : filteredAndSortedVideos.length + ' video' + (filteredAndSortedVideos.length > 1 ? 's' : '') + ' encontrado' + (filteredAndSortedVideos.length > 1 ? 's' : '')
            }
          </p>
        </div>

        {filteredAndSortedVideos.length === 0 ? (
          <div className="p-12 text-center">
            <FileVideo className="mx-auto text-gray-300 mb-4" size={80} />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No se encontraron videos</h3>
            <p className="text-gray-500">
              {myVideos.length === 0 
                ? 'No tienes videos asignados para editar' 
                : 'Intenta ajustar los filtros de búsqueda'
              }
            </p>
          </div>
        ) : (
          <div className="p-6 space-y-4">
            {filteredAndSortedVideos.map((video) => {
              const project = events.find(e => e.id === video.projectId);
              
              return (
                <div key={video.id} className="border-2 border-gray-200 rounded-lg p-6 hover:shadow-lg transition bg-gradient-to-r from-blue-50 to-purple-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-start gap-4">
                        <div className="bg-blue-100 p-3 rounded-lg">
                          <FileVideo size={32} className="text-blue-600" />
                        </div>
                        
                        <div className="flex-1">
                          <h4 className="text-xl font-bold text-gray-900 mb-2">{video.fileName}</h4>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                            <div className="space-y-1">
                              <p className="text-gray-700">
                                <span className="font-semibold">📁 Proyecto:</span> {video.projectName}
                              </p>
                              <p className="text-gray-700">
                                <span className="font-semibold">📹 Subido por:</span> {video.uploadedBy}
                              </p>
                              <p className="text-gray-700">
                                <span className="font-semibold">📅 Fecha de subida:</span> {new Date(video.uploadDate).toLocaleDateString('es-ES', {
                                  day: 'numeric',
                                  month: 'long',
                                  year: 'numeric'
                                })}
                              </p>
                            </div>
                            
                            <div className="space-y-1">
                              <p className="text-gray-700">
                                <span className="font-semibold">💾 Tamaño:</span> {video.fileSize} MB
                              </p>
                              {project && project.deliveryDate && (
                                <p className="text-gray-700">
                                  <span className="font-semibold">🚀 Fecha límite:</span> {new Date(project.deliveryDate).toLocaleDateString('es-ES', {
                                    day: 'numeric',
                                    month: 'long',
                                    year: 'numeric'
                                  })}
                                </p>
                              )}
                              {project && project.client && (
                                <p className="text-gray-700">
                                  <span className="font-semibold">👤 Cliente:</span> {project.client}
                                </p>
                              )}
                            </div>
                          </div>

                          {video.notes && (
                            <div className="mt-3 bg-yellow-50 border-l-4 border-yellow-500 p-3 rounded">
                              <p className="text-xs text-gray-600 font-semibold mb-1">💬 Comentarios del camarógrafo:</p>
                              <p className="text-sm text-gray-700 line-clamp-2">{video.notes}</p>
                              <button
                                onClick={() => handleViewNotes(video)}
                                className="text-blue-600 hover:text-blue-800 text-xs font-medium mt-1"
                              >
                                Ver completo →
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 ml-4">
                      <button
                        onClick={() => handleDownloadVideo(video)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium text-sm whitespace-nowrap"
                        title="Descargar video"
                      >
                        <Download size={18} />
                        Descargar
                      </button>

                      <button
                        onClick={() => handleMarkAsEdited(video)}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium text-sm whitespace-nowrap"
                        title="Marcar como editado"
                      >
                        <CheckCircle size={18} />
                        Editado
                      </button>

                      {video.notes && (
                        <button
                          onClick={() => handleViewNotes(video)}
                          className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition font-medium text-sm whitespace-nowrap"
                          title="Ver comentarios"
                        >
                          <MessageSquare size={18} />
                          Notas
                        </button>
                      )}

                      <button
                        onClick={() => handleDeleteVideo(video)}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium text-sm whitespace-nowrap"
                        title="Eliminar video"
                      >
                        <Trash2 size={18} />
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Sección de Proyectos Asignados */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Calendar size={24} className="text-purple-600" />
          Mis Proyectos y Reuniones Asignadas
        </h3>
        
        {myProjects.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No tienes proyectos o reuniones asignadas</p>
        ) : (
          <div className="space-y-3">
            {myProjects.slice(0, 5).map((project) => {
              const isReunion = project.type?.startsWith('reunion_');
              
              return (
                <div key={project.id} className="border-l-4 border-purple-500 bg-purple-50 p-4 rounded">
                  <h4 className="font-bold text-gray-900">{project.title}</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    📅 {new Date(project.date).toLocaleDateString('es-ES', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                    {project.hora && ' • ⏰ ' + formatTime(project.hora)}
                  </p>
                  
                  {isReunion ? (
                    <>
                      {project.participants && (
                        <p className="text-sm text-gray-600">
                          👥 {project.participants}
                        </p>
                      )}
                      <p className="text-sm text-gray-600">
                        {project.modalidad === 'virtual' ? '💻 Virtual' : '📍 Presencial'}
                        {project.location && ' • ' + project.location}
                      </p>
                    </>
                  ) : (
                    <>
                      {project.client && (
                        <p className="text-sm text-gray-600">
                          👤 Cliente: {project.client}
                        </p>
                      )}
                      {project.deliveryDate && (
                        <p className="text-sm text-gray-600">
                          🚀 Entrega: {new Date(project.deliveryDate).toLocaleDateString('es-ES')}
                        </p>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ViewNotesModal
        isOpen={showNotesModal}
        onClose={() => {
          setShowNotesModal(false);
          setSelectedVideo(null);
        }}
        video={selectedVideo}
      />
    </div>
  );
};

export default EditorDashboard;
// 📁 src/components/dashboard/CameramanDashboard.jsx - COMPLETO Y ACTUALIZADO

import React, { useState, useMemo } from 'react';
import { Video, Upload, Clock, Calendar, FileVideo, X, Trash2, MessageSquare, Search, Filter, MapPin } from 'lucide-react';
import { useEvents } from '../../context/EventContext';
import { useVideos } from '../../context/VideoContext';
import { useAuth } from '../../context/AuthContext';

const EditCommentsModal = ({ isOpen, onClose, video, onSave }) => {
  const [comments, setComments] = useState(video?.notes || '');
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleSave = async () => {
    setSaving(true);
    await onSave(video.id, comments);
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <MessageSquare size={28} />
                Comentarios para el Editor
              </h3>
              <p className="text-blue-100 text-sm mt-1">Video: {video?.fileName}</p>
            </div>
            <button onClick={onClose} className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition">
              <X size={24} />
            </button>
          </div>
        </div>
        
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              💬 Notas e Instrucciones para el Editor
            </label>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows="6"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Ejemplo: Audio bajo en la ceremonia minuto 15:30, bajar volumen de música en minuto 45:00, quitar toma borrosa del minuto 23:15..."
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition font-medium"
              disabled={saving}
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 font-medium disabled:bg-gray-400"
            >
              {saving ? 'Guardando...' : 'Guardar Comentarios'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const UploadVideoModal = ({ isOpen, onClose, project, onSave }) => {
  const [videoFile, setVideoFile] = useState(null);
  const [notes, setNotes] = useState('');
  const [uploading, setUploading] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setVideoFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!videoFile) {
      alert('Por favor selecciona un archivo de video');
      return;
    }

    setUploading(true);
    await onSave(videoFile, notes);
    setUploading(false);
    
    setVideoFile(null);
    setNotes('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-screen overflow-y-auto">
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold flex items-center gap-2">
                <Upload size={28} />
                Subir Video Original
              </h3>
              <p className="text-blue-100 text-sm mt-1">Proyecto: {project?.title}</p>
            </div>
            <button onClick={onClose} className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition" disabled={uploading}>
              <X size={24} />
            </button>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Seleccionar Video * (MP4, MOV, AVI)
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition cursor-pointer">
              <input
                type="file"
                accept="video/mp4,video/mov,video/avi,video/*"
                onChange={handleFileChange}
                className="hidden"
                id="video-upload"
                required
                disabled={uploading}
              />
              <label htmlFor="video-upload" className="cursor-pointer">
                <FileVideo className="mx-auto text-gray-400 mb-3" size={48} />
                <p className="text-gray-600 font-medium">Click para seleccionar archivo</p>
                <p className="text-sm text-gray-500 mt-1">Formatos: MP4, MOV, AVI (máx. 500MB)</p>
                {videoFile && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-blue-800 font-medium">{videoFile.name}</p>
                    <p className="text-blue-600 text-sm">{(videoFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                  </div>
                )}
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              💬 Comentarios para el Editor
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows="4"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Ejemplo: Audio bajo en la ceremonia minuto 15:30, bajar volumen de música en minuto 45:00..."
              disabled={uploading}
            />
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition font-medium"
              disabled={uploading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!videoFile || uploading}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 font-medium disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Subiendo...
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Subir Video
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const CameramanDashboard = () => {
  const { events, refreshEvents } = useEvents();
  const { videos, deleteVideo } = useVideos();
  const { currentUser } = useAuth();

  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('todos');
  const [sortBy, setSortBy] = useState('grabacion-proxima');

  const formatTime = (time) => {
    if (!time) return '';
    const timeStr = time.toString();
    const [hours, minutes] = timeStr.split(':').map(Number);
    const period = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return displayHours + ':' + String(minutes).padStart(2, '0') + ' ' + period;
  };

  // Filtrar proyectos Y reuniones asignadas al camarógrafo actual
  const myProjects = events.filter(event => {
    // Si es una reunión de camarógrafo, verificar que esté en participantes
    if (event.type === 'reunion_camarografo') {
      return event.participants && event.participants.includes(currentUser?.fullName);
    }
    // Si es una grabación, verificar que sea el camarógrafo asignado
    return event.cameraman === currentUser?.fullName;
  });

  const filteredAndSortedProjects = useMemo(() => {
    let filtered = [...myProjects];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(project =>
        project.title.toLowerCase().includes(term) ||
        project.client.toLowerCase().includes(term) ||
        project.type.toLowerCase().includes(term) ||
        (project.location && project.location.toLowerCase().includes(term))
      );
    }

    if (filterType !== 'todos') {
      filtered = filtered.filter(project => project.type === filterType);
    }

    filtered.sort((a, b) => {
      if (sortBy === 'grabacion-proxima') {
        return new Date(a.date) - new Date(b.date);
      }
      return new Date(b.date) - new Date(a.date);
    });

    return filtered;
  }, [myProjects, searchTerm, filterType, sortBy]);

  const myVideos = videos.filter(v => 
    v.uploadedBy === currentUser?.fullName && v.status === 'enviado'
  );

  const handleUploadVideo = async (videoFile, notes) => {
    const formData = new FormData();
    formData.append('video', videoFile);
    formData.append('projectId', selectedProject.id);
    formData.append('projectName', selectedProject.title);
    formData.append('uploadedBy', currentUser.fullName);
    formData.append('status', 'enviado');
    formData.append('notes', notes);

    try {
      const response = await fetch('http://localhost:5001/api/videos/upload', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        await refreshEvents();
        alert('✅ Video subido exitosamente al editor');
      } else {
        alert('❌ Error al subir el video');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('❌ Error al conectar con el servidor');
    }
  };

  const handleDeleteVideo = async (video) => {
    if (!window.confirm('¿Estás seguro de eliminar el video "' + video.fileName + '"?')) {
      return;
    }

    try {
      const response = await fetch('http://localhost:5001/api/videos/' + video.id, {
        method: 'DELETE'
      });

      if (response.ok) {
        deleteVideo(video.id);
        refreshEvents();
        alert('✅ Video eliminado correctamente');
      } else {
        alert('❌ Error al eliminar el video');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('❌ Error al conectar con el servidor');
    }
  };

  const handleSaveComments = async (videoId, comments) => {
    try {
      const response = await fetch('http://localhost:5001/api/videos/' + videoId, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          notes: comments,
          status: 'enviado'
        })
      });

      if (response.ok) {
        alert('✅ Comentarios guardados correctamente');
      } else {
        alert('❌ Error al guardar comentarios');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('❌ Error al conectar con el servidor');
    }
  };

  const handleOpenUpload = (project) => {
    setSelectedProject(project);
    setShowUploadModal(true);
  };

  const handleOpenComments = (video) => {
    setSelectedVideo(video);
    setShowCommentsModal(true);
  };

  const getStatusColor = (status) => {
    const colors = {
      pendiente: 'bg-gray-100 text-gray-800',
      en_edicion: 'bg-yellow-100 text-yellow-800',
      completado: 'bg-green-100 text-green-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusText = (status) => {
    const texts = {
      pendiente: 'Pendiente',
      en_edicion: 'En Edición',
      completado: 'Completado'
    };
    return texts[status] || status;
  };

  const openGoogleMaps = (location) => {
    const url = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(location);
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-3xl font-bold text-gray-800">Dashboard Camarógrafo</h2>
        <p className="text-gray-600 mt-1">Bienvenido, {currentUser?.fullName}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium uppercase">Proyectos Asignados</p>
              <p className="text-5xl font-bold mt-2">{myProjects.length}</p>
            </div>
            <Calendar size={48} className="text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium uppercase">Videos Subidos</p>
              <p className="text-5xl font-bold mt-2">{myVideos.length}</p>
              <p className="text-green-100 text-xs mt-1">Material enviado</p>
            </div>
            <Video size={48} className="text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium uppercase">Por Grabar</p>
              <p className="text-5xl font-bold mt-2">
                {myProjects.filter(p => p.status === 'pendiente').length}
              </p>
              <p className="text-orange-100 text-xs mt-1">Sin material</p>
            </div>
            <Clock size={48} className="text-orange-200" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
        <div className="flex items-center gap-2 text-lg font-bold text-gray-800 mb-4">
          <Filter size={24} />
          Buscar y Filtrar Proyectos
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Buscar por proyecto, cliente, tipo o ubicación..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tipo</label>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="todos">Todos los tipos</option>
              <option value="grabacion_restaurante">Restaurante</option>
              <option value="grabacion_empresa">Empresa</option>
              <option value="grabacion_tienda">Tienda</option>
              <option value="reunion_camarografo">Reunión Camarógrafo</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Ordenar por</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="grabacion-proxima">📅 Fecha (próxima)</option>
              <option value="grabacion-lejana">📅 Fecha (lejana)</option>
            </select>
          </div>
        </div>

        <div className="text-sm text-gray-600 border-t pt-3">
          Mostrando <span className="font-bold text-blue-600">{filteredAndSortedProjects.length}</span> de <span className="font-bold">{myProjects.length}</span> proyectos
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
          <h3 className="text-xl font-bold">Mis Proyectos Asignados</h3>
          <p className="text-blue-100 text-sm mt-1">
            {filteredAndSortedProjects.length === 0 
              ? 'No hay proyectos que coincidan con los filtros' 
              : filteredAndSortedProjects.length + ' proyecto' + (filteredAndSortedProjects.length > 1 ? 's' : '') + ' encontrado' + (filteredAndSortedProjects.length > 1 ? 's' : '')
            }
          </p>
        </div>
        
        {filteredAndSortedProjects.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar className="mx-auto text-gray-300 mb-4" size={80} />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No se encontraron proyectos</h3>
            <p className="text-gray-500">Intenta ajustar los filtros de búsqueda</p>
          </div>
        ) : (
          <div className="p-6 space-y-6">
            {filteredAndSortedProjects.map((project) => {
              const projectVideos = myVideos.filter(v => v.projectId === project.id);
              const isReunion = project.type?.startsWith('reunion_');
              
              return (
                <div key={project.id} className="border-2 border-gray-200 rounded-lg p-6 hover:shadow-lg transition">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h4 className="text-2xl font-bold text-gray-900 mb-2">{project.title}</h4>
                      
                      <div className="space-y-2">
                        {!isReunion && project.client && (
                          <p className="text-gray-700 flex items-center gap-2">
                            <span className="font-semibold">👤 Cliente:</span> {project.client}
                          </p>
                        )}
                        
                        <div className="flex items-start gap-2 bg-blue-50 border-l-4 border-blue-500 p-3 rounded">
                          <Calendar size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="font-bold text-blue-900">
                              {isReunion ? 'Reunión: ' : 'Grabación: '}
                              {new Date(project.date).toLocaleDateString('es-ES', {
                                weekday: 'long',
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric'
                              })}
                            </p>
                            {project.hora && (
                              <p className="text-blue-700 font-semibold flex items-center gap-1 mt-1">
                                <Clock size={16} />
                                Hora: {formatTime(project.hora)}
                                {project.duracion && ' (' + project.duracion + ' min)'}
                              </p>
                            )}
                          </div>
                        </div>

                        {project.location && (
                          <div className="bg-green-50 border-l-4 border-green-500 p-3 rounded space-y-2">
                            <div className="flex items-start gap-2">
                              <MapPin size={18} className="text-green-600 mt-0.5 flex-shrink-0" />
                              <div className="flex-1">
                                <p className="font-semibold text-green-900">Ubicación:</p>
                                <p className="text-green-700">{project.location}</p>
                              </div>
                            </div>
                            {!project.location.includes('Zoom') && !project.location.includes('http') && (
                              <button
                                onClick={() => openGoogleMaps(project.location)}
                                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium text-sm"
                              >
                                <MapPin size={16} />
                                Abrir en Google Maps
                              </button>
                            )}
                          </div>
                        )}

                        {isReunion && project.participants && (
                          <p className="text-gray-600 flex items-center gap-1">
                            <span className="font-semibold">👥 Participantes:</span>
                            {project.participants}
                          </p>
                        )}

                        {isReunion && project.agenda && (
                          <p className="text-gray-600 flex items-start gap-1">
                            <span className="font-semibold">📋 Agenda:</span>
                            <span className="flex-1">{project.agenda}</span>
                          </p>
                        )}

                        {project.deliveryDate && !isReunion && (
                          <p className="text-gray-600 flex items-center gap-1">
                            <span className="font-semibold">🚀 Entrega al editor:</span>
                            {new Date(project.deliveryDate).toLocaleDateString('es-ES', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric'
                            })}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-2 ml-4">
                      <span className={'px-4 py-2 inline-flex text-sm font-bold rounded-full ' + getStatusColor(project.status)}>
                        {getStatusText(project.status)}
                      </span>
                      {!isReunion && (
                        <button
                          onClick={() => handleOpenUpload(project)}
                          className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-md font-medium"
                        >
                          <Upload size={18} />
                          Subir Material
                        </button>
                      )}
                    </div>
                  </div>

                  {!isReunion && projectVideos.length > 0 && (
                    <div className="mt-4 border-t pt-4">
                      <h5 className="font-bold text-gray-700 mb-3">📹 Mis Videos ({projectVideos.length})</h5>
                      <div className="space-y-3">
                        {projectVideos.map((video) => (
                          <div key={video.id} className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <p className="font-bold text-gray-900">{video.fileName}</p>
                                <p className="text-sm text-gray-600 mt-1">
                                  Subido: {new Date(video.uploadDate).toLocaleDateString('es-ES')}
                                </p>
                                <p className="text-sm text-gray-600">
                                  Tamaño: {video.fileSize} MB
                                </p>
                                {video.notes && (
                                  <div className="mt-2 bg-white border border-green-300 rounded p-3">
                                    <p className="text-xs text-gray-500 font-medium">💬 Comentarios para el editor:</p>
                                    <p className="text-sm text-gray-700 mt-1">{video.notes}</p>
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-2 ml-4">
                                <button
                                  onClick={() => handleOpenComments(video)}
                                  className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                                  title="Editar comentarios"
                                >
                                  <MessageSquare size={20} />
                                </button>
                                <button
                                  onClick={() => handleDeleteVideo(video)}
                                  className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition"
                                  title="Eliminar video"
                                >
                                  <Trash2 size={20} />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <UploadVideoModal
        isOpen={showUploadModal}
        onClose={() => {
          setShowUploadModal(false);
          setSelectedProject(null);
        }}
        project={selectedProject}
        onSave={handleUploadVideo}
      />

      <EditCommentsModal
        isOpen={showCommentsModal}
        onClose={() => {
          setShowCommentsModal(false);
          setSelectedVideo(null);
        }}
        video={selectedVideo}
        onSave={handleSaveComments}
      />
    </div>
  );
};

export default CameramanDashboard;
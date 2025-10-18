// 📁 src/pages/VideosPage.jsx

import React, { useState } from 'react';
import { FileVideo, Upload, X, Trash2, MessageSquare, Download } from 'lucide-react';
import { useEvents } from '../context/EventContext';
import { useVideos } from '../context/VideoContext';
import { useAuth } from '../context/AuthContext';

const VideosPage = () => {
  const { events } = useEvents();
  const { videos, deleteVideo, updateVideo, refreshVideos } = useVideos();
  const { currentUser } = useAuth();

  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showObservationsModal, setShowObservationsModal] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [observations, setObservations] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadForm, setUploadForm] = useState({
    description: ''
  });
  const [uploading, setUploading] = useState(false);

  const myProjects = currentUser?.role === 'administrador' 
    ? events 
    : currentUser?.role === 'editor'
    ? events.filter(e => e.editor === currentUser?.fullName)
    : currentUser?.role === 'camarografo'
    ? events.filter(e => e.cameraman === currentUser?.fullName)
    : events.filter(e => e.client === currentUser?.fullName);

  const selectedProject = myProjects.find(p => p.id === parseInt(selectedProjectId));
  const projectVideos = selectedProjectId 
    ? videos.filter(v => v.projectId === parseInt(selectedProjectId))
    : [];

  const originalVideos = projectVideos.filter(v => v.status === 'enviado');
  const editedVideos = projectVideos.filter(v => v.status === 'editado');

  const handleOpenUploadModal = () => {
    setSelectedFile(null);
    setUploadForm({ description: '' });
    setShowUploadModal(true);
  };

  const handleCloseUploadModal = () => {
    setShowUploadModal(false);
    setSelectedFile(null);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedFile) {
      alert('Por favor selecciona un archivo de video');
      return;
    }

    setUploading(true);

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('file', selectedFile);
      formDataToSend.append('projectId', selectedProjectId);
      formDataToSend.append('projectName', selectedProject.title);
      formDataToSend.append('description', uploadForm.description);
      formDataToSend.append('status', currentUser.role === 'camarografo' ? 'enviado' : 'editado');
      formDataToSend.append('uploadedBy', currentUser.fullName);

      const response = await fetch('http://localhost:5001/api/videos', {
        method: 'POST',
        body: formDataToSend
      });

      if (response.ok) {
        await refreshVideos();
        handleCloseUploadModal();
        alert('Video subido exitosamente');
      } else {
        const errorData = await response.json();
        alert('Error al subir el video: ' + (errorData.error || 'Error desconocido'));
      }
    } catch (error) {
      console.error('Error al subir video:', error);
      alert('Error al subir el video: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteVideo = async (videoId, videoUploadedBy) => {
    if (currentUser.role !== 'administrador' && currentUser.fullName !== videoUploadedBy) {
      alert('No tienes permisos para eliminar este video');
      return;
    }

    if (window.confirm('¿Estás seguro de eliminar este video?')) {
      try {
        await deleteVideo(videoId);
        alert('Video eliminado exitosamente');
      } catch (error) {
        console.error('Error al eliminar video:', error);
        alert('Error al eliminar el video');
      }
    }
  };

  const handleOpenObservationsModal = (video) => {
    setSelectedVideo(video);
    setObservations(video.notes || '');
    setShowObservationsModal(true);
  };

  const handleCloseObservationsModal = () => {
    setShowObservationsModal(false);
    setSelectedVideo(null);
    setObservations('');
  };

  const handleSaveObservations = async () => {
    try {
      await updateVideo(selectedVideo.id, { notes: observations });
      alert('Observaciones guardadas exitosamente');
      handleCloseObservationsModal();
    } catch (error) {
      console.error('Error al guardar observaciones:', error);
      alert('Error al guardar observaciones');
    }
  };

  const handleDownload = async (video) => {
    try {
      const response = await fetch(`http://localhost:5001/api/videos/download/${video.id}`);
      
      if (!response.ok) {
        throw new Error('Error al descargar el video');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = video.fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error al descargar:', error);
      alert('Error al descargar el video. Asegúrate de que el archivo existe en el servidor.');
    }
  };

  const canUpload = selectedProjectId && 
    (currentUser?.role === 'camarografo' || currentUser?.role === 'editor' || currentUser?.role === 'administrador');

  const canSeeEditedVideos = currentUser?.role !== 'camarografo';

  const formatFileSize = (bytes) => {
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-3xl font-bold text-gray-800">Videos del Proyecto</h2>
        <p className="text-gray-600 mt-1">
          {currentUser?.role === 'editor' 
            ? 'Selecciona un proyecto para ver el material original y subir versiones editadas'
            : currentUser?.role === 'camarografo'
            ? 'Sube el material original de tus proyectos'
            : currentUser?.role === 'cliente'
            ? 'Revisa los videos de tus proyectos y deja observaciones'
            : 'Gestión de videos'
          }
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-3">
          <label className="block text-sm font-bold text-gray-700">
            Seleccionar Proyecto
          </label>
          {canUpload && (
            <button
              onClick={handleOpenUploadModal}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
            >
              <Upload size={18} />
              Subir Video
            </button>
          )}
        </div>
        <select
          value={selectedProjectId}
          onChange={(e) => setSelectedProjectId(e.target.value)}
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
        >
          <option value="">-- Selecciona un proyecto --</option>
          {myProjects.map(project => (
            <option key={project.id} value={project.id}>
              {project.title} - {project.client} ({new Date(project.date).toLocaleDateString('es-ES')})
            </option>
          ))}
        </select>
      </div>

      {selectedProject && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl shadow-md p-6 border border-blue-200">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Información del Proyecto</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600">Cliente</p>
              <p className="font-bold text-gray-900">{selectedProject.client}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Fecha</p>
              <p className="font-bold text-gray-900">
                {new Date(selectedProject.date).toLocaleDateString('es-ES')}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Camarógrafo</p>
              <p className="font-bold text-gray-900">{selectedProject.cameraman || 'Sin asignar'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Editor</p>
              <p className="font-bold text-gray-900">{selectedProject.editor || 'Sin asignar'}</p>
            </div>
          </div>
        </div>
      )}

      {selectedProjectId && (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
            <h3 className="text-xl font-bold">Material Original del Camarógrafo</h3>
            <p className="text-blue-100 text-sm mt-1">
              {originalVideos.length} video{originalVideos.length !== 1 ? 's' : ''} disponible{originalVideos.length !== 1 ? 's' : ''}
            </p>
          </div>

          {originalVideos.length === 0 ? (
            <div className="p-12 text-center">
              <FileVideo className="mx-auto text-gray-300 mb-4" size={64} />
              <p className="text-gray-600">
                {currentUser?.role === 'camarografo' 
                  ? 'Aún no has subido material. Haz clic en "Subir Video" para comenzar.'
                  : 'El camarógrafo aún no ha subido material'}
              </p>
            </div>
          ) : (
            <div className="p-6 space-y-4">
              {originalVideos.map((video) => (
                <div key={video.id} className="border-2 border-blue-200 rounded-lg p-5 bg-blue-50 hover:shadow-lg transition">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <FileVideo className="text-blue-600" size={24} />
                        <div>
                          <p className="font-bold text-gray-900 text-lg">{video.fileName}</p>
                          <p className="text-sm text-gray-600">Subido por {video.uploadedBy} - {new Date(video.uploadDate).toLocaleDateString('es-ES')}</p>
                        </div>
                      </div>

                      {video.description && (
                        <div className="bg-white rounded p-3 mb-2">
                          <p className="text-xs text-gray-500 font-medium">Descripción</p>
                          <p className="text-sm text-gray-700">{video.description}</p>
                        </div>
                      )}

                      {video.notes && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                          <p className="text-xs text-yellow-700 font-medium">Observaciones del Cliente</p>
                          <p className="text-sm text-gray-700">{video.notes}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col gap-2 ml-4">
                      {currentUser?.role === 'editor' && (
                        <button 
                          onClick={() => handleDownload(video)}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
                        >
                          <Download size={18} />
                          Descargar
                        </button>
                      )}
                      {(currentUser.role === 'administrador' || currentUser.fullName === video.uploadedBy) && (
                        <button 
                          onClick={() => handleDeleteVideo(video.id, video.uploadedBy)}
                          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                        >
                          <Trash2 size={18} />
                          Eliminar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {selectedProjectId && canSeeEditedVideos && editedVideos.length > 0 && (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6">
            <h3 className="text-xl font-bold">Videos Editados</h3>
            <p className="text-green-100 text-sm mt-1">
              {editedVideos.length} video{editedVideos.length !== 1 ? 's' : ''} editado{editedVideos.length !== 1 ? 's' : ''}
            </p>
          </div>

          <div className="p-6 space-y-4">
            {editedVideos.map((video) => (
              <div key={video.id} className="border-2 border-green-200 rounded-lg p-5 bg-green-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <FileVideo className="text-green-600" size={24} />
                      <div>
                        <p className="font-bold text-gray-900 text-lg">{video.fileName}</p>
                        <p className="text-sm text-gray-600">Editado por {video.uploadedBy} - {new Date(video.uploadDate).toLocaleDateString('es-ES')}</p>
                      </div>
                    </div>

                    {video.notes && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                        <p className="text-xs text-yellow-700 font-medium">Observaciones del Cliente</p>
                        <p className="text-sm text-gray-700">{video.notes}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 ml-4">
                    {currentUser?.role === 'cliente' && (
                      <>
                        <button 
                          onClick={() => handleDownload(video)}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
                        >
                          <Download size={18} />
                          Descargar
                        </button>
                        <button 
                          onClick={() => handleOpenObservationsModal(video)}
                          className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition font-medium"
                        >
                          <MessageSquare size={18} />
                          Observaciones
                        </button>
                      </>
                    )}
                    {(currentUser.role === 'administrador' || currentUser.fullName === video.uploadedBy) && (
                      <button 
                        onClick={() => handleDeleteVideo(video.id, video.uploadedBy)}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                      >
                        <Trash2 size={18} />
                        Eliminar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold">Subir Video</h3>
                <button onClick={handleCloseUploadModal} disabled={uploading} className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2">
                  <X size={24} />
                </button>
              </div>
            </div>

            <form onSubmit={handleUploadSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Seleccionar Archivo *</label>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleFileChange}
                  required
                  disabled={uploading}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                {selectedFile && (
                  <p className="mt-2 text-sm text-gray-600">
                    Archivo seleccionado: <span className="font-semibold">{selectedFile.name}</span> ({formatFileSize(selectedFile.size)})
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Descripción</label>
                <input
                  type="text"
                  value={uploadForm.description}
                  onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                  disabled={uploading}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Descripción opcional del video"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={handleCloseUploadModal}
                  disabled={uploading}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50"
                >
                  <Upload size={18} />
                  {uploading ? 'Subiendo...' : 'Subir Video'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showObservationsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl">
            <div className="bg-gradient-to-r from-yellow-600 to-yellow-700 text-white p-6 rounded-t-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold">Observaciones del Cliente</h3>
                <button onClick={handleCloseObservationsModal} className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2">
                  <X size={24} />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">Video: <span className="font-semibold">{selectedVideo?.fileName}</span></p>
                <label className="block text-sm font-medium text-gray-700 mb-2">Escribe tus observaciones</label>
                <textarea
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                  rows="6"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
                  placeholder="Escribe aquí tus comentarios, sugerencias o cambios que te gustaría hacer al video..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={handleCloseObservationsModal}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveObservations}
                  className="px-6 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 flex items-center gap-2"
                >
                  <MessageSquare size={18} />
                  Guardar Observaciones
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideosPage;
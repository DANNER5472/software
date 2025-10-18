import React, { useState } from 'react';
import { Upload, Film } from 'lucide-react';
import { useVideos } from '../../context/VideoContext';
import { useAuth } from '../../context/AuthContext';
import { useEvents } from '../../context/EventContext';

const VideoUpload = () => {
  const { addVideo } = useVideos();
  const { currentUser } = useAuth();
  const { events } = useEvents();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    eventId: '',
    file: null
  });
  const [preview, setPreview] = useState(null);

  const handleChange = (e) => {
    if (e.target.name === 'file') {
      const file = e.target.files[0];
      setFormData({ ...formData, file });
      
      // Crear preview del video
      if (file) {
        const url = URL.createObjectURL(file);
        setPreview(url);
      }
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.file) {
      alert('Por favor selecciona un video');
      return;
    }

    // Obtener información del evento seleccionado
    const selectedEvent = events.find(e => e.id.toString() === formData.eventId);

    // Simular subida (en producción esto iría al servidor)
    const videoData = {
      title: formData.title,
      description: formData.description,
      eventId: formData.eventId,
      eventName: selectedEvent ? selectedEvent.title : 'Sin evento',
      eventClient: selectedEvent ? selectedEvent.client : '',
      fileName: formData.file.name,
      fileSize: (formData.file.size / (1024 * 1024)).toFixed(2) + ' MB',
      uploadedBy: currentUser.username,
      uploaderName: currentUser.fullName || currentUser.username,
      status: 'pendiente'
    };

    addVideo(videoData);
    
    // Limpiar formulario
    setFormData({ title: '', description: '', eventId: '', file: null });
    setPreview(null);
    alert('Video subido exitosamente');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Film className="text-blue-600" size={32} />
        <h2 className="text-2xl font-bold text-gray-800">Subir Videos</h2>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Título del Video *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Ej: Comercial Producto X"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Evento Relacionado *
            </label>
            <select
              name="eventId"
              value={formData.eventId}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Seleccione un evento</option>
              {events.map(event => (
                <option key={event.id} value={event.id}>
                  {event.title} - {event.client} ({event.date})
                </option>
              ))}
            </select>
            {events.length === 0 && (
              <p className="text-xs text-red-500 mt-1">
                No hay eventos disponibles. Contacta al administrador.
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Descripción
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Descripción del video..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Archivo de Video *
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition">
              <input
                type="file"
                name="file"
                onChange={handleChange}
                accept="video/*"
                className="hidden"
                id="video-upload"
              />
              <label htmlFor="video-upload" className="cursor-pointer">
                <Upload className="mx-auto text-gray-400 mb-2" size={48} />
                <p className="text-gray-600">
                  {formData.file ? formData.file.name : 'Click para seleccionar video'}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Formatos: MP4, MOV, AVI (Máx. 500MB)
                </p>
              </label>
            </div>
          </div>

          {preview && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Vista Previa
              </label>
              <video
                src={preview}
                controls
                className="w-full max-h-64 rounded-lg bg-black"
              />
            </div>
          )}

          <button
            onClick={handleSubmit}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-medium flex items-center justify-center gap-2"
          >
            <Upload size={20} />
            Subir Video
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoUpload;
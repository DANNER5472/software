import React from 'react';
import { Film, Download, Trash2, Calendar, User } from 'lucide-react';
import { useVideos } from '../../context/VideoContext';
import { useAuth } from '../../context/AuthContext';

const VideoList = () => {
  const { videos, deleteVideo } = useVideos();
  const { currentUser } = useAuth();

  const canDelete = currentUser.role === 'administrador';

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-BO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Film className="text-blue-600" size={32} />
        <h2 className="text-2xl font-bold text-gray-800">Videos Disponibles</h2>
      </div>

      {videos.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Film className="mx-auto text-gray-300 mb-4" size={64} />
          <p className="text-gray-500 text-lg">No hay videos disponibles</p>
          <p className="text-gray-400 text-sm mt-2">Los videos subidos aparecerán aquí</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map(video => (
            <div key={video.id} className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 h-40 flex items-center justify-center">
                <Film className="text-white" size={64} />
              </div>
              
              <div className="p-4">
                <h3 className="font-semibold text-gray-800 mb-2">{video.title}</h3>
                
                {video.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{video.description}</p>
                )}

                <div className="space-y-2 text-xs text-gray-500 mb-4">
                  {video.eventName && (
                    <div className="flex items-center gap-2">
                      <Calendar size={14} />
                      <span>{video.eventName}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <User size={14} />
                    <span>Por: {video.uploaderName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Film size={14} />
                    <span>{video.fileSize}</span>
                  </div>
                  <div className="text-xs text-gray-400">
                    {formatDate(video.uploadDate)}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition text-sm flex items-center justify-center gap-1"
                    title="Descargar"
                  >
                    <Download size={16} />
                    Descargar
                  </button>
                  
                  {canDelete && (
                    <button
                      onClick={() => {
                        if (window.confirm('¿Seguro que deseas eliminar este video?')) {
                          deleteVideo(video.id);
                        }
                      }}
                      className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 transition"
                      title="Eliminar"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VideoList;
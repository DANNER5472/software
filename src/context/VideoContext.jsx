import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSocket } from './SocketContext';

const VideoContext = createContext();

export const VideoProvider = ({ children }) => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const { socket, connected } = useSocket();

  const fetchVideos = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/videos');
      if (response.ok) {
        const data = await response.json();
        console.log('📹 Videos cargados:', data.length);
        setVideos(data);
      }
    } catch (error) {
      console.error('Error al cargar videos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  // 🔥 Escuchar eventos de Socket.IO
  useEffect(() => {
    if (!socket) {
      console.log('⏳ Socket no disponible aún...');
      return;
    }

    console.log('👂 Escuchando eventos de videos...');

    // Video subido - ⚡ ACTUALIZACIÓN INSTANTÁNEA
    const handleVideoUploaded = (newVideo) => {
      console.log('🔔 Evento recibido: video:uploaded', newVideo);
      setVideos(prev => {
        const exists = prev.find(v => v.id === newVideo.id);
        if (exists) {
          console.log('⚠️ Video ya existe, actualizando...');
          return prev.map(v => v.id === newVideo.id ? newVideo : v);
        }
        console.log('✅ Agregando nuevo video a la lista');
        return [newVideo, ...prev];
      });
      showNotification('✅ Nuevo video subido: ' + newVideo.projectName);
    };

    // Video actualizado - ⚡ ACTUALIZACIÓN INSTANTÁNEA
    const handleVideoUpdated = (updatedVideo) => {
      console.log('🔔 Evento recibido: video:updated', updatedVideo);
      setVideos(prev => prev.map(v => 
        v.id === updatedVideo.id ? updatedVideo : v
      ));
      showNotification('📝 Video actualizado');
    };

    // Video eliminado - ⚡ ACTUALIZACIÓN INSTANTÁNEA
    const handleVideoDeleted = ({ id }) => {
      console.log('🔔 Evento recibido: video:deleted', id);
      setVideos(prev => prev.filter(v => v.id !== id));
      showNotification('🗑️ Video eliminado');
    };

    socket.on('video:uploaded', handleVideoUploaded);
    socket.on('video:updated', handleVideoUpdated);
    socket.on('video:deleted', handleVideoDeleted);

    // Cleanup
    return () => {
      console.log('🔇 Dejando de escuchar eventos de videos');
      socket.off('video:uploaded', handleVideoUploaded);
      socket.off('video:updated', handleVideoUpdated);
      socket.off('video:deleted', handleVideoDeleted);
    };
  }, [socket]);

  const addVideo = (newVideo) => {
    console.log('➕ Agregando video localmente:', newVideo);
    setVideos(prev => [newVideo, ...prev]);
  };

  const updateVideo = async (id, updatedData) => {
    try {
      const response = await fetch(`http://localhost:5001/api/videos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData)
      });

      if (response.ok) {
        setVideos(prev => prev.map(v => v.id === id ? { ...v, ...updatedData } : v));
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error al actualizar video:', error);
      return false;
    }
  };

  const deleteVideo = (id) => {
    console.log('🗑️ Eliminando video localmente:', id);
    setVideos(prev => prev.filter(v => v.id !== id));
  };

  const refreshVideos = async () => {
    console.log('🔄 Refrescando videos...');
    await fetchVideos();
  };

  const showNotification = (message) => {
    console.log('🔔 Notificación:', message);
    
    const notification = document.createElement('div');
    notification.innerHTML = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #10b981;
      color: white;
      padding: 16px 24px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 9999;
      font-weight: 600;
      animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease-in';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  };

  return (
    <VideoContext.Provider value={{ 
      videos, 
      loading,
      addVideo, 
      updateVideo, 
      deleteVideo,
      refreshVideos,
      connected
    }}>
      {children}
    </VideoContext.Provider>
  );
};

export const useVideos = () => {
  const context = useContext(VideoContext);
  if (!context) {
    throw new Error('useVideos debe usarse dentro de VideoProvider');
  }
  return context;
};
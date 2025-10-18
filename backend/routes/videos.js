// 📁 backend/routes/videos.js - COMPLETO Y CORREGIDO

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../config/db');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 500 * 1024 * 1024 }
});

// Obtener todos los videos
router.get('/', async (req, res) => {
  try {
    const [videos] = await db.query('SELECT * FROM videos ORDER BY uploadDate DESC');
    res.json(videos);
  } catch (error) {
    console.error('❌ Error al obtener videos:', error);
    res.status(500).json({ error: 'Error al obtener videos' });
  }
});

// Subir video
router.post('/upload', upload.single('video'), async (req, res) => {
  let connection;
  
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();
    console.log('🔄 Transacción iniciada para subir video');
    
    if (!req.file) {
      await connection.rollback();
      connection.release();
      return res.status(400).json({ error: 'No se recibió ningún archivo' });
    }

    const { projectId, projectName, uploadedBy, status, notes } = req.body;
    const { filename, size } = req.file;
    const filePath = `uploads/${filename}`;
    const fileSize = (size / (1024 * 1024)).toFixed(2);

    console.log('📹 Datos recibidos:', { 
      projectId, 
      projectName, 
      uploadedBy, 
      status, 
      filename,
      fileSize: fileSize + ' MB'
    });

    // Verificar que el proyecto existe
    const [projects] = await connection.query(
      'SELECT id, title FROM eventos WHERE id = ?',
      [projectId]
    );

    if (projects.length === 0) {
      await connection.rollback();
      connection.release();
      console.error('❌ Proyecto no encontrado:', projectId);
      
      // Eliminar archivo subido
      const uploadedFile = path.join(__dirname, '..', 'uploads', filename);
      if (fs.existsSync(uploadedFile)) {
        fs.unlinkSync(uploadedFile);
        console.log('🗑️ Archivo temporal eliminado');
      }
      
      return res.status(404).json({ 
        error: 'El proyecto no existe',
        projectId: projectId 
      });
    }

    console.log('✅ Proyecto encontrado:', projects[0].title);

    // Insertar video
    const [result] = await connection.query(
      'INSERT INTO videos (projectId, projectName, fileName, filePath, fileSize, uploadedBy, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [projectId, projectName, filename, filePath, fileSize, uploadedBy, status, notes || '']
    );

    console.log('✅ Video insertado en BD con ID:', result.insertId);

    // Actualizar estado del proyecto
    let newProjectStatus;
    if (status === 'enviado') {
      newProjectStatus = 'en_edicion';
    } else if (status === 'editado') {
      newProjectStatus = 'completado';
    } else {
      newProjectStatus = 'pendiente';
    }

    await connection.query(
      'UPDATE eventos SET status = ? WHERE id = ?',
      [newProjectStatus, projectId]
    );

    console.log('✅ Estado del proyecto actualizado a:', newProjectStatus);

    await connection.commit();
    connection.release();
    console.log('✅ Transacción completada exitosamente');

    const newVideo = {
      id: result.insertId,
      projectId: parseInt(projectId),
      projectName,
      fileName: filename,
      filePath,
      fileSize,
      uploadedBy,
      status,
      notes: notes || '',
      uploadDate: new Date()
    };

    if (global.io) {
      global.io.emit('video:uploaded', newVideo);
      global.io.emit('project:updated', { 
        projectId: parseInt(projectId), 
        status: newProjectStatus 
      });
      console.log('📡 Eventos Socket.IO emitidos');
    }

    console.log('✅✅✅ VIDEO SUBIDO EXITOSAMENTE ✅✅✅');
    res.status(201).json(newVideo);

  } catch (error) {
    if (connection) {
      await connection.rollback();
      connection.release();
    }
    
    console.error('❌❌❌ ERROR CRÍTICO AL SUBIR VIDEO ❌❌❌');
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
    console.error('Código SQL:', error.code);
    
    // Eliminar archivo si hay error
    if (req.file) {
      const filePath = path.join(__dirname, '..', 'uploads', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log('🗑️ Archivo eliminado por error');
      }
    }
    
    res.status(500).json({ 
      error: 'Error al subir video',
      message: error.message,
      code: error.code
    });
  }
});

// Actualizar video
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { notes, status } = req.body;

    console.log('📝 Actualizando video ID:', id, { notes, status });

    await db.query(
      'UPDATE videos SET notes = ?, status = ? WHERE id = ?',
      [notes || '', status, id]
    );

    const [videos] = await db.query('SELECT * FROM videos WHERE id = ?', [id]);
    
    if (global.io && videos.length > 0) {
      global.io.emit('video:updated', videos[0]);
    }

    console.log('✅ Video actualizado correctamente');
    res.json({ 
      message: 'Video actualizado correctamente',
      video: videos[0]
    });

  } catch (error) {
    console.error('❌ Error al actualizar video:', error);
    res.status(500).json({ 
      error: 'Error al actualizar video',
      message: error.message 
    });
  }
});

// Descargar video
router.get('/download/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [videos] = await db.query('SELECT * FROM videos WHERE id = ?', [id]);
    
    if (videos.length === 0) {
      return res.status(404).json({ error: 'Video no encontrado' });
    }

    const video = videos[0];
    const filePath = path.join(__dirname, '..', 'uploads', video.fileName);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Archivo no encontrado en el servidor' });
    }

    console.log('📥 Descargando video:', video.fileName);
    res.download(filePath, video.fileName);

  } catch (error) {
    console.error('❌ Error al descargar video:', error);
    res.status(500).json({ 
      error: 'Error al descargar video',
      message: error.message 
    });
  }
});

// Eliminar video - CORREGIDO
router.delete('/:id', async (req, res) => {
  let connection;
  
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();
    console.log('🗑️ Iniciando eliminación de video ID:', req.params.id);
    
    const { id } = req.params;
    
    const [videos] = await connection.query('SELECT * FROM videos WHERE id = ?', [id]);
    
    if (videos.length === 0) {
      await connection.rollback();
      connection.release();
      return res.status(404).json({ error: 'Video no encontrado' });
    }

    const video = videos[0];
    console.log('📹 Video a eliminar:', video.fileName);
    
    // Eliminar archivo físico
    const filePath = path.join(__dirname, '..', 'uploads', video.fileName);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log('✅ Archivo físico eliminado');
    }

    // Eliminar de BD
    await connection.query('DELETE FROM videos WHERE id = ?', [id]);
    console.log('✅ Video eliminado de BD');

    // Actualizar estado del proyecto
    const [remainingVideos] = await connection.query(
      'SELECT * FROM videos WHERE projectId = ?', 
      [video.projectId]
    );
    
    let newStatus = 'pendiente';
    if (remainingVideos.length > 0) {
      const hasEditedVideos = remainingVideos.some(v => v.status === 'editado');
      const hasSentVideos = remainingVideos.some(v => v.status === 'enviado');
      
      if (hasEditedVideos) {
        newStatus = 'completado';
      } else if (hasSentVideos) {
        newStatus = 'en_edicion';
      }
    }
    
    await connection.query(
      'UPDATE eventos SET status = ? WHERE id = ?', 
      [newStatus, video.projectId]
    );

    console.log('✅ Estado del proyecto actualizado a:', newStatus);

    await connection.commit();
    connection.release();
    console.log('✅✅✅ VIDEO ELIMINADO EXITOSAMENTE ✅✅✅');

    if (global.io) {
      global.io.emit('video:deleted', { id: parseInt(id), projectId: video.projectId });
      global.io.emit('project:updated', { projectId: video.projectId, status: newStatus });
    }
    
    res.json({ 
      message: 'Video eliminado correctamente',
      projectId: video.projectId,
      newStatus: newStatus
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
      connection.release();
    }
    
    console.error('❌ Error al eliminar video:', error);
    console.error('Stack:', error.stack);
    
    res.status(500).json({ 
      error: 'Error al eliminar video',
      message: error.message 
    });
  }
});

module.exports = router;
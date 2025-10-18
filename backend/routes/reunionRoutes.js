const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.post('/', async (req, res) => {
  let connection;
  
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();
    
    console.log('\n');
    console.log('='.repeat(60));
    console.log('📝 INICIANDO CREACIÓN DE REUNIÓN');
    console.log('='.repeat(60));
    console.log('📝 Datos recibidos:', JSON.stringify(req.body, null, 2));
    
    const [beforeGrabaciones] = await connection.query(
      "SELECT COUNT(*) as total FROM eventos WHERE type LIKE 'grabacion_%'"
    );
    console.log('📊 GRABACIONES ANTES DEL INSERT:', beforeGrabaciones[0].total);
    
    const [beforeReuniones] = await connection.query(
      "SELECT COUNT(*) as total FROM eventos WHERE type LIKE 'reunion_%'"
    );
    console.log('📊 REUNIONES ANTES DEL INSERT:', beforeReuniones[0].total);
    
    const {
      title,
      meetingType,
      date,
      hora,
      duracion,
      modalidad,
      location,
      participants,
      agenda
    } = req.body;

    if (!title || !meetingType || !date || !hora) {
      await connection.rollback();
      connection.release();
      console.error('❌ Faltan campos obligatorios');
      return res.status(400).json({ 
        error: 'Faltan campos obligatorios',
        required: ['title', 'meetingType', 'date', 'hora']
      });
    }

    console.log('🔄 Ejecutando INSERT de reunión...');
    console.log('📝 Query:', `INSERT INTO eventos (title, type, date, hora, duracion, modalidad, location, participants, agenda, status) VALUES ('${title}', '${meetingType}', '${date}', '${hora}', ${duracion || 60}, '${modalidad || 'virtual'}', '${location || ''}', '${participants || ''}', '${agenda || ''}', 'pendiente')`);
    
    const [result] = await connection.query(
      `INSERT INTO eventos 
      (title, type, date, hora, duracion, modalidad, location, participants, agenda, status) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pendiente')`,
      [
        title,
        meetingType,
        date,
        hora,
        duracion || 60,
        modalidad || 'virtual',
        location || '',
        participants || '',
        agenda || ''
      ]
    );
    
    console.log('✅ INSERT completado exitosamente');
    console.log('✅ Nuevo ID de reunión:', result.insertId);

    const [afterGrabaciones] = await connection.query(
      "SELECT COUNT(*) as total FROM eventos WHERE type LIKE 'grabacion_%'"
    );
    console.log('📊 GRABACIONES DESPUÉS DEL INSERT:', afterGrabaciones[0].total);
    
    const [afterReuniones] = await connection.query(
      "SELECT COUNT(*) as total FROM eventos WHERE type LIKE 'reunion_%'"
    );
    console.log('📊 REUNIONES DESPUÉS DEL INSERT:', afterReuniones[0].total);

    if (beforeGrabaciones[0].total !== afterGrabaciones[0].total) {
      console.error('\n');
      console.error('🚨'.repeat(30));
      console.error('🚨 ¡ALERTA CRÍTICA! SE BORRARON GRABACIONES');
      console.error('🚨 Grabaciones ANTES:', beforeGrabaciones[0].total);
      console.error('🚨 Grabaciones DESPUÉS:', afterGrabaciones[0].total);
      console.error('🚨 DIFERENCIA:', beforeGrabaciones[0].total - afterGrabaciones[0].total, 'ELIMINADAS');
      console.error('🚨'.repeat(30));
      console.error('\n');
    } else {
      console.log('✅ Las grabaciones NO fueron afectadas');
    }

    await connection.commit();
    connection.release();
    
    console.log('✅ COMMIT ejecutado exitosamente');
    console.log('='.repeat(60));
    console.log('✅ REUNIÓN CREADA CORRECTAMENTE');
    console.log('='.repeat(60));
    console.log('\n');

    const newReunion = {
      id: result.insertId,
      title,
      type: meetingType,
      date,
      hora,
      duracion: duracion || 60,
      modalidad: modalidad || 'virtual',
      location: location || '',
      participants: participants || '',
      agenda: agenda || '',
      status: 'pendiente'
    };

    if (global.io) {
      global.io.emit('reunion:created', newReunion);
      console.log('📡 Socket.IO: Evento reunion:created emitido');
    }

    res.status(201).json({
      message: 'Reunión creada exitosamente',
      reunion: newReunion
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
      connection.release();
    }
    
    console.error('\n');
    console.error('❌'.repeat(30));
    console.error('❌ ERROR CRÍTICO AL CREAR REUNIÓN');
    console.error('❌ Mensaje:', error.message);
    console.error('❌ Stack:', error.stack);
    console.error('❌ SQL State:', error.sqlState);
    console.error('❌ SQL Message:', error.sqlMessage);
    console.error('❌'.repeat(30));
    console.error('\n');
    
    res.status(500).json({ 
      error: 'Error al crear reunión',
      details: error.message 
    });
  }
});

router.get('/', async (req, res) => {
  try {
    const [reuniones] = await db.query(`
      SELECT * FROM eventos 
      WHERE type LIKE 'reunion_%' 
      ORDER BY date DESC, hora DESC
    `);
    res.json(reuniones);
  } catch (error) {
    console.error('❌ Error al obtener reuniones:', error);
    res.status(500).json({ 
      error: 'Error al obtener reuniones',
      message: error.message 
    });
  }
});

router.put('/:id', async (req, res) => {
  let connection;
  
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();
    console.log('📝 Actualizando reunión ID:', req.params.id);
    
    const { id } = req.params;
    const {
      title,
      meetingType,
      date,
      hora,
      duracion,
      modalidad,
      location,
      participants,
      agenda,
      status,
      notes
    } = req.body;

    await connection.query(
      `UPDATE eventos 
      SET title = ?, type = ?, date = ?, hora = ?, duracion = ?, modalidad = ?, 
          location = ?, participants = ?, agenda = ?, status = ?, notes = ?
      WHERE id = ? AND type LIKE 'reunion_%'`,
      [
        title, 
        meetingType, 
        date, 
        hora, 
        duracion, 
        modalidad, 
        location || '', 
        participants || '', 
        agenda || '', 
        status || 'pendiente', 
        notes || '', 
        id
      ]
    );

    const [reuniones] = await connection.query('SELECT * FROM eventos WHERE id = ?', [id]);

    await connection.commit();
    connection.release();
    console.log('✅ Reunión actualizada');

    if (global.io && reuniones.length > 0) {
      global.io.emit('reunion:updated', reuniones[0]);
    }

    res.json({ 
      message: 'Reunión actualizada exitosamente',
      reunion: reuniones[0]
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
      connection.release();
    }
    
    console.error('❌ Error al actualizar reunión:', error);
    
    res.status(500).json({ 
      error: 'Error al actualizar reunión',
      message: error.message 
    });
  }
});

router.delete('/:id', async (req, res) => {
  let connection;
  
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();
    console.log('🗑️ Eliminando reunión ID:', req.params.id);
    
    const { id } = req.params;
    
    await connection.query('DELETE FROM eventos WHERE id = ? AND type LIKE "reunion_%"', [id]);

    await connection.commit();
    connection.release();
    console.log('✅ Reunión eliminada');

    if (global.io) {
      global.io.emit('reunion:deleted', { id: parseInt(id) });
    }

    res.json({ message: 'Reunión eliminada exitosamente' });

  } catch (error) {
    if (connection) {
      await connection.rollback();
      connection.release();
    }
    
    console.error('❌ Error al eliminar reunión:', error);
    
    res.status(500).json({ 
      error: 'Error al eliminar reunión',
      message: error.message 
    });
  }
});

module.exports = router;
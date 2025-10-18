const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const [events] = await db.query('SELECT * FROM eventos ORDER BY date DESC');
    res.json(events);
  } catch (error) {
    console.error('Error al obtener eventos:', error);
    res.status(500).json({ error: 'Error al obtener eventos' });
  }
});

router.post('/', async (req, res) => {
  let connection;
  
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();
    console.log('📝 Creando evento (grabación):', req.body);
    
    const { title, date, deliveryDate, type, client, cameraman, editor, status, description, duration } = req.body;

    // ✅ SOLUCIÓN: Validar que NO sea una reunión
    if (type && type.startsWith('reunion_')) {
      await connection.rollback();
      connection.release();
      return res.status(400).json({ 
        error: 'Este endpoint es solo para grabaciones. Usa /api/reuniones para reuniones' 
      });
    }

    const [result] = await connection.query(
      'INSERT INTO eventos (title, date, deliveryDate, type, client, cameraman, editor, status, description, duration, rating, feedback) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, "")',
      [
        title, 
        date, 
        deliveryDate || null, 
        type, 
        client, 
        cameraman || null,  // ✅ NULL en lugar de ''
        editor || null,     // ✅ NULL en lugar de ''
        status, 
        description || '', 
        duration || 0
      ]
    );

    await connection.commit();
    connection.release();
    console.log('✅ Evento (grabación) creado con ID:', result.insertId);

    const newEvent = {
      id: result.insertId,
      title,
      date,
      deliveryDate: deliveryDate || null,
      type,
      client,
      cameraman: cameraman || null,
      editor: editor || null,
      status,
      description: description || '',
      duration: duration || 0,
      rating: 0,
      feedback: '',
      createdAt: new Date().toISOString()
    };

    if (global.io) {
      global.io.emit('event:created', newEvent);
      console.log('📡 Socket.IO: Evento creado emitido');
    }

    res.status(201).json(newEvent);
    
  } catch (error) {
    if (connection) {
      await connection.rollback();
      connection.release();
    }
    
    console.error('❌ Error al crear evento:', error);
    res.status(500).json({ error: 'Error al crear evento' });
  }
});

router.put('/:id', async (req, res) => {
  let connection;
  
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();
    console.log('📝 Actualizando evento ID:', req.params.id);
    
    const { id } = req.params;
    const { title, date, deliveryDate, type, client, cameraman, editor, status, description, duration, rating, feedback } = req.body;

    let formattedDate = date;
    if (date && typeof date === 'string') {
      formattedDate = date.split('T')[0];
    }

    let formattedDeliveryDate = deliveryDate;
    if (deliveryDate && typeof deliveryDate === 'string') {
      formattedDeliveryDate = deliveryDate.split('T')[0];
    }

    // ✅ SOLUCIÓN: Solo actualizar si NO es reunión
    const [checkEvent] = await connection.query('SELECT type FROM eventos WHERE id = ?', [id]);
    
    if (checkEvent.length > 0 && checkEvent[0].type && checkEvent[0].type.startsWith('reunion_')) {
      await connection.rollback();
      connection.release();
      return res.status(400).json({ 
        error: 'No puedes editar reuniones desde este endpoint. Usa /api/reuniones' 
      });
    }

    await connection.query(
      'UPDATE eventos SET title = ?, date = ?, deliveryDate = ?, type = ?, client = ?, cameraman = ?, editor = ?, status = ?, description = ?, duration = ?, rating = ?, feedback = ? WHERE id = ? AND (type NOT LIKE "reunion_%" OR type IS NULL)',
      [
        title, 
        formattedDate,
        formattedDeliveryDate || null,
        type, 
        client, 
        cameraman || null,  // ✅ NULL en lugar de ''
        editor || null,     // ✅ NULL en lugar de ''
        status, 
        description || '', 
        duration || 0, 
        rating || 0, 
        feedback || '', 
        id
      ]
    );

    await connection.commit();
    connection.release();
    console.log('✅ Evento actualizado');

    const updatedEvent = {
      id: parseInt(id),
      title,
      date: formattedDate,
      deliveryDate: formattedDeliveryDate || null,
      type,
      client,
      cameraman: cameraman || null,
      editor: editor || null,
      status,
      description: description || '',
      duration: duration || 0,
      rating: rating || 0,
      feedback: feedback || ''
    };

    if (global.io) {
      global.io.emit('event:updated', updatedEvent);
      console.log('📡 Socket.IO: Evento actualizado emitido');
    }

    res.json({ message: 'Evento actualizado correctamente' });
    
  } catch (error) {
    if (connection) {
      await connection.rollback();
      connection.release();
    }
    
    console.error('❌ Error al actualizar evento:', error);
    res.status(500).json({ error: 'Error al actualizar evento' });
  }
});

router.delete('/:id', async (req, res) => {
  let connection;
  
  try {
    connection = await db.getConnection();
    await connection.beginTransaction();
    console.log('🗑️ Eliminando evento ID:', req.params.id);
    
    const { id } = req.params;
    
    // ✅ SOLUCIÓN: Solo eliminar si NO es reunión
    const [checkEvent] = await connection.query('SELECT type FROM eventos WHERE id = ?', [id]);
    
    if (checkEvent.length > 0 && checkEvent[0].type && checkEvent[0].type.startsWith('reunion_')) {
      await connection.rollback();
      connection.release();
      return res.status(400).json({ 
        error: 'No puedes eliminar reuniones desde este endpoint. Usa /api/reuniones' 
      });
    }

    await connection.query('DELETE FROM eventos WHERE id = ? AND (type NOT LIKE "reunion_%" OR type IS NULL)', [id]);

    await connection.commit();
    connection.release();
    console.log('✅ Evento eliminado');

    if (global.io) {
      global.io.emit('event:deleted', { id: parseInt(id) });
      console.log('📡 Socket.IO: Evento eliminado emitido');
    }

    res.json({ message: 'Evento eliminado correctamente' });
    
  } catch (error) {
    if (connection) {
      await connection.rollback();
      connection.release();
    }
    
    console.error('❌ Error al eliminar evento:', error);
    res.status(500).json({ error: 'Error al eliminar evento' });
  }
});

module.exports = router;
// 📁 server/routes/clients.js

const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Obtener todos los clientes
router.get('/', async (req, res) => {
  try {
    const [clients] = await db.query('SELECT * FROM clientes ORDER BY id DESC');
    res.json(clients);
  } catch (error) {
    console.error('Error al obtener clientes:', error);
    res.status(500).json({ error: 'Error al obtener clientes' });
  }
});

// Crear cliente
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, company, address } = req.body;

    const [result] = await db.query(
      'INSERT INTO clientes (name, email, phone, company, address) VALUES (?, ?, ?, ?, ?)',
      [name, email, phone, company, address]
    );

    const newClient = {
      id: result.insertId,
      name,
      email,
      phone,
      company,
      address,
      createdAt: new Date().toISOString()
    };

    res.status(201).json(newClient);
  } catch (error) {
    console.error('Error al crear cliente:', error);
    res.status(500).json({ error: 'Error al crear cliente' });
  }
});

// Actualizar cliente
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, company, address } = req.body;

    await db.query(
      'UPDATE clientes SET name = ?, email = ?, phone = ?, company = ?, address = ? WHERE id = ?',
      [name, email, phone, company, address, id]
    );

    res.json({ message: 'Cliente actualizado correctamente' });
  } catch (error) {
    console.error('Error al actualizar cliente:', error);
    res.status(500).json({ error: 'Error al actualizar cliente' });
  }
});

// Eliminar cliente
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM clientes WHERE id = ?', [id]);
    res.json({ message: 'Cliente eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar cliente:', error);
    res.status(500).json({ error: 'Error al eliminar cliente' });
  }
});

module.exports = router;
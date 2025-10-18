// 📁 server/routes/users.js

const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Obtener todos los usuarios
router.get('/', async (req, res) => {
  try {
    const [users] = await db.query('SELECT * FROM usuarios ORDER BY id DESC');
    res.json(users);
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({ error: 'Error al obtener usuarios' });
  }
});

// Crear usuario
router.post('/', async (req, res) => {
  try {
    const { fullName, username, email, phone, password, role } = req.body;

    const [result] = await db.query(
      'INSERT INTO usuarios (fullName, username, email, phone, password, role) VALUES (?, ?, ?, ?, ?, ?)',
      [fullName, username.toLowerCase(), email, phone, password, role]
    );

    const newUser = {
      id: result.insertId,
      fullName,
      username: username.toLowerCase(),
      email,
      phone,
      password,
      role
    };

    res.status(201).json(newUser);
  } catch (error) {
    console.error('Error al crear usuario:', error);
    res.status(500).json({ error: 'Error al crear usuario' });
  }
});

// Actualizar usuario
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, username, email, phone, password, role } = req.body;

    let query = 'UPDATE usuarios SET fullName = ?, username = ?, email = ?, phone = ?, role = ?';
    let params = [fullName, username.toLowerCase(), email, phone, role];

    if (password && password.trim() !== '') {
      query += ', password = ?';
      params.push(password);
    }

    query += ' WHERE id = ?';
    params.push(id);

    await db.query(query, params);

    res.json({ message: 'Usuario actualizado correctamente' });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({ error: 'Error al actualizar usuario' });
  }
});

// Eliminar usuario
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM usuarios WHERE id = ?', [id]);
    res.json({ message: 'Usuario eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    res.status(500).json({ error: 'Error al eliminar usuario' });
  }
});

module.exports = router;
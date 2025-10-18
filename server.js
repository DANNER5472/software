// 📁 server/server.js

const express = require('express');
const cors = require('cors');
const db = require('./config/db');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const usersRoutes = require('./routes/users');
const eventsRoutes = require('./routes/events');
const clientsRoutes = require('./routes/clients');
const videosRoutes = require('./routes/videos');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
// Añade esta línea después de app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Test de conexión a MySQL
db.getConnection()
  .then(() => console.log('✅ Conectado a MySQL'))
  .catch(err => console.error('❌ Error conectando a MySQL:', err));

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/clients', clientsRoutes);
app.use('/api/videos', videosRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ message: 'API de Gestión de Eventos funcionando' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});
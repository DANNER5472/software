// 📁 src/services/api.js

import axios from 'axios';

const API_URL = 'http://localhost:5001/api';  // Cambiar de 5001 al puerto correcto

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
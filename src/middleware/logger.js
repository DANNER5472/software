const fs = require('fs');
const path = require('path');

// Crear carpeta de logs si no existe
const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

// Función para obtener fecha/hora formateada
const getTimestamp = () => {
  const now = new Date();
  return now.toISOString();
};

// Función para obtener solo la fecha
const getDate = () => {
  const now = new Date();
  return now.toISOString().split('T')[0];
};

// Función para escribir en archivo de log
const writeLog = (logMessage) => {
  const logFile = path.join(logsDir, `${getDate()}.log`);
  fs.appendFileSync(logFile, logMessage + '\n', 'utf8');
};

// Middleware de logging
const logger = (req, res, next) => {
  const startTime = Date.now();
  
  // Información básica de la petición
  const logData = {
    timestamp: getTimestamp(),
    method: req.method,
    path: req.path,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('user-agent'),
    user: req.user ? req.user.username : 'No autenticado'
  };

  // Capturar cuando la respuesta termina
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    logData.statusCode = res.statusCode;
    logData.duration = `${duration}ms`;

    // Formato del log
    const logMessage = `[${logData.timestamp}] ${logData.method} ${logData.path} - Status: ${logData.statusCode} - Duration: ${logData.duration} - User: ${logData.user} - IP: ${logData.ip}`;

    // Mostrar en consola con colores según el código de estado
    if (res.statusCode >= 500) {
      console.error('\x1b[31m%s\x1b[0m', logMessage); // Rojo (error servidor)
    } else if (res.statusCode >= 400) {
      console.warn('\x1b[33m%s\x1b[0m', logMessage); // Amarillo (error cliente)
    } else if (res.statusCode >= 300) {
      console.log('\x1b[36m%s\x1b[0m', logMessage); // Cian (redirección)
    } else {
      console.log('\x1b[32m%s\x1b[0m', logMessage); // Verde (éxito)
    }

    // Guardar en archivo
    writeLog(logMessage);
  });

  next();
};

// Middleware para logging de errores
const errorLogger = (err, req, res, next) => {
  const errorLog = {
    timestamp: getTimestamp(),
    method: req.method,
    path: req.path,
    error: err.message,
    stack: err.stack,
    user: req.user ? req.user.username : 'No autenticado'
  };

  const errorMessage = `[ERROR] [${errorLog.timestamp}] ${errorLog.method} ${errorLog.path} - ${errorLog.error} - User: ${errorLog.user}\nStack: ${errorLog.stack}`;

  console.error('\x1b[31m%s\x1b[0m', errorMessage);
  writeLog(errorMessage);

  res.status(500).json({
    error: 'Error interno del servidor',
    message: err.message
  });
};

module.exports = { logger, errorLogger };
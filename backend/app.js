const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const http = require('http');
const dotenv = require('dotenv');
const config = require('./config');
const logger = require('./utils/logger');
const socketService = require('./services/socket.service');
const { routes } = require('./routes/routes');
const errorMiddleware = require('./middleware/error.middleware');

// Initialize mock data service (replaces database)
require('./services/mockData.service');

// Initialize cron jobs
require('./services/cron.service');

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO with configured CORS
const io = require('socket.io')(server, {
  cors: {
    origin: config.CORS_ORIGINS,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

socketService.initializeSocket(io);

// Load environment variables
dotenv.config({ path: `${config.nodeEnv}.env` });
app.set('env', config.nodeEnv);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: config.nodeEnv === 'production' ? undefined : false,
  crossOriginEmbedderPolicy: false,
}));

// CORS configuration with explicit origins
app.use(cors({
  origin: config.CORS_ORIGINS,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Webhook-Signature'],
}));

// Body parsing with size limits
app.use(express.json({ limit: config.MAX_REQUEST_SIZE }));
app.use(express.urlencoded({ extended: true, limit: config.MAX_REQUEST_SIZE }));

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});
  
// API routes
app.use('/api', routes);
  
// Error handling middleware (must be last)
app.use(errorMiddleware);

// Start server
if (require.main === module) {
  const PORT = config.port;
  server.listen(PORT, () => {
    logger.info(`Server listening on port ${PORT}`);
    logger.info(`Environment: ${config.nodeEnv}`);
    });
}

module.exports = { app, server, io };

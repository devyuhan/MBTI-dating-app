/// <reference path="./types/express.d.ts" />
import http, { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app';
import { pool } from './config/database';
import { initializeSocket } from './config/socket';
import { registerChatHandlers } from './sockets/chatHandler';
import {
  ServerToClientEvents,
  ClientToServerEvents,
  InterServerEvents,
  SocketData
} from './types/socket';
import 'dotenv/config';

const PORT: number = parseInt(process.env.PORT || '5000', 10);

// Create HTTP server
const server: HttpServer = http.createServer(app);

// Initialize Socket.io
const io: SocketIOServer<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData> = initializeSocket(server);

// Register chat handlers
io.on('connection', (socket) => {
  registerChatHandlers(io, socket);
});

// Test database connection
pool.query('SELECT NOW()', (err: Error | null) => {
  if (err) {
    console.error('Database connection failed:', err.message);
    console.log('\nPostgreSQL is not connected. Please:');
    console.log('1. Install PostgreSQL: brew install postgresql');
    console.log('2. Start PostgreSQL: brew services start postgresql');
    console.log('3. Create database: createdb dating_app');
    console.log('4. Run migrations: npm run migrate\n');
  } else {
    console.log('Database connected successfully');
  }
});

// Start server
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Closing server gracefully...');
  server.close(() => {
    console.log('Server closed');
    pool.end();
    process.exit(0);
  });
});

export default server;

import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import {
  ServerToClientEvents,
  ClientToServerEvents,
  InterServerEvents,
  SocketData
} from '../types/socket';

type TypedServer = Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;
type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

interface JwtPayload {
  userId: string;
  email: string;
}

/**
 * Initialize Socket.io server
 */
export function initializeSocket(httpServer: HttpServer): TypedServer {
  const io: TypedServer = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:8081',
      credentials: true
    },
    pingTimeout: 60000
  });

  // Socket.io authentication middleware
  io.use((socket: TypedSocket, next) => {
    try {
      const token = socket.handshake.auth.token as string | undefined;

      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      // Verify JWT token
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET as string) as JwtPayload;
      socket.data.userId = decoded.userId;
      socket.data.userEmail = decoded.email;

      next();
    } catch (error) {
      console.error('Socket authentication error:', (error as Error).message);
      next(new Error('Authentication error: Invalid token'));
    }
  });

  // Connection handler
  io.on('connection', (socket: TypedSocket) => {
    console.log(`User connected: ${socket.data.userId} (${socket.id})`);

    // Join user to their personal room for direct notifications
    socket.join(`user:${socket.data.userId}`);

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.data.userId} (${socket.id})`);
    });
  });

  return io;
}

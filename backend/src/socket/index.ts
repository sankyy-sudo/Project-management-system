import { Server } from "http";
import { Server as SocketServer } from "socket.io";
import { env } from "../config/env";
import { verifyAccessToken } from "../utils/tokens";

let io: SocketServer | null = null;

export const initSocket = (server: Server) => {
  io = new SocketServer(server, {
    cors: { origin: env.FRONTEND_URL, credentials: true }
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth.token as string | undefined;
      if (!token) return next(new Error("Authentication required"));
      const user = verifyAccessToken(token);
      socket.data.user = user;
      socket.join(`user:${user.id}`);
      next();
    } catch {
      next(new Error("Invalid socket token"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("project:join", (projectId: string) => socket.join(`project:${projectId}`));
    socket.on("project:leave", (projectId: string) => socket.leave(`project:${projectId}`));
  });

  return io;
};

export const emitToUser = (userId: string, event: string, payload: unknown) => io?.to(`user:${userId}`).emit(event, payload);

export const emitToProject = (projectId: string, event: string, payload: unknown) =>
  io?.to(`project:${projectId}`).emit(event, payload);

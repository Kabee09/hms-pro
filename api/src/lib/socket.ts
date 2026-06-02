import { Server } from 'socket.io';

let io: Server;

export function setIO(instance: Server) {
  io = instance;
}

export function getIO(): Server {
  return io;
}

export function emitToUser(userId: number, event: string, data: any) {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
  }
}

export function emitToAll(event: string, data: any) {
  if (io) {
    io.emit(event, data);
  }
}

import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';

let io: Server | null = null;

export function initSocket(server: HttpServer): Server {
  io = new Server(server, { cors: { origin: '*' } });
  io.on('connection', (socket) => {
    socket.on('join-admin', () => socket.join('admin'));
  });
  return io;
}

export function emitAdmin(event: string, data: any) {
  io?.to('admin').emit(event, data);
}

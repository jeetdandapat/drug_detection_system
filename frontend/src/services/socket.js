// frontend/src/services/socket.js
import { io } from 'socket.io-client';

let socket = null;

export const getSocket = () => {
  if (!socket) {
    socket = io(import.meta.env.VITE_SOCKET_URL || '', {
      transports: ['websocket'],
      autoConnect: false,
    });
  }
  return socket;
};

export const connectSocket = (user) => {
  const s = getSocket();
  if (!s.connected) s.connect();

  s.on('connect', () => {
    if (user?.role === 'hq_admin') s.emit('join-hq');
    else if (user?.station?._id) s.emit('join-station', user.station._id);
  });

  return s;
};

export const disconnectSocket = () => {
  if (socket?.connected) socket.disconnect();
};

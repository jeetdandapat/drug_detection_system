// frontend/src/context/SocketContext.jsx
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [liveAlerts, setLiveAlerts] = useState([]);

  useEffect(() => {
    if (!user) return;

    const socket = io(import.meta.env.VITE_SOCKET_URL || '', { transports: ['websocket'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      if (user.role === 'hq_admin') socket.emit('join-hq');
      else if (user.station?._id) socket.emit('join-station', user.station._id);
    });

    socket.on('disconnect', () => setConnected(false));

    socket.on('new-alert', ({ alert, severity }) => {
      setLiveAlerts(prev => [alert, ...prev.slice(0, 49)]);
      const icon = severity === 'critical' ? '🚨' : severity === 'high' ? '⚠️' : '📢';
      toast.error(`${icon} New ${severity} alert: ${alert.title}`, { duration: 6000 });
    });

    socket.on('hq-alert', ({ alert, severity }) => {
      if (user.role === 'hq_admin') {
        setLiveAlerts(prev => [alert, ...prev.slice(0, 49)]);
        if (severity === 'critical') {
          toast.error(`🚨 CRITICAL: ${alert.title} — ${alert.assignedState}`, { duration: 8000 });
        }
      }
    });

    socket.on('suspect-blocked', ({ username }) => {
      toast.success(`✅ ${username} has been blocked`, { duration: 4000 });
    });

    socket.on('alert-updated', (alert) => {
      setLiveAlerts(prev => prev.map(a => a._id === alert._id ? alert : a));
    });

    return () => { socket.disconnect(); };
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, connected, liveAlerts }}>
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);

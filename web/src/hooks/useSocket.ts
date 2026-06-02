import { useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

let socket: Socket | null = null;

export function useSocket(onNotification?: (data: any) => void) {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    socket = io('http://localhost:4000');

    socket.on('connect', () => {
      socket?.emit('join', user.id);
      socket?.emit('joinRole', user.role);
    });

    if (onNotification) {
      socket.on('notification', onNotification);
    }

    socket.on('appointmentCreated', () => {
      window.dispatchEvent(new Event('refreshData'));
    });

    socket.on('appointmentUpdated', () => {
      window.dispatchEvent(new Event('refreshData'));
    });

    return () => {
      socket?.disconnect();
      socket = null;
    };
  }, [user?.id]);

  return socket;
}

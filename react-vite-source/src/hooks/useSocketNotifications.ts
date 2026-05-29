import { useEffect } from 'react';
import { io } from 'socket.io-client';
import type { Notification } from '../types';
import { useUiStore } from '../store/uiStore';

export function useSocketNotifications() {
  const pushNotification = useUiStore((state) => state.pushNotification);

  useEffect(() => {
    const socketUrl = import.meta.env.VITE_SOCKET_URL as string | undefined;
    if (!socketUrl) return undefined;

    const socket = io(socketUrl, { withCredentials: true, transports: ['websocket'] });
    socket.on('notification:new', (notification: Notification) => pushNotification(notification));
    return () => { socket.disconnect(); };
  }, [pushNotification]);
}

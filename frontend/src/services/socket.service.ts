/**
 * Frontend integrations for REST API requests and real-time socket events.
 */
import { io, Socket } from 'socket.io-client';
import { getSocketUrl } from './config';

const SOCKET_URL = getSocketUrl();

class SocketService {
  private socket: Socket | null = null;

  connect(): Socket {
    if (!this.socket) {
      this.socket = io(SOCKET_URL, {
        transports: ['websocket', 'polling'],
        autoConnect: true,
      });

      this.socket.on('connect', () => {
        console.log('[Socket.IO] Connected to backend:', this.socket?.id);
      });

      this.socket.on('disconnect', () => {
        console.log('[Socket.IO] Disconnected');
      });
    }
    return this.socket;
  }

  joinRide(rideId: string) {
    this.connect().emit('ride:join', { rideId });
  }

  leaveRide(rideId: string) {
    this.connect().emit('ride:leave', { rideId });
  }

  joinUser(userId: string) {
    this.connect().emit('user:join', { userId });
  }

  onLocationUpdate(callback: (data: { rideId: string; currentLocation: any }) => void): () => void {
    const sock = this.connect();
    sock.on('ride:location_updated', callback);
    return () => {
      sock.off('ride:location_updated', callback);
    };
  }

  onStatusChange(callback: (data: { rideId: string; status: any; driverName?: string }) => void): () => void {
    const sock = this.connect();
    sock.on('ride:status_changed', callback);
    return () => {
      sock.off('ride:status_changed', callback);
    };
  }

  onNotification(callback: (notif: any) => void): () => void {
    const sock = this.connect();
    sock.on('notification:new', callback);
    return () => {
      sock.off('notification:new', callback);
    };
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export const socketService = new SocketService();
